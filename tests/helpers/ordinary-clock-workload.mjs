import assert from 'node:assert/strict';

const name = 'Validate preinstalled full-matrix APKs and complete raw JUnit inventory';
const original = 'node --test tests/android-junit-transcript.test.mjs tests/android-matrix-preparation.test.mjs tests/manual-trip-components.test.mjs';

export function withoutOrdinaryClockChecks(jobs) {
  const copy = structuredClone(jobs);
  copy['native-ui-coverage'].steps = withoutOrdinaryClockCheckArgument(copy['native-ui-coverage'].steps);
  return copy;
}

export function withoutOrdinaryClockCheckArgument(steps) {
  const matches = steps.filter(step => step.name === name);
  assert.equal(matches.length, 1);
  assert.deepEqual(matches[0], {name, run: original + ' tests/ordinary-clock-stream.test.mjs'});
  return steps.map(step => step === matches[0] ? {...step, run: original} : step);
}

export function withoutOrdinaryClockLauncher(script) {
  const launcher = 'node "$repo_root/scripts/qa/observe-and-run-ordinary-android-ui.mjs"\n';
  assert.equal(script.split(launcher).length, 2);
  return script.replace(launcher, 'node "$repo_root/scripts/qa/run-ordinary-android-ui.mjs"\n');
}
