# Screen lock controls on BrowserStack Galaxy S24

On 5 December 2026, App Live installed the existing 17 November
`app-debug.apk` v0.1.0 upload on a Samsung Galaxy S24 running Android 16.
The app opened at sign-in. The session used one device and stayed signed out
without a Local tunnel.

The visible App Live toolbar and its session settings offered no screen lock
or wake command. From Quick Settings, native Settings opened **Advanced
features → Motions and gestures**. **Double tap to turn on screen** was on
and **Double tap to turn off screen** was off. Samsung documents that the
latter gesture locks the screen from an empty area of the Home screen.
The two gesture settings were observed in their existing state.
[Samsung screen lock gesture](https://www.samsung.com/au/support/mobile-devices/enable-double-tap-to-turn-off/)

The session ended using **Stop Session**, and App Live returned to the
dashboard. Screen lock and wake remain unverified in this setup. The
`locked_screen_tracking` scenario still requires an active ride, locked
driver and child devices, and a parent device observing tracking updates
or a stale-location warning over the required intervals.
