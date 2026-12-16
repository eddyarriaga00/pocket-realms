# Pocket Realms 2.12.0 · City Signals

[Play](https://eddyarriaga00.github.io/pocket-realms/play.html) · [Project](https://github.com/eddyarriaga00/pocket-realms)

## Try it in five minutes

1. Follow the gold arrows toward an active objective. Open the map, pin another street and watch the trail change to mint.
2. Get in a car. Hold Gas with one thumb and steer with the other. Stop, keep holding Brake to reverse, then use Boost on a straight. Try the three steering settings.
3. Open Phone → Chat. Tap Directions, then try asking a wanderer about music or food. Type @ followed by the wanderer's name to address them.
4. Socialize with a local. Try Local tips, then build a bond and swap numbers. Open Phone → Texts, choose a contact and tap Meet up. Accept to put the destination on your map.

![Short landscape driving layout](../shots/city-signals/driving.jpg)

## Controls and HUD

- The basic attack is 66 CSS pixels across, down from 78 in portrait and 80 in landscape. Secondary combat buttons use 44 pixels and Burst uses 50 at default scale. The portrait button area shrank from 240 × 320 to 202 × 260. Jump and Sprint sit above the skill arc, with Use and secondary actions above them.
- The default joystick radius dropped from 50 to 43 pixels. Thumb movement now has a smaller dead zone and more travel before full input. The existing size and left-handed choices remain available. The portrait minimap and party portraits are smaller. Press feedback highlights the active button.
- Driving groups Boost, Brake and Gas under Exit and Attack. The cluster mirrors for left-handed players. The speedometer includes drive, reverse, brake and boost indicators. The radio sits beside it. During road driving the party portraits and chat overlay step aside. Short landscape screens also hide the hotbar, party status, clock and buffs. Active GPS replaces the quest chip there.
- Touch pedals keep their pointer until release or cancellation, even if a thumb slides outside. Losing focus, pausing or leaving the car clears pedal state. Disconnecting a controller releases mapped keys.
- Gas and Boost override accidental vertical stick movement. Brake takes precedence. After braking from speed there is a 0.28-second pause before reverse. Steering alone no longer triggers boost. Keyboard players can accelerate with W or Up and hold Shift or K for boost. Standard gamepads use RT for throttle and LT for braking while driving.
- Steering follows the chase camera. It recenters faster after release, softens at speed and changes direction more quickly. The camera follows turns faster and stays behind the car when reversing. Soft, Normal and Quick steering use 75%, 100% and 130% response.

## Getting around

- Gold chevrons automatically follow an available quest target. A manual pin or job destination takes priority in mint. Clearing or reaching a regular marker restores quest guidance. Quest guidance does not save a pin over your existing destination.
- The ground trail uses one instanced mesh with up to 28 arrows. Arrows rotate along the path. Drivers see larger arrows extending up to 55 tiles, walkers up to 32. Map lines match the trail. An off-screen indicator uses camera orientation and a point ahead along the route.
- GPS checks pinned routes about every 0.12 simulation seconds when driving and 0.24 when walking. It trims traveled segments and replans after deviations. It samples several segments to identify rounded turns. The card includes the next street when known, distance to the turn and total remaining distance. A wrong-way warning appears when driving away from the route. If a route cannot be found, the card labels the distance as direct and retries.
- Phone → Settings includes Quest arrows and City conversations. Both default on. Turning off automatic quest arrows preserves manual pins. Turning down conversations retains ordinary ambient chat.

## Aozora conversations

<img src="../shots/city-signals/texts.jpg" width="285" alt="Texting Ilsa"> <img src="../shots/city-signals/socialize.jpg" width="285" alt="Socialize choices">

- Quick chat has five shortcuts for party requests, directions, driving, food and congratulations. Nine new reply categories also cover feelings, weather, music, making money, quests and meeting up. Nearby or party wanderers get priority unless addressed by name. With extra chatter enabled a distant wanderer can answer.
- Twelve two-person conversations plus three situational exchanges cover deliveries, racing, the park, night shifts, rain and driving. Extra chatter changes each simulated wanderer's idle interval from 28–60 seconds to 18–36 seconds. Paired exchanges have their own cooldown.
- Contacts have 16 more incoming messages. The first check is after 45 simulation seconds on a fresh thread state. Subsequent checks occur every 32–78 seconds with extra chatter, or 70–160 seconds without it. Unread threads and pending invitations are protected. Recent lines and consecutive senders are avoided when possible. History holds up to 48 messages per contact.
- Start Check in, Food or Music yourself. Confide unlocks at 30 bond points. Each topic has rotating answers and follow-up choices. The first topic per contact per game day awards two bond points and two Charm points. Some lines remember a previous music exchange or the contact's identity.
- Meet up requires 10 bond points, a local contact on this floor, an available spot and no other accepted meetup. The invitation lasts three in-game hours. Accepting routes you there. Existing meetup rewards and missed-appointment consequences still apply.
- Socialize adds six choices within the existing six-actions-per-day limit per character. Local tips is available immediately. First memories, Train together and Share music unlock at 10 bond points. Future plans and Take a walk unlock at 30. Training costs 8 energy and awards 12 XP. Music gives 12 Fun. Walking advances an hour and awards 20 Fun and 10 XP. Ilsa, Nettle, Kaji and Bram have personal memory and future-plan lines.

## Implementation and verification

The changes use the existing Three.js renderer, browser input APIs and local save system. The new navigation module contains driving input, route progress and turn detection. No additional runtime dependency or account is required. Conversations use authored dialogue with simulated characters. There is no new multiplayer server.

The sizing and thumb layout were informed by [Apple’s Game controls guidance](https://developer.apple.com/design/human-interface-guidelines/game-controls) and [Designing for games](https://developer.apple.com/design/human-interface-guidelines/designing-for-games). CSS dimensions describe the default web layout. Actual size varies by screen and user scaling.

Run `node tools/navigation-social.mjs` for deterministic checks. The browser checks used Chromium touch emulation, including simultaneous steering and throttle, release, rotation, GPS, a test friendship and an accepted invitation. The social screenshots isolate the interface from the world renderer. Physical device performance, controller feel and all possible road and quest combinations remain unverified.
