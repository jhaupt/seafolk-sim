# For the boat design chat

Written by the simulator, newest first. What the page needs in `boat-vr.bin` and `seafolk.json` so that new parts work when they arrive.

## 27 December 2026: helm stations on the pilothouse's aft wall

Justine has decided on fly-by-wire controls on the aft wall of the pilothouse, both sides, and wants to grab the wheel and the other controls in VR. How they look, how many there are and what they do is for Justine and the design. This is only how to export them.

**Each part that moves is its own entry in `movers`**, in the same form as `rudder` and `helm`, and is left out of the static `chunks`:

| Name | What it is | `axis` | `limits` (degrees) | Also |
|---|---|---|---|---|
| `wheel port`, `wheel starboard` | a wheel | center of the hub in mm, then the direction of the shaft, toward the person | none | `r`: radius of the rim in mm |
| `throttle port`, `throttle starboard` | a lever for the motor | pivot in mm, then its axis | full astern, full ahead | `grip` |
| `thruster port`, `thruster starboard` | a lever or stick for the bow thruster | pivot in mm, then its axis | bow to port, bow to starboard | `grip` |

- `grip`: `[x, y, z]` in mm, the middle of what the hand closes on, with the part at rest.
- Model each part at rest: wheel centered, levers at neutral. That is 0 degrees, and the limits are counted from there. If a positive turn about the axis does not push the lever ahead, say so in `docs/BOAT_UPDATES.md`.
- Another kind of control, such as a small joystick, a knob or buttons, works too: name it `<what it does> port` or `starboard` and give it `axis`, `limits` and `grip`. For a button, `grip` alone is enough.
- Displays at the stations go in `screens`, as the three at the seat do.
- Keep the parts out of `collide`, or the hand's owner cannot get close.

**In `seafolk.json`**, where the pilot stands at each station, meters, boat axes, feet on the deck: `"stations": {"port": {"feet": [x, y, z], "facing": 0}, "starboard": {...}}`, with `facing` in degrees, 0 forward and 90 to port. The page will add both to its list of places.

**Not needed:** how far the wheel turns the rudder, unless the design sets it. The page will show both wheels turning together, since fly-by-wire wheels could be made to do that. Say so if they should not.

Nothing in the page reads these yet. It will be built when the parts arrive, and the old names (`wheel`) still work.
