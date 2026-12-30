# Pixel 8 signed-out controls on BrowserStack App Live

On 5 December 2026, BrowserStack installed the existing 17 November
`app-debug.apk` v0.1.0 upload on a Google Pixel 8 running Android 14.
App Live identified the isolated package as `be.sportgreenmoove.app.local`.
The [prior Pixel 10 ride trial](../android-live-display-app-live-2026-12-05/README.md)
used the same upload.

| Action | Observed result |
| --- | --- |
| Start the app in portrait | The French sign-in form rendered with email and password fields. |
| Rotate to landscape and scroll down | Both fields and the sign-in action were reachable. |
| Submit the empty sign-in form | The app displayed “Entrez votre adresse e-mail.” and remained on the form. |
| Return to portrait and open signup | Name, email and password fields and the create-account action rendered. |
| Stop Session | App Live returned to the Android device dashboard. |

This was a signed-out compatibility test. No credentials were entered, no
account was created, and the test ran without a BrowserStack Local tunnel.
Sign-in success and live tracking on Android 14 remain unverified.
