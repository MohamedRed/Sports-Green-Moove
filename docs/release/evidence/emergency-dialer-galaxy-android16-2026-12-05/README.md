# System Phone preflight on Galaxy S24 with Android 16

On 5 December 2026, the paid BrowserStack App Live account launched a
Samsung Galaxy S24 on Android 16 in the No SIM device list. The dashboard's
existing 17 November `app-debug.apk` v0.1.0 installed and opened at sign-in.

| Action | Visible result |
| --- | --- |
| Open Phone from the Home dock | The launch animation began and the phone returned to Home. |
| Open the labeled Phone app from the drawer | The empty keypad was briefly visible during launch. The next observation showed Home again. |
| Stop Session | App Live returned to the uploaded-app dashboard. |

This session stayed signed out and used no Local tunnel. No number was
entered or called. The transient keypad does not establish a stable system
Phone session or handoff from the app's emergency control. The store-review
capture stays pending. The reason Phone returns to Home remains unconfirmed.

Earlier separate checks remain available for [Galaxy S24 on Android 14](../emergency-dialer-samsung-2026-10-24/README.md)
and [Pixel 9 Pro on Android 15](../emergency-dialer-pixel-2026-11-17/README.md).
[BrowserStack Phone availability](https://www.browserstack.com/support/faq/mobile/devices-amp-browsers/can-i-use-the-phone-app-on-browserstack-devices)
