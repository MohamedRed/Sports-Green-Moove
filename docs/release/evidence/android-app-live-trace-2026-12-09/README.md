# Android active ride tracking trace, 9 December 2026

The trace-enabled `sgm-ride-trace-a63ea587.apk` v0.1.0 was uploaded to
BrowserStack App Live and installed on a Google Pixel 8 running Android 14.
The APK SHA-256 was `796fde8bcf40164dca2e95cedd439f18e5de23079f494ee4f6ee2d6d20715040`.
The synthetic driver used the prepared trip and approved booking on the local
demo backend. BrowserStack Local was scoped to four loopback test services with
all-URL routing off.

The live display preflight failed. Both simulated GPS points reached the same
active ride, at 00:46:54 and 00:47:20 UTC by independent backend readback. The
driver kept **Course active** open between the two points. The displayed vehicle
position age kept increasing and the screen showed **Position à vérifier avant
confirmation**. The isolated build also displayed **Carte indisponible**.

The six [retained Logcat rows](listener-events.txt) cover one observer from
opening through closure on sign-out. The [trace summary](listener-summary.json)
records one `Connected(false)` sample, one completed initial fetch, and zero
`LocationChanged` events over 216.852 seconds. The trace identifies the missing
location invalidation in this session. The reason the live connection failed to
establish remains unresolved.

The interactive observer missed the prepared command while seeding and then
exited at its ordering guard. Both [backend checkpoints](tracking-checkpoints.json)
were verified against the original prepared baseline using the existing read-only
checkpoint verifier. Each verified the expected point and checked the other root
records and claims for changes. The outputs retain only fixture-independent fields
and synthetic coordinates.

The trial stopped at the live display preflight. The app returned to sign-in,
App Live returned to its device dashboard, and the local tunnel and backend were
stopped. This run used simulated movement and made zero production writes. The
production phone, background tracking, and safety acceptance checks stay open.
