# PocketRealms 2.13 · The Fourth Note

## Aozora’s ward

The mint **◆ SAFE** indicator beside the clock marks the first-floor city and a one-tile buffer beyond its edge. Returning to the ward breaks wild targeting. Ordinary pursuers disappear without loot or kill credit. Gate-break enemies return to the gate if they cross into town. Wild projectiles expire inside the ward. The game checks at impact as well, including charges, ground attacks, shockwaves, fire, world-boss damage and lightning. Nearby simulated adventurers also benefit.

Walking past a crew no longer starts a street fight. The first player hit triggers retaliation. Passing bots, passive pet targeting and random lightning skip idle crews. Country road ambushes can still engage outside the ward. Player-initiated fights, wanted levels, police, duels, collisions, survival needs and voluntary Rampage slime challenges remain in play. SAFE describes protection from the wilds.

## Color and street life

- Six building finishes range from warm cream and apricot to rose, mint, sky blue and lilac. Deep blue asphalt, lavender sidewalks and coral plaza rings distinguish the main surfaces.
- Look for a cyan horizon, peach twilight, violet nights, brighter wildflowers and a stronger pink accent. These use existing materials and lighting.
- A single nearby local or pedestrian at a time gets a rounded thought bubble. The selection changes with distance. Thoughts rotate every six seconds and account for character, day, night, rain, low health, police attention, active clues and choices. Photos, menus, driving and major encounters suppress them.
- The opening chapters connect Ilsa’s missing second, Bram’s blue roof and the sound from Pell’s printer. Existing chapter goals and saves carry forward.

## Optional case file

Open **Phone → Echo**. Tap **Track GPS**, follow the pin, then reopen Echo and tap **Scan signal** near the witness. If already close enough, scan immediately. The pin follows the witness’s routine twice a second. A new manual marker takes precedence. Read past clues under **Recovered recordings**.

Find Pell, Nettle, Bram and Ilsa. The four recordings piece together the fate of Nettle’s sister Yui. Each scan saves progress. The final decision awards 150 XP once and permanently selects a perk for that save.

| Decision | Effect |
| --- | --- |
| Keep the tape | Restore 3 HP on eligible monster defeats, capped at maximum health |
| Broadcast it | Cut dash cooldown by 20%, including the electro cooldown |

Afterward, visit each witness and choose **Ask about Yui** outside story scenes. Each has a different answer for each ending.

## Echo hunter grades

Echo tracks eligible defeats starting with this update, separately from Agency standing. Hares, street fights, bot kills and Rampage slimes do not count.

| Grade | Total defeats | Promotion XP |
| --- | ---: | ---: |
| Tin | 0 | 0 |
| Copper | 5 | 40 |
| Jade | 15 | 80 |
| Opal | 35 | 120 |
| Aurora | 75 | 160 |

## Verification

- Run `node tools/ward.cjs http://127.0.0.1:8175` with Playwright installed and a local static server. It bypasses 3D rendering for deterministic checks of four boundaries, wild damage, projectiles, street escalation, GPS movement, story scans, ending lock, reactions, both perk effects and the first promotion.
- `node tools/navigation-social.mjs` covers steering, GPS and social regressions. `node tools/recovery.cjs http://127.0.0.1:8175` checks checkpoint and backup recovery.
- A separate 390 × 844 Chromium run with the 3D renderer showed the ward and thought bubble. The seeded touch smoke test (`node tools/monkey.js 113 45`) reported zero problems across 19 actions. This is limited emulation coverage. Physical iPhone and Android testing remains outstanding.
- The in-game change log and offline code cache were updated. No new runtime library or save migration is required.
