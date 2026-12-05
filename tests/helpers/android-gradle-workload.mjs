import assert from 'node:assert/strict';

const jdk = {distribution: 'temurin', 'java-version': '21'};
const cache = {
  cache: 'gradle',
  'cache-dependency-path': 'android/**/*.gradle.kts\nandroid/**/gradle.properties\nandroid/**/gradle-wrapper.properties\n',
};
const originalJava = {uses: 'actions/setup-java@v5', with: jdk};
const configurations = {
  'android-native-ui': {
    original: {name: 'Set up JDK', ...originalJava},
    current: {
      name: 'Set up JDK and restore Android dependencies',
      uses: 'actions/setup-java@v6',
      with: {...jdk, ...cache, 'cache-jdk': false, 'cache-read-only': true},
    },
  },
  'focused-case': {
    original: originalJava,
    current: {...originalJava, with: {...jdk, ...cache}},
  },
};

export function withoutAndroidGradleDependencyCache(jobs, jobId) {
  const {original, current} = configurations[jobId];
  const copy = structuredClone(jobs);
  const steps = copy[jobId].steps;
  const index = steps.findIndex(step => current.name ? step.name === current.name : step.uses === current.uses);
  assert(index >= 0, 'The Android job must prepare Java before compilation');
  assert.deepEqual(steps[index], current);
  steps[index] = structuredClone(original);
  return copy;
}
