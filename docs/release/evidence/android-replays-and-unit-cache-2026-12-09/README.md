# Android emulator replays and unit test recovery

The main Android UI jobs at `b17a2591` and `97bbf6b1` both finished on December 9. Each archive verifies 299 ordinary tests passed, 55 explicit skips, 40 connected cases across 37 groups, and 17 successful primary capture transfers. Both main jobs retained the chat draft through an outage, verified a single send on retry, restored the device policy, removed the test packages, and confirmed emulator exit.

Both workflows finished red. Ten of the eleven independently hosted focused cases passed in each run. At `b17a2591`, the separate chat case reached the Wi-Fi readiness deadline before app installation. At `97bbf6b1`, it reached the backend over validated Wi-Fi and stopped 30 seconds into cellular preparation with no default data subscription or cellular callback. It released both network requests. The two focused attempts ended before the chat send.

Both separate unit jobs stopped during Gradle dependency resolution when Maven Central returned HTTP 429. At `abead444` the unit job used the same read-only Gradle dependency cache as the main UI job, keeping JDK 17 and the existing test command. The new job restored the cache and ran `:app:testDebugUnitTest` to completion. Physical tracking acceptance remains open.

The same `abead444` workflow later completed successfully. Its original archive verifies 299 ordinary passes, 55 explicit skips, 40 connected cases, 17 primary transfers, restoration, and emulator exit. All eleven focused jobs, their aggregate, and coverage passed. [Complete Native CI run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48211602476) · [Archive verification](../android-search-time-picker-1dce3ba6-2026-12-09/correction-verified.json)

- [Main UI at b17a2591](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48203702480/job/147962171136) · [Focused chat](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48203702480/job/147962171673)
- [Main UI at 97bbf6b1](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48207046476/job/147973460992) · [Focused chat](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48207046476/job/147973461836)
- [Passing native unit job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48211602476/job/147988942423) · [Archive and log verification](verified.json)
