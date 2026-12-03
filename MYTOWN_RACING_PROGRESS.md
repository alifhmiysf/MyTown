# MyTown Racing Progress

## Status
The international circuit and stadium changes are saved in the workspace; the original city race remains in place. The latest VIP lounge, working ramp interactions, and stadium exit flow are implemented and have passed focused in-game interaction checks. Full visual and mobile acceptance testing is still pending.

## Last stage
Reworked the existing VVIP lounge with seating closer to the south glass, ten usable seats facing the track, premium tables, lighting, plants, carpet, and a race-control display. E/tap at either end of the ramp now moves between the lower stadium and the elevated balcony. A persistent in-game exit button and the stadium exit spot open an in-game confirmation; confirming returns the player to a safe location near their original vehicle without moving it.

## Files changed for this feature
- `public/racing.js` - new circuit, stadium, ticket/registration flow, race state, AI, results, and multiplayer presence invitations.
- `public/index.html` - loads `racing.js` after the existing game scripts.
- `server.js` - serves `.js` files as JavaScript so the external game module loads correctly.

## Implemented
- New venue at x=1280..2360, separate from the existing city roads, with a connecting access road and gated perimeter.
- The access-road gate has two structural supports, an overhead motorsport sign, lighting, lane-edge barriers, and a clear vehicle passage. The entrance waypoint and E/tap interaction are placed at the gate; buying a ticket takes the player directly to the registration lobby.
- The west perimeter wall now has a clear opening aligned with the access bridge, and the final low gold barriers run along the road edges instead of across the vehicle path.
- The stadium's south glass facade is split around the central 20 m entrance. Remaining glass panels have full-height colliders; the doorway has a lit arch and an entrance label.
- The big map now includes the racing grounds and a separate entrance waypoint; the minimap labels both the stadium and its entrance when nearby.
- The minimap uses the full-world overview canvas instead of a city-only crop, so the racing island, circuit, and access road render as land when the player is nearby.
- Large closed track mesh, lane markings, elevation profile, barriers/collision segments, start grid, pit lane, and ordered checkpoints.
- Stadium with 15 supported grandstand tiers reaching about 12 m, 1,920 interactive seats facing the south track, structural posts, glass viewing walls, lobby, ticket booth, registration point, and seated spectators. Each tier rises 0.82 m and is registered as a walkable surface; 2.2 m cross-aisles between seat blocks allow access to the full seating area, and chair supports now meet each tread.
- VVIP deck is elevated to 20.5 m behind the grandstand, with transparent south/west viewing walls, premium seating, furniture, structural supports, and a 70 m walkable ramp. The main canopy was raised to 31.5 m to clear both viewing areas.
- Seat interactions use the existing sit/stand behavior; seat backs and cushion fronts have collision boundaries, spectator-occupied seats are excluded from player interactions, and tier surfaces are registered with the walking-surface system.
- Ticket price Rp 25,000 and entry fee Rp 50,000 use the existing `money` balance. The player's E/tap or in-game button action proceeds directly; insufficient funds and invitation status use HUD toasts. Racing flows contain no `alert()`, `confirm()`, or `prompt()` calls.
- The VVIP seating row is placed near the south glass and faces the circuit. Ten seats are registered with the existing sit/stand interaction; furniture and decor are arranged behind the seating and away from the ramp opening.
- The ramp base and balcony have functional, repeatable E/tap interactions. The stadium exit button is available while on foot, and both it and the exit spot use the existing game panel for confirmation. The saved entry point and nearby `cars[0]` reference choose a safe return position; the vehicle is not repositioned.
- Six-lap player race with sequential checkpoints, countdown, HUD, five AI in solo mode, or four AI plus a connected peer in friend mode.
- Prize of Rp 200,000 for the winner, once after the completed race; leaving the car before completion cancels the prize.
- Multiplayer invitations and race state use the existing room presence channel; the AI-only option is available if no peer is connected.

## Incomplete / limitations
- Focused browser gameplay checks passed for ticket entry, ramp up/down, VVIP sit/stand, exit cancellation, and confirmed exit next to an unchanged vehicle. The available browser screenshot rendered white, so final visual appearance of the lounge and track sightline is not yet verified.
- AI follows the racing line with basic corner-speed reduction and lane adjustments; full racing physics, robust overtaking, and detailed collision avoidance need playtesting.
- Spectators are simple animated figures; they do not have conversation or race-reaction behavior.
- Results and podium are shown in the HUD/LED board; there is not yet a physical podium ceremony.
- Multiplayer race ordering and prize decisions rely on client presence data; the current server does not provide authoritative race validation.
- Mobile layout/performance, full stadium navigation, physical ramp/stair traversal, seating camera views, grandstand sightlines, and complete race/payment/reward behavior still need in-game verification. The entrance waypoint is intended to make the circuit easy to locate.

## Important implementation points
- Do not recreate `public/racing.js`; it is loaded at the end of `public/index.html`.
- `init()` installs the `__P3H` / `__P3C` world hooks, creates the venue, and registers the `P3.post` update.
- `beginRace()`, `advancePlayer()`, `updateAi()`, and `finishStatus()` own race progression and completion.
- `openStadium()`, `leaveStadium()`, and `registrationMenu()` own venue entry and registration flow.
- Multiplayer uses existing `net.presence()` / `net.peers()`; no new WebSocket server protocol was added.
- The old two-lap city race in `public/index.html` was not changed.

## Next steps
1. Recheck the venue in a browser with a working 3D render; confirm the VIP seats and lounge decor do not obscure the circuit view.
2. Verify the signed gate, barriers, and physical ramp/stairs in normal movement, including collision and return orientation.
3. Check ticket insufficiency, registration, a full six-lap solo race, AI finishes, and one-time prize behavior.
4. Test friend invitations with two clients, then verify mobile button placement and performance.
5. Fix any issues from visual/gameplay checks and update this file.

## Validation performed
- `node --check public/racing.js`
- `node --check server.js`
- Inline JavaScript parse in `public/index.html` (14 scripts)
- `git diff --check`
- Confirmed no `alert()`, `confirm()`, or `prompt()` calls remain in `public/racing.js`.
- `npm test` (runner found zero tests in the current worktree)
- HTTP smoke check: `/` and `/racing.js` returned 200; JavaScript MIME type was correct.
- Browser interaction checks: ticket entry by E/tap; ramp up/down by E; VVIP seat sit/stand by E; exit confirmation cancel/confirm; return was 2.8 m from the unchanged entry vehicle; no browser dialog was used.
- Minimap smoke check: rendered it centered on the stadium and sampled a land pixel matching the overview map (`#648e54`); the stadium POI remains registered.
- After the bridge-opening change, a runtime scene-geometry probe confirmed the west wall ends before the bridge lane, no tall mesh intersects the tested lane center, and the low gold rails sit at the two road edges.
