# Pocket Realms QA

Baseline commit 6124d07. Work on codex/realms-qa. Record the reproduction, change, tests and gaps for each pass. Use disposable browser profiles for save tests.

## Reproduce the smoke test

From the repository root, run `python3 -m http.server 8100 --bind 127.0.0.1`. In another terminal with Playwright available, run `node tools/smoke.cjs`. Set CHROMIUM to a local Chromium executable if needed. Software WebGL can take several minutes.

The test seeds a sibling cache and an old Realms cache, registers the worker explicitly on localhost, retrieves release data offline, then opens the 360 × 640 touch UI with the cinematic skipped. It checks the version, all six portraits and entry into play. This covers one cached resource. A complete offline reload requires separate testing.

## First pass

- The decorative particle container occupied a grid row, pushing the loading title down. Take it out of flow and scale the title on narrow displays. Checked static layout at 320 × 568, 360 × 640, 568 × 320 and 1280 × 720.
- The picker showed identical temporary models while VRMs loaded. Use initials until each model resolves. Draw each loaded portrait once. Removed the two hidden canvas draws and periodic portrait refresh. Frame rate remains to be measured.
- Restrict cache cleanup and fallback to Realms. Pocket City, Pocket Soccer and Pocket Survival also delete unrelated caches on activation in their current main branches. Updates there can still evict Realms data on a shared origin. No sibling projects changed.

## Remaining passes in priority order

1. Save and resume, slot isolation, malformed data, import and export, background and reload.
2. Title, help and settings, keyboard, touch, orientation and short screens. Check long names and reduced motion.
3. First quest, dialogue, movement, inventory, crafting, survival, death and respawn.
4. Floor transitions, progression, rewards, economy, achievements and daily reset.
5. Travel, rides, vehicle exits, minigames and interrupted activities.
6. Multiple tabs, online and offline transitions, complete cached launch and update behavior.
7. Measure startup and frame times, memory across repeated scene changes and slow asset failures. Compare against the baseline using identical browser settings.
8. Review landing page and documentation against actual controls and release notes. Format touched code, rerun regressions and record remaining device gaps.
