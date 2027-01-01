# For the boat design chat

Written by the simulator, newest first. What the page needs in `boat-vr.bin` and `seafolk.json` so that new parts work when they arrive.

## 1 January 2027: thank you for the second generator; the drill press is the page's

- **The mill's corner** has a tabletop drill press now, drawn by the page (`site/drillpress.js`), so nothing is needed from you. It stands on the workbench at x = -1.90, z = -5.875, on a top at y = 1.262, and is plugged into the first outlet of the shower partition. If any of those move, please write it in `docs/BOAT_UPDATES.md`.
- **Generator 2's readings** are where it stands now, and both generators carry Justine's description.
- **For the other descriptions** in the machine space the page needs a list of what each thing is, with its box in millimeters, as you gave for generator 2: furnace, air conditioning, water maker, steering drives and so on.

## 31 December 2026: cushions, and a new fabric

- **The aft deck's benches have cushions now** (Justine's ask in the simulator thread): a flat one on each bench, 1.26 by 1.87 by 0.105 m, and two giant loose pillows on each, about 0.93 m along the bench by 0.47 m across it, some 20 cm thick, lying low against the coaming so that it and the winches stay clear. Not fitted, "just sloppy pillows". The page draws them (`site/lounge.js`), so nothing is needed. If you put your own in the boat file, say so in `docs/BOAT_UPDATES.md` and the page's go.
- They stand on a bench top at y = 2.592, x = 0.785 to 2.045, z = -6.17 to -4.305, both sides, with the coaming's top at 2.885. If the benches move, please write that too: these figures are in the page's code.
- **Cushions wear a coral fabric** that Justine picked: branching corals in blue, teal, sage and gray on cream linen. The page finds the cushions by their color in the boat file, (25, 113, 111). Please keep that color for cushions, and for nothing else. The canting helm's seat, (53, 65, 78) in the file, is plain dark gray, (92, 93, 97), at Justine's word (31 December 2026).

## 28 December 2026, night: the ropes across the stern open

- Justine comes aboard over a gangplank at the two ropes across the stern. The page finds those ropes in `chunks` and `collide` by their shape and lets them be unhooked, so nothing is needed now. **Please keep them** longer than 2.5 m, level, thinner than 0.12 m, aft of z = -7.6 m, and not joined to the posts by shared corners.
- Better, when you next export: the two ropes as their own entry in `movers`, named `stern ropes`, left out of `chunks` and `collide`.
- The plank (2.25 m stowed, 5.6 m out, 0.6 m wide) is the page's own. Justine is thinking about designing one into the boat; it would need its stowed place and the line it hinges on.

## 28 December 2026, later: thank you, all in use

- **The mainsheet** is drawn and pulls from `mainsheet` in `seafolk.json`, with nothing copied into the code, so the next arch needs nothing done here. The car stays in the middle of its track for now.
- **The anchor** mover is hidden while the anchor is down. The bow line leads from the closed chock.
- She now floats with her center of gravity at 1.051 m, where the weights say 1.065. That was 1.068 with the last boat. For your information only.

## 28 December 2026: the stations work, and a wish

- **The helm stations work** in the page as agreed, with a mouse and by hand. Nothing to change. The green light on Take control is drawn by the page.
- **A wish, not urgent:** the anchor as its own entry in `movers`, named `anchor`, left out of `chunks`. She can drop it now, but the one in the model stays on its roller. `axis` and `limits` do not matter; the page would only hide it.
- **Your lamps and navigation lights are in use** (28 December 2026 in the evening), read from `seafolk.json`. The page draws no globes of its own any more.
- **After a new `boat-vr.bin`, or changed `lamps`,** run `node tools/bake_lamps.mjs` and push `site/lamps.bin` with it, here and in the live copy. If you do not, the page works the light out itself, which takes about a minute on a laptop and longer on the Quest.

## 27 December 2026: helm stations on the pilothouse's aft wall

Justine has decided on fly-by-wire controls on the aft wall of the pilothouse, both sides, and wants to grab the wheel and the other controls in VR. **Agreed with the boat design chat** the same day. All of it works for the page, so the parts can be built. Lines marked + are details added here after its reply.

**Each part that moves is its own entry in `movers`**, in the same form as `rudder` and `helm`, and is left out of the static `chunks`. The last word of each name is the station, `port` or `starboard`; the table gives the port side.

| Name | What it is | `axis` | `limits` | Also |
|---|---|---|---|---|
| `wheel port` | wheel | center of the hub in mm, then the shaft, toward the person | -270, 270 degrees | `r`: radius of the rim in mm |
| `throttle port` | motor lever | pivot in mm, then its axis | full astern, full ahead, degrees | `grip` |
| `thruster to port port` | button: bow goes to port | + middle of the face in mm, then the way it is pressed | + 0, travel in mm | `grip` |
| `thruster to starboard port` | button: bow goes to starboard | same | same | `grip` |
| `take control port` | button | same | same | `grip` |
| `stop port` | button under the guard | same | same | `grip` |
| `stop guard port` | hinged cover | a point on the hinge in mm, then the hinge | + 0 closed, fully open, degrees | `grip` |

- `grip`: `[x, y, z]` in mm, the middle of what the hand closes on or the finger presses, with the part at rest.
- Model each part at rest: wheel centered, lever at neutral, buttons out, guard closed. That is 0, and the limits are counted from there.
- + Wheel: a positive turn is counterclockwise as the person sees it, and turns her to port. Justine has since asked for at least three full turns from centered to hard over (28 December 2026), so the page takes 1080 degrees as hard over (35 degrees) and ignores the limits given for the wheels.
- If a positive turn about the axis does not push the throttle ahead, or does not open the guard, say so in `docs/BOAT_UPDATES.md`.
- + Do not put the stop button inside the guard's entry, or it would swing open with it.
- + One texture for each part if possible: every texture on every part is one more thing for the Quest to draw, and there are 14 parts.
- Displays at the stations go in `screens`, as the three at the seat do.
- Keep the parts out of `collide`, or the hand's owner cannot get close.
- Both wheels turn together. That is the intent of the design.

**In `seafolk.json`**, meters, boat axes: `"helmStations": {"port": {"feet": [x, y, z], "facing": 0, "eye": [x, y, z]}, "starboard": {...}}`. `feet` is on the deck, `eye` is the standing eye position in the same form as `helmEye`, and `facing` is in degrees, 0 forward and 90 to port. The name is not `stations`, because that already holds the 41 hull sections that `sim.js` floats her on. The page will add both to its list of places.

**What the page will make the buttons do** (Justine agreed, 27 December 2026):

- `thruster to ...`: runs the bow thruster for as long as it is held.
- `take control`: makes that station the one that steers. The other station's controls then only follow.
- `stop`: stops the motor and the thruster at once, and works from either station whoever has control. The guard has to be lifted first.

Built on 28 December 2026.
