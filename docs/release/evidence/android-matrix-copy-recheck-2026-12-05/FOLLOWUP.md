# Android replay transfer failures repeat at two checkpoints

Two more hosted Android runs completed all 354 ordinary cases with 299 passes,
55 skips and zero failures. Component evidence collection also passed.
Each replay stopped during a required capture transfer at a checkpoint that
had failed in an earlier run.

| Source | Full job | Failed transfer |
| --- | --- | --- |
| `e7889460` | [145811332386](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47563944491/job/145811332386) | `confirmed-restart` |
| `b6b00822` | [145814680024](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47565017645/job/145814680024) | `trip-change-parent-confirmation` |

Comparing these archives with the [two earlier runs](README.md) produced the
same result in all four. The native instrumentation immediately preceding the
copy passed. The same host ADB process and listening socket were present before
and after the copy. The previously established peer connection disappeared.
The daemon recorded one additional transport read failure per copy.
The cause of the connection loss remains undetermined.

Both new runs recovered a cleanup copy and independently verified device
policy restoration. At host shutdown, the `b6b00822` observer saw the emulator
process disappear. The `e7889460` observer reached an unreaped process entry.
These observations were taken after the replay had already stopped.

All 11 focused Android cases at `e7889460` passed. The independent artifact
review verified their archive checksums, suite exit status and restored device
policy. The full replay and the physical Android tracking requirements remain
open. [Verified archive and comparison records](verified-repeated-transfer.json)

## Full workflow pass with the guest sampler present

The Native CI workflow at `aa1a2935` passed. The original main archive
verified 299 ordinary passes, 55 skips, zero failures, 40 connected replay
passes, all 17 primary captures, restored device policy and emulator exit.
GitHub records all 11 focused jobs as passed. This run did not emit a
failed-transfer guest sample. The later interruption at the same
confirmation checkpoint has its own [guest observation](guest-recovery-observation.md).
[Workflow](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47569799182) ·
[Main archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47569799182/artifacts/15955751289) ·
[Verification receipt](verified-aa1a-matrix.json)
