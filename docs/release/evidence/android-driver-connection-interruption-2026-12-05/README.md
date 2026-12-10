# The Android driver screen goes stale when its live database connection stops

The focused Android emulator run confirmed the connected driver screen could
receive a new GPS position while **Course active** stayed open. The test then
disconnected only the Realtime Database client. A new GPS point reached the
backend through the callable path. The driver screen showed
**Position à vérifier avant confirmation** while the authenticated backend
read returned the new point, captured within the previous 45 seconds.

After the test asked the client to reconnect, the connection indicator stayed
offline through the 20-second observation window. The case ended at that
assertion. The failure capture transferred during cleanup and the emulator
reported device restoration. [Verified observations](verified-interruption.json)

An unauthenticated WebSocket handshake against the same isolated Realtime
Database emulator supplied `10.0.2.2:9000` as the Android peer's destination
header. The server advertised `127.0.0.1:9000` in its initial and reconnect
greetings. The Firebase Android SDK retains the advertised host for subsequent
connections. The fixture now binds that single device port to the owned
loopback database before the test starts and verifies that the binding is
removed during cleanup.
[Firebase Android connection code](https://github.com/firebase/firebase-android-sdk/blob/main/firebase-database/src/main/java/com/google/firebase/database/connection/PersistentConnectionImpl.java)

The retained BrowserStack APK's bytecode uses OkHttp for callable requests
and a Java socket for the Realtime Database WebSocket. The controlled emulator
result shows how a disconnected position listener can leave the screen stale
while uploads succeed. The Pixel 8 and Pixel 10 sessions still need their own
connection trace. [BrowserStack Local TCP documentation](https://www.browserstack.com/docs/local-testing/references/faqs#why-do-my-tcp-connections-fail-during-local-testing)

[Focused CI job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47551482271/job/145771957786) ·
[Original CI evidence](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47551482271/artifacts/15947026837)

## Passing replay with the corrected fixture

The focused rerun observed the Realtime Database client online, offline and
online again. The backend point was 30,878 ms old when the warning appeared.
When the client reconnected, the warning cleared and the driver screen
displayed the newly received point at 31 seconds. The ride stayed open
throughout the test.

One Android instrumentation case passed. All 43 source-file hashes and seven
capture hashes matched. The test removed the temporary database binding,
restored the emulator and closed all four local service endpoints.
[Verified recovery](verified-recovery.json)

[Passing focused CI job](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47554286133/job/145780841757) ·
[Recovery CI evidence](https://github.com/MohamedRed/Sports-Green-Moove/actions/runs/47554286133/artifacts/15946789507)
