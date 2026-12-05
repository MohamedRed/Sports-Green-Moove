# Android session restoration control timeout during rotation

At `d077356c837c4c1dc26b06537b5e325b81a9a7a3` the [main Android matrix](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47568607940/job/145826032334)
recorded 299 ordinary passes, 55 skips, 40 passing connected replay cases and
17 verified capture transfers. The [independent session-restoration job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47568607940/job/145826032568)
failed, which also prevented the focused aggregate from passing.

The instrumentation timed out reading the test proxy's state while waiting
for the portrait screen after a successful explicit retry. The failure
capture showed a resumed activity, the same authenticated synthetic parent
and the loading screen. The proxy separately recorded four restoration
responses in order, `503, 503, 200, 200`. A read-only TCP sample connected
to the proxy during the failure observation. These records leave the final
Home screen and the cause of the timed-out response unverified.

The [verified failure receipt](verified-focused-restoration.json) records the
raw archive SHA-256, selected member hashes and completed device-policy
restoration. [Original focused archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47568607940/artifacts/15953178182)

The test now waits for a different resumed activity and the expected
Compose screen before reading the proxy once at each checkpoint. The
independent host verifier still requires the exact four responses, the
same parent and the original captures. AndroidX lifecycle queries use the
UI thread. [AndroidX lifecycle monitor API](https://developer.android.com/reference/androidx/test/runner/lifecycle/ActivityLifecycleMonitor#getActivitiesInStage(androidx.test.runner.lifecycle.Stage))
