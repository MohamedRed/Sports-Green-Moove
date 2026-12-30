# Authenticated driver receives the updated vehicle position

The isolated Firebase runtime on the laptop used the current repository's
callables and synthetic driver, parent and unrelated accounts. All four
services were bound to loopback. The driver started one free booked trip
and submitted two simulated positions using `writeLocationBatch`. Each
reader then called `getActiveRide` for the exact ride ID.

The first position was submitted with a capture time just over two
minutes old. The driver received that position with the stale flag set
and an age of 125,749 ms. After a newer submission, the driver and parent
both received that exact new position with the stale flag cleared.
The driver's response reported 1,034 ms and the parent's reported
1,655 ms. The unrelated account was denied access.
[Sanitized check output](readback.json)

The earlier [BrowserStack driver trial](../android-live-display-app-live-2026-12-05/README.md)
showed that the phone can upload both positions while the displayed age
continues to grow. This local read establishes what the callable can
return to the driver when invoked. Live update delivery and the cause
of the stale phone display remain open.

The standard ride-observation service suite now checks the driver's
transition from stale to fresh and compares its new point with the
parent's response. The test uses the existing scoped run in Backend CI
and Web Integration Smoke.
