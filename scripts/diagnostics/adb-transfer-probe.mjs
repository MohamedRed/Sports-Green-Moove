import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { readTransferTrace } from './adb-transfer-trace.mjs';
import { transferCommandOutcome as commandOutcome } from './adb-transfer-outcome.mjs';
import { observeAdbHostProcesses } from '../qa/adb-host-health.mjs';
import {assertTransferEmulatorIdentity, observeTransferEmulator} from './adb-transfer-emulator.mjs';
import {compareTransferGuests, observeTransferGuest} from './adb-transfer-guest.mjs';

export const transferTrialCount = 32;
export const fixtureSizes = [147456, 1048576, 4194304];
const digest = value => createHash('sha256').update(value).digest('hex');
const completed = row => row.status === 0 && row.signal === null && row.errorCode === null;

export function runTransferProbe({ adb, serial, output, runId, emulatorIdentity }, {
  run = spawnSync, trace = readTransferTrace, bytes = randomBytes, observeHost = observeAdbHostProcesses,
  observeEmulator = observeTransferEmulator,
  observeGuest = observeTransferGuest,
} = {}) {
  assert(isAbsolute(adb) && isAbsolute(output)); assert.match(serial, /^emulator-\d+$/);
  assert.match(runId, /^[a-f0-9]{32}$/);
  assertTransferEmulatorIdentity(emulatorIdentity, serial);
  mkdirSync(dirname(output), { recursive: true, mode: 0o700 });
  mkdirSync(output, { mode: 0o700 });
  const save = (name, value) => writeFileSync(join(output, name + '.json'), JSON.stringify(value, null, 2) + '\n',
    { mode: 0o600, flag: 'wx' });
  const remote = '/data/local/tmp/sgm-transfer-probe-' + runId;
  const source = join(output, 'generated-input');
  const command = args => run(adb, ['-s', serial, ...args], {
    encoding: 'utf8', timeout: 30_000, maxBuffer: 8 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const sampleGuest = () => {
    try { return observeGuest(adb, serial, run); }
    catch { return { completed: false, identity: null, observationError: 'unavailable', rawLogsRetained: false }; }
  };
  const check = (stage, args) => {
    report.stage = stage;
    const result = command(args);
    report.lastPreparationCommand = commandOutcome(result);
    assert(completed(report.lastPreparationCommand), 'Probe preparation command failed; raw output withheld');
    return result.stdout?.trim();
  };
  const report = { scope: 'isolated-generated-file-transfer-not-user-flow-or-release-proof', runId,
    startedAt: new Date().toISOString(), plannedTrials: transferTrialCount, trials: [],
    completed: false, stage: 'preparation', appInstalled: false, accountsUsed: false,
    retryPerformed: false, alternateTransportUsed: false, rootCauseConfirmed: false, releaseAccepted: false };
  save('started', report);
  let remoteOwned = false, failure = null;
  try {
    assert.equal(check('target-state', ['get-state']), 'device');
    assert.equal(check('emulator-identity', ['shell', 'getprop', 'ro.kernel.qemu']), '1');
    assert.equal(check('api-level', ['shell', 'getprop', 'ro.build.version.sdk']), '35');
    for (const name of ['be.sportgreenmoove.app', 'be.sportgreenmoove.app.local'])
      assert.equal(check('product-app-absence', ['shell', 'pm', 'list', 'packages', name]), '', 'Probe requires no product app');
    report.stage = 'fresh-remote-path';
    const absent = commandOutcome(command(['shell', 'test', '!', '-e', remote]));
    assert(completed(absent), 'Refuse an existing or unobservable remote path');
    report.stage = 'generate-fixtures'; mkdirSync(source, { mode: 0o700 });
    report.fixtures = fixtureSizes.map((size, index) => {
      const name = `generated-${index}.bin`, value = bytes(size);
      assert.equal(value.length, size);
      writeFileSync(join(source, name), value, { mode: 0o600, flag: 'wx' });
      return { name, size, sha256: digest(value) };
    });
    remoteOwned = true;
    check('push-generated-files', ['push', source, remote]);
    report.stage = 'transfers'; report.hostBefore = observeHost(); report.traceBefore = trace();
    report.emulatorBefore = observeEmulator(emulatorIdentity);
    report.guestBefore = observeGuest(adb, serial, run);
    for (let index = 0; index < transferTrialCount; index++) {
      const name = `trial-${String(index).padStart(2, '0')}`, destination = join(output, name);
      mkdirSync(destination, { mode: 0o700 });
      const startedAt = new Date().toISOString(), start = performance.now();
      const outcome = commandOutcome(command(['pull', remote + '/.', destination]));
      const row = { index, startedAt, elapsedMs: Math.round(performance.now() - start), ...outcome,
        commandCompleted: completed(outcome), integrityVerified: false };
      try {
        if (row.commandCompleted) {
          assert.deepEqual(readdirSync(destination).sort(), report.fixtures.map(file => file.name));
          for (const file of report.fixtures) {
            const value = readFileSync(join(destination, file.name));
            assert.equal(value.length, file.size); assert.equal(digest(value), file.sha256);
          }
          row.integrityVerified = true;
        }
      } catch { row.integrityVerified = false; }
      report.trials.push(row); save(name, row);
      rmSync(destination, { recursive: true });
      assert(row.commandCompleted && row.integrityVerified, 'Single primary transfer failed; no retry performed');
    }
    report.completed = true;
  } catch { failure = true; }
  finally {
    report.traceAfter = trace(); report.hostAfter = observeHost();
    if (report.emulatorBefore) report.emulatorAfter = observeEmulator(emulatorIdentity);
    if (report.guestBefore) {
      // Observation cannot replace a failed primary command or skip owned cleanup.
      report.guestAfter = sampleGuest();
      report.guestComparison = compareTransferGuests(report.guestBefore, report.guestAfter);
    }
    report.cleanup = { remoteCreatedOrPartiallyCreated: remoteOwned, removed: false, absenceVerified: false };
    if (remoteOwned) {
      const removal = commandOutcome(command(['shell', 'rm', '-rf', remote]));
      report.cleanup.removed = completed(removal);
      report.cleanup.absenceVerified = report.cleanup.removed &&
        completed(commandOutcome(command(['shell', 'test', '!', '-e', remote])));
    }
    const transferFailed = report.trials.at(-1)?.commandCompleted === false;
    if (transferFailed && report.guestBefore?.identity && !report.guestAfter?.identity && report.cleanup.absenceVerified) {
      report.guestAfterCleanup = sampleGuest();
      report.guestRecoveryComparison = compareTransferGuests(report.guestBefore, report.guestAfterCleanup);
    }
    rmSync(source, { recursive: true, force: true });
    report.finishedAt = new Date().toISOString();
    report.success = !failure && report.completed && report.cleanup.absenceVerified;
    save('result', report);
  }
  return report;
}
