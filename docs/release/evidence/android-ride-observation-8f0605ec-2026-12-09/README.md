# Android parent ride observation recheck

The focused Android emulator job on `8f0605ecf24fe8bd75be8b920aba23c9149b46e8`
passed one native ride-observation case. The warning appeared after 90,232 ms
of elapsed time. A fresh position from the independent synthetic driver cleared
the warning on the parent's still-open ride screen. The original captures show
the change from **À vérifier** to **Live**, with **à l’instant** for the vehicle.
Pickup, dropoff after returning to the app, ride completion, history and sign-out
also completed in the same case.

The archive SHA-256 matched GitHub's listing. All 38 source hashes matched both
the tested commit and the current checkout. The fixture and test app were cleaned
up, and the emulator restoration record passed. [Verified receipt](verified.json)

The synthetic run verifies the connected app behavior. The
[Pixel 8 preflight](../android-app-live-trace-2026-12-09/README.md) remains failed
on the isolated App Live route. Physical GPS, map rendering, provider tracking
and release acceptance remain open.

[Focused job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201083139/job/147953264942) ·
[Original artifact](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/48201083139/artifacts/16236876626)
