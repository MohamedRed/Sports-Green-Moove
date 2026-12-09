# Complete Android CI run on 9 December

Native CI passed at `e1f19a7c`. The original main and focused chat archives matched GitHub’s SHA-256 digests. The ordinary transcript and JUnit report record 299 passes, 55 explicit skips and zero failures. The transcript verifies all eleven departure and search-option cases, including invalidating an old search result after a time change.

The connected replay passed 40 cases across 37 groups. Its 32 native transcripts and all 17 primary capture transfers passed. All eleven independently hosted focused jobs, their aggregate, and the native unit tests passed. The main and focused chat runs both verified cellular handover, offline draft retention and a single send on retry. Both archives verified device policy restoration, local test package removal and emulator exit.

This run used the earlier time-picker helper. Separate runs stopped at the same minute-field write in search and trip scheduling. The later helper correction has its own CI run. [Time-picker failure and rerun evidence](../android-search-time-picker-1dce3ba6-2026-12-09/README.md)

Physical tracking remains open.

[Complete Native CI run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48208107438) · [Main archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48208107438/artifacts/16242364661) · [Chat archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48208107438/artifacts/16238968961) · [Verification record](verified.json)
