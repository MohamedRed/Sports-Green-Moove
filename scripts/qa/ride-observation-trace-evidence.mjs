import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';

const events = new Set(['Opened', 'Connected', 'ConnectionFailed', 'LocationChanged', 'LocationFailed',
  'RideCached', 'RideServer', 'RideFailed', 'FetchStarted', 'FetchCompleted', 'FetchCancelled', 'FetchFailed', 'Closed']);
export function parseRideObservationTrace(views) {
  const rows = new Map();
  for (const view of views) for (const line of view.split('\n').filter(line => line.trim())) {
    const match = /\brow (\d{2}-\d{2} [\d:.]+) I\/SGM\.RideObservation\((\d+)\): observer=(\d+) sequence=(\d+) elapsedMs=(\d+) event=(\w+)(?: connected=(true|false))?$/.exec(line);
    assert(match, 'Only complete, enum-only diagnostic rows are accepted');
    const [, time, pid, observer, sequence, elapsed, event, connected] = match;
    assert(events.has(event)); assert.equal(connected !== undefined, event === 'Connected');
    const row = {time, pid: Number(pid), observer: Number(observer), sequence: Number(sequence),
      elapsedMs: Number(elapsed), event, ...(connected === undefined ? {} : {connected: connected === 'true'})};
    const key = `${observer}:${sequence}`;
    if (rows.has(key)) assert.deepEqual(rows.get(key), row, 'Overlapping original views must agree');
    rows.set(key, row);
  }
  return [...rows.values()].sort((a, b) => a.observer - b.observer || a.sequence - b.sequence);
}

function completeObservers(rows) {
  assert.equal(new Set(rows.map(row => row.pid)).size, 1, 'Use trace rows from one app process');
  const grouped = Map.groupBy(rows, row => row.observer);
  for (const own of grouped.values()) {
    assert.equal(own[0].event, 'Opened', 'Retain each listener from its first event');
    assert.equal(own.filter(row => row.event === 'Opened').length, 1);
    assert.equal(own.filter(row => row.event === 'Closed').length, 1, 'Retain each listener through closure');
    for (const [index, row] of own.entries()) {
      assert.equal(row.sequence, index + 1, 'Trace sequence has a gap');
      if (index) assert(row.elapsedMs >= own[index - 1].elapsedMs, 'Trace time went backwards');
    }
  }
  return grouped;
}

export function summarizeRideObservationTrace(rows) {
  const observers = [];
  for (const [observer, own] of completeObservers(rows)) {
    const connectionSamples = [];
    let connected, connectionErrors = 0, locationInvalidations = 0, locationInvalidationsWhileConnected = 0;
    let completedRefreshes = 0, lifetimeMs;
    for (const row of own) {
      if (row.event === 'Closed') {
        lifetimeMs = row.elapsedMs;
        break;
      }
      if (row.event === 'Connected') {
        connected = row.connected;
        connectionSamples.push(connected);
      }
      if (row.event === 'ConnectionFailed') {
        connected = undefined;
        connectionErrors++;
      }
      if (row.event === 'LocationChanged') {
        locationInvalidations++;
        if (connected === true) locationInvalidationsWhileConnected++;
      }
      if (row.event === 'FetchCompleted') completedRefreshes++;
    }
    observers.push({observer, lifetimeMs, connectionSamples, connectionErrors, locationInvalidations,
      locationInvalidationsWhileConnected, completedRefreshes});
  }
  return {scope: 'android-ride-observation-trace', observers};
}

export function verifyDisconnectedRideTrace(rows) {
  const observers = completeObservers(rows);
  assert.deepEqual([...observers.keys()], [1, 2]);
  let completedRefreshes = 0;
  const listenerLifetimesMs = [];
  for (const own of observers.values()) {
    assert.equal(own.at(-1).event, 'Closed');
    let started;
    for (const row of own) {
      if (row.event === 'FetchStarted') {assert.equal(started, undefined); started = row.elapsedMs;}
      if (row.event === 'FetchCompleted') {
        assert(started !== undefined); assert(row.elapsedMs - started < 1_000); started = undefined; completedRefreshes++;
      }
    }
    assert.equal(started, undefined);
    assert.deepEqual(own.filter(row => row.event === 'Connected').map(row => row.connected), [false]);
    assert(!own.some(row => /Failed|Cancelled|LocationChanged/.test(row.event)));
    listenerLifetimesMs.push(own.at(-1).elapsedMs);
  }
  return {completedRefreshes, listenerLifetimesMs, databaseConnectionEstablished: false, locationInvalidationsObserved: 0};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  assert(files.length, 'Supply one or more text files containing only the selected App Live trace rows');
  const rows = parseRideObservationTrace(files.map(file => readFileSync(file, 'utf8')));
  console.log(JSON.stringify(summarizeRideObservationTrace(rows), null, 2));
}
