# Full Android workflow at the session-restoration rotation fix

Native CI passed at source commit `f3f6a5fc3ab669974c11b42c76e4eda4da4aa9c0`.
Independent verification matched the main archive's SHA-256, all 354
ordinary test outcomes (299 passed, 55 skipped, zero failed) and the 708
paired test clock records. All 40 connected cases and 17 primary capture
transfers passed across 37 replay groups. The same workflow completed all
11 focused Android jobs, including the revised session-restoration test.

Device policy restoration was independently verified. The separate host
watcher reached an unreaped emulator process entry when its observation
window ended. The workflow and the device restoration records establish
the app test and device outcomes. Process disappearance remained
unobserved.

[Native CI run](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47573156664) ·
[Original main archive](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47573156664/artifacts/15956685484) ·
[Verification receipt](verified-matrix.json) ·
[Revised session-restoration evidence](../android-session-restoration-proxy-wait-2026-12-05/README.md)

Physical Android tracking, the emergency dialer handoff and production
safety-audit artifacts remain open.
