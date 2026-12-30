import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { waitForDisposableDevice } from './disposable-device-cleanup.mjs';
import { projectId } from './local-emulator-config.mjs';

const port = 'tcp:9000';

export function bindDatabaseReconnectPort(adb, serial, execute = execFileSync, env = process.env) {
  assert.equal(env.GCLOUD_PROJECT, projectId);
  assert.equal(env.FIREBASE_DATABASE_EMULATOR_HOST, '127.0.0.1:9000');
  waitForDisposableDevice(adb, serial, execute, env);
  const reverse = (...args) => execute(adb, ['-s', serial, 'reverse', ...args], { encoding: 'utf8', timeout: 15_000 });
  const destinations = () => reverse('--list').trim().split(/\r?\n/)
    .map(row => row.trim().split(/\s+/).slice(-2))
    .filter(([remote]) => remote === port)
    .map(([, local]) => local);
  assert.deepEqual(destinations(), [], 'The disposable device reconnect port is already in use');

  // The emulator advertises its host loopback in the WebSocket greeting.
  // Give that exact address a route to the owned server on reconnect.
  reverse('--no-rebind', port, port);
  try {
    assert.deepEqual(destinations(), [port], 'The database reconnect binding must be observed before the test');
  } catch (error) {
    try { reverse('--remove', port); }
    catch (cleanupError) { throw new AggregateError([error, cleanupError], 'Reconnect binding and cleanup failed'); }
    throw error;
  }
  return () => {
    assert.deepEqual(destinations(), [port], 'The database reconnect binding no longer matches this test');
    reverse('--remove', port);
    assert.deepEqual(destinations(), [], 'The database reconnect binding must be removed');
  };
}
