# Independent ordinary Android clock capture

Checked 4 December 2026. This is diagnostic preparation, not a repaired Android
gate or MVP release acceptance.

The original [6dcc Android run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/45065478296)
failed its ordinary instrumentation command at the unchanged 720,000 ms host
deadline. Its original receipt records `ETIMEDOUT`, `SIGTERM` and 720,003 ms.
Of 354 announced cases, 291 started and 290 ended: 237 zero outcomes, 53 explicit
skips, no observed failing outcome, and no final runner result. The last started
case is not proven to be hung. A later independent replay succeeded; that does
not complete or replace the failed ordinary suite. All eleven focused Android
jobs passed separately.

The selected original transcript and receipts are retained byte for byte (the
transcript uses lossless gzip). `selected-members.json` binds them to artifact
14772970327 and its verified GitHub archive digest. `baseline-summary.json` is
derived with the existing strict incomplete-transcript observer. No account
identities, credentials or phone captures are included.

The previous diagnostic reads only a shared logcat tail after failure. That
cannot retain a complete timing prefix. The candidate now runs a separate host
process to drain only `SGMOrdinaryTiming` before the original command starts.
It accepts the existing bounded schema, hashed case identity and callback clock;
unexpected content is rejected without retaining it. Its environment is
allowlisted and stderr discarded. Capture is bounded to 1,025 records, 512 KiB
retained data, 2 MiB input and twenty minutes. These are observation limits, not
changes to test deadlines. No buffer is cleared and no guest configuration is
changed by the reader.

The original runner and Java listener are unchanged. Every discovered case,
the twelve-minute command limit, four-minute per-case limit, output bound,
installation guards, result parsing and independent replay remain in place.
There is no retry, test selection change or renderer change. Diagnostic capture
failure is recorded separately and cannot turn an original failure into success.
Owned host process groups are cleaned up; this does not prove Android guest
instrumentation stopped.

New files in the existing private CI artifact are `ordinary-clock-stream.log`,
`ordinary-clock-stream.json` and `ordinary-clock-observation.json`. Trust callback
durations only for a contiguous sequence from one, one observed logcat PID and
consistent callback pairing. A callback is not a test result, a process-liveness
proof or a product-flow acceptance record.

Local verification passed 317 focused checks before an additional oversized-input
case and stronger cancellation synchronization were added. The final combined
workflow command passed 146 checks, including all seventeen clock-stream cases.
Actual device emission and cause analysis for this candidate remain pending CI.
Web Integration Smoke and Native CI run the same added checks. No production,
Terraform, billing, provider credentials or app UI changes are involved.

The first diagnostic commit, `171fa7f7`, also exposed an older host-DNS workflow
contract that rejected the additional validation command. The corrected contract
accepts only that exact added test argument before comparing every original job
and step with its archived workflow. Negative checks still reject altered test
commands, duplicate arguments, conditional skipping and ignored failures. All 48
combined DNS and clock checks pass locally. This contract correction does not
change the Android runner or explain its timeout.
