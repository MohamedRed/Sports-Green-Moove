# Complete Android emulator replay on 5 December

Native CI passed at `6e93bd692850bc48ef2577fb05d6800c8843613c`. The
original archive matched GitHub's SHA-256. The ordinary transcript and JUnit
report agree on 299 passes, 55 explicit skips and zero failures. The clock
stream contains 708 records covering the 354 ordinary cases.

The connected replay completed 40 native cases in 37 groups. All 32 replay
transcripts and all 17 required primary capture transfers passed. All eleven
focused jobs passed, as did their aggregate. Device policy restoration and
test package removal were verified. The host observer confirmed emulator exit.
[Verified archive receipt](verified.json)

The checkout comparison at `e1f19a7c` matched the tested revision in `android`,
`functions`, `packages` and the Native CI workflow. Later changes include
test diagnostics. The later [schedule capture interruption](../android-full-copy-interruption-8f0605ec-2026-12-09/README.md)
and [chat replay interruptions](../android-replay-prerequisites-8e262ec0-2026-12-09/README.md)
remain recorded. Physical tracking, the emergency dialer capture and the
production safety audit remain open.

[Native CI run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47579667564) ·
[Original main archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47579667564/artifacts/15959795497)
