import assert from 'node:assert/strict';

const name = 'Validate preinstalled full-matrix APKs and complete raw JUnit inventory';
const original = 'node --test tests/android-junit-transcript.test.mjs tests/android-matrix-preparation.test.mjs tests/manual-trip-components.test.mjs';

export function withoutOrdinaryClockChecks(jobs) {
  const copy = structuredClone(jobs), steps = copy['native-ui-coverage'].steps;
  const matches = steps.filter(step => step.name === name);
  assert.equal(matches.length, 1);
  assert.deepEqual(matches[0], {name, run: original + ' tests/ordinary-clock-stream.test.mjs'});
  matches[0].run = original;
  return copy;
}
