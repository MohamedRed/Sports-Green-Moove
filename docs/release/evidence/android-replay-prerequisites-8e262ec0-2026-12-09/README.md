# Android capture interruption and cellular prerequisite

At `8e262ec0f80a55cfcf816a63237e9296c7530b61`, 299 ordinary Android tests
passed and 55 were skipped, with zero ordinary failures. The schedule-change
stage passed its primary copy and backend verification. Both chat-restart
instrumentation cases passed. The following primary capture copy exited with
code 1 and stopped the full replay. The cleanup copy recovered 131 files.

As in the [preceding chat-restart interruption](../android-guest-copy-recovery-cea2b8f8-2026-12-09/README.md),
the host daemon and listener persisted, the emulator peer disappeared and
a different peer returned. Guest boot and `adbd` process identities matched
across the samples. The guest recorded a transport write failure and a new
connection's read thread 522 ms later. The cause of the lost connection remains
open.

Ten of eleven focused jobs passed. The separate chat network-recovery case
reached the isolated backend on validated Wi-Fi. The default data subscription
was already absent before the test apps were installed. The cellular request
received zero availability callbacks. The case timed out in preparation,
before disconnecting or sending the draft. Both requests were released.

The two original archive hashes matched GitHub. Device restoration and emulator
exit were verified for both jobs. [Verified evidence](verified.json)

[Full Android job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201904639/job/147956071112) ·
[Full Android archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201904639/artifacts/16239775784) ·
[Focused network job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201904639/job/147956071898) ·
[Focused network archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201904639/artifacts/16236148706)
