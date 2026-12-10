# Pixel 8 active ride uploads both points while the display remains stale

On 5 December 2026, a Google Pixel 8 running Android 14 used the existing
17 November `app-debug.apk` v0.1.0 App Live upload. BrowserStack Local reported
an active connection with all-URL routing off. The signed helper allowed only
the four approved loopback services for the disposable test project.

The first keyboard-entered sign-in failed. The fixture credentials authenticated
directly against the isolated Auth service. Re-entering the password through
the Android Paste action signed in the synthetic driver. The reservation list
showed the approved **Suivi GPS QA** booking. The driver opened that exact trip,
saw the tracking disclosure, and granted precise foreground location,
background location and notifications on the disposable device.

The independent observer verified one active ride for the exact prepared trip
and booking, and both expected synthetic points from the phone's native location
service. The driver kept **Course active** open between the two points. Just
before the change, the vehicle age read 37 seconds. The age continued growing
after the second upload, and at 17:31:04.837 UTC the screen displayed
**Position à vérifier avant confirmation**. The second point had reached the
backend 54.361 seconds earlier. [Sanitized readbacks](readbacks.json)

The phone reproduced the [Pixel 10 display failure](../android-live-display-app-live-2026-12-05/README.md)
on the exact prepared fixture. The connection state of the native live listener
remains unverified in this build. The trial stopped at the live display
preflight. The synthetic driver signed out, App Live returned to the device
dashboard, and the scoped helper and backend were disposed.
