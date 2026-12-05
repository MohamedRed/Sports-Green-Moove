import test from 'node:test';
import assert from 'node:assert/strict';
import { linkSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runTransferProbe, transferTrialCount } from '../scripts/diagnostics/adb-transfer-probe.mjs';
import { summarizeTransferTrace } from '../scripts/diagnostics/adb-transfer-trace.mjs';
import { transferCommandOutcome } from '../scripts/diagnostics/adb-transfer-outcome.mjs';
import { assertEvidenceBundleChecksums } from '../scripts/qa/evidence-bundle-checksums.mjs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { parseDocument } from 'yaml';

function fixture(t, { failAt = -1, corruptAt = -1, remoteExists = false, cleanupFails = false,
  pathCheckOffline = false, guestThrowsAfter = false, recoveredGuestStartedTicks } = {}) {
  const directory = mkdtempSync(join(tmpdir(), 'sgm-generated-transfer-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const output = join(directory, 'result'), calls = [], hostObservations = [], emulatorObservations = [];
  let source, pulls = 0, guestSamples = 0;
  const run = (adb, full, options) => {
    assert.equal(adb, '/sdk/platform-tools/adb'); assert.deepEqual(full.slice(0, 2), ['-s', 'emulator-5554']);
    assert.equal(options.timeout, 30000); assert.equal(options.maxBuffer, 8 * 1024 * 1024);
    const args = full.slice(2); calls.push(args);
    const done = (stdout = '') => ({ status: 0, signal: null, stdout, stderr: 'RAW-SECRET-NEVER-RETAIN' });
    if (args[0] === 'get-state') return done('device\n');
    if (args[1] === 'getprop') return done(args[2] === 'ro.kernel.qemu' ? '1\n' : '35\n');
    if (args[1] === 'pm') return done('');
    if (args[1] === 'test') {
      assert.deepEqual(args.slice(0, 4), ['shell', 'test', '!', '-e']);
      return { ...done(), status: pathCheckOffline || remoteExists ? 1 : 0,
        stderr: pathCheckOffline ? 'adb: device offline' : '' };
    }
    if (args[0] === 'push') { source = args[1]; return done(); }
    if (args[0] === 'pull') {
      const index = pulls++;
      if (index === failAt) return { ...done(), status: 1, stderr: 'device offline RAW-SECRET-NEVER-RETAIN' };
      for (const name of readdirSync(source)) {
        if (index === corruptAt && name === 'generated-0.bin') writeFileSync(join(args[2], name), 'corrupt');
        else linkSync(join(source, name), join(args[2], name));
      }
      return done();
    }
    if (args[1] === 'rm') return { ...done(), status: cleanupFails ? 1 : 0 };
    assert.fail('Unexpected device command');
  };
  const options = { adb: '/sdk/platform-tools/adb', serial: 'emulator-5554', output, runId: 'a'.repeat(32),
    emulatorIdentity: {pid: 80, startedTicks: '123456', executable: 'qemu-system-x86_64-headless', port: 5554, avd: 'test'} };
  const execute = () => runTransferProbe(options, { run,
    observeGuest: () => {
      if (++guestSamples === 2 && guestThrowsAfter) throw new Error('PRIVATE-SECRET');
      if (recoveredGuestStartedTicks && guestSamples !== 2) {
        if (guestSamples === 3) assert.deepEqual(calls.at(-1).slice(0, 4), ['shell', 'test', '!', '-e']);
        return { completed: true, identity: { bootIdSha256: 'a'.repeat(64), pid: 42,
          startedTicks: guestSamples === 1 ? '100' : recoveredGuestStartedTicks } };
      }
      return {completed:false, identity:null, rawLogsRetained:false};
    },
    observeEmulator: identity => {
      assert.deepEqual(identity, options.emulatorIdentity); emulatorObservations.push(calls.length);
      return {processState: 'present', socketsObserved: true, connections: []};
    },
    observeHost: () => {
      hostObservations.push(calls.length);
      return {scope: 'host-adb-process-and-log-counts-not-server-identity-or-root-cause',
        deviceCommandRequested: false, rawLogsRetained: false, adbProcesses: [{pid: 42}]};
    },
    trace: () => ({ available: false, rawLogsRetained: false }), bytes: size => Buffer.alloc(size, 42) });
  return { calls, execute, output, options, run, hostObservations, emulatorObservations };
}

test('fixed independent transfers verify exact bytes without accepting a product flow or retaining logs', t => {
  const f = fixture(t), result = f.execute();
  assert.equal(result.success, true); assert.equal(result.trials.length, transferTrialCount);
  assert(result.trials.every(row => row.commandCompleted && row.integrityVerified));
  assert.equal(result.releaseAccepted, false); assert.equal(result.rootCauseConfirmed, false);
  assert.equal(result.retryPerformed, false); assert.equal(result.accountsUsed, false);
  assert.equal(result.cleanup.absenceVerified, true);
  assert.deepEqual(result.hostBefore, result.hostAfter);
  assert.equal(f.hostObservations.length, 2);
  assert.equal(f.emulatorObservations.length, 2);
  assert.equal(f.calls.filter(args => args[0] === 'pull').length, 32);
  assert.equal(new Set(f.calls.filter(args => args[0] === 'pull').map(args => args[2])).size, 32);
  assert(readdirSync(f.output).every(name => name.endsWith('.json')));
  assert.doesNotMatch(JSON.stringify(result), /RAW-SECRET|stderr|stdout/);
  assert.deepEqual(JSON.parse(readFileSync(join(f.output, 'result.json'))), result);
  assert.throws(f.execute, /EEXIST/);
});

test('first command failure is immutable, stops the sequence and cannot be rescued by successful cleanup', t => {
  const f = fixture(t, { failAt: 2 }), result = f.execute();
  assert.equal(result.success, false); assert.equal(result.completed, false);
  assert.equal(result.trials.length, 3); assert.equal(result.trials[2].status, 1);
  assert.equal(result.trials[2].signals.deviceOffline, true);
  assert.equal(f.hostObservations.length, 2);
  assert.equal(f.calls[f.hostObservations[1] - 1][0], 'pull', 'Host observation precedes cleanup commands');
  assert.equal(f.calls[f.emulatorObservations[1] - 1][0], 'pull', 'Emulator identity and sockets are sampled before cleanup');
  assert.equal(result.cleanup.absenceVerified, true);
  assert.equal(f.calls.filter(args => args[0] === 'pull').length, 3);
  assert.equal(JSON.parse(readFileSync(join(f.output, 'trial-02.json'))).commandCompleted, false);
  assert.doesNotMatch(JSON.stringify(result), /RAW-SECRET/);
});

test('command diagnostics are fixed classifications, never paths, credentials or raw errors', () => {
  const result = transferCommandOutcome({status: 1, error: {code: 'ETIMEDOUT', message: 'PRIVATE'},
    stderr: "adb: device 'PRIVATE' not found\ndevice offline\nRemote process closed the socket\nPermission denied\nNo space left on device PRIVATE"});
  assert.deepEqual(result.signals, {deviceOffline: true, deviceMissing: true, transportClosed: true,
    permissionDenied: true, noSpace: true, timedOut: true});
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE|stderr|stdout|ETIMEDOUT/);
  assert(Object.values(transferCommandOutcome({status: 0}).signals).every(value => value === false));
});

test('a guest-observation failure cannot replace the failed primary transfer or prevent cleanup',t=>{
  const result=fixture(t,{failAt:2,guestThrowsAfter:true}).execute();
  assert.equal(result.trials.length,3); assert.equal(result.trials[2].commandCompleted,false);
  assert.equal(result.completed,false); assert.equal(result.success,false);
  assert.equal(result.cleanup.absenceVerified,true); assert.equal(result.guestAfter.observationError,'unavailable');
  assert.equal(result.guestComparison.sameAdbdBirthObserved,null); assert.equal(result.guestComparison.rootCauseConfirmed,false);
  assert.doesNotMatch(JSON.stringify(result),/PRIVATE-SECRET/);
});

test('a recovered guest is sampled only after verified cleanup while the primary stays failed', t => {
  const options = { failAt: 2, recoveredGuestStartedTicks: '200' };
  const failed = fixture(t, { ...options, cleanupFails: true }).execute();
  assert.equal(failed.guestAfterCleanup, undefined);
  const f = fixture(t, options);
  const result = f.execute();
  assert.equal(result.success, false);
  assert.equal(result.trials[2].status, 1);
  assert.equal(f.calls.filter(args => args[0] === 'pull').length, 3);
  assert.equal(result.guestComparison.sameAdbdBirthObserved, null);
  assert.equal(result.guestRecoveryComparison.sameBootObserved, true);
  assert.equal(result.guestRecoveryComparison.sameAdbdBirthObserved, false);
  assert.equal(result.guestRecoveryComparison.rootCauseConfirmed, false);
});

test('unclassified failure remains explicit even when no existing error category matches', () => {
  for (const text of ['', 'private unknown error', 'pull: building file list...']) {
    const result = transferCommandOutcome({status: 1, stderr: text});
    assert.equal(result.outputCoverage.unclassifiedFailure, true);
    assert.equal(result.outputCoverage.recognizedFailure, false);
    assert.equal(result.outputCoverage.byteCount, Buffer.byteLength(text));
    assert.doesNotMatch(JSON.stringify(result), /private|unknown error|building file/);
  }
  assert.equal(transferCommandOutcome({status: 0}).outputCoverage.unclassifiedFailure, false);
});

test('a missing or mismatched emulator binding is rejected before any device command', t => {
  const f = fixture(t);
  for (const emulatorIdentity of [undefined, {...f.options.emulatorIdentity, port: 5556},
    {...f.options.emulatorIdentity, avd: 'personal-device'}, {...f.options.emulatorIdentity, startedTicks: 'bad'}])
    assert.throws(() => runTransferProbe({...f.options, emulatorIdentity}, {run: f.run}));
  assert.equal(f.calls.length, 0);
});

test('a clean checkout needs no app build to create the diagnostic output parent', t => {
  const f = fixture(t);
  f.options.output = join(f.output, 'not-built', 'outputs', 'probe');
  assert.equal(f.execute().success, true);
  assert.equal(JSON.parse(readFileSync(join(f.options.output, 'result.json'))).success, true);
});

test('zero exit with missing or changed bytes fails integrity without another transfer', t => {
  const f = fixture(t, { corruptAt: 0 }), result = f.execute();
  assert.equal(result.success, false); assert.equal(result.trials.length, 1);
  assert.equal(result.trials[0].commandCompleted, true); assert.equal(result.trials[0].integrityVerified, false);
});

test('existing or unobservable remote paths are never overwritten or removed', t => {
  const f = fixture(t, { remoteExists: true }), result = f.execute();
  assert.equal(result.success, false); assert.equal(result.trials.length, 0);
  assert.equal(result.cleanup.remoteCreatedOrPartiallyCreated, false);
  assert(!f.calls.some(args => ['push', 'pull'].includes(args[0]) || args[1] === 'rm'));
});

test('an offline device is not evidence that a remote path is absent', t => {
  const f = fixture(t, { pathCheckOffline: true }), result = f.execute();
  assert.equal(result.success, false);
  assert.equal(result.cleanup.remoteCreatedOrPartiallyCreated, false);
  assert(!f.calls.some(args => ['push', 'pull'].includes(args[0]) || args[1] === 'rm'));
});

test('cleanup failure prevents success even after all primary transfers pass', t => {
  const f = fixture(t, { cleanupFails: true }), result = f.execute();
  assert.equal(result.completed, true); assert.equal(result.success, false);
  assert.equal(result.cleanup.removed, false); assert.equal(result.cleanup.absenceVerified, false);
});

test('non-emulator selectors and unsafe identifiers fail before any command', t => {
  const f = fixture(t);
  for (const changes of [{ serial: 'personal-phone' }, { runId: '../other' }, { adb: 'adb' }, { output: 'relative' }])
    assert.throws(() => runTransferProbe({ ...f.options, ...changes }, { run: f.run }));
  assert.equal(f.calls.length, 0);
});

test('trace summaries retain only recognized transport failures, never payloads, commands or auth material', () => {
  const line = message => '10-28 12:40:23.636 3786 3846 D adb : transport.cpp:483 ' + message;
  const result = summarizeTransferTrace([
    line('remote local: read overflow (data length = 4294967295)'),
    line('emulator-5554: remote read: bad header'),
    line('remote local: terminated (data)'), line('remote local: read terminated (message)'),
    line('remote local: write terminated'), line('emulator-5554: connection terminated: read failed'),
    line('emulator-5554: connection terminated: write failed'),
    line('emulator-5554 from remote WRTE SECRET-PAYLOAD'),
    line('remote local: read overflow (data length = SECRET)'),
    '10-28 12:40:23.636 3786 3846 D adb : services.cpp:12 SECRET command',
    'Remote process closed the socket (on MSG_PEEK)',
  ].join('\n'));
  assert(Object.values(result.counts).every(count => count === 1));
  assert.equal(result.rawLogsRetained, false); assert.doesNotMatch(JSON.stringify(result), /SECRET|MSG_PEEK|5554/);
  assert.throws(() => summarizeTransferTrace('x'.repeat(4 * 1024 * 1024 + 1)));
});

test('original account-free failure remains failed and retains source and missing cleanup boundaries', () => {
  const root = resolve(import.meta.dirname, '..');
  const base = join(root, 'docs/release/evidence/generated-transfer-failure-063efab-2026-10-28');
  assertEvidenceBundleChecksums(base);
  const report = JSON.parse(readFileSync(join(base, 'result.json')));
  const origin = JSON.parse(readFileSync(join(base, 'origin.json')));
  assert.equal(origin.workflowRun, 40709878812); assert.equal(origin.rootCauseConfirmed, false);
  assert.equal(origin.hostIdentityBeforeAfterAvailable, false); assert.equal(origin.exactCommandErrorAvailable, false);
  assert.equal(report.success, false); assert.equal(report.completed, false);
  assert.equal(report.trials.length, 6); assert.equal(report.plannedTrials, 32);
  assert(report.trials.slice(0, 5).every(row => row.commandCompleted && row.integrityVerified));
  assert.equal(report.trials[5].status, 1); assert.equal(report.trials[5].integrityVerified, false);
  for (const flag of ['appInstalled', 'accountsUsed', 'retryPerformed', 'alternateTransportUsed', 'rootCauseConfirmed', 'releaseAccepted'])
    assert.equal(report[flag], false, flag);
  assert.equal(report.cleanup.removed, false); assert.equal(report.cleanup.absenceVerified, false);
  for (const field of ['messageReadEnded', 'transportReadFailed'])
    assert.equal(report.traceAfter.counts[field], report.traceBefore.counts[field] + 1);
  assert.equal(Object.hasOwn(report, 'hostBefore'), false); assert.equal(Object.hasOwn(report.trials[5], 'signals'), false);
  assert.deepEqual(Object.keys(origin.sourceSha256).sort(), Object.keys(origin.sourceSnapshots).sort());
  for (const snapshot of Object.keys(origin.sourceSnapshots))
    assert.equal(createHash('sha256').update(readFileSync(join(base, snapshot))).digest('hex'), origin.sourceSha256[snapshot]);
});

test('the isolated diagnostic installs locked transitive test dependencies before loading the observer tests', () => {
  const workflow = parseDocument(readFileSync(new URL('../.github/workflows/android-transport-probe.yml', import.meta.url), 'utf8')).toJSON();
  const steps = workflow.jobs['generated-file-transfer'].steps;
  const install = steps.findIndex(step => step.run === 'npm ci');
  const contracts = steps.findIndex(step => step.run === 'node --test tests/adb-transfer-probe.test.mjs tests/adb-transfer-guest.test.mjs tests/adb-host-health.test.mjs tests/adb-transfer-emulator.test.mjs');
  assert(install >= 0 && contracts > install);
  assert(steps.findIndex(step => step.uses?.startsWith('reactivecircus/android-emulator-runner@')) > contracts);
});
