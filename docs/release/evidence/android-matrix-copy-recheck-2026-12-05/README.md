# Android matrix rechecks stop during evidence transfer

Both hosted Android runs completed all 354 ordinary cases with 299 passes,
55 skips and zero failures. Component evidence collection passed in both
runs. The full jobs failed when the emulator went offline during the
connected replay's required capture transfer.

| Source | Full job | First failed transfer |
| --- | --- | --- |
| `c8a57912` | [145795780679](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559039513/job/145795780679) | `confirmed-restart` |
| `48ab3d91` | [145798299507](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559825767/job/145798299507) | `trip-change-parent-confirmation` |

For each failure, directory stat, shell listing and sync listing reported
the device offline. The cleanup transfer succeeded, device policy
restoration was verified and the host observer recorded the emulator
exiting. The cleanup copy does not satisfy the failed phase's required
capture. The cause of the emulator disconnect remains undetermined.

All 11 focused `c8a57912` Android jobs passed. Their artifacts independently
confirm suite exit status and device restoration for each case.
[Web Integration Smoke](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559039411)
also passed at `c8a57912`.

The [verified summary](verified-summary.json) records each exact source
revision, archive size, SHA-256 and selected member SHA-256. Both ordinary
case summaries were checked against their instrumentation reports, JUnit
results and 708 paired start and finish records.
[First full artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559039513/artifacts/15950463036) ·
[Second full artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559825767/artifacts/15950680851)

The [BrowserStack Pixel 8 chat account-return result](../android-chat-account-return-app-live-2026-12-05/README.md)
applies to the existing phone test build and its chat flow. The latest full
emulator replay and physical tracking acceptance remain open.
