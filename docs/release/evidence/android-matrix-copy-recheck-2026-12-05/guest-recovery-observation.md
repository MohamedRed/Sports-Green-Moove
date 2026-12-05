# Android capture transfer interruption with stable sampled guest identity

The main job at `1a3f8dd6` completed 299 ordinary cases with 55 skips and
zero failures. The Android case for the parent's trip-change confirmation
passed. Its required capture transfer returned status 1 and the replay
stopped. The cleanup transfer succeeded and restored device policy was
verified independently. The later host watcher reached an unreaped
emulator process entry.

The emulator boot ID hash, ADB daemon PID and daemon start ticks matched
in the samples before instrumentation and after the successful cleanup
copy. The host recorded a transport write failure, an offline transition
and newly started read and write threads. The samples establish that the
same boot and daemon were observed at both endpoints. The trigger for the
transport interruption remains undetermined.

[Main job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47570900698/job/145833229035) ·
[Original artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47570900698/artifacts/15955640184) ·
[Verification receipt](verified-guest-recovery.json)
