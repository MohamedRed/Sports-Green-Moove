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

## Read-only power check in a second session

A second Galaxy S24 on Android 16 launched the same listed isolated upload.
App Live's documented `dumpsys power` command reported `mWakefulness=Awake`,
`mIsPowered=true`, `mStayOn=true` and `mScreenOffTimeoutSetting=86400000`
(24 hours). The plugged-in stay-awake state rules out relying on the normal
idle timeout during this session. The App Live device menu showed passcode,
orientation and time-zone controls, with no lock or wake action.
[BrowserStack ADB command reference](https://www.browserstack.com/docs/app-live/adb-commands#get-diagnostic-output-for-system-services-using-dumpsys-commands)

The [four-field observation](power-observation.json) records only the values
relevant to this preflight. The full device output is omitted. This session
stayed signed out, made no settings changes, and used no Local tunnel. Stop
Session returned to the dashboard. The lock and wake cycle remains open.

## Native power menu check

A later signed-out Galaxy S24 session on Android 16 used the same listed
upload. An empty-area double tap on Samsung Home left the launcher visible.
Opening the power menu from the expanded Quick Settings panel showed
Power off, Restart, Emergency call, Medical info and Side button settings.
BrowserStack limits ADB actions to its published command list.
[BrowserStack supported ADB commands](https://www.browserstack.com/docs/app-live/adb-commands)

The session used no Local tunnel. Stop Session returned to the dashboard
after the menu was dismissed. The lock and wake cycle remains open.
