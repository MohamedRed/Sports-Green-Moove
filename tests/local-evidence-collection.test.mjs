import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collectLocalUiEvidence, EvidenceCollectionError } from '../scripts/qa/collect-local-ui-evidence.mjs';
import { createReplayTransferGuestObserver } from '../scripts/qa/replay-transfer-guest-evidence.mjs';

const password = 'synthetic-credential-for-redaction';
const fixture = fileURLToPath(new URL('./fixtures/adb-evidence-process.mjs', import.meta.url));
const runId = 'abcdef0123456789abcdef0123456789';
process.env.SGM_LOCAL_DISPOSABLE_EMULATOR = 'true';

function setup(t, mode = 'success') {
  const dir = mkdtempSync(resolve(tmpdir(), 'sgm-pull-test-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const calls = [];
  const execute = (command, args, options) => {
    assert.equal(command, '/sdk/platform-tools/adb'); calls.push({ args, options });
    if (args[0] === 'version') return 'Android Debug Bridge version 1.0.41\nVersion 37.0.0-test\n';
    if (args.includes('wait-for-device')) return '';
    if (args.includes('get-state')) return 'device\n';
    if (args.includes('getprop')) return '1\n';
    assert.fail('Unexpected readiness command');
  };
  const spawn = (command, args, options) => {
    assert.equal(command, '/sdk/platform-tools/adb'); assert.equal(args[2], 'pull'); calls.push({ args, options });
    return spawnSync(process.execPath, [fixture, mode], { ...options,
      env: { ...options.env, SGM_TEST_REDACT_ME: password } });
  };
  const input = { adb: '/sdk/platform-tools/adb', serial: 'emulator-5554', runId,
    evidenceDir: dir, password, phase: 'network-recovery' };
  return { dir, input, calls, execute, spawn,
    collect: (changes = {}) => collectLocalUiEvidence({ ...input, ...changes }, execute, spawn),
    read: (phase = input.phase) => JSON.parse(readFileSync(resolve(dir, `adb-pull-${phase}.json`), 'utf8')) };
}

test('captures actual subprocess output with scoped tracing and records command success, not flow success', (t) => {
  const mock = setup(t);
  const receipt = mock.collect();
  assert.equal(receipt.completed, true); assert.equal(receipt.status, 0); assert.equal(receipt.signal, null);
  assert.equal(receipt.runId, runId); assert.equal(receipt.phase, 'network-recovery');
  assert.equal(receipt.scope, 'local-adb-file-sync-command-not-flow-verification');
  assert.match(receipt.version, /37.0.0-test/); assert.equal(receipt.stdout, 'file transfer output\n');
  assert.equal(receipt.stderr, 'sync diagnostic [REDACTED]\n');
  assert.deepEqual(mock.read(), receipt);
  const pull = mock.calls.find((call) => call.args[2] === 'pull');
  assert.equal(pull.options.env.ADB_TRACE, 'sync'); assert.equal(pull.options.timeout, 120_000);
  assert.deepEqual(pull.options.stdio, ['ignore', 'pipe', 'pipe']);
  assert.equal(mock.calls.filter((call) => call.args[2] === 'pull').length, 1);
  assert(!mock.calls.some((call) => call.args.includes('logcat')), 'Successful copies do not need failure diagnostics');
});

test('the connected notification restart lane is explicitly allowlisted for its single evidence copy', t => {
  const mock = setup(t), receipt = mock.collect({phase: 'notification-read-restart'});
  assert.equal(receipt.phase, 'notification-read-restart'); assert.equal(receipt.completed, true);
  assert.equal(mock.read('notification-read-restart').scope, 'local-adb-file-sync-command-not-flow-verification');
  assert.equal(mock.calls.filter(call => call.args[2] === 'pull').length, 1);
});

test('a success-looking file count with exit 1 stays failed, retains redacted diagnostics and is never retried', (t) => {
  const mock = setup(t, 'failed-summary');
  assert.throws(() => mock.collect(), (error) => {
    assert(error instanceof EvidenceCollectionError); assert.equal(error.status, 1);
    assert(!JSON.stringify(error).includes(password)); assert(!String(error).includes(password));
    return true;
  });
  const receipt = mock.read();
  assert.equal(receipt.completed, false); assert.equal(receipt.status, 1);
  assert.match(receipt.stdout, /55 files pulled, 0 skipped/); assert.match(receipt.stderr, /sync diagnostic \[REDACTED\]/);
  assert(!JSON.stringify(receipt).includes(password));
  assert.equal(mock.calls.filter((call) => call.args[2] === 'pull').length, 1);
  collectLocalUiEvidence({ ...mock.input, phase: 'failure-cleanup' }, mock.execute, setup(t).spawn);
  assert.equal(mock.read('failure-cleanup').completed, true);
  assert.equal(mock.read().completed, false, 'A successful cleanup copy must not overwrite the primary failure');
});

test('host process observations bracket the single copy before any recovery query, without changing its failed result', (t) => {
  const mock = setup(t, 'failed-summary'), order = [];
  const snapshots = [
    { completed: true, adbProcesses: [{ pid: 50, startedAtLocal: 'Thu Oct 22 12:24:02 2026' }] },
    { completed: true, adbProcesses: [] },
  ];
  let index = 0;
  const observe = () => { order.push('observe'); return snapshots[index++]; };
  const spawn = (...args) => { order.push('pull'); return mock.spawn(...args); };
  assert.throws(() => collectLocalUiEvidence(mock.input, mock.execute, spawn, observe), EvidenceCollectionError);
  assert.deepEqual(order, ['observe', 'pull', 'observe']);
  const receipt = mock.read(); assert.deepEqual(receipt.hostBefore, snapshots[0]); assert.deepEqual(receipt.hostAfter, snapshots[1]);
  assert.equal(receipt.completed, false); assert.equal(receipt.status, 1);
  assert.equal(mock.calls.filter(call => call.args[2] === 'pull').length, 1);
});

test('missing host process observations cannot convert a successful copy into a failed flow', (t) => {
  const mock = setup(t), absent = { completed: false, adbProcesses: null };
  const receipt = collectLocalUiEvidence(mock.input, mock.execute, mock.spawn, () => absent);
  assert.equal(receipt.completed, true); assert.equal(receipt.hostBefore.completed, false); assert.equal(receipt.hostAfter.completed, false);
});

test('signals and missing exit statuses cannot be recorded as successful copies', (t) => {
  const mock = setup(t, 'signal');
  assert.throws(() => mock.collect(), EvidenceCollectionError);
  assert.equal(mock.read().completed, false); assert.equal(mock.read().status, null); assert.equal(mock.read().signal, 'SIGTERM');
});

test('failed copies retain their failed receipt and collect the device state without another transfer', (t) => {
  const mock = setup(t, 'failed-summary');
  const execute = (command, args, options) => {
    if (args.includes('logcat') || args.includes('dumpsys') || args.includes('/proc/meminfo')) {
      mock.calls.push({ args, options });
      if (args.includes('installs')) return 'Active install sessions:\n';
      return `scoped device diagnostic ${password}`;
    }
    return mock.execute(command, args, options);
  };
  assert.throws(() => collectLocalUiEvidence(mock.input, execute, mock.spawn), EvidenceCollectionError);
  assert.equal(mock.read().completed, false);
  const diagnostic = JSON.parse(readFileSync(resolve(mock.dir, 'evidence-copy-network-recovery-diagnostics.json')));
  assert.equal(diagnostic.runId, runId); assert.equal(diagnostic.label, 'evidence-copy-network-recovery');
  assert.equal(diagnostic.scope, 'read-only-native-process-failure-diagnostic-not-flow-verification');
  assert.equal(diagnostic.records.length, 7); assert(diagnostic.records.every(({ status }) => status === 'collected'));
  assert.equal(mock.calls.filter((call) => call.args[2] === 'pull').length, 1);
  for (const { file } of diagnostic.records) assert(!readFileSync(resolve(mock.dir, file), 'utf8').includes(password));
});

test('unavailable diagnostics cannot mask, repair or retry the original failed copy', (t) => {
  const mock = setup(t, 'failed-summary');
  assert.throws(() => mock.collect(), (error) => error instanceof EvidenceCollectionError && error.status === 1);
  assert.equal(mock.read().status, 1); assert.equal(mock.read().completed, false);
  const diagnostic = JSON.parse(readFileSync(resolve(mock.dir, 'evidence-copy-network-recovery-diagnostics.json')));
  assert(diagnostic.records.every(({ status }) => status === 'failed'));
  assert.equal(mock.calls.filter((call) => call.args[2] === 'pull').length, 1);
});

test('unapproved, physical, malformed-run and unsupported-phase calls fail before executing commands or writing receipts', (t) => {
  const mock = setup(t);
  for (const changes of [{ serial: 'physical-device' }, { runId: 'stale' }, { phase: 'invented' },
    { evidenceDir: 'relative' }, { password: '' }]) assert.throws(() => collectLocalUiEvidence({ ...mock.input, ...changes }, mock.execute));
  const old = process.env.SGM_LOCAL_DISPOSABLE_EMULATOR;
  delete process.env.SGM_LOCAL_DISPOSABLE_EMULATOR;
  try { assert.throws(() => collectLocalUiEvidence(mock.input, mock.execute)); }
  finally { process.env.SGM_LOCAL_DISPOSABLE_EMULATOR = old; }
  assert.equal(mock.calls.length, 0); assert.deepEqual(readdirSync(mock.dir), []);
});

test('timeouts, buffer errors and unavailable executables are retained without running another transfer', (t) => {
  for (const code of ['ETIMEDOUT', 'ENOBUFS', 'ENOENT']) {
    const mock = setup(t);
    let calls = 0;
    const spawn = () => { calls++; return { status: null, signal: null,
      error: Object.assign(new Error('Do not echo raw error ' + password), { code }), stdout: '', stderr: password }; };
    assert.throws(() => collectLocalUiEvidence(mock.input, mock.execute, spawn), EvidenceCollectionError);
    const receipt = mock.read(); assert.equal(receipt.completed, false); assert.equal(receipt.errorCode, code);
    assert.equal(receipt.stderr, '[REDACTED]'); assert.equal(calls, 1);
  }
});

test('a readiness failure prevents collection and same-phase receipts cannot overwrite an earlier result', (t) => {
  const mock = setup(t);
  let spawned = false;
  const notEmulator = (command, args, options) => args.includes('getprop') ? '0' : mock.execute(command, args, options);
  assert.throws(() => collectLocalUiEvidence(mock.input, notEmulator, () => { spawned = true; }));
  assert.equal(spawned, false); assert.deepEqual(readdirSync(mock.dir), []);
  const receipt = mock.collect();
  const copies = mock.calls.filter((call) => call.args[2] === 'pull').length;
  assert.throws(() => mock.collect(), /cannot be repeated/);
  assert.equal(mock.calls.filter((call) => call.args[2] === 'pull').length, copies);
  assert.deepEqual(mock.read(), receipt);
});

test('all replay copy boundaries use named diagnostics and stay behind complete instrumentation and host verification', () => {
  const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const runner = read('scripts/qa/local-android-session.mjs');
  for (const phase of ['confirmed-restart', 'response-loss', 'network-recovery', 'failure-cleanup'])
    assert(runner.includes(`collectEvidence('${phase}')`));
  assert(!runner.includes("run(adb, ['-s', serial, 'pull'"), 'Uncaptured duplicate copy implementation must be removed');
  assert(runner.indexOf("collectEvidence('network-recovery')") < runner.indexOf('verifyChatNetworkUi(networkFixture'));
  assert(runner.includes("assert(result, 'A complete verified replay is required before recording success')"));
  assert(runner.indexOf("transferGuest.beforeInstrumentation('confirmed-restart')") <
    runner.indexOf("instrument(['LocalChatProcessRestartTest#prepareConfirmedConversation']"));
  assert(runner.indexOf("transferGuest.beforeInstrumentation('trip-change-parent-confirmation')") <
    runner.indexOf("instrument(['LocalTripChangeFlowTest']"));
  assert.match(runner, /transferGuest\.beforeInstrumentation\('trip-change-schedule'\);\s*instrument\(\['LocalTripChangeScheduleFlowTest'\]/);
  assert(runner.indexOf("const cleanup = collectEvidence('failure-cleanup')") <
    runner.indexOf('transferGuest.afterCleanup(failure, cleanup)'));
  for (const workflow of ['native-ci.yml', 'web-integration-smoke.yml']) {
    const value = read('.github/workflows/' + workflow);
    assert.equal(value.split('"tests/local-evidence-collection.test.mjs"').length - 1, 2);
    assert.equal(value.split('"tests/fixtures/adb-evidence-process.mjs"').length - 1, 2);
  }
  const pkg = JSON.parse(read('package.json'));
  assert(pkg.scripts['test:local-flow-isolation'].includes('tests/local-evidence-collection.test.mjs'));
});

const hostedOptions = {
  platform: 'linux',
  env: { GITHUB_ACTIONS: 'true', SGM_LOCAL_DISPOSABLE_EMULATOR: 'true' },
};

function assertGuestComparison(t, phase) {
  const mock = setup(t, 'failed-summary');
  const bootIdSha256 = 'a'.repeat(64);
  const samples = ['101', '201'].map(startedTicks => ({
    completed: true,
    identity: { bootIdSha256, pid: 110, startedTicks },
  }));
  let observations = 0;
  const observer = createReplayTransferGuestObserver({ ...mock.input, preinstalledMatrix: true }, {
    ...hostedOptions,
    observeGuest: () => samples[observations++],
  });
  observer.beforeInstrumentation('network-recovery');
  observer.beforeInstrumentation(phase);
  assert.equal(observations, 1);
  let failure;
  assert.throws(() => mock.collect({ phase }), error => {
    failure = error;
    return error instanceof EvidenceCollectionError && error.phase === phase;
  });
  const cleanup = collectLocalUiEvidence({ ...mock.input, phase: 'failure-cleanup' }, mock.execute, setup(t).spawn);
  observer.afterCleanup(failure, { ...cleanup, runId: 'b'.repeat(32) });
  observer.afterCleanup(failure, { ...cleanup, completed: false });
  assert.equal(observations, 1);
  observer.afterCleanup(failure, cleanup);
  observer.afterCleanup(failure, cleanup);
  assert.equal(observations, 2);
  const report = JSON.parse(readFileSync(resolve(mock.dir, `adb-guest-recovery-${phase}.json`), 'utf8'));
  assert.equal(report.runId, runId);
  assert.equal(report.primaryCopyStatus, 1);
  assert.equal(report.cleanupCopyStatus, 0);
  assert.equal(report.comparison.sameBootObserved, true);
  assert.equal(report.comparison.sameAdbdBirthObserved, false);
  assert.equal(report.comparison.rootCauseConfirmed, false);
  assert.equal(mock.read(phase).completed, false);
}

for (const phase of ['confirmed-restart', 'trip-change-schedule']) {
  test(`compares guest identity and preserves the failed primary receipt for ${phase}`, t => {
    assertGuestComparison(t, phase);
  });
}

test('guest observations are limited to the hosted preinstalled disposable matrix', t => {
  const mock = setup(t);
  const config = { ...mock.input, preinstalledMatrix: true };
  for (const [input, options] of [
    [{ ...config, preinstalledMatrix: false }, hostedOptions],
    [{ ...config, serial: 'personal-phone' }, hostedOptions],
    [config, { ...hostedOptions, env: { SGM_LOCAL_DISPOSABLE_EMULATOR: 'true' } }],
    [config, { ...hostedOptions, platform: 'darwin' }],
  ]) {
    const observeGuest = t.mock.fn();
    const observer = createReplayTransferGuestObserver(input, { ...options, observeGuest });
    observer.beforeInstrumentation('trip-change-parent-confirmation');
    assert.equal(observeGuest.mock.callCount(), 0);
  }
});

test('a real failed primary copy stays failed when diagnostic cleanup later recovers its files', () => {
  const base = 'docs/release/evidence/local-consent-restart-interruption-2026-10-17/copy-with-diagnostics/';
  const bytes = (name) => readFileSync(new URL('../' + base + name, import.meta.url));
  const json = (name) => JSON.parse(bytes(name));
  const hashes = json('artifact-sha256.json'); assert.equal(Object.keys(hashes).length, 13);
  for (const [name, expected] of Object.entries(hashes)) {
    const raw = bytes(name); assert.equal(createHash('sha256').update(raw).digest('hex'), expected, name);
    assert.doesNotMatch(raw.toString(), /AIza[\w-]{20,}|Bearer\s+[\w.-]+|"password"\s*:/);
  }
  const primary = json('adb-pull-trip-change-parent-confirmation.json'), cleanup = json('adb-pull-failure-cleanup.json');
  assert.equal(primary.runId, '056f9cdedafa1f214f4b12b22a058756'); assert.equal(cleanup.runId, primary.runId);
  assert.equal(primary.completed, false); assert.equal(primary.status, 1);
  assert.equal(primary.signal, null); assert.equal(primary.errorCode, null);
  assert.match(primary.stderr, /pull: building file list/); assert.match(primary.version, /37\.0\.1-15733141/);
  assert.equal(cleanup.completed, true); assert.equal(cleanup.status, 0); assert.match(cleanup.stderr, /52 files pulled/);
  const label = 'evidence-copy-trip-change-parent-confirmation';
  const diagnostics = json(label + '-diagnostics.json'); assert.equal(diagnostics.runId, primary.runId);
  assert.equal(diagnostics.records.length, 7); assert(diagnostics.records.every((record) => record.status === 'collected'));
  assert.equal(bytes(label + '-crash.txt').length, 0); assert.equal(bytes(label + '-package-operations.txt').length, 0);
  assert.match(bytes(label + '-frozen-packages.txt').toString(), /Frozen packages:\s+\(none\)/);
  assert.deepEqual(json(label + '-install-sessions.txt').sections.find((section) => section.kind === 'active').sessions, []);
  assert.match(bytes(label + '-exit-info.txt').toString(), /due to finished inst/);
  assert.match(bytes('LocalTripChangeFlowTest-instrumentation.txt').toString(), /OK \(1 test\)/);
  assert.equal(json('local-trip-change-ui.json').completed, true);
  assert.deepEqual(json('native-suite-status.json'), { scope: 'native-suite-exit-status-not-flow-verification',
    ordinaryTests: 0, componentEvidence: 0, localReplay: 1 });
  assert(!readdirSync(new URL('../' + base, import.meta.url)).includes('results.json'));
});
