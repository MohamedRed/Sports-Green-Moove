import assert from "node:assert/strict";
import {assertCurrentIosAutomatedEvidence, iosAutomatedEvidenceIds} from '../scripts/qa/ios-fixture-release-evidence.mjs';
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {checkOperationalPlatformEvidence} from './helpers/operational-platform-evidence.mjs';
import {
  postponedSocialAuthEnvironmentVariables,
  requiredProviderEnvironmentVariables,
} from "../scripts/release-evidence-requirements.mjs";

const output = execFileSync(
  process.execPath,
  ["scripts/report-release-gaps.mjs", "--json"],
  {
    encoding: "utf8",
    env: {
      HOME: process.env.HOME,
      PATH: process.env.PATH,
    },
  },
);
const report = JSON.parse(output);

assert.equal(report.ok, false, "Current release gap report must not claim public-launch completion.");
assert.deepEqual(report.operationalUserFlowEvidence.missing, ["urgent_support_space_alert", "urgent_support_email_receipt",
  "team_push_closed_app_delivery", "team_push_notification_tap", "team_push_current_account_isolation",
  "team_push_revocation_suppression", "team_push_permission_lifecycle", "team_push_signout_cleanup", "booking_ride_chat_access_revocation"],
  "Local registration and alert tests must not complete real delivery, authority, permission or cleanup evidence.");
assert.equal(report.manifest.exists, true, "In-progress release evidence manifest should be read.");
assert.equal(report.manifest.data.manifestStatus, "in-progress", "Release evidence manifest must not claim completion.");
assert.equal(report.secretInventory.exists, true, "Default release gap report should read the checked-in secret inventory.");
const currentIos = assertCurrentIosAutomatedEvidence();
assert.deepEqual(report.automatedFlowEvidence.missing, currentIos.status === 'passed' ? [] : iosAutomatedEvidenceIds,
  "Only the complete source-matched gate can accept current iPhone automated evidence.");
assert.deepEqual(report.iosFixtureGate, currentIos);
for (const id of ["native_ui_flow_ci", "android_connected_ui_ci", "backend_live_smoke", "operations_live_smoke",
  "firebase_rules_emulator", "stripe_webhook_emulator", "android_appetize_launch", "android_appetize_email_login"]) {
  assert(report.automatedFlowEvidence.passed.includes(id), `Preserve original scoped automated evidence: ${id}`);
}
assert.ok(report.storeReviewEvidence.missing.includes("emergency_contact_action_screenshot"),
  "A static emergency-contact panel must remain missing until its action and dialer handoff are verified.");
assert.ok(!report.storeReviewEvidence.passed.includes("emergency_contact_action_screenshot"),
  "Image dimensions alone must not accept the emergency-contact action.");
const emergency = report.manifest.data.storeReviewEvidence.items.find((item) => item.id === "emergency_contact_action_screenshot");
assert.equal(emergency.status, "pending");
assert.ok(emergency.evidenceRefs.includes("../contracts/emergency-contact.md"));
assert.match(emergency.description, /No physical dialer handoff or cause is established/);
assert.doesNotMatch(emergency.description, /current ride panel has no click handler|Options displays a fixed/);
assert.ok(emergency.evidenceRefs.includes("evidence/child-emergency-phone-2026-10-26/README.md"));
assert.ok(
  report.providerEnvironment.presentFromSecretInventory.includes("STRIPE_WEBHOOK_SECRET"),
  "Default release gap report should count configured GitHub secret names from the checked-in inventory.",
);

assert.deepEqual(report.providerEnvironment.missing, [], "Production launch provider secret names should be present.");
assert.deepEqual(report.providerReadiness.missing, [],
  "The later successful live provider job restores configuration readiness only, not physical or payment acceptance.");
const stripe = report.manifest.data.providerProductionReadiness.stripeConnect;
assert.equal(stripe.status, "production-configured");
assert.equal(stripe.checkedAt, "2026-12-05T01:05:14Z");
assert(stripe.evidenceRefs.includes("evidence/stripe-production-recheck-2026-12-05.md"));
assert(stripe.evidenceRefs.includes("https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47458948739/job/145479402512"));
assert(stripe.evidenceRefs.includes("evidence/stripe-callback-outage-2026-10-22/health.json"));
assert(stripe.evidenceRefs.includes("evidence/stripe-callback-recovery-2026-10-22/health.json"));
assert.deepEqual(
  report.postponedSocialAuthEnvironment.missing,
  postponedSocialAuthEnvironmentVariables,
  "Postponed Google and Meta OAuth secret names should stay visible without blocking launch provider inventory.",
);

const tmpDir = mkdtempSync(join(tmpdir(), "sgm-release-gaps-"));
try {
  const configuredSecretNames = requiredProviderEnvironmentVariables;
  const inventoryPath = join(tmpDir, "github-secrets.json");
  writeFileSync(
    inventoryPath,
    JSON.stringify(configuredSecretNames.map((name) => ({ name, updatedAt: "2026-06-14T00:00:00Z" }))),
  );

  const inventoryReport = JSON.parse(
    execFileSync(process.execPath, ["scripts/report-release-gaps.mjs", "--json", "--secret-inventory", inventoryPath], {
      encoding: "utf8",
      env: {
        HOME: process.env.HOME,
        PATH: process.env.PATH,
      },
    }),
  );

  assert.equal(inventoryReport.secretInventory.exists, true, "Secret inventory file should be read.");
  assert.ok(
    inventoryReport.providerEnvironment.presentFromSecretInventory.includes("STRIPE_WEBHOOK_SECRET"),
    "Provider environment should count configured GitHub secret names.",
  );
  assert.deepEqual(
    inventoryReport.providerEnvironment.missing,
    [],
    "Secret inventory mode should pass production launch provider names without postponed social auth.",
  );
  assert.deepEqual(
    inventoryReport.postponedSocialAuthEnvironment.missing,
    postponedSocialAuthEnvironmentVariables,
    "Secret inventory mode should still report postponed social-auth names separately.",
  );
} finally {
  rmSync(tmpDir, { recursive: true, force: true });
}

for (const platform of ["ios", "android"]) {
  assert.equal(report.realDeviceRuns.byPlatform[platform].runCount, 0);
  assert.ok(
    report.realDeviceRuns.byPlatform[platform].missing.includes("locked_screen_tracking"),
    `${platform} real-device evidence should report missing locked-screen tracking.`,
  );
  assert.ok(
    report.realDeviceRuns.byPlatform[platform].missing.includes("firebase_native_fallback"),
    `${platform} real-device evidence should report missing native fallback proof.`,
  );
}

assert.ok(
  report.storeReviewEvidence.passed.includes("permission_education_screenshot"),
  "Store-review evidence should count generated permission education screenshot evidence.",
);
assert.ok(
  report.storeReviewEvidence.passed.includes("active_ride_tracking_screenshot"),
  "Store-review evidence should count generated active ride screenshot evidence.",
);
for (const acceptedStoreEvidence of [
  "privacy_policy_url",
  "app_store_privacy_answers",
  "google_play_data_safety_answers",
  "guardian_consent_copy",
  "background_location_disclosure",
  "child_safety_disclosure",
]) {
  assert.ok(
    report.storeReviewEvidence.passed.includes(acceptedStoreEvidence),
    `Store-review evidence should count generated ${acceptedStoreEvidence} evidence.`,
  );
  assert.ok(
    !report.storeReviewEvidence.missing.includes(acceptedStoreEvidence),
    `Generated ${acceptedStoreEvidence} should no longer be reported missing.`,
  );
}
assert.ok(
  !report.storeReviewEvidence.missing.includes("privacy_policy_url"),
  "Published privacy-policy URL should no longer be reported missing.",
);
assert.ok(
  !report.storeReviewEvidence.missing.includes("app_store_privacy_answers"),
  "Prepared App Store privacy answers should no longer be reported missing.",
);
assert.ok(
  !report.storeReviewEvidence.missing.includes("google_play_data_safety_answers"),
  "Prepared Google Play Data safety answers should no longer be reported missing.",
);
assert.ok(
  !report.storeReviewEvidence.missing.includes("permission_education_screenshot"),
  "Generated permission education screenshot should no longer be reported missing.",
);
assert.ok(
  report.safetyAuditEvidence.missing.includes("payment_reconciliation_event"),
  "Safety-audit evidence should report missing payment reconciliation exports.",
);

checkOperationalPlatformEvidence();
console.log("Release gap report checks passed.");
