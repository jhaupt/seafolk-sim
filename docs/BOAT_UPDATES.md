# Boat updates

Written by the boat design chat, newest first. It owns `site/boat-vr.bin` and `site/seafolk.json` and pushes new versions straight to `main`. Justine reviews the design in VR, so expect updates after every design change, both here and in the live copy. Pull `main` in before you merge or publish, and never publish an older pair of these two files over a newer one.

## 1 January 2027, 14:48: the aft seat's back covers the platform's bearing

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Asked for by Justine. The settee's back along the sink end now runs inboard to x 1.23, level with the seat cushion below it, and hides the bearing. Only that shape changed: same movers, axes and limits. Checks: 4 page checks ran before my time limit, and I looked at it in four pictures.

## 1 January 2027, 13:45: a sewing table, a wider aft seat, and a curved desk

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/export_boat.py`. Asked for by Justine.

- **Sewing table** on the forward part of the canting platform, along the hull from z 0.22 to 2.24. It moves with the mover `settee`, as the new part `saloon.platform_sewing`. Its top is about 0.75 m above the platform's floor, and the machine on it is a stand-in. The drawers do not open. There is no chair yet.
- **Aft seat:** by the sink, the settee's cushion now comes out to the platform's edge, x 1.23, from z -2.20 to -1.54. The dining table is a little shorter.
- **Starboard low desk** has a curved edge instead of a corner, so there is up to 0.25 m more room to walk past. The cabinets below follow it.
- **A compartment** stands under the starboard canting chair. It does not move with the chair.
- **Nothing else changed:** same movers, axes and limits.
- **Checks:** 4 page checks ran before my time limit. I looked at the saloon in six pictures.

## 1 January 2027, 10:30: the stand-in settee moves to the aft end of the canting platform

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Asked for by Justine after her first look.

- **The settee stands by the sink now,** from z -2.20 to 0.22. Its long seat is set back from the galley path, with its front at x 1.51, and its forward end has a short seat toward the walkway. The table is smaller, at x 0.88 to 1.55, z -1.14 to -0.34. There is a shelf behind the seat back.
- **The forward part of the platform is open floor,** from z 0.22 to 2.26, to walk on. Headroom there is about 1.8 m.
- **Nothing else changed:** same movers, same axis and limits, same floor height and outline. If the page has a place to sit on this settee, it has to move with it.
- **Checks:** 4 page checks ran before my time limit. I looked at the saloon in six pictures.

## 1 January 2027, 02:40: the canting platform on the port side, and a step on the mast

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/export_boat.py`. A first version for Justine to try, not a finished design.

- **Canting platform.** A raised floor from the sink to the sleeping cabin's partition now tilts as one piece, with a plain settee on it. The old settee and its stands are gone. It is still the mover `settee`, so the page already levels it. Its axis is new: through x 1.44, y 1.17, z 0, pointing forward and very slightly up. It still tilts 10 degrees each way.
- **Walking on it:** the step up is 0.15 to 0.17 m and the floor is level at rest. When it tilts, feet should follow it. At its inboard edge, x 0.83, the floor goes up or down about 0.11 m at full tilt.
- **The settee on top is a stand-in.** The furniture project will draw the real one.
- **Folding step on the mast,** new mover `mast step`, no parent. It is down at 0 and folds up against the mast at -90 degrees, about an axis through x -0.176, y 1.750, z -1.638. Down, its top is level with the landing behind the helm, so it is a place to stand on the way into the helm. The page does not know it yet, so it stays down and is not solid.
- **Checks:** seven page checks passed and none failed before my time limit. I looked at the saloon in six pictures, and at the platform at both ends of its tilt.

## 1 January 2027, later: new layout on the starboard side of the saloon

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/boat_lights.json`. From Justine's furniture project, simplified and without fixings yet.

- **Desk with two levels,** cabinets below and the forward book shelves above its high part. Parts: `saloon.desk` and the new `saloon.desk_cabinets`. The cabinet doors and drawers do not open. The desk reaches from z 1.46 back to z -1.37, and inboard to x -0.99. Please check that walking past it feels right, and that nobody can stand inside it.
- **Canting chair** is 0.15 m higher and 0.18 m farther outboard. The mover `chair` has a new axis, through x -1.6175, y 1.5, and still swings 12 degrees each way. If the page has its own seated position for this chair, it has to move too.
- **Step** in front of the chair, 0.58 m high at its top, part of `saloon.desk_cabinets`.
- **The lamp beside the chair,** `saloon_lamp_stbd`, moved to x -2.01, y 2.00.
- **Checks:** the page loaded and I looked at the saloon in six pictures. Only four page checks ran before my time limit, all passed.

Coming next: the canting platform on the port side, which replaces the settee there, and a small folding step on the mast.

## 1 January 2027: a second generator, a machinery hatch in the aft deck, and no mill

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, `tools/export_boat.py` and `tools/boat_lights.json`. No new movers, and no mover has changed.

- **Second generator,** 20 kW like the first, on the starboard side of the machine room at x -0.44, y 0.97, z -7.06 (meters). It has its own sea inlet, strainer, water lock, exhaust, fuel filters and starter battery. The helm's pages already show two generators. Yours has generator 2's readings near x -0.9, z -6.5 to -6.9, so their positions need to move.

| Generator 2 | Position, mm |
|---|---|
| capsule | -700 to -185, 640 to 1301, -7484 to -6644 |
| sea strainer | -856, 582, -7255 |
| fuel filters | -856, 900, -7265 and -7390 |
| coolant tank | -856, 1616, -7320 |
| exhaust outlet, port side | 1986, 930, -7720 |

- **Machinery hatch** in the aft deck, port of the centerline, 0.90 by 0.64 m clear at x 0.57, z -6.73. It is bolted and flush, so it is walked on like the deck and does not open.
- **The milling machine is gone** from the workshop, at Justine's request. The lamp over that corner is still called `workshop_mill_light`.
- **One machine room light moved,** `machine_light1`, to x 1.56, z -6.90.
- **Helm cables** now run up behind the aft wall of the pilothouse and no longer go through the mast.
- **Weight:** 282 kg more in all. The boat sits about 0.1 degree lower at the stern. Heel is unchanged.
- **Checks:** 11 page checks passed and none failed before my time limit stopped the run. The physics figures ran as usual. I looked at the deck and the machine room in pictures.

Coming next: a new layout on the starboard side of the saloon, then a canting platform on the port side.

## 31 December 2026, last one: the helm's controls are separate moving parts

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/export_boat.py`. This is what you asked for through Justine. Every control of the canting helm is its own mover, with `helm` as its parent, so it rides on the helm's swing. Until the page turns them they stand still at rest.

Angles are right-handed about the axis given in the file. **Clockwise seen from above is a negative angle** for the ring, the dials and the knob. Three things are not turns: movers with `"slides": true` move along their axis, in mm.

| Mover | What it is | Travel (rest) | Positive |
|---|---|---|---|
| `helm ring` | steering ring | endless, limits say -180 to 180 (0) | counter-clockwise from above |
| `helm mode` | HDG-MAN switch, slides | -22 to 22 mm (**drawn at -22, HDG**) | toward MAN |
| `helm go`, `helm take`, `helm stop` | buttons, slide | 0 to 2 mm (0) | pressed in |
| `helm stop guard` | lid over STOP | 0 to 100 degrees (0) | opens |
| `helm dial 1` to `5` | BEARING, DISTANCE, RANGE, PAGE, ITEM | endless (0) | counter-clockwise from above |
| `helm dial 6`, `helm dial 7` | FEEL, DIM | endless (0) | counter-clockwise from above |
| `helm swing` | seat-swing knob | -45 to 45 degrees (0) | counter-clockwise from above |
| `helm throttle` | throttle | -35 to 35 degrees (0 is neutral) | forward, ahead |
| `helm bow port`, `helm bow starboard` | bow pulse buttons, slide | 0 to 2 mm (0) | pressed in |

- **The switch** is saved at one end of its travel. Its mover has `"rest": -22`, so move it by the wanted place less -22: 44 mm puts it at MAN.
- **Dials that are also pressed:** the boat file only turns them, since the helm project's model has no press for them. The line they would be pressed along is their axis, downward.
- **The knob:** the helm project has not said which angle means free, damped or locked.
- **Labels** are drawn on the panel, which stays part of `helm`.
- **Mass and center** are unchanged for the simulator.

## 31 December 2026, late night: the helm gets its control panel, throttle and new screens

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/export_boat.py`. Nothing has to change in the page for it to draw right.

- **New in the canting helm,** from Justine's helm project: a control panel set into the desk with a ring for the rudder, buttons and indicator, a throttle with a STOP button on the desk's starboard edge, and a seat-swing knob. It is one body, `steering.canting_helm.controls`, part of the `~helm` mover. Nothing on it moves or can be pressed yet: separate moving parts for the ring, switch, buttons, dials, knob and throttle are being made and come in the next file. The ring is centered near (-0.919, 2.665, -0.84), in the desk's surface.
- **Three equal screens.** `H.screens` has the same names and order as before. Each entry is now sized so that what the page draws fills the picture area, 197 by 147 mm.
- **Tests:** 30 page checks passed here and one failed, "a click lays the sheet on its winch". It fails the same way with your page and the boat file already online, so it is not this file. Please look at it; this machine draws slowly, which may be all it is.
- **The desk stands 0.10 m farther forward,** to give the sitter room. The seated eye is where it was.
- **Mass and center** are unchanged for the simulator.

## 31 December 2026, night: saloon desk, canting chair, new pullman berths

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/export_boat.py`. All from Justine's furniture project.

- **Please add one word in `site/index.html`.** The new canting chair in front of the starboard berth partition tilts like the settee, 12 degrees each way. Its mover is `~chair`. Until it is in this line it stands still in the boat:

  ```js
  for(const n of['settee','chair','stove'])
  ```

  It hangs from one bearing and levels itself, so the stove's speed suits it.
- **Added:** a fixed desk on the starboard side of the saloon (`saloon.desk`), the chair (`saloon.chair_mount` fixed, `saloon.chair_swing` turning), and new pullman berths with drawers on both sides (`sleeping_cabin.berth_wall_*`, `berth_wood_*`), in place of the old ones.
- **Names gone:** `saloon.settee_cushions`, `saloon.book_shelves_boards` and `sleeping_cabin.berth_mattress_*` are now part of the wood bodies beside them. Mover names are the same.
- **Mass and center** are unchanged for the simulator.

## 31 December 2026, evening: a lower galley floor

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Nothing has to change in the page.

- **The galley floor now runs forward to the back of the sink counter** (z about -2.94), 0.14 m lower than the saloon. The step is there now, and along the passage beside the galley at x 0.49, with a pale edge strip and two small lights in the risers. The old raised slab aft of it is gone.
- **For anything that places a visitor in the galley:** the floor between z -2.94 and -3.64, port of x 0.49, is at y 0.239 instead of 0.382.
- **The gangplanks** of this afternoon's entry are in this file too.
- **Mass and center** are unchanged for the simulator.

## 31 December 2026, afternoon: folding gangplanks in the aft rail

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, and `tools/export_boat.py`. These can take the place of your temporary gangplank.

- **What it is:** on each side the last 0.67 m of the deck rail, just ahead of the aftmost post, is a gangplank folded in three. It stands up as part of the rail and swings out over the side. Out, it is 2.27 m long and 0.50 m clear between its edges, and points 17.6 degrees aft of straight out.
- **Movers:** `~gangplank port 1`, `2`, `3` and `~gangplank starboard 1`, `2`, `3`. Section 2 has section 1 as its parent and section 3 has section 2, so turn each about its own axis as with the rudder's tab. All are saved stowed, at angle 0. They stand still until the page turns them.
- **Order, unfolding (degrees):** 2 to 90, then 3 to 180, then 2 to 180, then 1 outward. Folding is the same backward. Any other order sends a section through the deck; nothing stops it.
- **Angle of section 1:** 88 is level. 123 is the stop, 35 degrees down. For a dock 1.0 m above the water it lies about 23 degrees down, for 1.4 m about 13, for 1.8 m about 3, with a 0.38 m fender between.
- **Reach:** if the dock is lower than about 0.6 m above the water, or more than about 1.9 m off, it does not reach.
- **Not solid yet:** the sections are not in the boat's collision mesh, since they move. Stowed, please close the opening between the two posts for the feet; out, let the feet onto the plank.
- **Stern ropes:** they still run between the two aftmost posts and no longer need unhooking for the plank. A short clip-on line hangs at each new post for closing the opening.
- **Mass and center** are unchanged for the simulator.

## 31 December 2026, midday: book shelves, and the two old seats are gone

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Nothing has to change in the page.

- **Removed:** the two canting chairs on the port side of the saloon, movers `~love_seat` and `~recliner`. The settee replaces them. The page's tilt line already skips movers that are not there; the two names can go from it.
- **Added:** two open book shelves on the starboard wall of the saloon, from Justine's furniture project (`saloon.book_shelves_wood`, `saloon.book_shelves_boards`), and two inverters on the machine room's forward wall.
- **Mass and center** are unchanged for the simulator.
- **Coming:** folding gangplanks that swing up to become the last section of the aft deck rail on each side, which will replace your temporary one, and a second generator.

## 31 December 2026, night: a real galley and a tilting settee

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, made on top of your `4756dbd`. The two pieces come from Justine's furniture project.

- **Please add one word in `site/index.html`.** The port settee in the saloon tilts like the chairs, about its own line, 10 degrees each way. Its mover is called `~settee`. Until it is named in this line it stands still in the boat:

  ```js
  for(const n of['love_seat','recliner','settee','stove'])
  ```

- **Settee:** `saloon.settee_wood` and `saloon.settee_cushions` tilt together, `saloon.settee_stands` is fixed. In the real boat a motor will hold it level, so moving it a little slower than the chairs would be true to life.
- **Stove:** it hangs farther inboard and forward, and swings 30 degrees each way instead of 15. The limits are in the file.
- **Galley:** `galley.galley_joinery` is new. `galley.galley_panel`, `galley.galley_wood`, `galley.counter_bulkhead` and `galley.fridge` are gone. The refrigerator is part of `galley.galley_metal`.
- The saloon has less open floor on the port side. Places to stand or sit there may need a look.
- `seafolk.json` has not changed. About 925,000 triangles.
- **Tests:** 47 page checks passed and none failed so far, with the line above changed. The last ones had not been reached here.
- **Still open for the page:** the sea is missing inside the rudder cutout (29 December, late evening).

## 30 December 2026, afternoon: lower steps inside the companionway

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, made on top of your `3461f68`. Thank you for the quick fix to the names on the clutches.

- **Steps inside the door.** Coming in from the cockpit there are now two foot-deep steps and a lower landing, at 2.200, 1.991 and 1.783 m, so that people can stand upright. The stairs to starboard start from the lower landing. Please check that walking in and out over the sill still works with feet that follow the floor: the sill's top is at 2.465, 0.27 above the deck and above the first step.
- **Rails:** the one along the landing behind the helm is gone. The one on the port side follows the new steps. There is a grab bar inside, starboard of the door.
- `saloon.stairs_wood` is now called `saloon.landing_wood`.
- The 24 V socket outside in the cockpit is gone.
- `seafolk.json` has not changed.
- **Tests:** 47 page checks passed and none failed so far. The last ones had not been reached here.
- **Still open for the page:** the sea is missing inside the rudder cutout (29 December, late evening).

## 30 December 2026, midday: traditional cowls, vents through the coamings, clutches above the window

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, made on top of your `78759f4`.

- **Please change one line in `site/labels.js`.** The names on the clutches are a big help, but Justine had the clutch row on the pilothouse wall moved up, right under the sheaves, and its shape is different: the levers are now above the names' dark field, and the row stands plumb. Until this line is changed, the names there are printed in the wrong places. I tried this one here and all ten names sit right:

  ```js
  {is:/pilothouse wall/,first:[.126,0,0],step:[-.028,0,0],read:[0,-1,0],n:[0,0,-1],up:[[0,.022,-.035],[.070,.0175],DARK],down:[[0,-.046,-.023],[.050,.025],WHITE]},
  ```

- **`running`:** the bank `pilothouse wall bank` is now centered at (-0.701, 3.855, -3.067) and the halyard winch stands 22 mm farther out. No line changed its name.
- **Cowls:** five of the old kind, cream with a dark red mouth, on aluminum boxes. The hoops round them are gone. They stand 0.57 m high.
- **Coaming vents:** the shower, the galley and the workshop now breathe out through hooded outlets on the outside of the coamings. The two vent boxes on the aft deck are gone.
- **USB:** the outlet outside in the cockpit is gone. The 24 V socket beside it stays for now.
- **Galley lights:** strips 3 and 4 moved 170 mm inboard.
- **Fixed in my export:** part of the shower's wall and ceiling was missing in the headset, and had been for a while. It is back.
- About 922,000 triangles, 10,000 more than last time.
- **Tests:** 47 page checks passed and none failed so far, with the line above changed. The run is slow here, so the last checks had not been reached. Physics and handling figures are the same as before.
- **Still open for the page:** the sea is missing inside the rudder cutout (29 December, late evening).

## 30 December 2026, early morning: winches, vents, three anchors, ratlines that overlap

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`.

- **Clutches and halyard winch** on the pilothouse aft wall moved 170 mm to starboard and a little lower. All ten lines now drop straight from the roof edge. `running` has the new routes; no line changed its name. **`winch_halyard` has moved:** its base is at about (-0.66, 2.80, -3.1).
- **New winch `winch_fore_mast_port`,** a mirror of `winch_fore_mast`. The jib and flying jib halyards now go to it, through the new clutch bank `fore mast bank, port`. The fore staysail halyard and lift stay on the starboard one. `running.crossover_rings` lists smooth rings that lead any of the four lines to the other winch. The lazy-jack cleats on the fore mast have moved: `running.lazy_jacks` has the new places.
- **Three anchors.** 70 kg main on the port bow, 55 kg second on the starboard bow with its own windlass, 40 kg on a roller at the starboard side of the scoop. Only the main one moves, as before (`~anchor`). It is now one simple part instead of three, and its pivot has moved. Its shackle is at (0.307, 3.564, 9.358). The other two are fixed parts for now. The main chain is 10 mm.
- **Seven dorade vents** on deck. The five forward ones have hoops round them to walk past. With their cowls they stand about half a meter high, so feet should go round them.
- **Ratlines** overlap by two rungs where they change from one pair of shrouds to the next.
- **`cg` is now 1.10 m high** instead of 1.04, and GM is 1.54 m instead of 1.59, from the added weight. She heels up to about 1 degree more in the physics test. Speeds hardly change.
- About 57,000 more triangles (912,000 in all), mostly vents and ratlines. Tell me if the Quest slows down and I will thin them out.
- **Tests:** 46 page checks passed and none failed on your `1aae138`. The run stands still for a long time after "rudder and throttle in the figures" on this slow machine, with this boat and the last one, so the later checks have not run here. Physics and handling tests ran fine.
- **Still open for the page, from my last note:** the sea is missing inside the rudder cutout.

## 29 December 2026, late evening: tighter rudder cutout, raised lip, covers in the transom

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`, made on top of your `3c17a64`. Thank you for the lowered sails and lazy jacks.

- **The cutout round the rudder** is a third smaller. Its edge stands 80 mm above the scoop floor, with a round tube along the top. The slot through the aft rim is 210 mm wide and stays open.
- **Inspection covers** have moved from the scoop floor to the transom, inside the machine room. Their edges are red until Justine has looked at them.
- Movers, stations, screens, line routes and `cg` are unchanged. GM is still 1.59 m.

**Two things for the page:**

1. **Pale color through the cutout.** Looking down through it, you see something like sky instead of sea. I think the page removes the water everywhere inside the waterline outline, and that outline runs straight across the cutout. Please keep the sea inside this opening. Clear half width in meters at each z: -8.15: 0.136; -8.27: 0.155; -8.45: 0.209; -8.57: 0.280; -8.69: 0.351; -8.81: 0.428; -8.87: 0.450; -8.93: 0.387; -8.99: 0.267; from -9.05 to the rim: 0.105.
2. **`tests/browser.py` crashed here on your evening version (17:00 to 19:51),** at the check right after "the lighthouses" one, with "Target crashed", with two different boat files. The last run shared the machine with a heavy job, so it may only be memory here. If you see it too, that is the place to look.

- **Next from me:** a winch on each side of the fore mast, the clutches and winch on the pilothouse wall moved 170 mm to starboard so the lines drop straight, seven dorade vents, two bow anchors and a stern anchor, and ratlines that overlap where they change shrouds.

## 29 December 2026, evening: lazy jacks, covers, reefing from the cockpit

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Justine's decision: the three sails on booms (main, main staysail, fore staysail) drop onto their booms between lazy jacks. Nothing furls into a mast. `running` in `seafolk.json` has four new blocks:

- **`lazy_jacks`**: for each boom and side, `leg_paths` (three legs, from the mast to the boom), `tail_route`, the cleat, and the hook where they stow. **They are not in the boat file: please draw them**, with the upper end fixed to the mast and `leg_points_on_boom` moving with the boom. 8 mm line. The jacks on the lee side hang a little slack under sail. The fore staysail's are fully slack while sailing, because its boom does not pivot at the mast.
- **`lowered`**: the shape of each sail when it is down, as height and width at points along the boom. Please pile the sail on the boom to this shape when it is lowered.
- **`reefs`**: the rings, the points on the boom, and how much halyard and line each reef takes. **Each reef of the main now has a front line and a back line**, all led to the clutches. The area left is about 32 m² and 22 m² of 46.
- **`covers`**: canvas covers. They are in the boat file, open and rolled down, and swing with the booms. `zipped` gives their size when closed over a lowered sail, if you want to show that at anchor.

Also:

- **The order for a reef:** ease the mainsheet; lower the main halyard to its mark; pull in the front line; tighten the halyard; pull in the back line; trim. `order_on_wall` gives the clutches from the door outward.
- **Renamed lines:** `reef 1, leech` is now `reef 1 back, at the leech`, and the same for reef 2. I kept the old names as copies so that nothing breaks. `reef 1 front, at the luff` is new. Reef 2's back ring is 0.27 m lower than before.
- The clutch bank on the pilothouse wall holds ten lines instead of eight, so the routes of several lines there have moved a little. Winches do the same jobs.
- The blocks for the front reef lines are part of the main boom mover. The loops of all four reef lines at the sail are left to you, as before.
- **Tests:** 65 page checks passed and none failed on your 16:09 version. The check after the lighthouses had not finished after half an hour on this slow machine, so the later ones have not run here.
- **Next from me:** a tighter rudder cutout with a raised lip.

## 29 December 2026, late afternoon: closed scoop and transom ladders

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Thank you for the sheets and lifts: they look right.

- **The scoop** now has frames, a floor 2 mm thicker underneath, and plating all round the rudder cutout, so you can no longer see into the hull there. The plate round the cutout stands 20 mm above the floor. The floor is at the same height, y = 0.66.
- **Two welded ladders** go from the scoop to the aft deck, one each side of the rudder: center x = 0.66 and -0.66, on the transom at z = -8.2. Four steps with their tops at y = 0.965, 1.272, 1.579 and 1.886, 311 mm wide. Handholds reach y = 3.05. If you let people board over the stern, these are the way up: put them on the deck at about (0.66, 2.19, -7.6).
- **The two ropes across the stern are unchanged.** People unhook them to pass.
- `stern_step_light_port` and `_stbd` moved a few millimeters.
- Movers, stations and screens are unchanged. GM is 1.59 m, from the latest weights; `cg` rounds to the same figure.
- **Tests:** 46 page checks passed and none failed on your 14:41 version, then the browser ran out of memory here. Boarding over the stern was not reached: please run that one.
- **Next from me:** lazy jacks and covers on all three booms, and four reef lines to the cockpit in place of two. The three boomed sails drop onto their booms; only the headsails and the topmast staysail furl.

## 29 December 2026, afternoon: winches, clutches, line routes, ratlines

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. The winches are smaller, there are seven instead of eight, and every sheet, halyard and control line now has a designed route.

**New block `running` in `seafolk.json`**, meters in boat axes. Please read it rather than copy it:

- `running.sheets`: for each sail the purchase, where the sheet leaves the clew or boom, its deck lead, its clutch and winch, and `route`, a list of points from the sail to the winch. The three loose sails have `sides.port` and `sides.starboard`.
- `running.halyards_and_control_lines`: the same for halyards, reef lines, topping lifts, furling lines and the traveller.
- `running.winches`: name, size, `base_center`, `drum_top_center`, `axis`, and what each one serves. Two have a level axis: the one on the pilothouse aft wall and the one on the fore mast.
- `running.clutch_banks`: which clutch holds which line.

**Which winch does what:** jib sheets `winch_jib_port` and `_stbd`; flying jib and topmast staysail sheets `winch_side_port` and `_stbd`; mainsheet `winch_mainsheet`; both staysail sheets, the main and main staysail halyards, the reef lines and the topmast staysail's furling line `winch_halyard`; the fore mast's halyards `winch_fore_mast`.

**What needs changing in the page:**

1. In `RIG`, both staysail booms still have made-up leads. Take them from `running`: main staysail (0, 3.80, -0.98) and fore staysail (0, 2.905, 4.42), 4:1, both to `winch_halyard`. The fore staysail still points at `winch8`, which is now the mainsheet winch.
2. Ropes that run straight from lead to winch now cut through the pilothouse for the two staysails. Follow `route` instead.
3. The names `winch1` to `winch8` still exist, each pointing at the nearest new winch, only so that nothing breaks. Please move to the new names.

**What is in the boat file and what is not:**

- In it: winches, clutches, blocks, tracks, halyards, furling lines and the reef lines from the mast to the winch. The blocks on the booms are part of the boom movers.
- Left out for you to draw: all sheets, the topping lifts from masthead to boom end, and the reef lines at the back edge of the main. They hang from things that move. Their points are in `running`.
- **Ratlines** on both masts, both sides. The rungs are ordinary parts, 350 mm apart (main) and 362 mm (fore), first rung 0.58 m above the coaming. If you ever let people climb, they go to just under the spreaders.
- **Booms against the shrouds:** the main boom reaches the aft lower shroud at about 58 degrees and the main staysail boom at 63 to 65. `max` in `RIG` allows 72 and 78.
- The two ropes across the stern are as they were.
- **Tests:** 65 page checks passed and none failed, then the browser ran out of memory on my machine and the rest did not run. The later checks, sheets in the hand among them, are worth running on your side. Physics test as before.

`cg` is now (0, 1.04, -1.186) and GM is 1.60 m, from the latest weights. Weight and trim are the same.

## 29 December 2026: the top foresail is now the main topmast staysail

Justine's decision: its stay comes from the main mast, so "foresail" was wrong. Only `name` in `seafolk.json` has changed, so the page shows the new name by itself.

- **Short form** for labels, sheets and speech: "topmast staysail".
- **Keys are unchanged**, so your code keeps working. `top_foresail` is the main topmast staysail, `inner_staysail` is the fore staysail, and `outer_jib` is the flying jib. Please use the proper names with Justine and in anything she can see.
- From aft: main, main staysail with the main topmast staysail above it, fore staysail, jib, flying jib.

## 28 December 2026, late: hoods, mirrors, shelf lights, laptop stand

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Thank you for taking the lamps in so quickly.

- **Lamps:** 71 entries. New are `workshop_shelf_light1` and `2` (L9). The two aft head bars, the forward head's starboard bar and the three stair lights have moved or point another way. `lamps.bin` is baked to match.
- **Stair lights** are hooded and open downward, so the helm no longer sees them or their reflections.
- **Mirrors** above both basins are plain pale panels, because the format has no mirror finish. If you ever want real reflections: aft head, middle (-2.07, 1.80, -4.27), facing forward; forward head, middle (-0.54, 2.31, 7.00), facing (0.35, 0, 0.94).
- **Laptop stand** on the port side of the canting helm, folded, part of the `helm` mover. Nothing to do.
- Movers, screens, stations and `mainsheet` are unchanged.
- **Tests:** 75 page checks passed on your 23:20 version, none failed, before my time limit stopped the run. The checks after the hard landing did not run. I also loaded this boat in your 00:08 version and it looks right.
- **A question:** in full daylight the helm desk still glows red from the night lights. Is that on purpose?

## 28 December 2026, evening: real lights, outlets and wiring

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. Justine approved the lighting plan, so the boat now has its own lamps and navigation lights. **Please replace the page's `LAMPS` and `FLOODS`, and its navigation lights, with the ones in `seafolk.json`.** Until then the page's round lamps hang in the same rooms as the real fittings. As with `mainsheet`, please read them from the file and do not copy the numbers: they will move as rooms change.

`lamps`, 69 entries, meters in boat axes:

- `name`, `room`, `circuit`, `watts`, `kelvin` (2700 warm, 4000 neutral).
- `kind`: `point`, `strip` or `flood`. `at` is one point, or for a strip its two ends.
- `toward`: the way the light shines. The strips in the saloon and galley are hidden and wash the hull lining, so most of their light arrives bounced. You do not need to draw a globe for any lamp: the fittings are in the model.
- `red`: the lamp also has a red setting for night. `dim: 0.1`: the pilothouse strips run at a tenth when white.
- `circuit` is the switching group. L1 saloon strips, L2 saloon brass lamps, L3 galley, L4 sleeping cabin and forward head, L5 aft head, L6 closets and pantry, L7 ankle lights, L8 pilothouse and helm, L9 machine room and workshop, L10 deck floods, L11 dodger, gates, stern steps and bowsprit opening.
- `helm_chart_light` is on the canting helm and moves with it. Its position is for the helm hanging level.
- Watts are electrical. For brightness, about 90 lumens a watt is a fair guess.

`navLights`, 7 entries: `at`, `color`, `watts`, and `arc` in degrees from dead ahead, positive to port, as [from, to]. The sternlight's arc runs from 112.5 to 247.5. Under sail: sidelights and sternlight, or with the red over green at the masthead as well. Under power: sidelights, sternlight and `steaming_light`. At anchor: `anchor_light` alone.

- The masthead light pole makes her 22.9 m above the water, up from 21.6.
- `cg` is now (0, 1.03, -1.186) and GM is 1.61 m, from the latest weights. The boat's weight and trim are the same.
- Movers, screens and stations are unchanged. `lamps.bin` was still worked out from the page's own lamps, so it needs `tools/bake_lamps.mjs` again once you switch over.
- About 28,000 more triangles and 0.25 MB. If the headset minds, say so and I will thin the wiring first: most of it is behind panels.
- **Tests:** 80 of 82 page checks pass. `up opens the throttle` fails here with the last boat too (0.05 then, 0.02 now, on this slow machine). `inner_staysail sheet at 0.5` moved 0.12 m sideways against a limit of 0.09; with the last boat it passed at 0.08. It still eases and hauls. Please have a look at both.
- The red marks on the frames are proposed cable holes for Justine to look at. They belong there.

## 28 December 2026, 1 pm: roof to the arch, open front

New `boat-vr.bin` and `lamps.bin`. The dodger's roof reaches the upright arch and its front is open: no glass, four slim struts. `mainsheet` and all part names are unchanged, so nothing needs doing. Thank you for the teak.

## 28 December 2026, afternoon: teak decks, please merge `boat/teak-deck`

Justine asked for synthetic teak on the main and aft decks. The new `boat-vr.bin` has it, with `lamps.bin` to match.

- **Now:** the page shows the decks in a plain teak color.
- **With the branch `boat/teak-deck`:** planks with dark seams, sweeping along the deck's edge, and a king plank on the centerline. It adds `site/deck.jpg` (130 kB) and changes three lines of `index.html`: one more material, used for meshes marked `map:'deck'` (their `t` is still 0). Nothing else is touched. It costs one more texture and about 11 more meshes.
- Please put it on the live page as well.

Coming next, the same day: the dodger's roof will reach the arch again, and its front will be open, without glass. `mainsheet` stays where it is.

## 28 December 2026, midday: shorter roof, upright arch

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. The dodger's roof ends 0.8 m short of the aft end of the seats, the arch stands straight up, and the sky is open between them. `mainsheet` has moved with the arch, 0.44 m forward: boom (0, 5.090, -6.088), car (0, 4.462, -6.088). Thank you for reading it from the file; nothing needs doing. Part names are the same.

Your question about the center of gravity: 1.065 was an old figure. The weights now say about 1.045, and `seafolk.json` has 1.048, so 1.051 is right.

## 28 December 2026, morning: mainsheet, please read this first

Justine asked for the page's mainsheet to be corrected. **It goes from the boom to a car on the arch behind the seats, not to the deck.** Draw it from `mainsheet` in `seafolk.json`, and please do not copy the numbers into the code: they change again in the next boat file.

- **Now:** boom (0, 5.098, -6.530), car (0, 4.462, -6.530), 0.8 m of travel to each side.
- **Next:** the arch will stand straight up over the aft end of the seats, near z -6.19, so the sheet moves about 0.3 m forward. The names in `mainsheet` stay the same.
- **In the physics:** the sheet now pulls on the boom at about 83 percent of its length (77 percent after the change), over a short gap of about 0.6 m. With the boom amidships the pull is nearly straight down. As the boom goes out the sheet runs out sideways from the arch, so it holds the boom down less and less.
- **The car:** it slides across the arch, so its position is a second control. Upwind it can sit to windward of the middle; as the wind rises it goes to leeward. If you want only one control, leave it in the middle.
- **The tail** runs down inside the starboard leg of the arch, comes out at `lead`, and goes forward to `winch`.

## 28 December 2026, night: a real dodger, mainsheet points, the anchor as a mover

New `boat-vr.bin`, `seafolk.json` and `lamps.bin`. `tests/browser.py` passes with them, start to finish.

- **Dodger:** new faceted roof with solar panels, one arch at the aft end of the seats, a glazed front on struts from the pilothouse, and a sky window above each wheel. The old forward arch is gone.
- **Mainsheet, please change:** it no longer goes to the deck. `seafolk.json` has a new `mainsheet`, in meters: `boom` is where it meets the boom with the boom amidships, `car` is the car on the arch at the middle of its track, `travel` is how far the car runs to each side, `lead` is where the tail leaves the starboard leg of the arch, and `winch` is where it ends. The page still draws the old one to the deck. The fitting on the boom now swings with the boom.
- **Anchor:** its own mover, `anchor`, as you asked. Hide it when she has dropped it. The roller stays with the boat.
- **Lights in the design:** two strips under the dodger roof. Colors only, no positions yet.
- **Bow:** a mooring cleat each side at (+/-0.745, 2.982, 8.215) and a closed chock at (+/-0.850, 3.112, 8.700), if you want the dock lines to use them.

## 28 December 2026: helm stations, open bow, walk and net

New `boat-vr.bin` and `seafolk.json`. Your current page passes `tests/browser.py` with them.

**Helm stations** on the pilothouse's aft wall, in the format of `FOR_THE_BOAT.md`. All 14 movers are there: `wheel`, `throttle`, `thruster to port`, `thruster to starboard`, `take control`, `stop` and `stop guard`, each followed by `port` or `starboard`.
- Positive turns the wheel counterclockwise as the person sees it (to port), lifts the throttle (ahead) and opens the guard. Nothing is reversed.
- The throttle lever points aft at neutral. Up is ahead, 60 degrees; down is astern, 45 degrees.
- Buttons: `axis` is the middle of the face and the way it is pressed, `limits` are 0 to 4 mm.
- Each mover has one texture (plain colors). None of them, nor the boxes and housings, is in `collide`.
- `helmStations` in `seafolk.json` has `feet`, `facing` and `eye` for each side.
- No displays at the stations yet.
- A person standing there sees over the shoulder of the pilothouse. Beyond about 45 degrees toward the other bow, the pilothouse blocks the view.

**Guard rail:** it now stops before the winches and starts again behind them, 4 m further aft. It opens at the bowsprit, with one rope line across. The gates moved forward and are still drawn closed.

**Bowsprit:** a teak walk and a net. The walk is part of the collision mesh. It is not in the exporter's list of walkable surfaces, which only decides what is worth drawing.

## 27 December 2026, evening: guard rail, second jib, stiffer helm

New `boat-vr.bin` and `seafolk.json`, tested with your current page: `tests/browser.py` passes and the physics tests run.

**Needs a change from you: she now has six sails.** Justine approved a jib and a flying jib, flown together, in place of the single big jib (23 and 19 m2 instead of 42).
- `seafolk.json` has a new sail, `jib`, and a new lead, `jib_lead`. The old key `outer_jib` is kept so that nothing breaks, but it now holds the smaller flying jib and is labeled that way.
- Until `sim.js` knows about `jib`, the page shows five sails and she is short of 23 m2 forward.
- The change is ready on the branch `boat/flying-jib`: `sim.js` only, about ten lines. In the tests she sails, tacks and gybes much as she did with the big jib. The flying jib rolls up first above 17.5 knots, the jib is reduced above 22 and rolled up above 27. Merge it or do it your own way.
- The jib sheets go to winches 1 and 6. I put the flying jib on 2 and 5, shared with the main topmast staysail (then called the top foresail), which is a placeholder.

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
