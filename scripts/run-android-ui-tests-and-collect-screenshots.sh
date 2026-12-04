#!/usr/bin/env bash
set -u

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
android_dir="$repo_root/android"
output_dir="$android_dir/app/build/outputs/store-review-screenshots"
remote_dir="/sdcard/Download/sgm-store-review"

mkdir -p "$output_dir" || exit 1
export SGM_FOCUSED_UI_CASE=full-matrix
node "$repo_root/scripts/qa/observe-network-bootstrap.mjs" "$output_dir/network-bootstrap" || exit 1
node "$repo_root/scripts/qa/wait-disposable-wifi.mjs" "$output_dir/network-readiness" || exit 1
device_receipt="$output_dir/disposable-device-setup.json"
node "$repo_root/scripts/qa/configure-continuous-disposable.mjs" > "$device_receipt" || exit 1
restore_test_store() {
  suite_status=$?
  restore_status=0
  node "$repo_root/scripts/qa/restore-continuous-disposable.mjs" "$device_receipt" > "$output_dir/disposable-store-restore.json" || restore_status=$?
  if [[ "$restore_status" -eq 0 && "${GITHUB_ACTIONS:-false}" == true && "${RUNNER_OS:-}" == Linux ]]; then
    node "$repo_root/scripts/qa/observe-emulator-shutdown.mjs" start full-matrix || printf '::warning::Read-only CI host observation unavailable; original outcomes unchanged.\n'
  fi
  if [[ "$suite_status" -ne 0 ]]; then exit "$suite_status"; fi
  exit "$restore_status"
}
trap restore_test_store EXIT
export SGM_PREINSTALLED_TEST_APKS_RECEIPT="$device_receipt"

set +e
node "$repo_root/scripts/qa/observe-and-run-ordinary-android-ui.mjs"
test_status=$?
set -e

node "$repo_root/scripts/qa/verify-disposable-installations.mjs" "$device_receipt" > "$output_dir/disposable-installations-verified.json"

if [[ "$test_status" -ne 0 ]]; then
  if ! node "$repo_root/scripts/qa/collect-ordinary-android-failure.mjs" "$output_dir/ordinary-failure"; then
    echo "::warning::Could not collect ordinary-suite process diagnostics; original test failure is preserved"
  fi
fi

collect_component_evidence() {
  mkdir -p "$output_dir" || return 1
  if ! adb pull "$remote_dir" "$output_dir"; then
    echo "::warning::No Android store-review screenshots were pulled from $remote_dir"
    if [[ "$test_status" -eq 0 ]]; then return 1; fi
  fi

  if [[ "$test_status" -ne 0 ]]; then
    mkdir -p "$output_dir/partial-components" || return 1
    for name in received-ratings-large-text.png review-trip-context-large-text.png review-trip-context-unavailable.png review-trip-context-choices.png session-exit-narrow.png session-exit-wide-dark.png; do
      component_capture="/sdcard/Android/data/be.sportgreenmoove.app/files/local-ui-evidence/$name"
      if adb shell test -s "$component_capture"; then
        adb pull "$component_capture" "$output_dir/partial-components/$name" || \
          echo "::warning::Could not retain the partial profile/review component capture: $name"
      fi
    done
    for directory in sgm-trip-changes sgm-payment-confirmation sgm-session-restoration sgm-booking-review sgm-booking-feedback sgm-emergency-contact sgm-team-enrollment sgm-team-history sgm-child-emergency-components sgm-neutral-text sgm-feedback-text sgm-feedback-diagnostics sgm-booking-dates sgm-team-chat-components; do
      if adb shell test -d "/sdcard/Download/$directory"; then
        if ! adb pull "/sdcard/Download/$directory" "$output_dir/partial-components"; then
          echo "::warning::Could not collect partial component screenshots: $directory"
        fi
      fi
    done
  fi

  if [[ "$test_status" -eq 0 ]]; then
    adb pull /sdcard/Download/sgm-notification-read "$output_dir" || return 1
    for stem in unread confirmed unconfirmed narrow-error; do
      for suffix in .png -window.png; do
        if [[ ! -s "$output_dir/sgm-notification-read/notification-read-$stem$suffix" ]]; then
          echo "Missing notification read component capture: $stem$suffix" >&2
          return 1
        fi
      done
    done
    adb pull /sdcard/Download/sgm-team-chat-components "$output_dir" || return 1
    for stem in team-chat-narrow team-chat-denied team-chat-unconfirmed team-chat-confirmed team-read-count-narrow team-read-visible team-read-error team-read-retry team-read-revoked; do
      for suffix in .png -window.png .json; do
        if [[ ! -s "$output_dir/sgm-team-chat-components/$stem$suffix" ]]; then
          echo "Missing team chat component evidence: $stem$suffix" >&2
          return 1
        fi
      done
    done
    for stem in team-draft-read-error team-draft-write-error; do
      for suffix in .png -window.png; do
        if [[ ! -s "$output_dir/sgm-team-chat-components/$stem$suffix" ]]; then
          echo "Missing team draft error component evidence: $stem$suffix" >&2
          return 1
        fi
      done
    done
    adb pull /sdcard/Download/sgm-neutral-text "$output_dir" || return 1
    for screen in search trips; do
      for theme in light dark; do
        for format in phone wide; do
          for suffix in .png -window.png .json; do
            if [[ ! -s "$output_dir/sgm-neutral-text/$screen-$theme-$format$suffix" ]]; then
              echo "Missing neutral text evidence: $screen-$theme-$format$suffix" >&2
              return 1
            fi
          done
        done
      done
    done
    adb pull /sdcard/Download/sgm-feedback-text "$output_dir" || return 1
    for screen in notices ride input; do
      for theme in light dark; do
        for format in phone wide; do
          for suffix in .png -window.png .json; do
            if [[ ! -s "$output_dir/sgm-feedback-text/$screen-$theme-$format$suffix" ]]; then
              echo "Missing feedback text evidence: $screen-$theme-$format$suffix" >&2
              return 1
            fi
          done
        done
      done
    done
    for screen in auth search chat-error chat-limit chat-sending; do
      for theme in light dark; do
        for format in phone wide; do
          for suffix in .png -window.png .json; do
            if [[ ! -s "$output_dir/sgm-feedback-text/form-$screen-$theme-$format$suffix" ]]; then
              echo "Missing form feedback evidence: form-$screen-$theme-$format$suffix" >&2
              return 1
            fi
          done
        done
      done
    done
    adb pull /sdcard/Download/sgm-booking-dates "$output_dir" || return 1
    for screen in requests trips payments; do
      for kind in scheduled unknown; do
        for theme in light dark; do
          for format in phone wide; do
            for suffix in .png -window.png .json; do
              if [[ ! -s "$output_dir/sgm-booking-dates/$screen-$kind-$theme-$format$suffix" ]]; then
                echo "Missing booking date evidence: $screen-$kind-$theme-$format$suffix" >&2
                return 1
              fi
            done
          done
        done
      done
    done
    adb pull /sdcard/Download/sgm-child-emergency-components "$output_dir" || return 1
    for stem in child-emergency-readonly-narrow child-emergency-access-denied child-emergency-landscape-changed; do
      for suffix in .png -window.png; do
        if [[ ! -s "$output_dir/sgm-child-emergency-components/$stem$suffix" ]]; then
          echo "Missing child contact component capture: $stem$suffix" >&2
          return 1
        fi
      done
    done
    adb pull /sdcard/Download/sgm-team-history "$output_dir" || return 1
    for name in team-history-paging.png team-history-paging-window.png team-history-redacted-child.png team-history-redacted-child-window.png; do
      if [[ ! -s "$output_dir/sgm-team-history/$name" ]]; then
        echo "Missing team history component capture: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-team-enrollment "$output_dir" || return 1
    for name in team-requested.png team-requested-window.png team-approved-narrow.png team-approved-narrow-window.png; do
      if [[ ! -s "$output_dir/sgm-team-enrollment/$name" ]]; then
        echo "Missing team enrollment component capture: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-emergency-contact "$output_dir" || return 1
    for name in emergency-editor-narrow.png emergency-editor-narrow-window.png emergency-editor-changed.png emergency-editor-changed-window.png; do
      if [[ ! -s "$output_dir/sgm-emergency-contact/$name" ]]; then
        echo "Missing emergency contact component capture: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-payment-confirmation "$output_dir" || return 1
    for name in connect-narrow.png connect-opening.png received-ratings-large-text.png review-trip-context-large-text.png review-trip-context-unavailable.png review-trip-context-choices.png session-exit-narrow.png session-exit-wide-dark.png; do
      adb pull "/sdcard/Android/data/be.sportgreenmoove.app/files/local-ui-evidence/$name" "$output_dir/$name" || return 1
      if [[ ! -s "$output_dir/$name" ]]; then
        echo "Missing profile or driver account component capture: $name" >&2
        return 1
      fi
    done
    for name in payment-pending-narrow.png payment-pending-narrow-window.png payment-review.png payment-review-window.png; do
      if [[ ! -s "$output_dir/sgm-payment-confirmation/$name" ]]; then
        echo "Missing payment confirmation component capture: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-session-restoration "$output_dir" || return 1
    for name in session-restoration-error.png session-restoration-narrow.png; do
      if [[ ! -s "$output_dir/sgm-session-restoration/$name" ]]; then
        echo "Missing session restoration screen: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-booking-review "$output_dir" || return 1
    for name in booking-review-required.png booking-review-narrow.png; do
      if [[ ! -s "$output_dir/sgm-booking-review/$name" ]]; then
        echo "Missing booking review screen: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-booking-feedback "$output_dir" || return 1
    for name in booking-feedback-sending-narrow.png booking-feedback-confirmed-narrow.png booking-feedback-width-probe.json; do
      if [[ ! -s "$output_dir/sgm-booking-feedback/$name" ]]; then
        echo "Missing booking feedback screen: $name" >&2
        return 1
      fi
    done
    adb pull /sdcard/Download/sgm-trip-changes "$output_dir" || return 1
    for name in trip-change-driver-proposed.png trip-change-parent-review-large-text.png trip-change-parent-accepted.png trip-change-parent-declined.png trip-change-applied-balance-due.png trip-draft-restored-large-text.png; do
      if [[ ! -s "$output_dir/sgm-trip-changes/$name" ]]; then
        echo "Missing trip change screen: $name" >&2
        return 1
      fi
      window_name="${name%.png}-window.png"
      if [[ ! -s "$output_dir/sgm-trip-changes/$window_name" ]]; then
        echo "Missing native trip change display capture: $window_name" >&2
        return 1
      fi
    done
    screenshot_count="$(find "$output_dir" -type f -name "store-*.png" -size +0c | wc -l | tr -d " ")"
    if [[ "$screenshot_count" -lt 8 ]]; then
      echo "Expected at least 8 non-empty Android store-review screenshots, found $screenshot_count." >&2
      return 1
    fi
  fi
}

capture_status=0
collect_component_evidence || capture_status=$?
if [[ "$capture_status" -ne 0 ]]; then
  if ! node "$repo_root/scripts/qa/adb-host-health.mjs" component-transfer "$output_dir/adb-host-component-transfer.json"; then
    echo "::warning::Host transport observation unavailable; original component failure is preserved"
  fi
fi
replay_status=0
node "$repo_root/scripts/qa/run-local-android-flows.mjs" || replay_status=$?
if [[ "$replay_status" -ne 0 ]]; then
  if ! node "$repo_root/scripts/qa/adb-host-health.mjs" local-replay "$output_dir/adb-host-local-replay.json"; then
    echo "::warning::Host transport observation unavailable; original replay failure is preserved"
  fi
fi

printf 'Ordinary tests: %s; component evidence: %s; local replay: %s\n' "$test_status" "$capture_status" "$replay_status"
printf '{"scope":"native-suite-exit-status-not-flow-verification","ordinaryTests":%s,"componentEvidence":%s,"localReplay":%s}\n' \
  "$test_status" "$capture_status" "$replay_status" > "$output_dir/native-suite-status.json"
if [[ "$test_status" -ne 0 ]]; then exit "$test_status"; fi
if [[ "$capture_status" -ne 0 ]]; then exit "$capture_status"; fi
exit "$replay_status"
