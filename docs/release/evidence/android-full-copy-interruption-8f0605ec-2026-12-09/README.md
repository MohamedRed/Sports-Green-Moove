# Android full replay stopped during capture transfer

Native CI at `8f0605ecf24fe8bd75be8b920aba23c9149b46e8` recorded 299
ordinary tests passed, 55 skipped and zero failed. All eleven independent
focused Android jobs passed. The main job reached the native schedule-change
case. Its transcript reports one passing test, and its retained device marker
records the parent's confirmation of the proposed schedule.

The primary capture copy exited with status 1. The host ADB process and its
listener stayed present, while its established emulator socket disappeared
and a transport read failure was recorded. Three read-only checks reported
the device offline. A new socket was present by the cleanup attempt, which
copied 102 files. The primary copy had already stopped the replay before
independent schedule-record verification and the remaining cases. Device
restoration and emulator exit were verified. The cause of the socket loss
remains open. [Verified archive receipt](verified.json)

Web Integration Smoke passed on the same revision, including the three job
groups and the required aggregate. The isolated service logs recorded five
location-freshness groups and eleven position-order and server-clock groups
passing. [Web Integration Smoke](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201083135) ·
[Tracking service checks](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201083135/job/147953264795)

[Main Android job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201083139/job/147953264439) ·
[Original archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201083139/artifacts/16237865883) ·
[Earlier complete emulator matrix](../android-full-gate-f3f6a5fc-2026-12-05/README.md)
