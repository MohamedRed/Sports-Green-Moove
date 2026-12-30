import assert from 'node:assert/strict';
import { fork, spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const readerPath = fileURLToPath(new URL('./ordinary-clock-reader.mjs', import.meta.url));
function exitOf(child) {
  const state = { closed: false, result: null };
  let errorCode = null;
  state.promise = new Promise(resolve => {
    child.once('error', error => { errorCode = /^[A-Z0-9_]{1,40}$/.test(error.code) ? error.code : 'SPAWN_ERROR'; });
    child.once('close', (code, signal) => {
      state.closed = true; state.result = { code, signal, errorCode }; resolve(state.result);
    });
  });
  return state;
}
function alive(pid) {
  if (!pid) return false;
  try { process.kill(-pid, 0); return true; }
  catch (error) { if (error.code === 'ESRCH') return false; throw error; }
}
function killGroup(pid, signal) {
  if (!pid) return;
  try { process.kill(-pid, signal); }
  catch (error) { if (error.code !== 'ESRCH') throw error; }
}
async function waitForExit(state, ms) {
  if (state.closed) return true;
  let timer;
  try { return await Promise.race([state.promise.then(() => true),
    new Promise(resolve => { timer = setTimeout(() => resolve(false), ms); })]); }
  finally { clearTimeout(timer); }
}
async function stopGroup(child, state) {
  if (!await waitForExit(state, 2000)) {
    killGroup(child.pid, 'SIGTERM');
    if (!await waitForExit(state, 2000)) {
      killGroup(child.pid, 'SIGKILL');
      assert(await waitForExit(state, 2000), 'Owned clock process did not exit');
    }
  }
  if (alive(child.pid)) killGroup(child.pid, 'SIGTERM');
  const deadline = Date.now() + 2000;
  while (alive(child.pid)) {
    assert(Date.now() < deadline, 'Owned clock process descendants remain; cleanup is unverified');
    await delay(25);
  }
}

export async function observeOrdinaryCommand({ adb, serial, directory, command, args = [],
  cwd, env = process.env, signal = new AbortController().signal }) {
  assert(['darwin', 'linux'].includes(process.platform));
  assert.equal(env.SGM_LOCAL_DISPOSABLE_EMULATOR, 'true');
  assert.equal(env.SGM_FOCUSED_UI_CASE, 'full-matrix');
  assert.match(serial, /^emulator-\d+$/);
  assert(isAbsolute(directory) && isAbsolute(command));
  assert(signal instanceof AbortSignal);
  mkdirSync(directory, { recursive: true });
  const runId = randomBytes(16).toString('hex');
  const readerKeys = ['PATH', 'HOME', 'TMPDIR', 'TMP', 'TEMP', 'LANG', 'LC_ALL',
    'ANDROID_HOME', 'ANDROID_SDK_ROOT', 'ANDROID_USER_HOME', 'ADB_SERVER_SOCKET',
    'SGM_LOCAL_DISPOSABLE_EMULATOR', 'SGM_FOCUSED_UI_CASE'];
  const readerEnv = Object.fromEntries(readerKeys.filter(key => env[key] !== undefined).map(key => [key, env[key]]));
  const reader = fork(readerPath, [adb, serial, directory, runId],
    { cwd, env: readerEnv, execArgv: [], detached: true, stdio: ['ignore', 'ignore', 'ignore', 'ipc'] });
  const readerExit = exitOf(reader);
  let resolveReady, startupTimer, stopTimer, observer = null, original, originalExit, interruption = null;
  const ready = new Promise(resolve => {
    resolveReady = resolve;
    startupTimer = setTimeout(() => resolve(false), 5000);
  });
  reader.on('message', message => {
    if (message?.runId !== runId) return;
    if (message.type === 'ready') resolveReady(true);
    if (message.type === 'stopped') observer = message.summary;
    if (message.type === 'unavailable') resolveReady(false);
  });
  readerExit.promise.then(() => resolveReady(false));
  const interrupt = () => {
    interruption = signal.reason === 'SIGINT' ? 'SIGINT' : 'SIGTERM';
    if (original && !originalExit.closed) {
      killGroup(original.pid, interruption);
      stopTimer ??= setTimeout(() => {
        if (!originalExit.closed) killGroup(original.pid, 'SIGKILL');
      }, 5000);
    }
  };
  signal.addEventListener('abort', interrupt, { once: true });
  let result = { code: null, signal: null, errorCode: null }, readyObserved = false, cleanupVerified = false;
  try {
    readyObserved = await ready; clearTimeout(startupTimer);
    if (!readyObserved) {
      if (reader.connected) { try { reader.send({ type: 'stop', runId }, () => {}); } catch {} }
      await stopGroup(reader, readerExit);
    }
    if (signal.aborted) {
      interrupt(); result.signal = interruption;
    } else {
      original = spawn(command, args, { cwd, env, detached: true, stdio: 'inherit' });
      originalExit = exitOf(original);
      if (signal.aborted) interrupt();
      result = await originalExit.promise;
    }
  } finally {
    clearTimeout(startupTimer); clearTimeout(stopTimer); signal.removeEventListener('abort', interrupt);
    if (original) await stopGroup(original, originalExit);
    if (reader.connected) { try { reader.send({ type: 'stop', runId }, () => {}); } catch {} }
    await stopGroup(reader, readerExit); cleanupVerified = true;
    writeFileSync(join(directory, 'ordinary-clock-observation.json'), JSON.stringify({
      runId, scope: 'host-side-clock-observer-lifecycle-not-original-test-or-guest-process-proof',
      readyObserved, observer, originalCommandExit: result,
      ownedHostGroupsExited: cleanupVerified, originalGateReplaced: false,
      testResultsProven: false, releaseAccepted: false,
    }, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
  }
  return { ...result, observer, ownedHostGroupsExited: cleanupVerified };
}
