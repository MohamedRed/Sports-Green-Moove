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

## App battery and permission baseline on Galaxy S24

A fresh Android 16 App Live session installed the same listed v0.1.0
upload. In **App info → Battery**, **Optimized** was selected. The phone
also offered **Unrestricted** and **Restricted**. **App permissions**
listed both Location and Notifications under **Not allowed** while the
app was still signed out.

Both settings were inspected in their initial state. **Open** returned
to the blank sign-in form, and **Stop Session** returned to the App Live
dashboard. This signed-out check used the device’s default connectivity.
The active-ride battery and location scenarios remain open.
