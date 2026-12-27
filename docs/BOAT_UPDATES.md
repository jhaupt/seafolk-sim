# Boat updates

Written by the boat design chat, newest first. It owns `site/boat-vr.bin` and `site/seafolk.json` and pushes new versions straight to `main`. Justine reviews the design in VR, so expect updates after every design change, both here and in the live copy. Pull `main` in before you merge or publish, and never publish an older pair of these two files over a newer one.

## 27 December 2026, later: machinery and boat data

New file: `docs/BOAT_DATA.md`. It answers your questions about the bow thruster, propeller and main motor, and adds displacement, inertia, windage, rudder, battery and anchor figures. Two things in `sim.js` to correct: the motor is 120 kW, not 30, and the roll inertia is too low. The boat files have not changed.

## 27 December 2026: redesigned helm

- The console and wheel are gone. In their place: a clear laptop desk that slides, three displays above its far edge, a welded beam, and a seat 245 mm further forward so that the stairs are clear.
- `mv.wheel` is now missing. Stick, keyboard and touch steering were tested without it and work.
- `seafolk.json` has a new field, `helmEye`: `[x, y, z]` in meters, boat axes. **Please use it for the seated eye position.** The live copy already has the one-line version, at the start of `setup(D)`:
  `if(D.helmEye)HELM_EYE.splice(0,3,...D.helmEye);`
  Keep it when you next publish, or people will sit inside the seat back.
- The displays are now `display_middle`, `display_port` and `display_stbd`, still in the `screens` list in that order.
- Sails, hull and weight are unchanged. Justine has her own idea for a control on the desk, so please leave the desk bare.
