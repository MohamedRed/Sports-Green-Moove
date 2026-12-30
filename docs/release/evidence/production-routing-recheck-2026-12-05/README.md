# Production callable routing recheck

At 01:27 UTC on December 5, 2026, unauthenticated HTTP OPTIONS requests reached
the production Cloud Functions hostname. The requests used the production web
origin and requested permission for a POST with authorization and content-type
headers. They carried no authorization header, body or application data.

`startRide` and `getActiveRide` returned HTTP 204 and allowed the tested origin.
Seven other callable URLs returned HTTP 404, grouped below.

| Area | Endpoints |
| --- | --- |
| Emergency contacts | `getEmergencyContact`, `getCurrentChildRideEmergencyContact` |
| Reservations | `listReservations` |
| Push registration | `registerTeamPushDevice` |
| Chat | `getChatConversation` |
| Support | `submitSupportReport` |
| Payments | `getRidePaymentStatus` |

The seven URLs were among the missing functions in the
[November 22 inventory](../production-release-preflight-2026-11-22/README.md).
This sample verifies routing as observed on December 5. The full deployment
inventory, authorization, live ride behavior and release evidence remain open.
The Android App Live workflow requires deployment and verification of the
backend before production APK distribution.

At 09:00 UTC on December 5, the same nine preflights returned the same status
codes and origin handling. The authenticated project lookup still required
Google Cloud SDK reauthentication. The production Android device pass remains
open.

At 09:06 UTC, the authenticated inventory confirmed that all seven previously
unavailable functions were absent from deployment. Production had 31 active
functions for 101 candidate exports and 10 ready composite indexes for 36
candidate definitions. The missing function set and deployed index definitions
matched the November 22 inventory. The Firestore rules release and source hash
also matched that inventory and still differed from the candidate. Secret
Manager returned `NOT_FOUND` for both required urgent-support email resources.
The [authenticated inventory](authenticated-inventory.json) contains the scoped
results. The [release review](../production-release-preflight-2026-11-22/RELEASE-REVIEW.md)
tracks the publishing membership rule, verified email sender and protected
Terraform state backend decisions. Production Android App Live testing still
requires a reviewed backend rollout.

## Rollback inputs checked on 5 December

At 09:20 UTC, all 31 deployed function source archives were retrieved by
object generation and verified against the stored checksum and ZIP member
checksums on the laptop. All contained a root package manifest and its runtime
module. None contained a root `package-lock.json`. The audit retained digests
and metadata without extracting, executing or keeping the archives.

Cloud Run reported one ready revision at full traffic for each service, with
an image digest for each. For `getInbox`, `listDriverBookingRequests` and
`listTrips`, the serving revision differed from the Cloud Functions revision
field, and the Functions API did not report resolved build-source provenance.
The archive checks for those three used each configured source generation.
Use the serving revision as the traffic baseline for rollback review.

The [archive and serving image audit](deployed-archive-audit.json) records these
results. Runtime configuration review and a controlled restore rehearsal remain
open. This check made no production writes or traffic changes.
