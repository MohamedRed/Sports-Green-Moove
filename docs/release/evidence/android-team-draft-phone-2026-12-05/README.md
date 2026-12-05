# Android team conversation and draft checkpoint

On 5 December 2026, a Pixel 10 on Android 16 launched the existing App Live
upload `app-debug.apk` v0.1.0 dated 17 November. BrowserStack Local showed
an active connection with **Resolve all URLs through my network** cleared.
The signed vendor helper restricted access to the four loopback emulator
services for the `demo-sgm-local-qa` project. The uploaded bytes were not
independently retrieved during this run.

The synthetic parent signed in, opened Messages, selected Teams, and loaded
the next team page in the fixture club. The team row showed one unread item.
Opening the thread displayed the admitted message “Bonjour équipe QA”.
The [before checkpoint](before.json) independently verified two backend
messages and two operation receipts, the parent's admission boundary, and an
unchanged protected baseline of 158 records.

Chrome controls timed out during the draft-entry attempt, before the app's
composer text could be verified. The [controller result](session-results.json)
records only the first checkpoint and `completed: false` for this repeat.
The [completed 22 November phone replay](../android-team-draft-resume-2026-11-22/README.md)
retains its proof for draft recovery, one explicit send, acknowledgement
clearing and cross-account isolation. The laptop reported full swap and low
disk space around the timeout. Its cause is unconfirmed.

The controller, scoped helper and emulator services were stopped. The
helper handoff directory, fixture credential file and emulator runtime
directory were removed. All four test ports were closed. Native Chrome
control then recovered and Stop Session returned to the App Live dashboard.
The phone used synthetic test data throughout.
