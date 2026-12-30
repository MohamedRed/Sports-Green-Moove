# The full Android matrix passes at 1d50ee24

The [hosted Native CI run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47566140240)
passed at `1d50ee24f8b58a09b368b14f61cb62fd89990a33`. The ordinary suite
recorded 299 passes, 55 skips and zero failures across 354 cases. All 40
connected replay cases passed, all 17 required capture copies passed, and
device policy restoration was verified. The host observer recorded the
emulator process exiting. All 11 focused Android jobs passed.

The [verified matrix record](verified-matrix.json) binds the main and focused
results to their original archive sizes and SHA-256 digests. The review checked
the ordinary transcript, its JUnit report and 708 paired clock records. It also
verified all 32 connected replay transcripts, the original capture receipts
and the independent restoration records. Physical tracking and the emergency
dialer handoff remain open.

## Separate generated-file diagnostic

The [passing diagnostic](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47569271356)
verified all 32 generated-file transfers. The [later failed diagnostic](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47569799265)
verified its first 23 transfers and stopped on the 24th. Both used emulator
37.3.10, the same platform-tools 37.0.3 binary, software rendering and a
disposable Pixel 6 profile. The [archive comparison](verified-generated-transfer.json)
binds these observations to the exact runs and original ZIP digests.

During the failed diagnostic, the host ADB server and emulator processes and
their listeners remained present in both samples. The established emulator
peer connection disappeared. The guest log recorded a transport error and
new connection threads under the PID sampled before the transfer. The boot
and process-birth samples after the failed copy were unavailable. The cleanup
later removed the generated files and verified their absence. The cause of
the connection loss remains undetermined.
