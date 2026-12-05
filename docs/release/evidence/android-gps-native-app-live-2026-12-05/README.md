# Native GPS confirmation on BrowserStack Pixel 10

On 5 December 2026, a new BrowserStack App Live session installed the
existing 17 November `app-debug.apk` v0.1.0 upload on a Google Pixel 10
running Android 16. The phone stayed signed out and there was no Local
tunnel. The read-only app package report identified
`be.sportgreenmoove.app.local`, version name 0.1.0, version code 1, and
target SDK 36. Fine, coarse, and background location permissions were
declared and ungranted.

## Device observations

Used App Live's supported read-only `dumpsys location` command and
retained only the match against the two synthetic QA points previously
used in the [25 October session](../tracking-phone-clock-2026-10-25/README.md).
[BrowserStack supported commands](https://www.browserstack.com/docs/app-live/adb-commands)

| Step | Latest native GPS provider reading |
| --- | --- |
| Baseline | Neither QA point was reported as mock. |
| Submit A, `50.7167, 4.6167` | GPS reported A as mock. |
| Submit B, `50.7177, 4.6177`, immediate read | GPS still reported A as mock. |
| Re-read after the package check | GPS reported B as mock in place of A. |

Both positions were entered as coordinates in **Change Location → Device
GPS**, with **Set as default** unchecked. The App Live status still read
**Simulating location on the device...** after the diagnostic confirmed B.
Use the native provider reading to establish that a simulated coordinate
reached the phone. The earlier [city-search attempt](../android-gps-app-live-2026-12-05/README.md)
had no native read and remains unverified.

**Stop Session** returned to the App Live dashboard. This evidence confirms
the GPS simulation control for this device and session. An active ride,
application location ingestion, and the `gps_loss` warning still need
their own run and artifacts.
