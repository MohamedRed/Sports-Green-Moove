# Android replay interrupted after reopening a conversation

The full Android job at `cea2b8f880cc19c56c251978f538461dbd41cb1f` recorded
299 ordinary passes, 55 skips and zero ordinary failures. All eleven focused
jobs passed. The main replay passed both the schedule-change instrumentation
and its primary capture and backend verification. The later chat restart
instrumentation passed before the primary capture transfer exited with code 1.
The separate cleanup copy recovered 131 files. The replay ended incomplete.

The baseline and cleanup observations contained the same Android boot digest
and `adbd` process identity. The guest log recorded a transport write failure,
the old transport going offline, and read and write threads for a new connection
about half a second later. The host recorded a failed transport read during the
copy. The device was restored, and the host observer recorded emulator exit.
These samples narrow the failure to a lost connection during this run. The
underlying cause remains open. [Verified archive receipt](verified.json)

The [other full run](../android-full-copy-interruption-8f0605ec-2026-12-09/README.md)
stopped earlier at schedule-change capture collection. The read-only guest
comparison now also runs around that phase on the hosted disposable emulator.
Its coverage is verified in the local regression tests. A later hosted run
will provide the first device observation at the new phase.

[Main Android job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48200027809/job/147949678805) ·
[Original archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48200027809/artifacts/16238056758)
