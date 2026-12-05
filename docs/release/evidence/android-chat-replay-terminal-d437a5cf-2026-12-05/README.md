# Android CI chat replay stops after an account switch

The [full Android job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47554286133/job/145780841219)
failed at `d437a5cf7fb662663dd4e4ecec93a84102f84b31`.
The ordinary suite completed all 354 cases with 299 passes, 55 skips and
zero failures. Component evidence collection exited successfully. The isolated
replay stopped in `LocalChatFlowTest` after the driver reply. The test signed
out, tapped the synthetic parent's sign-in button and waited 60 seconds for the Home
screen. That check timed out, so the remaining chat assertions were unexecuted.
The retained diagnostics do not explain the missing Home screen.

The [separate chat network job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47554286133/job/145780841789)
stopped in network preparation, before disconnecting or sending a message. It
observed reachable Wi-Fi, no default mobile-data subscription and zero cellular
availability callbacks. The two failed jobs reached different checkpoints.

The full job restored the disposable device and the host observer saw the
emulator exit. The focused job released both network requests and independently
verified device restoration. The focused live tracking reconnect case
[passed in the same run](../android-driver-connection-interruption-2026-12-05/README.md).
The complete [earlier Android run](../android-full-gate-896060f3-2026-12-05/README.md)
remains evidence for its own revision. Physical tracking acceptance stays open.

The [sanitized summary](verified-summary.json) binds the results to the exact
[main artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47554286133/artifacts/15948356825)
and [focused artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47554286133/artifacts/15947556338).
Both downloaded archives matched the provider's reported size and SHA-256.

## Passing focused network rerun

The [focused network rerun](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559039513/job/145795780982)
at `c8a57912289a1b0bbebc2eae2bf9ffb7a26cd1b7` passed. It reached the controlled
network interruption, retained the unsent draft, restored the connection and
confirmed an explicit retry. The synthetic case verified two message records,
two notification records and zero duplicate messages. After switching users,
the other account's draft was clear and the parent's private draft returned
with the parent account.

The original [artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47559039513/artifacts/15949627001)
matched the provider's size and SHA-256. All 31 recorded source hashes matched
the producing commit. The primary capture transfer passed, both network
requests were released, the device was restored, and the four test endpoints
closed. The rerun confirms this focused case. The earlier cellular prerequisite
failure and the full replay's parent Home timeout remain separate observations.
[Verified focused recovery](verified-focused-recovery.json)
