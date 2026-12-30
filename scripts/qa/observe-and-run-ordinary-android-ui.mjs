import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { constants } from 'node:os';
import { disposableAndroidShell } from './disposable-android-shell.mjs';
import { observeOrdinaryCommand } from './ordinary-clock-observer.mjs';

assert.equal(process.env.SGM_FOCUSED_UI_CASE, 'full-matrix');
const root = resolve(import.meta.dirname, '../..');
const device = disposableAndroidShell();
const controller = new AbortController();
const onInterrupt = () => controller.abort('SIGINT');
const onTerminate = () => controller.abort('SIGTERM');
process.once('SIGINT', onInterrupt); process.once('SIGTERM', onTerminate);
try {
  const result = await observeOrdinaryCommand({
    adb: process.env.ANDROID_HOME ? process.env.ANDROID_HOME + '/platform-tools/adb' : 'adb',
    serial: device.serial, directory: resolve(root, 'android/app/build/outputs/store-review-screenshots'),
    command: process.execPath, args: [resolve(root, 'scripts/qa/run-ordinary-android-ui.mjs')],
    cwd: root, signal: controller.signal,
  });
  if (result.observer?.status !== 'collected' || !result.observer?.clocks?.prefixConsistent)
    console.warn('::warning::Ordinary clock observation is incomplete; original test outcome is preserved.');
  process.exitCode = result.code ?? (result.signal ? 128 + constants.signals[result.signal] : 1);
} finally {
  process.removeListener('SIGINT', onInterrupt); process.removeListener('SIGTERM', onTerminate);
}
