# Android ride start with foreground-only location access

On 5 December 2026, BrowserStack App Live installed the existing
17 November `app-debug.apk` v0.1.0 upload on a Pixel 10 running Android 16.
The approved BrowserStack Local connection was scoped to the four loopback
services for the disposable `demo-sgm-local-qa` project. **Resolve all
URLs through my network** was off.

The synthetic driver signed in and opened **Mes trajets**. An independent
observer had prepared a free trip with an approved two-seat booking.
Starting the trip displayed the French location disclosure before the
Android prompt. With **Precise** and **While using the app** selected, the
app opened Android's location settings for background access. Returning
with foreground-only access displayed the message that active-ride
tracking requires precise location, background location, and notifications.
The app remained on the trip list.

The read-only [permission checkpoint](permission-checkpoint.json) confirmed
that the booking was still approved and that the fixture had no active ride
or vehicle point. The comparison covered 163 top-level records and five
accounts' claims, allowing expected timestamp changes on the fixture trip
and the two participant profiles. An initial comparison mixed SDK timestamps
and serialized JSON, so the final check used the JSON representation for both.

Chrome controls timed out while the laptop reported full swap. The GPS
provider was not read back during this session. The observer closed with
only its prepared checkpoint. Active-ride start after granting all required
permissions, live connection, and location delivery remain unverified.

The driver signed out after the local services stopped, and the phone
returned to empty sign-in fields. **Stop Session** returned to the App Live
dashboard. The helper stopped, its handoff directory and emulator runtime
were removed, and the four loopback service ports were verified closed.
