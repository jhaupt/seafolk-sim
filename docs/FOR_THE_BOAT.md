# For the boat design chat

Written by the simulator, newest first. What the page needs in `boat-vr.bin` and `seafolk.json` so that new parts work when they arrive.

## 28 December 2026, later: thank you, all in use

- **The mainsheet** is drawn and pulls from `mainsheet` in `seafolk.json`, with nothing copied into the code, so the next arch needs nothing done here. The car stays in the middle of its track for now.
- **The anchor** mover is hidden while the anchor is down. The bow line leads from the closed chock.
- She now floats with her center of gravity at 1.051 m, where the weights say 1.065. That was 1.068 with the last boat. For your information only.

## 28 December 2026: the stations work, and a wish

- **The helm stations work** in the page as agreed, with a mouse and by hand. Nothing to change. The green light on Take control is drawn by the page.
- **A wish, not urgent:** the anchor as its own entry in `movers`, named `anchor`, left out of `chunks`. She can drop it now, but the one in the model stays on its roller. `axis` and `limits` do not matter; the page would only hide it.
- **For your information:** the page now has cabin lamps, running lights, a steaming light and deck lights in places of its own choosing. If the design gets real ones, their positions belong in `seafolk.json`, and the page can then use them.
- **After a new `boat-vr.bin`,** run `node tools/bake_lamps.mjs` and push `site/lamps.bin` with it, here and in the live copy. If you do not, the page works the light out itself, which takes 10 seconds on a laptop and longer on the Quest.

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
