# Pocket Realms 2.16 · Relay

Find **Relay** in the first row of the phone, or open **Garage → Call**. All new services operate on Floor 1. Start with the free sedan, then take a passenger from the nearest marked bay. The old Garage delivery, tuning, washing and vehicle purchase options remain available.

## Roadside

- Call Rin while outdoors, on foot, near a road and clear of a police pursuit or major activity. Choose an owned car or the free courtesy sedan. The phone pauses play. Close it to let the seven-second countdown run. Reopen Roadside to cancel.
- Dispatch checks both ends of the car and space beside it. When the road behind the handoff is clear, you see the final approach. The rest of the trip is simulated. The car parks, Rin steps away and GPS marks the vehicle. Entering it restores the previous destination unless you chose another pin. Dispatch cancels if you leave the area of service or enter a vehicle first.
- A courtesy sedan is temporary. Calling again retires the previous parked courtesy car. Owned cars keep their modifications and parked condition. A failed search for a space no longer removes your parked car.
- The Roadside tab shows condition, a repair quote and distance to each repair bay. Stop between the illuminated stripes at **Westline Garage**, **Moonpool Motors** or **Bell & Bearing**. Repairs cost 38 cents per missing condition point, rounded up to a whole dollar. A full repair restores condition, clears engine fire and adds a temporary shine. If you cannot afford it and condition is below 45%, a free patch gets you back to 45%. Exit remains available. The downtown Tune Shop still repairs for free.
- Remember a parking location while driving. The saved pin records a position and time. It does not track a moving vehicle.
- **Last bus home** is a repeatable passenger job. Start in a car, follow GPS to the pickup, stop in the painted bay and tap Pick up. Drive to the new marker and tap Drop off. Distance sets the base fare. Earn $25 for arriving before the timer runs out, $20 for a smooth ride and 30 XP for completion. A late arrival still earns the base fare. Switching cars ends the job.

## Local life

The Local tab lists staff, working hours, current activities, local stories, GPS shortcuts and the last twelve dispatch messages. All ten new storefronts have walkable interiors. They use six existing furnished layouts with local names, accents and counter staff. A relief clerk covers the counter after the local shift.

| Location | Business | Regular | Night mail |
| --- | --- | --- | --- |
| Glassbell Summit | Bell & Bearing | Lumi | Clockwork spring |
| Crane Orchard | Paper Crane Tea | Jun | A box of cranes |
| Amber Narrows | Copperleaf Press | Nao | The missing page |
| Moonpool Head | Moonpool Motors | Ivo | Lost master key |
| Sunwheel Downs | Sunwheel Lodge | Sol | Room six mixtape |
| Iris Sound | Iris Replay | Aya | A field recording |
| Heron Fen | Heron Noodles | Rei | Night shift supper |
| Last Light Cape | Last Light Post | Paz | Return to sender |
| West city edge | Westline Garage | Max | First ignition |
| East city edge | East End Coffee | Kit | The dawn thermos |

- Look for striped awnings, warm or blue windows, recessed doors, brass handles, window ledges, roof vents, little planters and luminous parking lines. The storefront footprints block movement and GPS routes. Shop walls participate in camera avoidance. Each forecourt has a small monster-free area. Entering a building no longer awards discovery XP for the outdoor region underneath the interior.
- Ten local workers change activities and positions during their shifts, shelter under awnings in rain and leave after work. Six downtown pedestrians follow short pavement routes with different hours, tasks and conversation. Nearby labels show what each is doing. Talk to a shop regular for their parcel route.
- Watch for a flat battery, a dropped envelope, a busker seeking encouragement, spilled oranges, a missed connection or a shopper caught in the rain. The Local tab tracks the current encounter for 65 seconds of outdoor play. Approach on foot and use the contextual action for cash, XP and a thank-you. These are short encounters with a single action.
- **Night mail** has ten connected parcel stories. Start anywhere in Routes, enter the sender’s shop, then enter the recipient’s shop. The pin advances after pickup. The job pays $90 and 50 XP, with $30 extra for avoiding car damage after pickup and $200 for finishing the set. You can also travel on foot. Only one parcel is active at once. Progress, clean delivery status, completed orders and rewards are saved. Live dispatches, passenger trips and timed encounters are session activities.

## Mobile and verification

Nearby activity selection runs eight times per second, with movement between checks. At most five additional street characters appear at once. These use the lightweight character renderer. The storefronts share geometry and materials with the beacons and use two instanced batches per site. The new app uses local data. No additional runtime library, third-party models or remote calls are needed. The service worker cache advances to 250.

The automated checks cover the following areas.

- tools/relay.cjs exercises the phone app, cancellation, owned and courtesy cars, GPS restoration, repairs, fares, all ten shop entrances and parcel handoffs, repeat reward prevention, a saved job, a changing shift and a random encounter. It advances game logic directly and positions the test player at destinations.
- tools/coast.mjs checks 220 paths, including walking to all ten doors and driving to all ten bays, ten mode detections and the original spawn coordinates.
- tools/phone-stress.cjs cycles five apps 30 times in a 390 × 844 touch browser, checks that rendering pauses and resumes and counts navigations and errors. tools/recovery.cjs checks checkpoint and backup restoration. The ward, coast UI, social navigation and atlas/weather tests cover existing systems.

These are Chromium tests with mobile emulation. Physical phones can have different GPU, memory and background tab limits.
