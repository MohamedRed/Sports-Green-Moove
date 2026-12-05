import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { parseDocument } from 'yaml';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { observeIncompleteOrdinaryTranscript } from '../scripts/qa/ordinary-cutoff-observation.mjs';
import { androidJUnitXml, parseAndroidJUnitTranscript } from '../scripts/qa/android-junit-transcript.mjs';
import { parseOrdinaryClockLine, summarizeOrdinaryClocks, clockScope, clockLimits } from '../scripts/qa/ordinary-clock-records.mjs';
import { observeOrdinaryCommand } from '../scripts/qa/ordinary-clock-observer.mjs';

const hash = 'a'.repeat(64);
function entry(sequence, event, elapsedMs = sequence * 10, pid = 123, identity = hash) {
  return { pid, record: { schemaVersion: 1, scope: clockScope, sequence, event, elapsedMs, caseSha256: identity } };
}
const raw = row => 'I/SGMOrdinaryTiming( ' + row.pid + '): ' + JSON.stringify(row.record);

test('only bounded, hashed timing callbacks are accepted; log headers contain no case evidence', () => {
  assert.equal(parseOrdinaryClockLine('--------- beginning of main'), null);
  for (const event of ['started', 'finished', 'ignored']) {
    const row = entry(1, event); assert.deepEqual(parseOrdinaryClockLine(raw(row)), row);
  }
  assert.deepEqual(parseOrdinaryClockLine(raw(entry(1025, 'limit-reached'))), entry(1025, 'limit-reached'));
  for (const line of ['PRIVATE_CONTENT', 'I/OtherTag( 123): {}', 'I/SGMOrdinaryTiming( 123): {bad',
    raw({ ...entry(1, 'started'), record: { ...entry(1, 'started').record, password: 'PRIVATE_CONTENT' } }),
    raw(entry(1025, 'started')), raw(entry(10, 'limit-reached')), raw(entry(1, 'passed')),
    raw(entry(1, 'started', -1)), raw(entry(1, 'started', 0, 0)),
    raw(entry(1, 'started', 0, 123, 'PRIVATE_CONTENT')), 'x'.repeat(clockLimits.lineBytes + 1)]) {
    assert.throws(() => parseOrdinaryClockLine(line));
  }
});

test('a consistent prefix measures callbacks without classifying tests or guest liveness', () => {
  const result = summarizeOrdinaryClocks([entry(1, 'started', 5), entry(2, 'finished', 35),
    entry(3, 'ignored', 40), entry(4, 'started', 80, 123, 'b'.repeat(64))]);
  assert.equal(result.prefixConsistent, true); assert.equal(result.completedClocks, 1);
  assert.equal(result.longestObservedClocks[0].elapsedMs, 30);
  assert.equal(result.ignoredCallbacks, 1); assert.equal(result.unfinishedClock.startedElapsedMs, 80);
  for (const key of ['testResultsProven', 'guestProcessStoppedProven', 'flowVerified']) assert.equal(result[key], false);
});

for (const [label, rows] of [
  ['missing prefix', [entry(580, 'finished')]],
  ['sequence gap', [entry(1, 'started'), entry(3, 'finished')]],
  ['multiple processes', [entry(1, 'started'), entry(2, 'finished', 30, 124)]],
  ['overlapping starts', [entry(1, 'started'), entry(2, 'started')]],
  ['mismatched identity', [entry(1, 'started'), entry(2, 'finished', 30, 123, 'b'.repeat(64))]],
  ['clock reversal', [entry(1, 'started', 50), entry(2, 'finished', 10)]],
]) test(label + ' cannot produce trusted callback durations', () => {
  const result = summarizeOrdinaryClocks(rows);
  assert.equal(result.prefixConsistent, false); assert.equal(result.completedClocks, null);
  assert.deepEqual(result.longestObservedClocks, []); assert.equal(result.flowVerified, false);
});

function fixture(t, { status = 0, invalid = false, oversized = false, missingReader = false, hangingOriginal = false,
  stubbornReader = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'sgm-clock-process-test-')), directory = join(root, 'output');
  mkdirSync(directory); t.after(() => rmSync(root, { recursive: true, force: true }));
  const ready = join(root, 'producer-ready'), pidFile = join(root, 'reader-pid'), calls = join(root, 'ordinary-calls');
  const source = [
    '#!/usr/bin/env node',
    "const fs = require('node:fs');",
    'const config = ' + JSON.stringify({ ready, pidFile, invalid, oversized, stubbornReader }) + ';',
    "if (process.env.PRIVATE_ENV_SECRET !== undefined) process.exit(92);",
    "fs.writeFileSync(config.pidFile, String(process.pid));",
    "const rows = []; for (let i = 1; i <= 708; i++) rows.push('I/SGMOrdinaryTiming( 321): ' + JSON.stringify({schemaVersion:1, scope:" +
      JSON.stringify(clockScope) + ", sequence:i,event:i%2?'started':'finished',elapsedMs:i*10,caseSha256:'a'.repeat(64)}));",
    "rows[0] = rows[0].replace('{', '{\"caseSha256\":\"PRIVATE_TEST_VALUE\",');",
    "const output = config.oversized ? 'PRIVATE_TEST_VALUE'.repeat(200) : config.invalid ? 'I/SGMOrdinaryTiming( 321): {\"password\":\"PRIVATE_TEST_VALUE\"}\\n' : rows.join('\\n')+'\\n';",
    "process.stderr.write('PRIVATE_TEST_VALUE');",
    "process.stdout.write(output, () => fs.writeFileSync(config.ready, 'ready'));",
    "process.on('SIGINT', () => { if (!config.stubbornReader) process.exit(0); });",
    'setInterval(() => {}, 1000);',
  ].join('\n');
  const adb = join(root, 'fake-adb'); writeFileSync(adb, source, { mode: 0o700 });
  const original = join(root, 'ordinary.mjs');
  writeFileSync(original, [
    "import fs from 'node:fs'; import {spawnSync} from 'node:child_process';",
    'fs.appendFileSync(' + JSON.stringify(calls) + ", 'called\\n');",
    'const until=Date.now()+4000; while(!fs.existsSync(' + JSON.stringify(missingReader || invalid || oversized ?
      join(directory, 'ordinary-clock-stream.json') : ready) +
      ")){ if(Date.now()>until)process.exit(91); await new Promise(r=>setTimeout(r,10)); }",
    hangingOriginal ? 'setInterval(()=>{},1000);' :
      "spawnSync(process.execPath,['-e','setTimeout(()=>{},300)']); process.exit(" + status + ');',
  ].join('\n'));
  const controller = new AbortController();
  return { root, directory, calls, pidFile, ready, controller, run: () => observeOrdinaryCommand({
    adb: missingReader ? join(root, 'missing-adb') : adb, serial: 'emulator-5554', directory,
    command: process.execPath, args: [original], cwd: root, signal: controller.signal,
    env: { ...process.env, PRIVATE_ENV_SECRET: 'PRIVATE_TEST_VALUE',
      SGM_LOCAL_DISPOSABLE_EMULATOR: 'true', SGM_FOCUSED_UI_CASE: 'full-matrix' },
  }) };
}
function requireReaderGone(path) {
  if (!existsSync(path)) return;
  const pid = Number(readFileSync(path, 'utf8'));
  assert.throws(() => process.kill(pid, 0), error => error.code === 'ESRCH');
}

for (const status of [0, 7]) test('independent reader retains early and late events while original command blocks; exit ' + status,
  { timeout: 10000 }, async t => {
    const f = fixture(t, {status}), result = await f.run();
    assert.equal(result.code, status); assert.equal(result.ownedHostGroupsExited, true);
    assert.equal(result.observer.status, 'collected');
    assert.equal(result.observer.clocks.recordCount, 708);
    assert.equal(result.observer.clocks.completedClocks, 354);
    assert.equal(result.observer.clocks.prefixConsistent, true);
    const retained = readFileSync(join(f.directory, 'ordinary-clock-stream.log'), 'utf8').trim().split('\n');
    assert(!retained.some(line => line.includes('PRIVATE_TEST_VALUE')));
    assert.equal(parseOrdinaryClockLine(retained[0]).record.sequence, 1);
    assert.equal(parseOrdinaryClockLine(retained.at(-1)).record.sequence, 708);
    assert.equal(readFileSync(f.calls, 'utf8'), 'called\n');
    const receipt = JSON.parse(readFileSync(join(f.directory, 'ordinary-clock-observation.json')));
    assert.equal(receipt.originalCommandExit.code, status); assert.equal(receipt.originalGateReplaced, false);
    assert.equal(receipt.releaseAccepted, false); requireReaderGone(f.pidFile);
  });

for (const kind of ['invalid', 'oversized', 'missingReader']) test(kind + ' observation remains explicit and cannot replace the original gate',
  { timeout: 10000 }, async t => {
    const f = fixture(t, {[kind]: true}), result = await f.run();
    assert.equal(result.code, 0); assert.equal(result.observer.status, 'failed');
    assert.equal(result.observer.clocks.recordCount, 0); assert.equal(result.ownedHostGroupsExited, true);
    const files = ['ordinary-clock-stream.log', 'ordinary-clock-stream.json', 'ordinary-clock-observation.json'];
    for (const file of files) assert(!readFileSync(join(f.directory, file), 'utf8').includes('PRIVATE_TEST_VALUE'));
    assert.equal(readFileSync(f.calls, 'utf8'), 'called\n'); requireReaderGone(f.pidFile);
  });

test('a stubborn owned reader is terminated without changing the original failure', {timeout: 10000}, async t => {
  const f = fixture(t, {status: 9, stubbornReader: true}), result = await f.run();
  assert.equal(result.code, 9); assert.equal(result.ownedHostGroupsExited, true);
  requireReaderGone(f.pidFile);
});

test('cancellation stops the owned original command and reader groups', {timeout: 10000}, async t => {
  const f = fixture(t, {hangingOriginal: true}), running = f.run();
  const until = Date.now() + 4000;
  while (!existsSync(f.calls) || !existsSync(f.ready)) { assert(Date.now() < until); await delay(10); }
  f.controller.abort('SIGTERM'); const result = await running;
  assert.equal(result.signal, 'SIGTERM'); assert.equal(result.ownedHostGroupsExited, true);
  requireReaderGone(f.pidFile);
});

test('workflow coverage and original instrumentation contract stay intact', () => {
  const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const original = read('scripts/qa/run-ordinary-android-ui.mjs');
  assert(original.includes('timeout: 18 * 60_000, maxBuffer: 16 * 1024 * 1024'));
  assert(original.includes("'-e', 'timeout_msec', '240000'"));
  assert(original.includes('report.passed > 0 && report.failed === 0'));
  const shell = read('scripts/run-android-ui-tests-and-collect-screenshots.sh');
  assert.equal(shell.match(/node "\$repo_root\/scripts\/qa\/observe-and-run-ordinary-android-ui.mjs"/g).length, 1);
  for (const file of ['native-ci.yml', 'web-integration-smoke.yml']) {
    const workflow = parseDocument(read('.github/workflows/' + file)).toJSON();
    if (file === 'native-ci.yml') assert.equal(workflow.jobs['android-native-ui']['timeout-minutes'], 50);
    for (const event of ['push', 'pull_request'])
      assert(workflow.on[event].paths.includes('tests/ordinary-clock-stream.test.mjs'));
    assert(Object.values(workflow.jobs).some(job => (job.steps ?? []).some(step =>
      step.run?.includes('node --test tests/android-junit-transcript.test.mjs') &&
      step.run?.includes('tests/ordinary-clock-stream.test.mjs'))));
  }
});

test('the retained hosted timeout accounts for elapsed time with consecutive matched callbacks', () => {
  const root = new URL('../docs/release/evidence/android-ordinary-budget-2026-12-05/', import.meta.url);
  const read = file => readFileSync(new URL(file, root));
  const selected = JSON.parse(read('selected-members.json'));
  assert.equal(selected.artifactId, 15904275108);
  for (const row of selected.members) {
    const retained = read(row.file);
    const original = row.encoding === 'gzip' ? gunzipSync(retained) : retained;
    assert.equal(original.length, row.originalBytes);
    assert.equal(createHash('sha256').update(retained).digest('hex'), row.retainedSha256);
    assert.equal(createHash('sha256').update(original).digest('hex'), row.originalSha256);
  }
  const callbacks = gunzipSync(read('ordinary-clock-stream.log.gz')).toString()
    .split('\n').filter(Boolean).map(parseOrdinaryClockLine);
  const summary = summarizeOrdinaryClocks(callbacks);
  const receipt = JSON.parse(read('ordinary-clock-stream.json'));
  assert.equal(receipt.status, 'collected');
  assert.deepEqual(summary, receipt.clocks);
  assert.equal(summary.prefixConsistent, true);
  assert.equal(summary.recordCount, 697);
  assert.equal(summary.completedClocks, 348);
  let caseMs = 0, gapMs = 0;
  for (let i = 0; i < callbacks.length - 1; i += 2) {
    const [start, finish, next] = callbacks.slice(i, i + 3).map(row => row.record);
    caseMs += finish.elapsedMs - start.elapsedMs;
    gapMs += next.elapsedMs - finish.elapsedMs;
  }
  assert.equal(caseMs, 708135);
  assert.equal(gapMs, 2168);
  const transcript = gunzipSync(read('ordinary-instrumentation.txt.gz')).toString();
  const ordinary = observeIncompleteOrdinaryTranscript(transcript);
  assert.equal(ordinary.announcedCases, 354);
  assert.equal(ordinary.endedCases, summary.completedClocks);
  assert.deepEqual(JSON.parse(read('ordinary-process.json')), {
    scope: 'single-ordinary-instrumentation-command-not-flow-proof',
    status: null, signal: 'SIGTERM', errorCode: 'ETIMEDOUT', elapsedMs: 720005, stderr: '',
  });
  assert.equal(ordinary.completeRunnerResultObserved, false);
  assert.deepEqual(JSON.parse(read('native-suite-status.json')), {
    scope: 'native-suite-exit-status-not-flow-verification',
    ordinaryTests: 1, componentEvidence: 0, localReplay: 0,
  });
});

test('the retained full pass completes the ordinary inventory and independent replay within the corrected budget', () => {
  const base = new URL('../docs/release/evidence/android-full-gate-c589695d-2026-12-05/', import.meta.url);
  const read = file => readFileSync(new URL(file, base));
  const json = file => JSON.parse(read(file));
  for (const item of json('selected-members.json').retained) {
    const retained = read(item.file);
    const original = item.encoding === 'gzip' ? gunzipSync(retained) : retained;
    assert.equal(original.length, item.originalBytes);
    assert.equal(createHash('sha256').update(original).digest('hex'), item.originalSha256);
    assert.equal(createHash('sha256').update(retained).digest('hex'), item.retainedSha256);
  }
  const ordinary = parseAndroidJUnitTranscript(gunzipSync(read('ordinary-instrumentation.txt.gz')).toString());
  assert.deepEqual([ordinary.caseCount, ordinary.passed, ordinary.skipped, ordinary.failed], [354, 299, 55, 0]);
  assert.equal(gunzipSync(read('TEST-guarded-components.xml.gz')).toString(), androidJUnitXml(ordinary));
  const process = json('ordinary-process.json');
  assert.deepEqual([process.status, process.signal, process.errorCode], [0, null, null]);
  assert(process.elapsedMs > 720_000 && process.elapsedMs < 1_080_000);
  const suite = json('native-suite-status.json');
  assert.deepEqual([suite.ordinaryTests, suite.componentEvidence, suite.localReplay], [0, 0, 0]);
  const report = json('summary.json'), run = json('native-run.json'), artifact = json('artifact-source.json');
  assert.equal(run.conclusion, 'success');
  assert.equal(run.jobs.find(job => job.databaseId === report.jobId).conclusion, 'success');
  assert.equal(report.sourceCommit, artifact.workflow_run.head_sha);
  assert.equal(run.headSha, report.sourceCommit);
  assert.equal(report.runId, run.databaseId);
  assert.equal(report.artifactId, artifact.id);
  assert.deepEqual([report.replayGroups, report.replayCases, report.verifiedCopies, report.focusedPassed], [37, 40, 17, 11]);
  assert.equal(json('disposable-store-restore.json').verified, true);
  assert.equal(json('complete.json').targetExitObserved, true);
  for (const key of ['physicalTrackingAccepted', 'safetyAuditAccepted', 'releaseAccepted']) assert.equal(report[key], false);
});

test('original source-bound timeout remains incomplete despite the separate successful replay', () => {
  const root = new URL('../docs/release/evidence/android-clock-observer-2026-12-04/', import.meta.url);
  const json = file => JSON.parse(readFileSync(new URL(file, root)));
  const selected = json('selected-members.json');
  assert.equal(selected.artifactId, 14772970327);
  for (const row of selected.members) {
    const retained = readFileSync(new URL(row.file, root));
    const original = row.encoding === 'gzip' ? gunzipSync(retained) : retained;
    assert.equal(original.length, row.originalBytes);
    for (const [bytes, hash] of [[retained, row.retainedSha256], [original, row.originalSha256]])
      assert.equal(createHash('sha256').update(bytes).digest('hex'), hash);
  }
  const summary = json('baseline-summary.json');
  const transcript = gunzipSync(readFileSync(new URL('ordinary-instrumentation.txt.gz', root))).toString();
  assert.deepEqual(observeIncompleteOrdinaryTranscript(transcript), summary.ordinaryObservation);
  assert.equal(summary.ordinaryObservation.completeRunnerResultObserved, false);
  assert.equal(json('ordinary-process.json').errorCode, 'ETIMEDOUT');
  assert.deepEqual(json('native-suite-status.json'), {scope: 'native-suite-exit-status-not-flow-verification',
    ordinaryTests: 1, componentEvidence: 0, localReplay: 0});
  for (const key of ['fullMatrixPassed', 'rootCauseConfirmed', 'physicalDeviceAccepted', 'releaseAccepted'])
    assert.equal(summary[key], false);
});

test('the second complete Android run retains the cache receipt and the actual shutdown observation', () => {
  const root = new URL('../docs/release/evidence/android-full-gate-896060f3-2026-12-05/', import.meta.url);
  const read = file => readFileSync(new URL(file, root));
  const json = file => JSON.parse(read(file));
  const report = json('summary.json');
  const run = json('native-run.json');
  const archive = json('artifact-source.json');
  assert.equal(report.sourceCommit, run.headSha);
  assert.equal(report.sourceCommit, archive.workflow_run.head_sha);
  assert.equal(report.runId, run.databaseId);
  assert.equal(report.artifactId, archive.id);
  assert.equal(run.conclusion, 'success');
  assert.equal(run.jobs.find(job => job.databaseId === report.jobId).conclusion, 'success');
  for (const item of json('selected-members.json').retained) {
    const bytes = read(item.file);
    const original = item.encoding === 'gzip' ? gunzipSync(bytes) : bytes;
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.retainedSha256);
    assert.equal(createHash('sha256').update(original).digest('hex'), item.originalSha256);
  }
  const ordinary = parseAndroidJUnitTranscript(gunzipSync(read('ordinary-instrumentation.txt.gz')).toString());
  assert.deepEqual([ordinary.caseCount, ordinary.passed, ordinary.skipped, ordinary.failed], [354, 299, 55, 0]);
  assert.equal(gunzipSync(read('TEST-guarded-components.xml.gz')).toString(), androidJUnitXml(ordinary));
  assert.match(read('build-excerpts.txt').toString(), /Cache restored from key: setup-java-Linux-x64-gradle-/);
  assert.match(read('build-excerpts.txt').toString(), /Cache saving is skipped because cache-read-only is enabled/);
  assert.deepEqual([report.replayGroups, report.replayCases, report.verifiedPrimaryTransfers, report.focusedPassed], [37, 40, 17, 11]);
  assert.equal(json('disposable-store-restore.json').verified, true);
  assert.deepEqual([json('complete.json').finalState, json('complete.json').targetExitObserved], ['zombie', false]);
  assert.equal(report.releaseAccepted, false);
});
