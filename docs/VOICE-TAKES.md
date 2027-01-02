# Adding voice takes

List what is missing:

    node tools/voice-gaps.mjs --csv gaps.csv

`choice` rows are spoken answers, one per hero. `line` rows are pages and subtitles
from `tools/cast-lines.mjs`; `dynamic` rows are assembled from save data. A `no` under
"Player reads it" means that call path may not play a take, so confirm it in game
before recording. The list does not cover close-up captions (`insert()`), every
assembled page variant, or anything after quest chapter 6. Several `line` speakers
are page headings, not people.

For each take:

1. Save `sounds/voice/cast/<stem>.mp3`, shortened by 1.12 without a pitch change, like
   the shipped takes (`CAST_TEMPO` in `js/eclipse/voice.js`).
2. Add one entry to `js/eclipse/cast-cues.js`. Copy `Exact text` character for character.
   - Choice: `"reply-<hero>-<n>": {"speaker": "You", "avatar": <hero>, "route": "hero-reply", "text": "…"}`
     Heroes are 1 Shibu, 2 Shino, 3 Vivi, 4 Vita, 5 Seren, 6 Fumiriya. Use an unused `<n>`.
   - Anyone else: `speaker` and `route` from the CSV, no `avatar`. Only the named speaker
     ever plays it. A take under a page heading also needs `"heading"`.
   - A reading that changes speaker needs `breaks` (and `first`), timed in seconds of
     the recording before it was shortened.
3. Remove the filled entries from `HERO_GAPS` or `KNOWN` in `tools/voice-gaps.mjs`.
4. Run `node tools/voice-gaps.mjs`, `node tools/cast-voice.mjs` and
   `node tools/hero-reply.mjs`, then `node tools/offline-manifest.mjs` for the release.

For Chapters One and Two, also run `node tools/chapter-story-voice.mjs`. It plays
each line as the game dispatches it, including lesson close-ups, table captions and
choice-assembled pages that the list above does not see. Missing speech fails the test.
Run node tools/chapter-chats.mjs for optional trail conversations and the five
companions. Set REPORT to a filename to save the speaker, exact text and take.
`node tools/chapter-story-triggers.mjs` runs the main triggers in all three Dialogue
settings. Run `node tools/chapter-voice-coverage.mjs` to verify the files and routes.
The regression suite fails on any missing opening village take. It also checks
resuming each step of a conversation and warnings heard before word spreads
the next day. These tests check routing. Check performances by ear.

## Mixed story pages

When a recording contains only the quoted speech, mark the cue with
`quotesOnly: true`. Keep the full page in `text`. Each passage between curly
double quotes is hidden in Voices Only while the take plays. Actions stay visible.
Use `variants` for full page strings with precisely the same spoken words around
different actions. Give each new branch a save fixture in the voice gap test.
A take recorded as plain speech (a passing remark or talk line) can also serve a
story page: list the full page under `scenes`, with those exact words as its only
quotation. The cue's own text keeps playing as before.

Keep a partially cast page in `KNOWN` until all six portraits have takes.

Run `tools/arrival-voice.cjs` and `tools/muster-reply.cjs` with Node, WebKit and
a local game server. The former checks real audio, actor movement and readable
fallbacks. The latter uses a stand-in to exercise input and timing for two
unrecorded answers. It cannot certify their performances.
