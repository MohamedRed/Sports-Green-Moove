# Parent reopens a booking chat after switching accounts on Pixel 8

On 5 December 2026, BrowserStack App Live ran the existing 17 November
`app-debug.apk` v0.1.0 upload on one Google Pixel 8 with Android 14. The
toolbar showed Local Testing active and all-URL routing off. The signed
helper was limited to the four approved loopback services for the isolated
project. The upload was selected by filename, version and date. Installed
bytes were not independently retrieved.

1. The synthetic parent opened the approved **Trajet reconnexion QA**
   booking and sent `retest parent qa` from the phone.
2. The parent signed out. The driver signed in on the same phone, opened
   the same thread and sent `retest conducteur qa`.
3. The driver signed out. After native Paste entered the credential and
   one sign-in submission, the parent Home screen was visible at the first
   check about four seconds later. The parent reopened the same thread
   and saw both messages.

The isolated backend independently verified an empty initial thread, then
exactly two stored messages from the two intended senders on the same
booking, and the parent's read receipt for the driver reply. The backend
prepared the booking and did not send either message.
[Record checkpoints](record-checkpoints.json) ·
[Original phone screenshot](parent-returned-conversation.png)

Initial keyboard-entered passwords led to sign-in rejection. Native Android
Paste allowed the affected accounts to sign in. A keyboard preview briefly
showed part of the disposable fixture password during the attempt. That view
was excluded from retained evidence. The tester signed out, ended the phone
session, stopped the scoped helper and disposed of the synthetic accounts and
credential handoff. All four loopback ports refused connections afterward.

This covers the account return and reopened thread on one phone. The
[hosted emulator replay](../android-chat-replay-terminal-d437a5cf-2026-12-05/README.md)
still records its parent Home timeout. This phone replay did not exercise its
other assertions, a real network outage, push delivery or physical tracking.
