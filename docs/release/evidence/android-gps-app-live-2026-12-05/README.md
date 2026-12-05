# GPS simulation and sign-in rotation on BrowserStack Pixel 10

On 5 December 2026, App Live installed the existing 17 November
`app-debug.apk` v0.1.0 upload on a Google Pixel 10 running Android 16.
The app stayed signed out. This was a single-device session without a Local
tunnel.

## GPS simulation

In **Change Location → Device GPS**, searching for Brussels, Belgium showed
a map pin. The location was submitted for this session with **Set as
default** unchecked. App Live reported **Simulating location on the
device...**. The same status was present at the last check, and the three
entries under **Last used locations** were unchanged. The mapped result
remained visible in the picker. No success message or device location
reading was observed. [App Live geolocation instructions](https://www.browserstack.com/docs/app-live/location-testing/geolocation-testing)

The [25 October Pixel 9 Pro run](../tracking-phone-clock-2026-10-25/README.md)
confirmed synthetic coordinates through Android diagnostics on that
device. The current Pixel 10 result leaves the simulated GPS position
and active-ride `gps_loss` scenario unverified.

## Signed-out rotation

The registration and sign-in tabs responded while the location request
was pending. Rotation from the empty sign-in form showed the top of the
form in landscape. An upward swipe exposed the password field and the
sign-in, Facebook, and Google buttons. Rotation back restored the empty
portrait sign-in form. No form was submitted.

**Stop Session** returned to the App Live dashboard.
