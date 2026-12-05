# Android repeat stops during replay evidence collection

[Native CI 47458948872](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47458948872/job/145479403793)
failed at `6af62e3decff7ff79c326c4f0cab15995693b813` on December 5.
The ordinary suite completed all 354 cases in 705,705 ms, with 299 passes,
55 explicit skips and zero failures. All 11 focused jobs passed independently.

During the separate replay, the primary booking response-loss evidence copy
returned exit 1. The same host ADB server was sampled before the copy and
afterward. Its transport log added a connection termination during the copy.
Three immediate diagnostics reported the device offline. The cleanup copy
reconnected on a different host socket roughly one second later and pulled
49 files, including the completed booking marker. The marker describes two
SDK calls and a confirmed booking. The failed primary transfer leaves the
full replay incomplete. Device policy restoration and host emulator exit
were independently observed.

The [original artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47458948872/artifacts/15907010981)
matched the published SHA-256. `summary.json` binds reviewed observations to
their original archive members. The evidence establishes the transport
interruption. Its cause remains unknown. The
[earlier complete run](../android-full-gate-c589695d-2026-12-05/README.md)
remains the passing result. Stable repeatability and real-device release
verification remain open.
