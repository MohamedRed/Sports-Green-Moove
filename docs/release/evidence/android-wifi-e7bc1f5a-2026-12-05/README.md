# Android emulator Wi-Fi recheck at `e7bc1f5a`

[Web Integration Smoke](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47576997417)
passed on this revision, including the required aggregate and all three
job groups. The release-gap report found every automated flow item present.

The [main Android job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47576997427/job/145852496421)
stopped at emulator setup. Wi-Fi appeared in 58 of 59 samples, but none
showed validated default Wi-Fi in the fixed three-minute observation
window. The last sample showed validated cellular as the default and
unvalidated Wi-Fi available. The test apps were absent throughout and the
instrumentation did not start. The archive contains the initial validation
history without probe events. No final history was collected.

All 11 separate focused Android jobs passed. The same-revision
[chat recovery job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47576997427/job/145852496592)
reached validated default Wi-Fi in 4.833 seconds, passed its native case,
and verified policy restoration and emulator shutdown. The retained host
resolver observations matched across the two runners. They do not establish
which resolver the emulator used or why Wi-Fi validation diverged.

[Main archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47576997427/artifacts/15956524782) ·
[Focused archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47576997427/artifacts/15957688194) ·
[Verified comparison](verified-wifi.json) ·
[Earlier complete matrix](../android-full-gate-f3f6a5fc-2026-12-05/README.md)
