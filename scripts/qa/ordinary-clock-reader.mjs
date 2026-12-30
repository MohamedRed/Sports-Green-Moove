import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { openSync, closeSync, writeFileSync } from 'node:fs';
import { isAbsolute, join } from 'node:path';
import { parseOrdinaryClockLine, summarizeOrdinaryClocks, clockLimits } from './ordinary-clock-records.mjs';

const [adb, serial, directory, runId] = process.argv.slice(2);
assert.equal(process.env.SGM_LOCAL_DISPOSABLE_EMULATOR, 'true');
assert.equal(process.env.SGM_FOCUSED_UI_CASE, 'full-matrix');
assert.match(serial ?? '', /^emulator-\d+$/);
assert(isAbsolute(directory ?? '')); assert.match(runId ?? '', /^[a-f0-9]{32}$/);
assert(typeof adb === 'string' && adb.length > 0 && typeof process.send === 'function');

let fd, reader, killTimer, deadline, buffer = '', inputBytes = 0, retainedBytes = 0;
let reason = null, failure = null, finished = false;
const rows = [];
const code = error => /^[A-Z0-9_]{1,40}$/.test(error?.code) ? error.code : 'CLOCK_CAPTURE_ERROR';
const send = message => {
  if (process.connected) { try { process.send({ ...message, runId }, () => {}); } catch {} }
};
function stop(value) {
  reason ??= value;
  if (!reader?.pid || reader.exitCode !== null || reader.signalCode !== null) return;
  reader.kill('SIGINT');
  killTimer ??= setTimeout(() => {
    if (reader.exitCode === null && reader.signalCode === null) reader.kill('SIGKILL');
  }, 1500);
}
function failed(value) { failure ??= value; stop('capture-error'); }
function line(value) {
  if (failure) return;
  let row;
  try {
    row = parseOrdinaryClockLine(value);
  } catch { return failed('INVALID_CLOCK_LINE'); }
  if (!row) return;
  const retainedLine = `I/SGMOrdinaryTiming( ${row.pid}): ${JSON.stringify(row.record)}\n`;
  const bytes = Buffer.byteLength(retainedLine);
  if (rows.length >= clockLimits.records || retainedBytes + bytes > clockLimits.retainedBytes)
    return failed('RETAINED_LIMIT');
  try { writeFileSync(fd, retainedLine); }
  catch (error) { return failed(code(error)); }
  retainedBytes += bytes; rows.push(row);
  if (row.record.event === 'limit-reached') stop('producer-limit');
}
function finish(exitCode, exitSignal) {
  if (finished) return; finished = true; clearTimeout(deadline); clearTimeout(killTimer);
  if (buffer.trim()) failure ??= 'PARTIAL_FINAL_LINE';
  if (fd !== undefined) closeSync(fd);
  const status = failure ? 'failed' : reason === 'parent-stopped' ? 'collected' :
    reason === 'producer-limit' ? 'capped' : 'interrupted';
  const summary = { runId, scope: 'read-only-clock-log-capture-not-suite-or-release-acceptance',
    status, stopReason: reason ?? 'reader-exited', errorCode: failure,
    inputBytes, retainedBytes, readerExitCode: exitCode, readerExitSignal: exitSignal,
    clocks: summarizeOrdinaryClocks(rows) };
  try {
    writeFileSync(join(directory, 'ordinary-clock-stream.json'), JSON.stringify(summary, null, 2) + '\n',
      { mode: 0o600, flag: 'wx' });
    send({ type: 'stopped', summary });
  } catch { send({ type: 'unavailable', errorCode: 'CLOCK_RECEIPT_WRITE_FAILED' }); }
  process.exitCode = status === 'failed' ? 1 : 0;
  if (process.connected) process.disconnect();
}
try {
  fd = openSync(join(directory, 'ordinary-clock-stream.log'), 'wx', 0o600);
  reader = spawn(adb, ['-s', serial, 'logcat', '-b', 'main', '-v', 'brief', 'SGMOrdinaryTiming:I', '*:S'],
    { stdio: ['ignore', 'pipe', 'ignore'] });
  reader.once('spawn', () => send({ type: 'ready' }));
  reader.stdout.on('data', chunk => {
    if (failure) return;
    inputBytes += chunk.length;
    if (inputBytes > clockLimits.inputBytes) return failed('INPUT_LIMIT');
    buffer += chunk.toString('utf8');
    let end;
    while ((end = buffer.indexOf('\n')) >= 0) {
      const value = buffer.slice(0, end).replace(/\r$/, ''); buffer = buffer.slice(end + 1); line(value);
      if (failure) { buffer = ''; return; }
    }
    if (Buffer.byteLength(buffer) > clockLimits.lineBytes) { buffer = ''; failed('LINE_LIMIT'); }
  });
  reader.once('error', error => { failure = code(error); });
  reader.once('close', finish);
  process.on('message', message => {
    if (message?.type === 'stop' && message.runId === runId) stop('parent-stopped');
  });
  process.once('disconnect', () => stop('parent-disconnected'));
  process.once('SIGINT', () => stop('parent-signal'));
  process.once('SIGTERM', () => stop('parent-signal'));
  deadline = setTimeout(() => stop('observer-deadline'), 20 * 60_000);
} catch (error) {
  failure = code(error); finish(null, null);
}
