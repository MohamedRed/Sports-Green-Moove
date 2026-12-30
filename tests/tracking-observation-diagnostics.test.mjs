import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import test from 'node:test';
import {parseRideObservationTrace, summarizeRideObservationTrace, verifyDisconnectedRideTrace} from '../scripts/qa/ride-observation-trace-evidence.mjs';
import {validateTrackingDiagnosticScope, validateTrackingObservationDiagnostics} from '../scripts/qa/tracking-observation-diagnostics.mjs';
import {content} from '../partner-portal/content.mjs';
import {validateNativeStatus} from '../partner-portal/native-status-validation.mjs';
const directory = 'docs/release/evidence/tracking-observation-diagnostics-2026-10-25';
const record = {source: directory + '/summary.json', checksums: directory + '/artifact-sha256.json', checkedAt: '2026-10-25'};
const views = readdirSync(directory).filter(name => /^second-.*events\.txt$/.test(name))
  .map(name => readFileSync(directory + '/' + name, 'utf8'));
const rows = parseRideObservationTrace(views);
test('all original views reconstruct two complete disconnected listeners with four completed refreshes', () => {
  assert.equal(rows.length, 20);
  assert.deepEqual(verifyDisconnectedRideTrace(rows), {completedRefreshes: 4, listenerLifetimesMs: [470107, 135537],
    databaseConnectionEstablished: false, locationInvalidationsObserved: 0});
});
test('visible log fragments cannot prove absence of later events', () => {
  assert.throws(() => verifyDisconnectedRideTrace(parseRideObservationTrace([views[0]])));
  assert.throws(() => verifyDisconnectedRideTrace(rows.filter(row => row.observer !== 1 || row.sequence !== 9)));
});
test('overlapping views cannot disagree or accept payload strings', () => {
  assert.throws(() => parseRideObservationTrace([...views, views[0].replace('event=Opened', 'event=Opened token=secret')]));
  assert.throws(() => parseRideObservationTrace([...views, views[0].replace('connected=false', 'connected=true')]));
});
test('the reusable trace summary preserves the archived disconnected phone observations', () => {
  const {observers} = summarizeRideObservationTrace(rows);
  assert.deepEqual(observers.map(({connectionSamples}) => connectionSamples), [[false], [false]]);
  assert.deepEqual(observers.map(({completedRefreshes}) => completedRefreshes), [3, 1]);
  assert(observers.every(row => row.locationInvalidationsWhileConnected === 0));
});
test('a connected location callback is reported independently of callable refreshes and connection errors', () => {
  const events = ['Opened', 'Connected connected=false', 'FetchStarted', 'FetchCompleted',
    'LocationChanged', 'Connected connected=true', 'LocationChanged', 'ConnectionFailed', 'LocationChanged',
    'Closed', 'FetchCancelled'];
  const view = events.map((event, index) =>
    `row 12-05 12:00:00.001 I/SGM.RideObservation(300): observer=7 sequence=${index + 1} elapsedMs=${index} event=${event}`);
  const complete = parseRideObservationTrace([view.slice(0, 7).join('\n'), view.slice(5).join('\n')]);
  assert.deepEqual(summarizeRideObservationTrace(complete), {scope: 'android-ride-observation-trace', observers: [{
    observer: 7, lifetimeMs: 9, connectionSamples: [false, true], connectionErrors: 1,
    locationInvalidations: 3, locationInvalidationsWhileConnected: 1, completedRefreshes: 1,
  }]});
  assert.throws(() => summarizeRideObservationTrace(complete.filter(row => row.event !== 'Closed')), /through closure/);
  assert.throws(() => summarizeRideObservationTrace(complete.filter(row => row.sequence !== 6)), /sequence has a gap/);
  assert.throws(() => summarizeRideObservationTrace(complete.map(row => ({...row, pid: row.sequence < 3 ? 400 : row.pid}))), /one app process/);
});
for (const mutation of ['connected', 'location', 'unfinished', 'slow']) test('contradictory trace is rejected: ' + mutation, () => {
  const changed = structuredClone(rows);
  if (mutation === 'connected') changed.find(row => row.event === 'Connected').connected = true;
  if (mutation === 'location') changed.find(row => row.event === 'RideCached').event = 'LocationChanged';
  if (mutation === 'unfinished') changed.find(row => row.event === 'FetchCompleted').event = 'RideCached';
  if (mutation === 'slow') changed.find(row => row.event === 'FetchCompleted').elapsedMs += 10_000;
  assert.throws(() => verifyDisconnectedRideTrace(changed));
});
test('retained negative runs, supplemental isolation, units and failed CI are validated without release acceptance', () => {
  const result = validateTrackingObservationDiagnostics(process.cwd(), record);
  assert.equal(result.ci.mainAccepted, false);
  assert.deepEqual(content.flows.find(row => row.id === 'tracking-network').trackingNetworkDiagnostics, record);
  assert.equal(validateNativeStatus(process.cwd(), content.blockers).fullGatePassed, false);
});
for (const key of ['tracingEnabledInRelease', 'firstAttemptCompleted', 'secondNetworkCheckpointRunCompleted',
  'offlineBoundaryAccepted', 'overallFlowAccepted', 'transportRootCauseConfirmed', 'productionWrites', 'releaseScenariosAccepted'])
  test('diagnostics cannot promote incomplete scope: ' + key, () => {
    const report = JSON.parse(readFileSync(record.source));
    assert.throws(() => validateTrackingDiagnosticScope({...report, [key]: true}));
  });
