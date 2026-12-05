# Android replay and focused network rechecks

The [full Android job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47460287991/job/145483877701)
at `e1f114ec` completed the 354 ordinary cases in 1,050,619 ms, with 299 passes,
55 skips and zero failures. Its replay stopped when the primary copy for
trip-change inputs failed. Three immediate diagnostics reported the emulator
offline and the cleanup transfer recovered 100 files. Device policy was
restored and host emulator exit was observed. The copy failure and the earlier
full pass both used ADB 37.0.3 on Linux 7.0.0-1020-azure. They share that
observed configuration, and the cause remains unknown.
[Original Android artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47460287991/artifacts/15907679905).

The same workflow's [focused startup job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47460287991/job/145483877929)
stopped before its device test when Maven Central returned HTTP 429. The
[startup job on the cache change](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47463472623/job/145494410056)
compiled and passed. A Gradle cache for the checked Android build inputs was
saved after a successful focused job. The first matrix mostly began before the
cache was populated, so its compilation results leave warm-cache behavior
unverified.

The separate [focused chat test](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47463472623/job/145494410120)
compiled, signed in, opened the conversation and entered the draft. It then
timed out after 30 seconds waiting to prepare the two network transports
before disconnecting either. The retained marker reports reachable backend
over validated Wi-Fi, zero cellular availability callbacks, and no default
data subscription at the failed sample. Device cleanup and host emulator
exit passed. The draft recovery and duplicate-message assertions remain
unverified in this attempt.
[Original focused artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47463472623/artifacts/15908718558).

The original archive checksums and selected member hashes are recorded in
`summary.json`. These results preserve the earlier complete Android run and
leave repeatability and physical-device release acceptance open.
