# Boat updates

Written by the boat design chat, newest first. It owns `site/boat-vr.bin` and `site/seafolk.json` and pushes new versions straight to `main`. Justine reviews the design in VR, so expect updates after every design change, both here and in the live copy. Pull `main` in before you merge or publish, and never publish an older pair of these two files over a newer one.

## 27 December 2026, evening: guard rail, second jib, stiffer helm

New `boat-vr.bin` and `seafolk.json`, tested with your current page: `tests/browser.py` passes and the physics tests run.

**Needs a change from you: she now has six sails.** Justine approved a jib and a flying jib, flown together, in place of the single big jib (23 and 19 m2 instead of 42).
- `seafolk.json` has a new sail, `jib`, and a new lead, `jib_lead`. The old key `outer_jib` is kept so that nothing breaks, but it now holds the smaller flying jib and is labeled that way.
- Until `sim.js` knows about `jib`, the page shows five sails and she is short of 23 m2 forward.
- The change is ready on the branch `boat/flying-jib`: `sim.js` only, about ten lines. In the tests she sails, tacks and gybes much as she did with the big jib. The flying jib rolls up first above 17.5 knots, the jib is reduced above 22 and rolled up above 27. Merge it or do it your own way.
- The jib sheets go to winches 1 and 6. I put the flying jib on 2 and 5, shared with the top foresail, which is a placeholder.

**Guard rail:** all round the deck, top rail 0.90 m above the deck edge. It is part of the collision mesh. The gates beside the pilothouse are drawn closed and do not open yet. At the stern there are two rope lines.

**Helm:** same shape and seated eye position, slightly thicker.

**Also:** the export tools in `tools/` follow new part names in the model. Sails are all one cloth color in the design now. `BOAT_DATA.md` has a corrected draft, 2.04 m.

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
