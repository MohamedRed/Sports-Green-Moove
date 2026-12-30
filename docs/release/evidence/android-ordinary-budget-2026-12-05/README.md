# Android full suite timing and CI budget

The ordinary Android command exhausted its 12-minute CI budget with 348 of 354
cases finished. The job passed component collection and the independent replay,
and remained failed. The original receipts and timing stream below come from
[Native CI at 171fa7f7](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47448704288/job/145444664082).
`selected-members.json` binds the retained members to the GitHub archive digest.

The timing recorder captured 697 consecutive callbacks from one process.
There were 348 matched pairs and one final start at 711,250 ms. The matched
pairs accounted for 708,135 ms, compared with 2,168 ms between cases. The
longest completed case took 26,140 ms. The transcript records 295 passing
outcomes, 53 explicit skips, and zero failed outcomes before the process ended
without a final JUnit result. The incomplete case's cause remains unknown.

The same Android source and ordinary runner completed the full 354-case inventory
in 544,244 ms in [the November 17 pass](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/43995277009/job/133759653893).
The same emulator build timed out later that day after 338 cases finished
in [the 159173d1 run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/44054083125/job/133938796426).
The newer emulator build also hit the limit after 290 cases finished in the
[November 22 run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/45065478296/job/137340540974).
Both incomplete runs followed the passing run's case order up to the cutoff.

The slowest retained rate, 290 completed cases in 720,003 ms, projects to about
879 seconds for all 354 cases. Case costs differ, so this is a sizing estimate.
The ordinary host command now has 1,080 seconds. The four-minute per-case
limit and 50-minute job limit still apply. The runner executes once and requires
the full discovered inventory, valid terminal outcomes, component evidence,
installation guards and the independent replay. The historical archive check
verifies the budget change at the exact host command.

The timing stream establishes cumulative test runtime in the captured job.
The revised budget still needs a complete CI result. Physical tracking, the
safety audit export and MVP release acceptance remain open.
