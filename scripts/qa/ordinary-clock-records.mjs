import assert from 'node:assert/strict';

export const clockScope = 'ordinary-case-clock-observation-not-result-or-cause-proof';
export const clockLimits = Object.freeze({ lineBytes: 1024, inputBytes: 2 * 1024 * 1024,
  retainedBytes: 512 * 1024, records: 1025 });
const keys = ['caseSha256', 'elapsedMs', 'event', 'schemaVersion', 'scope', 'sequence'];

export function parseOrdinaryClockLine(line) {
  assert(typeof line === 'string' && Buffer.byteLength(line) <= clockLimits.lineBytes);
  if (!line || /^--------- beginning of (main|system|crash)$/.test(line)) return null;
  const match = /^I\/SGMOrdinaryTiming\s*\(\s*([1-9]\d{0,9})\)\s*:\s*(\{.*\})$/.exec(line);
  assert(match, 'Unexpected ordinary clock log format');
  const pid = Number(match[1]), record = JSON.parse(match[2]);
  assert(pid <= 2_147_483_647);
  assert.deepEqual(Object.keys(record).sort(), keys);
  assert.equal(record.schemaVersion, 1); assert.equal(record.scope, clockScope);
  assert(Number.isSafeInteger(record.sequence) && record.sequence > 0 && record.sequence <= clockLimits.records);
  assert(Number.isSafeInteger(record.elapsedMs) && record.elapsedMs >= 0 && record.elapsedMs <= 86_400_000);
  assert.match(record.caseSha256, /^[a-f0-9]{64}$/);
  assert(['started', 'finished', 'ignored', 'limit-reached'].includes(record.event));
  assert(record.event === 'limit-reached' ? record.sequence === 1025 : record.sequence <= 1024);
  return { pid, record };
}

export function summarizeOrdinaryClocks(rows) {
  assert(Array.isArray(rows) && rows.length <= clockLimits.records);
  const issues = new Set(), completed = [], pids = new Set();
  let pending = null, elapsed = -1, ignored = 0, capped = false;
  rows.forEach(({pid, record}, index) => {
    pids.add(pid);
    if (record.sequence !== index + 1) issues.add('sequence-not-contiguous-from-one');
    if (record.elapsedMs < elapsed) issues.add('clock-not-monotonic');
    elapsed = record.elapsedMs;
    if (record.event === 'started') {
      if (pending) issues.add('overlapping-starts');
      pending = { caseSha256: record.caseSha256, startedElapsedMs: record.elapsedMs };
    } else if (record.event === 'finished') {
      if (!pending || pending.caseSha256 !== record.caseSha256) issues.add('unmatched-finish');
      else completed.push({ caseSha256: record.caseSha256,
        elapsedMs: record.elapsedMs - pending.startedElapsedMs });
      pending = null;
    } else if (record.event === 'ignored') {
      if (pending) issues.add('ignored-during-open-clock');
      ignored++;
    } else capped = true;
  });
  if (pids.size > 1) issues.add('multiple-observed-processes');
  const consistent = rows.length > 0 && issues.size === 0;
  return { scope: 'bounded-log-tag-clock-prefix-not-test-results-or-process-identity-proof',
    recordCount: rows.length, observedLogcatPids: [...pids], prefixConsistent: consistent,
    issues: [...issues], completedClocks: consistent ? completed.length : null,
    ignoredCallbacks: consistent ? ignored : null, lastElapsedMs: rows.at(-1)?.record.elapsedMs ?? null,
    longestObservedClocks: consistent ? completed.sort((a, b) => b.elapsedMs - a.elapsedMs).slice(0, 10) : [],
    unfinishedClock: consistent ? pending : null, producerLimitObserved: capped,
    testResultsProven: false, guestProcessStoppedProven: false, flowVerified: false };
}
