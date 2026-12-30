# Driver position refreshes while the Android emulator ride stays open

The focused Android startup job signed in the synthetic driver and opened
the prepared ride backed by the isolated services. With **Course active**
still open, the vehicle age reached 30 seconds. The test moved the mock
GPS point while the native location service was running. A read-only
authenticated callable confirmed the new point for the same ride. The
display returned to **à l’instant** before the test read the live database
through the Android SDK for its evidence.

The host verified the same new point independently. Its capture time
advanced by 30,226 ms. The one instrumentation case passed, the original
capture showed the fresh label, and all 41 source hashes and five
screenshot hashes matched. The mock permission and device settings were
restored. The isolated runtime shut down and all four service ports
closed. [Verified summary](verified-summary.json)

The earlier run stopped during instrumentation compilation with the
wrong Compose test-rule import. The corrected run exercised the device.
The [Pixel 8](../android-pixel8-live-display-app-live-2026-12-05/README.md)
and [Pixel 10](../android-live-display-app-live-2026-12-05/README.md)
BrowserStack trials still show the stale display, so the phone connection
trace remains necessary to diagnose it.

[Corrected focused job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47550089207/job/145767548640) ·
[Original CI artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47550089207/artifacts/15945127711)
