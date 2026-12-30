import { writeFileSync } from 'node:fs';
import { isAbsolute, resolve } from 'node:path';
import { compareTransferGuests, observeTransferGuest } from '../diagnostics/adb-transfer-guest.mjs';
import { EvidenceCollectionError } from './collect-local-ui-evidence.mjs';

const observedPhases = new Set(['trip-change-parent-confirmation', 'trip-change-schedule', 'confirmed-restart']);

export function createReplayTransferGuestObserver({ adb, serial, runId, evidenceDir, preinstalledMatrix },
  { platform = process.platform, env = process.env, observeGuest = observeTransferGuest } = {}) {
  const enabled = preinstalledMatrix && platform === 'linux' &&
    env.GITHUB_ACTIONS === 'true' && env.SGM_LOCAL_DISPOSABLE_EMULATOR === 'true' &&
    /^emulator-\d+$/.test(serial) && /^[a-f0-9]{32}$/.test(runId) &&
    isAbsolute(adb) && isAbsolute(evidenceDir);
  const before = new Map();

  function sample() {
    try {
      return observeGuest(adb, serial, undefined, { platform, env });
    } catch {
      return { completed: false, identity: null, observationError: 'unavailable' };
    }
  }

  return {
    beforeInstrumentation(phase) {
      if (enabled && observedPhases.has(phase)) before.set(phase, sample());
    },
    afterCleanup(failure, cleanup) {
      if (!(failure instanceof EvidenceCollectionError) || !before.has(failure.phase)) return;
      if (cleanup?.phase !== 'failure-cleanup' || cleanup.runId !== runId ||
        cleanup.serial !== serial || cleanup.status !== 0 || !cleanup.completed) return;

      const baseline = before.get(failure.phase);
      before.delete(failure.phase);
      const after = sample();
      const report = {
        scope: 'sampled-guest-identity-before-instrumentation-and-after-copy-cleanup',
        runId,
        phase: failure.phase,
        primaryCopyStatus: failure.status,
        cleanupCopyStatus: cleanup.status,
        beforeInstrumentation: baseline,
        afterCleanupCopy: after,
        comparison: compareTransferGuests(baseline, after),
      };
      try {
        writeFileSync(resolve(evidenceDir, `adb-guest-recovery-${failure.phase}.json`),
          `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
      } catch {
        console.warn('Could not retain the emulator guest identity comparison.');
      }
    },
  };
}
