# Real-Device Release Test Protocol

This protocol is required before public launch. Run it on at least one physical
iOS device and one physical Android device using production provider
configuration. Do not record or commit provider secrets.

## Preconditions

- `npm run validate:provider-readiness` passes in the release environment.
- A driver, parent, and child-device account exist in the production Firebase
  project.
- The selected child profile has guardian consent, club/team membership, and
  child-device tracking enabled.
- The driver has a verified profile, a payout-ready Stripe Connect account, and
  a published ride with child tracking enabled.
- Radar trip webhooks and Stripe webhooks point at the production Firebase
  Functions endpoints.

## Device Matrix

Record the device model, OS version, app build, tester, completed timestamp, and
artifact references in `docs/release/evidence-manifest.json`.

BrowserStack App Live is the supported cloud-device path for App Live-only
subscriptions: run the active `Android BrowserStack Real-Device UI` workflow in
`app_live_upload` mode, open the uploaded APK in BrowserStack App Live, execute
the manual scenario checklist below, then attach the App Live session artifacts
and sanitized backend exports to the release manifest. App Live does not run the
Espresso/Compose automation suite.

For tracking scenarios where the parent observes live driver and child
updates, verify that the test setup can keep all three sessions active on the
same ride. App Live documents up to four concurrent devices in Chrome on
Team Pro and above. Its single-tab mode does not support Local Testing. Check
the entitlement in the signed-in account before selecting a session layout.
[Multi-device testing](https://www.browserstack.com/docs/app-live/multi-device-testing/single-tab).

On the selected Android device, verify the controls needed for the intended
scenarios before starting the ride. Check the App Live toolbar for Home,
force-stop, location, and network controls, and confirm that the device can
enter a locked state and enable Battery Saver. BrowserStack documents Offline
mode on Android 11 and later through Throttle Network, which depends on plan
entitlement. Record unavailable controls against the affected scenarios.
[App Live toolbar](https://www.browserstack.com/docs/app-live/get-started/toolbar) ·
[Network simulation](https://www.browserstack.com/docs/app-live/advanced-features/network-simulation).

The [Galaxy S24 check](evidence/android-network-controls-2026-12-05/README.md)
confirmed that App Live could apply Offline Mode, restore the default
network and reopen the app at sign-in on Android 16. Use the same controls
with an active ride and match the on-device state to the upload timestamps
before accepting `network_loss`.

On 5 December 2026, the Galaxy S24 on Android 16 could enable and restore
Power saving in its native Settings. The Pixel 10 on Android 16 showed a
disabled Battery Saver switch in the tested session. The [device check](evidence/android-power-saving-app-live-2026-12-05/README.md)
records the conditions for both devices.

A fresh Galaxy S24 session also showed the isolated app set to **Optimized**
in **App info → Battery**, with Location and Notifications listed under
**Not allowed** before sign-in. Record these settings again after the ride
permission flow, since the initial values apply only to the signed-out app.

A separate [Galaxy S24 session](evidence/android-screen-lock-app-live-2026-12-05/README.md)
showed that the double-tap lock gesture was off and the App Live toolbar
offered no visible lock or wake control. A read-only follow-up recorded that
the device was set to stay awake while powered, with a 24-hour screen timeout.
Verify an actual lock and wake cycle on the selected device before using it
for `locked_screen_tracking`.

Before starting a scenario that depends on simulated GPS, enter a synthetic
coordinate in **Change Location → Device GPS** and leave **Set as default**
unchecked. Use the read-only `dumpsys location` command in App Live ADB
Shell to confirm that the phone's GPS provider reports that coordinate as
mock. The [Pixel 10 device check](evidence/android-gps-native-app-live-2026-12-05/README.md)
confirmed two successive coordinates while App Live still displayed its
simulation progress message. The earlier
[city-search session](evidence/android-gps-app-live-2026-12-05/README.md)
ended without a device reading.

BrowserStack App Automate remains the preferred repeatable automated cloud path
only when an App Automate subscription is available. Use the inert workflow
template at `docs/ci/browserstack-real-device.yml.template` after a maintainer
installs it with a GitHub token that has workflow scope and adds BrowserStack
secrets. After the BrowserStack run, normalize the manifest-ready evidence with:

```bash
npm run browserstack:real-device-evidence -- \
  --input docs/release/evidence/browserstack-real-device-input.json \
  --output docs/release/evidence/browserstack-real-device-evidence.json
```

The normalizer only accepts completed real-device evidence for both platforms and
all required scenarios; it does not fake device evidence.

### Private-Data Connection Preflight

Before an isolated cloud-phone tracking trial, verify the live-position data
connection itself, not just authentication, callable requests or a Local Testing
badge. The SDK listener must establish its live connection and receive a new
position event without leaving the ride screen. Retain the connection/event
metadata and matching sanitized backend update. HTTP success alone is insufficient:
the separate 25 October loopback probe reaches the private HTTP marker but its
direct native socket is refused. See
`docs/release/evidence/native-socket-probe-2026-10-25/README.md`.

The [5 December Pixel 10 trial](evidence/android-live-display-app-live-2026-12-05/README.md)
started an isolated ride and recorded both simulated points in the backend.
The ride screen still displayed an old-position warning after the second
point arrived. Live display remains an open prerequisite on this route.

The [5 December Pixel 8 trial](evidence/android-pixel8-live-display-app-live-2026-12-05/README.md)
reproduced the warning on Android 14 after two uploads for the exact prepared
trip and approved booking. The ride screen stayed open between the two points.

The [authenticated readback check](evidence/android-driver-position-readback-2026-12-05/README.md)
returned the fresh point to the driver and parent in the isolated backend.
The device preflight still requires a live update with the ride screen open.

The [hosted Android emulator](evidence/android-driver-live-display-ci-2026-12-05/README.md)
verified that the driver's displayed age reset after a second confirmed
point while the ride stayed open.

The [controlled Android interruption](evidence/android-driver-connection-interruption-2026-12-05/README.md)
reproduced the warning while the backend still had a fresh position. The
emulator advertised its host loopback on reconnect, so the hosted fixture
now routes that single port to its disposable database. With that fixture,
reconnecting cleared the warning and refreshed the still-open driver screen.

To diagnose that prerequisite on a disposable Android phone, use an
isolated debug build compiled with `SGM_LOCAL_RIDE_TRACE=true` and the
same approved loopback host. The [build audit](evidence/android-ride-trace-build-2026-12-05/README.md)
verified the flag and package for the locally built diagnostic APK.
The 17 November upload had the flag disabled. The archived October phone
trace captured a disconnected listener using the same observation source and
loopback configuration.

The [9 December Pixel 8 trace](evidence/android-app-live-trace-2026-12-09/README.md)
retains one observer from opening through sign-out. Its only connection
sample was offline. The test backend recorded both mock positions while the
screen stayed open, and the listener received no location callback. The
warning remained visible. The live-position preflight failed on that route.
[Route comparison](evidence/android-tracking-test-route-2026-12-09/README.md)
documents the earlier direct socket refusal and the successful connected
emulator control. The next preflight still requires an observed live
connection and a fresh update on the open phone screen.

In App Live Logcat, retain only the `SGM.RideObservation` rows from one app
process, from `Opened` through `Closed` for each reviewed listener. Check
for `Closed` after the last observed checkpoint. If the listener stays open
after leaving the ride screen, sign out of the synthetic account and capture
closure before stopping App Live. Run
`node scripts/qa/ride-observation-trace-evidence.mjs <selected-log-rows.txt>`,
passing additional overlapping views as separate text files if needed. The
summary reports connection samples and location callbacks during each
listener's lifetime. Match the trace to the still-open ride display and the
independent backend update to verify a fresh position. An initial location
snapshot can also produce a location callback.

If this preflight fails, keep the trial incomplete and stop the tracking replay.
Do not replace the SDK, add polling, widen tunnel access, use production records,
or count a manual screen refresh as live recovery. An alternative test route
needs explicit approval where it changes access, costs or introduces a fallback.
This isolated preflight does not replace any production-provider release scenario.

| Platform | Required device state |
| --- | --- |
| iOS | precise location allowed, always/background location allowed, notifications allowed |
| Android | precise location allowed, background location allowed, notifications allowed, battery optimization state recorded |

The [foreground-only Android check](evidence/android-ride-permission-app-live-2026-12-05/README.md)
confirmed that the disclosure appears before the Android prompt and that
returning without background access leaves the booked trip inactive. Confirm
all expected Android permissions before beginning the live-position preflight.

## Required Scenarios

Run every scenario for iOS and Android. Each scenario must finish with a
`passed` status in the release evidence manifest and at least one linked
artifact.

| Manifest scenario id | Procedure | Required artifact |
| --- | --- | --- |
| `foreground_tracking` | Start an active ride while driver and child apps are open. Verify the parent sees vehicle and child positions, ETA, and last-update labels. | Screen recording showing parent, driver, and child active ride states. |
| `background_tracking` | Background driver and child apps during the active ride. Keep the parent app open and verify location updates continue. | Screen recording plus `liveTrips/{rideSessionId}` export. |
| `locked_screen_tracking` | Lock driver and child devices for at least three location intervals during the active ride. Verify parent updates continue or stale warning appears correctly. | Screen recording or device log with timestamps plus live-trip export. |
| `gps_loss` | Disable precise/location signal or move into a no-GPS condition during the active ride. Verify stale-location warning and last-update time. | Screenshot of stale warning and live-trip audit export. |
| `network_loss` | Disable network during the active ride, then restore it. Verify app state survives and uploads resume. | Screen recording plus live-trip update timestamps before and after restoration. |
| `app_restart` | Force close and relaunch driver and child apps during an active ride. Verify the active ride is recovered and fallback tracking resumes. | Screen recording and ride-session export. |
| `battery_saver` | Enable platform battery saver or low power mode. Verify the app surfaces tracking risk and active ride state remains coherent. | Screenshot of warning/state and device settings proof. |
| `radar_webhook_delay` | Delay or disable Radar webhook delivery during an active ride, then restore it. Verify native Firebase fallback maintains live state. | Radar event export and Firestore/RTDB fallback export. |
| `firebase_native_fallback` | Confirm native fallback writes `source = nativeFallback` points to `liveTrips/{rideSessionId}` while the ride is active. | `liveTrips` export containing vehicle or child native fallback points. |

## Operational Device Evidence

The six `team_push_*` items and `booking_ride_chat_access_revocation` require
separate `platformRuns` for `ios` and `android` inside each operational item.
An accepted item with only one platform must not close the two-platform requirement.
The two server-side urgent-support channels remain separate, platform-independent
items; they do not replace device notification or conversation-access proof.

Pending runs can contain just `platform` and `status`. A passed run must record
`deviceKind: "physical"`, `deviceModel`, `osVersion`, `appBuild`, `tester`, an ISO
`completedAt`, `observedResult` and its own non-empty `evidenceRefs`. Cite reviewed
phone/session evidence and matching sanitized service records where applicable.
An emulator, SDK build, server unit result or provider acceptance is not physical
operational evidence. Do not copy one platform's result onto the other.

The final validator checks both platform records, metadata and artifact
references; the gap reporter applies the same rules. Unknown or duplicate
platforms, missing records, nonphysical runs and missing artifacts do not pass.
The example's placeholder allowance does not relax the two-platform structure.
These checks validate recorded evidence, not the truth of an unreviewed video or
manual attestation. A maintainer must still inspect the linked results.

For iPhone push testing in App Live, record the installed candidate build and
its installation source. BrowserStack documents [TestFlight for development push](https://www.browserstack.com/docs/app-live/native-device-features#push-notifications)
and [entitlements support for uploaded enterprise-signed builds](https://www.browserstack.com/docs/app-live/advanced-features/iOS-entitlements).
Verify push registration on the chosen device before running the delivery matrix.

## Store Review Captures

Capture screenshots and policy documents for every store review evidence item in
`docs/release/evidence-manifest.example.json`:

| Manifest evidence id | Required capture |
| --- | --- |
| `privacy_policy_url` | Published privacy policy URL covering every processor and child-safety use case. |
| `app_store_privacy_answers` | App Store privacy answers aligned with `privacy-data-safety.md`. |
| `google_play_data_safety_answers` | Google Play Data safety answers aligned with `privacy-data-safety.md`. |
| `guardian_consent_copy` | Guardian consent copy before child tracking starts. |
| `background_location_disclosure` | Prominent background-location disclosure before OS permission prompts. |
| `child_safety_disclosure` | Child safety disclosure explaining role access and active ride limits. |
| `active_ride_tracking_screenshot` | Active ride tracking view. |
| `google_maps_route_preview_screenshot` | Native Google Maps route preview. |
| `stale_location_warning_screenshot` | Stale-location warning state. |
| `emergency_contact_action_screenshot` | Enabled emergency-contact action and its verified dialer handoff, without placing a call. A static panel or non-empty image is not action evidence; see `../contracts/emergency-contact.md`. |
| `permission_education_screenshot` | Permission education before OS permission prompts. |

Before testing the emergency action, confirm that the device can open its system
Phone interface. The [Pixel 9 Pro prerequisite check](evidence/emergency-dialer-pixel-2026-11-17/README.md)
returned to Home. The [Galaxy S24 Android 16 check](evidence/emergency-dialer-galaxy-android16-2026-12-05/README.md)
briefly showed the keypad and then returned to Home. The [OnePlus 13R Android
15 check](evidence/emergency-dialer-oneplus-android15-2026-12-05/README.md)
also returned to Home from both system launchers. Require the dialer to stay
open before attempting the in-app handoff.

The [9 December SIM availability check](evidence/android-sim-device-availability-2026-12-09/README.md)
reached a Team Pro trial offer on selecting the SIM-enabled Pixel 8. The
check ended before device launch. Keep the dialer capture open until the
in-app action visibly opens the Phone interface on a physical device.

## Audit Exports

Export the matching Firestore/Realtime Database evidence after the run:

- `rideSessions/{rideSessionId}`
- `rideSessions/{rideSessionId}/auditEvents`
- `liveTrips/{rideSessionId}`
- `notifications` for the driver and parent from the selected ride, with aliased
  IDs, event type, timestamps and read status
- payment and reward-ledger entries for the booking if a paid ride was used
- any support `reports` created during the run

Store the sanitized export as `docs/release/evidence/safety-audit-export.json`
or pass the export path explicitly. Generate the sanitized export from the
production Firestore/Realtime Database records for the completed run:

```bash
npm run export:safety-audit-evidence -- --ride-session-id <rideSessionId> --booking-id <bookingId> --report-id <stripeReportId>
npm run validate:safety-audit-export -- docs/release/evidence/safety-audit-export.json
```

The export must not include secrets, tokens, passwords, API keys, or raw provider
credentials. The validator checks that the export contains guardian consent,
driver pickup, driver dropoff, Radar webhook reconciliation, native fallback
location, and a Stripe webhook report with a recorded payment or payout
reconciliation. Retain the report ID from the release run for the export command.

## Acceptance

Public launch remains blocked until:

- `npm run validate:provider-readiness` passes with production configuration.
- `npm run validate:safety-audit-export -- docs/release/evidence/safety-audit-export.json`
  passes against the sanitized safety-audit export.
- `npm run validate:release-evidence -- docs/release/evidence-manifest.json`
  passes.
- The manual Release Evidence Gate workflow passes for the same manifest and
  sanitized audit export. Set `safety_audit_export_path` when using a custom path.
- The manifest links passing automated user-flow evidence for Native CI, Android
  connected UI, production live smokes, Firebase rules, Stripe webhook
  reconciliation, and Android Appetize launch.

Changes to `.github/workflows/release-evidence.yml` on `codex/implement-plan`
run the template contract check and register the workflow in GitHub Actions.
After completing the manifest and export, launch the production evidence job
against the candidate branch or tag that contains both reviewed files.

```bash
gh workflow run release-evidence.yml --ref codex/implement-plan
```
