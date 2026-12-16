# Pocket Realms 2.14 · Weather & Wayfinding

## Phone and recovery

The phone, map and backpack now pause background 3D drawing while keeping interface events and network updates active. Changing Battery Saver requests a single redraw. The backpack portrait runs at 10 FPS. The phone cancels pending app refreshes and drops hidden app content on exit.

Opening a menu releases held controls and checkpoints the save, with a two-second limit on repeated menu saves. No save conversion is needed. Mobile phone menus skip the full-screen blur, stacked blur effects and large entrance animation. Keyboard and rotation changes defer WebGL buffer resizing until the world is shown again. The text canvas skips redundant size assignments.

After a recent interrupted mobile session, including a manual reload during play, the renderer uses a lighter effects profile and at most 75% render scale for that session. This temporary cap leaves saved graphics preferences unchanged.

## Weather

Open the phone to see current conditions, wind direction and the next two changes. The forecast updates at 06:00, 10:00, 14:00, 18:00 and 22:00 in game time. The forecast follows the floor, day and time, so reloading the same save gives the same conditions.

- The first day in Aozora starts clear. Showers arrive at 10:00 and a breeze at 14:00.
- Clear, breezy, mist, showers, steady rain, thunderstorms and blizzards have distinct schedules. Tidewood gets more rain. Storms and blizzards occur on the first floor.
- Rain fades in and out. Its strength affects drops, sky, sunlight, wet surfaces and ambient sound. Wind changes the drift of rain and petals. Weather changes appear in chat, with warnings for storms and blizzards.
- Existing fishing, crop, warmth and city protection rules continue to use the weather state.

## Map and trails

- **Find** searches map locations, city services and people. Results show straight-line distance. Choose a destination and tap **Track** to set a pin. **Remove** clears it.
- **Route** frames your active path, or your recent trail when there is no route. The map fits the path around the controls.
- **Trail** toggles your pink breadcrumbs on both maps. The game keeps up to 180 sampled positions in memory. Floor changes and large jumps reset the line. It is not stored in a save.
- Mint indicates GPS and gold indicates a quest. The 3D trail adds a connected strip beneath the moving arrows, with a matching destination beacon and a wider strip for vehicles. The full map adds directional chevrons.
- The city plan shows street names, public services and the ward boundary through exploration fog. The map header shows local weather. Destination cards use the actual pin label and estimated travel time by mode. Unrouted destinations show straight-line distance.
- Map searches reuse pathfinding buffers. Pin lists are briefly cached. The map redraws less frequently when idle, frees its canvas on close and resets interrupted gestures. Pinch gestures guard against zero distance, and taps outside the island cannot set invalid markers.

## Checks and limitations

Playwright Chromium with mobile emulation and software WebGL was used for 3D and phone checks. The menu stress test repeatedly opens GPS, Echo, Texts and Guide, checks that the background world stays paused, then verifies that play resumes. The recovery test covers battery mode, map buffers, pagehide saves and restoration from IndexedDB. A separate touch check searched for the Hospital, tracked it, fit the route, toggled the trail and removed the pin. A rendered shower scene showed the ground strip, moving arrows, wet surfaces and rain.

The browser did not reproduce the reported spontaneous reload. These changes address rendering pressure and protect progress. Physical-device memory limits, browser eviction and long sessions remain unverified.

Run the checks with Playwright installed and the project served at the URL below.

```sh
node tools/phone-stress.cjs http://127.0.0.1:8175
node tools/recovery.cjs http://127.0.0.1:8175
node tools/ward.cjs http://127.0.0.1:8175
node tools/atlas-weather.mjs
node tools/navigation-social.mjs
```
