# System Phone preflight on OnePlus 13R

On 5 December 2026, BrowserStack App Live launched a OnePlus 13R running
Android 15 from the No SIM device list. The existing 17 November
`app-debug.apk` v0.1.0 upload opened on the signed-out screen. The session
used one device and no Local tunnel.

| Action | Observation |
| --- | --- |
| Open Phone from the Home dock at about 20:29 UTC | The Phone launch animation appeared and returned to the launcher. |
| Inspect the Phone activity report in App Live's ADB Shell | Android recognized `com.google.android.dialer`. The activity report did not show a foreground activity for that package at the sample. |
| Open the labeled Phone app from the drawer at about 20:30 UTC | The Phone launch animation appeared and returned to the launcher again. |
| Stop Session | App Live returned to the uploaded-app dashboard. |

No number was entered or called. The two launcher returns happened before
attempting any emergency action from the test app. This reproduces the
prerequisite failure on OnePlus after the [Galaxy S24 Android 16 check](../emergency-dialer-galaxy-android16-2026-12-05/README.md)
and [Pixel 9 Pro Android 15 check](../emergency-dialer-pixel-2026-11-17/README.md).
The exit cause and physical handoff remain unverified.

BrowserStack documents Phone app access on Android 10 and later and
prohibits making calls. Its SIM feature is documented for SMS testing.
[Phone availability](https://www.browserstack.com/support/faq/mobile/devices-amp-browsers/can-i-use-the-phone-app-on-browserstack-devices) ·
[SIM-enabled App Live devices](https://www.browserstack.com/docs/app-live/advanced-features/sim)
