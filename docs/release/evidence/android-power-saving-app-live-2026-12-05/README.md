# Power saving control on BrowserStack Android devices

On 5 December 2026, two sequential App Live sessions used the existing
17 November `app-debug.apk` v0.1.0 upload. Both devices ran Android 16.
The app stayed signed out and the sessions used vendor device connectivity
without a Local tunnel.

## Google Pixel 10

Android Settings showed the battery at about 80% with charging on hold.
The Battery Saver screen showed Standard Battery Saver selected and a
disabled, off **Use Battery Saver** switch. Tapping it left it off. Stop
Session returned to the App Live dashboard.

## Samsung Galaxy S24

The native Battery page showed USB connected and an off **Power saving**
switch. Turning it on changed the switch to on. The existing app resumed
from Android overview and displayed sign-in. Selecting **S’inscrire**
opened the blank registration form. The Battery page still showed Power
saving on after returning from the app. Turning it off restored the
original switch state. Stop Session returned to the App Live dashboard.

The Galaxy observation verifies the required device control and signed-out
navigation under Power saving. The release `battery_saver` scenario still
requires an active ride, its tracking behavior and the required artifacts.
Neither upload bytes nor production-provider behavior was checked here.
