# Android tracking test route and checkpoint replay

The 9 December Pixel 8 trial recorded two GPS uploads, an initial screen fetch and
zero live-location callbacks. Its only database connection sample was offline.
The retained APK comparison shows that the Firebase database SDK opens a direct
Java socket for the isolated build's plain WebSocket connection. The earlier
Pixel 9 Pro control independently reached the local HTTP marker and received
`ECONNREFUSED` from a direct socket to the same loopback address and port. The
emulator with a direct database connection refreshed the open ride display after
reconnecting. [Pixel 8 trace](../android-app-live-trace-2026-12-09/README.md) ·
[APK transport](../android-ride-trace-build-2026-12-05/README.md) ·
[Pixel 9 Pro control](../native-socket-probe-2026-10-25/README.md) ·
[Emulator reconnection](../android-driver-connection-interruption-2026-12-05/README.md)

BrowserStack documents HTTP and HTTPS support in Local Testing and explains why
raw TCP connections fail through that path. The results are consistent with this
transport constraint on the isolated test route. The December phone run did not
capture a socket-level failure. Production tracking and the remaining physical
release scenarios are still open.
[BrowserStack Local TCP documentation](https://www.browserstack.com/docs/local-testing/references/faqs#why-do-my-tcp-connections-fail-during-local-testing)

The checkpoint controller had a separate input race. It started `readline`
before fixture setup and entered the `for await` loop afterward. Before and after
the fix, the actual CLI was run in a pseudo-terminal against the isolated demo
backend. In each run `prepared` was sent after the controller created its private
output directory and before it wrote the baseline. `stop` was sent after the
ready message. The original CLI recorded zero checkpoints. The corrected CLI
buffered and verified `prepared` once. Both stopped incomplete, closed the admin
clients and made zero production writes. The demo services were then stopped and
their private runtime and session file were removed.
[Sanitized before and after receipts](observer-replay.json) ·
[Node readline input ordering](https://github.com/nodejs/node/blob/v22.x/doc/api/readline.md#rlsymbolasynciterator)
