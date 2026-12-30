# Galaxy S24 offline mode and default network restoration

On 5 December 2026, BrowserStack App Live installed the existing 17 November
`app-debug.apk` v0.1.0 upload on a Galaxy S24 running Android 16. The dashboard
identified the build by filename, version and upload date. The app started at
sign-in. The session stayed signed out and used no Local tunnel.

| Action | Observation |
| --- | --- |
| Choose Offline Mode in Throttle Network | App Live reported that the device was offline. The device view dimmed and showed a progress indicator. |
| Reopen Throttle Network | Offline Mode was selected. The restore option was initially disabled and subsequently became available. |
| Choose Turn off network simulation | The default profile was selected and App Live confirmed that the network change was applied. The phone responded to Home. |
| Open the app from the launcher | The sign-in screen returned with empty fields. |
| Stop Session | App Live returned to the uploaded-app dashboard. |

This confirms the test controls on Galaxy S24 in addition to the [earlier
Pixel 10 check](../android-app-live-reactivation-2026-12-05/README.md).
Packet measurements and resumed uploads during an active ride remain open
for the `network_loss` tracking scenario.
[BrowserStack's network simulation documentation](https://www.browserstack.com/docs/app-live/advanced-features/network-simulation#offline-mode)

## Separate CI file-transfer probe

The [generated-file diagnostic](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47563944474/job/145811332122)
at `e78894607471624b0dafbaaa759cc24376ef6441` verified the content of all 32
primary transfers and confirmed that its generated fixtures were removed.
It used emulator 37.3.10 and Android platform-tools 37.0.3 on a disposable
device with no product app. The probe used only generated files.
The [original archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47563944474/artifacts/15951460583)
matched the provider's size and SHA-256. Its 32 individual trial records
matched the aggregate result exactly.

| Artifact | Bytes | SHA-256 |
| --- | ---: | --- |
| ZIP | 16,402 | `42fca9851f8a0ac91ea7db0fc860bef89a537bab50f8ec6cc3101d608686f5c3` |
| `result.json` | | `58c1ca3a012b0a846bba33d01db627feeacc8d3e0b71f439a41fbb5a7b7df710` |
| `environment.json` | | `3d12cbf696e5e4367f47f4bbd2d9c84279b32115dbe4ab1b86b606aa43a4ff9f` |

The [two full app replays](../android-matrix-copy-recheck-2026-12-05/README.md)
experienced emulator disconnections during evidence transfers. The cause
remains undetermined after the passing generated-file probe.
