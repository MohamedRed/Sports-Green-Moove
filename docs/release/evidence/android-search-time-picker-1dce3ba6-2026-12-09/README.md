# Android search time-picker test interruption

At `1dce3ba6`, the ordinary Android suite reported 298 passes, 55 skips and one failure across 354 cases. The search case `eachOptionChangeRemovesResultsAndRejectsThePreviousBookingAction` stopped when UI Automator tried to write the minute value through an accessibility node captured before the field received focus. The archived stack identifies the stale node in `NativeTimePickerInput.kt:21`. The case stopped before it could check that the time change retired the previous result.

On the same run, all 40 connected cases and 17 primary evidence transfers completed. The separate focused chat case and the Android unit job passed. The device policy and local package removal verified. The host observer last saw a zombie process and did not verify the emulator’s disappearance.

The test helper now waits for the native dialog to settle after focusing each field and finds the focused node before it writes the value. It reads the value from a fresh node after entry and uses the original confirm and cancel actions. The changed helper compiled locally against Android 36 and UI Automator 2.3.0. Hosted instrumentation of the change remains pending.

[Main Android UI job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48205509909/job/147968287214) · [Original Android UI archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48205509909/artifacts/16241556215) · [Archive verification](verified.json)
