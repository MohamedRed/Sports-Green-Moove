# Ride-connection tracing and Android emulator comparison

On 5 December 2026, Android SDK tooling checked the retained
`app-debug.apk` from the 17 November App Live upload. Its local SHA-256
matched the recorded upload hash. The signature verified. Its package
was `be.sportgreenmoove.app.local`, with Firebase emulator mode enabled,
`127.0.0.1` as the emulator host, and `SGM_LOCAL_RIDE_TRACE` set to
`false` in the compiled build configuration. The installed phone bytes
were not independently retrieved.

The bytecode makes `SGM.RideObservation` logging conditional on the
trace flag. The build used for the [active Pixel 10 ride](../android-live-display-app-live-2026-12-05/README.md)
therefore could not supply this connection trace. The timed-out log
search is inconclusive about listener state or the display delay.

## Android emulator replay

The focused ride-observation job at source
`a63ea58729b167eb39fd376aa71c0e7178fab8b4` passed. The downloaded
result reported one native case passed, a 90,571 ms measured stale
interval, and isolated fixture cleanup. The separate device report
confirmed restoration. All 38 source files listed in the result matched
their checksums in the checkout.

The case drives the parent screen and posts new points from a separate
synthetic driver. It checks that the stale warning clears after a new
point while the parent screen stays open. The Pixel 10 trial drove the
driver screen over the scoped BrowserStack Local connection. The
results leave the origin of the physical-session display delay open.
[Focused CI job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47544248845/job/145749176995) ·
[Original CI artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47544248845/artifacts/15943326514)

## Trace-enabled APK

Gradle built `sgm-ride-trace-a63ea587.apk` locally from the same source
revision with the existing debug trace flag enabled. Android SDK tooling
verified its signature, isolated package name, loopback Firebase emulator
host, and trace flag from the compiled APK. Firebase Messaging auto-init
was off in the manifest. The APK remains local, awaiting the upload and
device run. [Compiled APK and CI audit](build-audit.json)

Both local files matched the recorded SHA-256 checksums and passed
`apksigner verify`. Comparing the uncompressed payloads found the same
1,555 entries in both APKs. Only `classes3.dex` differed. The disassembly
and embedded class fingerprints agree that only the generated
`BuildConfig` initializer changed, setting `SGM_LOCAL_RIDE_TRACE` to true.
The remaining DEX differences were checksums, debug line mappings and the
fingerprint for that generated class. This comparison used the retained
APK files on the laptop.
