# Android active ride uploads positions while the display remains stale

On 5 December 2026, a Pixel 10 running Android 16 used the existing
17 November `app-debug.apk` v0.1.0 upload in BrowserStack App Live. The
approved Local tunnel exposed only the four loopback services for the
disposable `demo-sgm-local-qa` project. **Resolve all URLs through my
network** was off.

## Ride start and vehicle uploads

App Live ADB confirmed the first synthetic point in the Android GPS
provider before sign-in. The synthetic driver opened **Mes trajets**.
The app displayed the tracking disclosure, then the operator allowed
precise location while using the app, switched location to **Allow all
the time**, and allowed the notification prompt on the disposable phone.
The **Course active** screen displayed **Suivi GPS activé**.

The card selected in the app was another approved synthetic booking for
the same driver. The exact observer fixture stayed inactive, so its
ordered controller retained only the prepared checkpoint. Separate
[sanitized backend readbacks](ride-readbacks.json) verify that the
selected trip linked to one active ride for that driver, with one
approved booking. The emulator log contained one start invocation.

| Readback | Vehicle position | Captured at | Uploaded at |
| --- | --- | --- | --- |
| First | First simulated point | 11:35:52.819 UTC | 11:35:53.102 UTC |
| After movement | Second simulated point | 11:36:37.315 UTC | 11:36:37.618 UTC |
| Before disposal | Second simulated point | 11:38:37.376 UTC | 11:38:37.673 UTC |

All three readbacks showed the app's native backup location source.
The Android GPS diagnostic also confirmed the second position as mock.

## Live display and cleanup

The phone stayed on **Course active** when the test position changed.
The vehicle age grew to about one minute, and the screen showed
**Position à vérifier avant confirmation** after the backend had accepted
the second point. The screen did not show a fresh position in the reviewed
view. Its map was unconfigured in the isolated build. The app log search
timed out while the laptop reported full swap, so the trial did not
establish the listener connection state or the reason the display lagged.

The live display preflight remains incomplete. The run stopped at that
preflight. The operator signed out after the disposable backend stopped,
and **Stop Session** returned to the dashboard. The scoped helper and
emulators stopped, their private artifacts were removed, and the test
ports were verified closed.
