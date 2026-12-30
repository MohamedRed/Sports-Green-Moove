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

## Hosted retest on 5 December

The corrected test passed at `f3f6a5fc3ab669974c11b42c76e4eda4da4aa9c0`.
The simulated error survived the first rotation. The explicit retry
recovered the same parent account, and the subsequent portrait rotation
restored Home. The proxy retained the four expected restoration statuses.
Verification matched the archive digest, 31 source hashes and five screen
captures, and confirmed device policy restoration and emulator shutdown.
[Focused CI job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47573156664/job/145840388776) ·
[Original CI artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47573156664/artifacts/15955650154) ·
[Verification receipt](verified-retest.json)

The separate main job at `03af5f91` repeated the 299 ordinary passes, 55
skips, 40 connected replay passes and 17 verified capture transfers.
The full workflow on that older revision had a separate coverage check
failure. [Main job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47569271317/job/145828099466)
