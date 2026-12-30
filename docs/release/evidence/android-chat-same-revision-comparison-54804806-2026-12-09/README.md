# Chat network recovery on two Android emulators

Both jobs ran at `54804806247bee60dda515c472fe8605c0a344b8` on December 9. The run recorded 299 ordinary tests passed, 55 skipped, and all eleven focused jobs passed.

The full replay captured the successful chat restart and then timed out after 30 seconds while preparing cellular service. For that case, validated Wi-Fi still reached the backend. The emulator reported no default data subscription and received no cellular availability callback. The test stopped before it disconnected the network or attempted to send the message.

Both emulators initially reported no default or active data subscription before app installation. The full job reported the SIM as `READY` at that point and the focused job reported `LOADED`. By the focused app’s first observation, Android had selected a default data subscription. The focused job reached the backend over cellular alone, verified the offline state, and restored Wi-Fi. The draft survived the outage and the explicit retry sent it once. The receipt recorded two messages including the reply, zero duplicates, and two notifications.

The verification checked both archive digests, the focused job’s 31 source hashes against Git, and device restoration and emulator exit for both jobs. The cause of the different subscription behavior is still open. Physical Android tracking acceptance remains open.

- [Full replay job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48202727347/job/147958878363) · [Archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48202727347/artifacts/16239113587)
- [Focused chat job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48202727347/job/147958879199) · [Archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48202727347/artifacts/16238715494)
- [Verification record](verified.json)
