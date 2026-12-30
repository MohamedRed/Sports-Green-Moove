# Android App Live access restored

The signed-in BrowserStack dashboard showed App Live as subscribed on
5 December 2026. From the existing uploaded apps, `app-debug.apk` v0.1.0
dated 17 November launched on a Pixel 10 running Android 16. The dashboard
identified the upload by filename, version and date. This session did not
independently retrieve the APK bytes or establish current release-build identity.

| Check | Device observation |
| --- | --- |
| App launch | The app opened at the signed-out form. |
| Network controls | Throttle Network reported the device offline and later confirmed the default network selection was applied. The remote display became interactive again. |
| Background and resume | Home displayed the launcher. Selecting the app from Android overview restored its signed-out form. |
| Force-stop and launch | App Live reported force-killing the app processes. Launching the installed app from the drawer returned to blank sign-in fields. |
| Simultaneous devices | Add Device opened a Team Pro offer. It was dismissed; this account could launch one device but did not start concurrent devices. |
| Phone capability | Phone appeared in Android overview. Selecting the card returned to the launcher before a keypad could be verified. No number was entered or called. |
| Session cleanup | Stop Session returned to the uploaded-app dashboard. |

This session stayed signed out and used no Local tunnel. Live ride tracking,
network recovery during a ride, in-app emergency dialer handoff and safety
audit exports remain pending. The [production backend inventory](../production-routing-recheck-2026-12-05/README.md)
tracks the missing connected-flow prerequisites. Earlier isolated startup
and parent sign-in evidence is retained [separately](../android-app-live-pixel-10-2026-11-17/README.md).
