# Handoff: Seafolk sailing simulator

Written 27 December 2026, when this split off from the boat design work.

## What this is

*Seafolk* is a liveaboard aluminum staysail schooner that Justine Haupt is designing. The design lives in Claude's 3D Builds and carries on in its own chat. This repository is the simulator: walk through her at true size, and sail her with physics taken from the real geometry.

Goals, in Justine's words: "an immersive game", "as immersive as possible, but also able to be updated without too much fuss from the mechanical design side", with a full map of Peconic Bay "all the way west to Riverhead and all the way East to, let's say, Gardiner's Island, including accurate depths, buoys, etc", better water "including wake generation and sea life".

It is meant to show the design to people who have never seen it, so a link that opens in seconds matters.

## Where things stand

Working and live: walking with collisions, doors, sitting at the helm, full rig, real buoyancy, six-direction boat motion, five sails with stall and luffing, swinging booms, sheets that can be hauled by hand, a crew that trims, tacks, gybes and reefs when asked, wind and waves for the bay or open ocean, wind and water sound, mouse, keyboard, touch and headset controls.

**The map.** Real shoreline, depths, buoys, beacons, lights and rocks from Riverhead to Gardiners Island, and along Long Island Sound west to 73.17 W, just past Port Jefferson, with the real houses, trees, docks, breakwaters and bridges along the shore, grounding on the keel, a chart on screen (C) and on the helm's right display. See "The map" below for what is real and what is invented.

**Docking.** Port Jefferson harbor in detail, where she starts, tied up alongside a wharf, bow thruster, throttle, propeller walk, current, tide level, docklines, fenders. See "Docking" below.

## Decisions already made

- **Stay in the browser** (three.js, WebXR). Move to an engine only for rich underwater scenes, multiplayer or a headset store release. Godot is the first candidate. Keep physics and map data free of graphics code so that they can move.
- Headset: **Quest 3S**, run standalone in its browser.
- The boat heels around a person who stands plumb. Two calmer settings exist for motion sickness.
- The rigging stays in view, on the headset too.
- The bay should look like the bay: a far shore and sky at infinity, with a real water surface to the horizon. Justine may supply her own 360 photo; `OUTSIDE` at the top of the page's script takes it, but then only its brightness follows the hour.
- The helm is being redesigned in the design work: a flat desk replaces the console, there is **no wheel**, and Justine has her own idea for the control. Do not build new features around the wheel. Everything that uses it already copes when `mv.wheel` is missing.

## The line between the two projects

The design sends two files, and nothing else is shared:

| File | Made by | Holds |
|---|---|---|
| `site/boat-vr.bin` | `tools/export_boat.py model.json` | everything you see of the boat, plus moving parts, displays, collision shape, hull outline |
| `site/seafolk.json` | `tools/export_sailing_data.py model.json` | hull sections, sails, sheet leads, winches, mass, center of gravity |

`model.json` is the design model's built export (about 57 MB). It is not here. Ask for new versions of the two files from the design chat.

What the page needs from the design for new parts, such as the helm stations that Justine wants on the pilothouse's aft wall, is in `docs/FOR_THE_BOAT.md`. The seated eye position comes from `helmEye: [x, y, z]` in `seafolk.json` (meters, boat axes). If it is missing, the page uses `HELM_EYE` near the top of its script. The design chat pushes new versions of both files straight to `main`, so pull `main` in and rerun the checks before merging other work.

## Layout of the code

`site/index.html` is one file: styles, a little markup, and a module script. Order inside the script: settings, sky and sea, loading, body and collisions, headset menu, controllers, screen controls, the boat afloat (sails, ropes, yarns, spray), helm, displays, sound, frame loop. `window.vr` exposes the internals for tests.

`site/sim.js` is the physics. `makeSim(data)` returns the state object with `step(dt)`, `run(seconds)`, `height(x,z)`, `attach(sail,angle)`, `dist(sail,lead,angle)`. It runs at a fixed 120 steps a second.

### Axes and units

- **Boat:** x to **port**, y up, z forward, meters. The waterline is y = 0.5, not 0. The model itself is in millimeters.
- **World:** x **west**, y up, z north. Heading is clockwise from north. `sim.x`, `sim.z` are meters from the start.
- Roll `phi` is positive to starboard, pitch `th` is positive bow up. Sail angle `b` is positive when the boom is to **starboard**.
- **Drawing:** the boat stays still and the world moves. `out` holds sky and sea and gets the inverse of the boat's motion; `up` is gravity seen from the boat. Terrain should go inside `out`, offset by `sim.x`, `sim.z`.

### boat-vr.bin

Gzip. Then `SEAV`, a 4-byte header length, a JSON header, and one block of typed arrays that the header points to as `[offset, count, type]`. `chunks` are static meshes sorted by texture and position; `doors`, `movers`, `screens`, `hull` (half breadths, so the sea is never drawn inside the hull), `collide`. Light is baked per vertex, daylight and lamps separately.

## The map

Three scripts, run in this order (they need numpy, scipy, shapely, pyproj, rasterio and pillow):

1. `charts/fetch_land.py` downloads the land data into `charts/.cache`, which is not in the repository.
2. `charts/build_map.py` makes `site/map.bin` (5.1 MB): a 20 m grid, 4836 by 1721, of heights in tenths of a meter above mean lower low water and of the kind of ground, with buoys, lights, rocks, landmarks and names in the header, then finer grids listed in `fine` (Port Jefferson, Greenport, Mt. Sinai and the Great Peconic Bay Marina at 5 m). In woods the height is the tree tops.
3. `charts/build_town.py` makes `site/town.bin` (3.6 MB): 61,903 buildings within 700 m of the water (1,500 m in Port Jefferson), about 557,600 trees, docks, breakwaters, walls and bridges. It calls `charts/harbor.py` for Port Jefferson and `charts/greenport.py`, `sinai.py` and `jamesport.py` for the three traced harbors. What those have in common is in `charts/traced.py`; another harbor is another small file of tables, a line in `PORTS` in `build_map.py` and a start in `bay.starts`.

`site/bay.js` reads both and has no graphics. `site/shore.js` draws ground, buoys and landmarks, `site/town.js` draws houses, trees, docks and bridges near the boat (distances in `REACH`), `site/harbor.js` draws boats, barges, tanks and stacks, `site/craft.js` has the shapes of the boats. The page still sails, with the painted shore, if `map.bin` is missing, and with bare land if `town.bin` is.

- She starts tied up at the wharf in Port Jefferson (Justine, 27 December 2026); the page puts that first in `bay.starts`. While `town.bin` loads she drifts there in neutral. If it does not load, she starts off New Suffolk (`bay.open`, which the tests use too). On a screen the page opens in the outside view, behind the first card too, from Justine's own angle (`OUTVIEW`); a headset starts standing in the cockpit (Justine, 28 December 2026). The Below view matches a screenshot from Justine. The chart opens with C or from the Map menu; the aft deck view has its place in the bottom bar.
- **Places on the Map tab** (Justine's list, 28 December 2026): Port Jefferson at the dock, Port Jefferson Entrance, Plum Gut, Mt. Sinai Harbor at the dock, Greenport at the dock, Great Peconic Bay Marina at the dock, Shelter Island Yacht Club, Off Mattituck Inlet. In Greenport she lies on the north side of the old railroad dock by the ferry, starboard side to, in about 3.6 m at low water. The club's docks are too shallow for her by the chart (under 1 m), so she lies off them.
- The New Suffolk place is toward Mattituck, at 40.9700 N 72.4850 W: 5.2 m deep, 1.3 km from the shore, 2.8 km from the slips by Legends, with 3 m or more for 450 m around. Justine asked for room to sail (27 December 2026); before that she started close to the slips.
- World origin: 40.935 N, 72.500 W, the middle of Great Peconic Bay. `bay.lonlat(x,z)` and `bay.xz(lon,lat)` convert.
- **From the chart:** shoreline (to about one grid step), depths (half of the soundings match within 0.01 m, 90% within 0.13 m), positions, colors and shapes of buoys and beacons, light color, rhythm, height and sectors.
- **From other real data:** ground heights (USGS 3DEP, 10 m), woods and single trees with their heights (Meta and WRI canopy height), fields, marsh and beach (ESA WorldCover), footprints of buildings, docks, breakwaters, sea walls, bridges, water towers and windmills (OpenStreetMap, with NOAA's charts for shoreline structures).
- **Estimates and inventions:** high water and the height of the land's zero (NAVD88) between NOAA's tide stations, and one value for all the Peconics; most building heights, and all roof shapes, colors and windows; the exact place of each tree within its patch, and its species; dock heights and piles; heights of bridges the chart does not give; buoy sizes; the tops of rocks with no charted depth; light range where the chart gives none (4 miles); the two corners with no chart; the look of the lighthouses.
- **Grounding** is in `sim.js`: 10 or so sections, keel and both bilges, on a soft bottom. Stiffness and friction are estimates. `sim.floor` is the ground height, `sim.tide` the water level above chart zero (the page sets it from the World tab: low, half or high water), `sim.ground` the share of her weight on the bottom.
- Breakwaters stop the boat as steep ground. Docks, walls, piles and other boats are things she can lie against (`bay.solids`). Buoys, buildings and bridges do not, and the masts pass through bridges.
- **Docks** (Justine, 28 December 2026): piles are round, and `site/town.js` adds caps under the deck, edge beams, rails, cleats, ladders and braces within 170 m (`fittings`), all invented. **Dolphins**, clusters of leaning piles, stand by the ferry dock and off the deep end of every pier over 5 m wide and 45 m long; `bay.addLines` places those, so she can also run into them.
- **Other boats:** a sloop, a cabin cruiser, a center console, and a dragger (a steel fishing boat, kind 6) in Greenport. The nearest 46 within 300 m are drawn in full (800 to 1,250 triangles each), the rest as a simple copy; lower `MOST` and `CLOSE` in `site/harbor.js` first if the headset struggles. The ferry in the aerial photograph is left out of these: `site/traffic.js` runs the real one.
- Land is a quadtree of 64 by 64 tiles. Land, houses and trees together are about 80,000 to 240,000 triangles. The Map tab has "Houses and trees: full, less, none", and the headset drops to "less" by itself after 5 seconds under 50 frames a second. Not measured on the headset.

## Docking

- **Figures** for the thruster, motor, propeller, rudder and wind areas come from `docs/BOAT_DATA.md` and sit in `GEAR` at the top of `sim.js`. The thruster (10 kW, 1,800 N) and the propeller are provisional there.
- **Throttle:** power goes with the cube of the lever, thrust with its square, so half a lever is 15 kW. Going astern walks the stern to port; 13% of the thrust goes sideways, an estimate.
- **Current** is one uniform stream, speed and direction from the World tab, none to start with. `sim.u`, `sim.v` are through the water, `sim.ug`, `sim.vg` over the ground. **Tide** is a fixed level, not a cycle: the land, docks and marks are drawn lower as the water rises; floats, boats and buoys stay on it.
- **Contact:** boxes and round piles against her sides. Fenders are out or in, port and starboard (`sim.fend`), four a side, which slide anywhere between `PAD.aft`, the end of the rail, and `PAD.fore`, where the bow is 0.7 m wide to a side. They hold her 0.33 m off (`PAD.off`, an estimate). One that hangs above a low float keeps nothing off. Out on the dock side to start with. Stiffness, damping and friction, `FEND` for a fender and `BARE` for her bare hull, are estimates. The fenders belong to the simulator and are not part of the boat's design.
- **Collisions:** every new knock goes on `sim.hits` with its speed square into the thing, whether a fender took it, and what it was. The page plays it. Above `CRASH` in `sim.js`, **1.3 knots on a fender, 0.4 on the bare hull** (Justine, 29 December 2026), it is game over, with a choice of the wharf or open water near by. Rocks and breakwaters count as bare hull, by speed over the ground; soft bottom only grounds her. The speeds are chosen, not worked out from her structure. While she lies to two lines or more the bare hull takes 1.0 knot against the wharf (`limit`): without fenders a gale of 33 knots knocks her against her own berth at up to 0.6 knots, and that must not end the game (`tests/docking.mjs`).
- **Lines:** `sim.tie()` puts out a bow line, a stern line and two springs when she lies within about 2 m of a dock and is nearly still; `sim.put(key)` puts out one. The bow spring leads aft from the bow, the stern spring forward from the stern. They act like 16 mm nylon: they only pull, stretch more the harder they are pulled, and part at about 6 tonnes. The motor and thruster work while she is tied up, so she can swing on a spring (`tests/lines.mjs`). Each line can be cast off, eased or hauled in; hauling stops at about 600 kg. When the tide setting changes, the lines are tended. Line size, stretch and where they lead from on deck are estimates.
- **What the tests show** (`tests/docking.mjs`): from rest the thruster turns her 16 degrees in 10 s and 42 in 20 s. With 20 knots on the beam it still brings her bow up into the wind, which is stronger than the "roughly holds" in `BOAT_DATA.md`; in 25 knots it only just does.
- **Port Jefferson, what is real:** shoreline and depths (NOAA), wharves, floats and slips (traced from a public USGS aerial photograph), charted rows of piles, about 160 moored boats and 125 in slips where the photograph shows them, the barges at their berths in it, buildings and roads (OpenStreetMap), the two 425 ft stacks and the tanks (positions and stack height from OpenStreetMap). **Invented:** which boats are sailboats, how all of them look, dock heights, which docks float, tank heights, the number and width of the stripes. The chart draws wharves as land; `build_map.py` turns them back into water there (`WHARVES`).
- **Greenport, what is real** (28 December 2026): shoreline and depths (NOAA), and, traced from a public USGS aerial photograph, the railroad dock, the North Ferry's slips, Mitchell Park marina, the long commercial wharf and the two wharves with restaurants, the shipyard's quays and long pier, the piers to the north, and the boats: 30 in slips, 28 lying alongside, 36 moored. Two boats that were under way are left out (`AWAY`), and so is the one that lay where Seafolk lies now. Buildings and streets are OpenStreetMap's; the yards and parking come from the photograph (`BARE`), and the shipyard's sheds have red roofs because it shows them. The round glass building in the park is the carousel. **Invented:** which boats are sailboats or draggers, how all of them look, dock heights, which docks float, wall heights, everything inside the shipyard. The strip of sand on the west shore is wider than the real one. `charts/greenport.py` holds all the tables in pixels of the photograph, which it downloads to `charts/.cache/greenport.png` (17 MB, not in the repository).
- **Mt. Sinai Harbor, what is real** (28 December 2026): shoreline, depths, and, traced from a public USGS aerial photograph, the docks of the yacht club, the fishing station and the town marina, the boats in the slips and 217 on moorings. **An estimate:** 3 m along the long float where she lies. The chart has 3 to 5 m a little further out and nothing at the float.
- **Great Peconic Bay Marina, South Jamesport:** bulkheads, slips and boats traced in the same way. **The depth is invented.** The chart does not show the basin and gives the channel 1.2 to 1.5 m at low water; she draws 2.1 m. `DIG` in `jamesport.py` makes basin and channel 2.8 m deep and carries the channel 1.5 km east to deep water, so that she can come and go. The real one is too shallow for her.

### The inlet of Mt. Sinai Harbor

Justine noticed that the piers were on the wrong side and that the western shore stood too close to the channel (29 December 2026). NOAA's chart and OpenStreetMap still show the inlet from before the jetties were rebuilt and the channel dredged in 2020 and 2021. `charts/inlet.py` replaces their shores, jetties, pier and lights there with what New York State's aerial photograph of 2023 shows, read by eye to about 2 m; `build_map.py` and `build_town.py` both use it.

- **What was wrong.** The west jetty was a pier 26 m wide, too long and at a slant. The western shore stood 40 to 60 m too far into the bend. The fishing pier was too long and lay in the east jetty. A sand spit inside the east jetty is gone by 2023.
- **The marks.** The two jetty lights are charted some 60 m from where their towers stand in the photographs of 2020 and 2023, so they are moved there. The buoys are where the chart has them: in the photograph of 2023, 3 is 11 m from that, 5 is 1 m, 7 is 5 m, 8 is 9 m and 4 is 25 m, and in 2020 buoy 4 lay right on it. 6 and 9 could not be made out. Buoys are moved from time to time, so none of it is for navigation.
- **Estimates.** The tide in the photograph (.5 m above the chart's zero), the slope of the banks, the depth close to the shores, 3.3 m up to the toe of the banks inside the inlet, and the heights of jetties and pier. The soundings in the middle of the channel are the chart's.

## The gates

Justine's idea (27 December 2026), after the rings in Pilotwings: gates of two buoys to sail between, in a style that nobody takes for a real mark, on by default, with an obvious way from one to the next. Since 29 December 2026 they make fixed paths between all the ports, and the numbers depend on where she starts.

- `site/course.js` has the gates and the rules, no graphics: 108 gates, 146 km. `WAY` runs from off Port Jefferson along the Sound, around through Plum Gut, past Greenport and Shelter Island and up to the Great Peconic Bay Marina. `PORTS` are the short ways out of the five harbors, set by hand. The first eight gates out of Port Jefferson are the first course, unchanged.
- **Numbers.** They count from the place picked on the Map tab. From a dock there is one gate 1; from Plum Gut, Port Jefferson Entrance or Mattituck Inlet there are two, one each way. Where a way turns off, both next gates glow, and the first one she sails through decides; the ones on the other way go. Through the last gate of a port the run is done, and the numbers start there for the way back. "Count the gates from here" on the Map tab starts them anywhere.
- **Rules.** In order, in either direction. One gate may be left out, which spoils the best time. The clock starts at gate 1, and gate 1 again right after starts it over. Best times stay in the browser for each pair of ports. Starting again near a crash keeps the way but not the best time. Boats pass through the buoys.
- `site/gates.js` draws them: toy buoys with dark outlines, no haze or light, the next gate magenta and glowing with numbered pins, later ones violet, passed ones gray, and a trail of lights along the leg. Only what is within 7 km is drawn, and the numbers of the next two gates. The chart shows the whole way as a dashed line.
- The way to the next gate shows at the top of the screen, on the chart and on the helm's right display.
- **Another port** is another entry in `PORTS`. `node tools/paths.mjs` finds `WAY` again: the way with the most room, 2.8 m deep or more at low water, with gates up to 1.9 km apart.
- `tests/course.mjs`: every leg has 2.65 m or more at low water by the chart (2.3 in the marina's channel at South Jamesport) and is clear of rocks, marks and moored boats; the numbers from every start; every way between two ports followed to its end; and out of Port Jefferson under power in 17 minutes at 85% throttle, and under sail in 25 in 12 knots from the southwest. The test's helmsman cannot beat through the breakwaters, so with the wind from the west it motorsails.

## Physics, and how far to trust it

**Checked against the design's own numbers**

| | Simulator | Design |
|---|---|---|
| Displacement afloat | 33.3 t | 33.4 t |
| Height of the center of gravity | 1.068 m | 1.065 m |
| Largest righting arm | 0.84 m at 70 degrees | 0.83 m at 70 degrees |
| Roll period | 5.0 s | nearly 5 s (estimate) |

### Light

Asked for on 27 December 2026: a sun that follows the time of day, with golden hour, sunset and moonlight, and working lights at night.

- `site/almanac.js` works out where the sun, the moon and 963 stars are (`tests/almanac.mjs`: within about 2 minutes of the Naval Observatory's rise and set times). The stars are from the Yale Bright Star Catalogue, packed by `tools/stars/stars.py`.
- `site/sky.js` turns the height of the sun into colors (`LOOK`, judged by eye, not measured) and sets the shared uniforms in `U`: `amb` light from the sky, `key` from the sun or moon, `day` how bright it is, `dusk` 0 to 1 as lamps come on, and `SUN`, the direction of whichever gives the light. Nothing else decides about light.
- **The clouds** are the ones that were painted into `bay.jpg` before, now baked without light by `tools/textures/clouds.c` and `clouds.py`: `clouds.jpg` holds cover, skylight and haze, `cloudlight.jpg` sunlight from three directions, which are blended. They do not drift. `bay.jpg` is no longer used.
- **Seasons and skies** (Justine, 28 December 2026), on the World tab: four seasons, each with a clear, a partly cloudy and an overcast sky. `WEATHER` in `sky.js` holds, for each of the twelve, the clouds and how the light changes. Summer: puffy cumulus, and an overcast that is "stormy and menacing". Fall and winter, partly cloudy: high ice clouds ("higher, more crystalized clouds that have a different emotional effect on the lighting"), in winter with the ring that ice draws around the sun. A closed sky lets no sun through, so there are no shadows. All colors are judged by eye. `clouds.c [kind]` paints the six other sets, a few seconds each; a set is loaded when it is chosen.
- Choosing a season moves the date there at the same hour, so that the sun stands as high as it should. "Now" takes the season of today. The page opens in summer with a partly cloudy sky, whatever the date, and since 29 December 2026 on a summer day as well: before, it opened with today's sun, so in December the summer scene had a winter sun. The days are close to the solstices (5 July and 8 January): the noon sun stands 72 and 27 degrees high, and the full moon the other way around. Light and shadows after dark come from the moon, where it really is. `Moonlight` is the hour when a nearly full moon stands highest that night.
- **The sun's disk** is drawn half again as large as it is, like the moon, and the glow right around it is held back in the picture of the sky (not in the water), or the disk would be lost in it.
- **On the shore:** `SEASONAL` and `LIES` in `shore.js` are the colors of the ground and how much snow stays on each kind; `leaf` and `snow` are uniforms that `town.js` uses for foliage, bare trees (real branches within 280 m, balls with holes beyond) and snow on roofs. The docks are kept bare. About one tree in five is a conifer; which ones, and the color of each tree in the fall, are invented.
- **Winter ice:** broken plates drawn in the sea's own shader, packed at the shore and gone where the chart has 3.6 m. `sim.ice` tells the physics how much there is, and it adds resistance (an estimate: 6.4 knots become 5.6 at 60% throttle in the marina's channel). It does not stop her, dent her or move with wind and current, and where it is thickest she would be aground anyway.
- **Cost:** only the dome runs the full sky. Water and haze read a 1024 by 256 picture of it, made again when the sun has moved a fortieth of a degree. Drawing time on a laptop did not change measurably; the Quest has not been measured.
- **At night:** the chart's buoys and lighthouses already had NOAA's colors and rhythms. `site/night.js` adds lamps on fixed docks at least 3 m wide, anchor lights on some moored boats, red lights on the stacks, and reflections. **All of these are invented**; no list of the real ones was used.
- **Her lamps** (28 December 2026) are the boat design's own: `lamps` in `seafolk.json`, 69 of them, read from the file and not copied. `site/lamps.js` works out per corner of the model which lamps it sees, with their direction, watts and soft falloff, and follows the light on for three bounces, because the saloon and galley strips are hidden and wash the lining. It is kept in `site/lamps.bin`, so it costs nothing while drawing. It replaces the even glow baked into `boat-vr.bin` (`lit.y`); `lit.w` says how much a corner is indoors; `more` holds the deck floods, the lamps outside, the night lights and how much of the cabin light is the neutral kind. Four groups are switched on the Boat tab: Cabin (L1 to L6 and L9), Night lights (L7 and L8, off, red or white; red to begin with), Dodger and gates (L11), Deck (L10). **Estimates:** 90 lumens a watt, how bright a lux looks (`LUX`), and that dim and outside lamps are lifted for the eye. The light over the chart is worked out with the helm hanging level. **After a new `boat-vr.bin`, new lamps in `seafolk.json` or a change in `lamps.js`, run `node tools/bake_lamps.mjs`** (about a minute). `lamps.bin` holds the size of the boat file and a key made from the lamps; if either differs the page works it out itself in a worker, slowly.
- **The time** follows the real clock, New York time, until an hour is chosen on the World tab or with `,` and `.`. The tide does not follow it. The moon is drawn half again as large as it is.
- **Shadows** (27 December 2026): the boat casts them on herself, the water and the docks, by sun and by moon, and the sun comes in through her windows and moves as she turns and heels. Nothing else casts any.
  - `site/casters.js` makes a light copy of her in a worker as the page starts (about 200,000 triangles of 650,000). It works from `boat-vr.bin`, so a new boat needs nothing done. Fittings under 10 cm and wires under 12 mm cast none. Glass casts none either.
  - `site/shade.js` draws that copy, depth only, as seen from the sun, in the boat's axes. `SHADE` is the test that the other shaders use. Corners in the copy can be 4 cm out, which is why everything looks up its shadow a little toward the sun.
  - `LEVELS`: full is a 2048 picture, less is 1024. In a headset they are drawn every second and every third frame. They never go down or off by themselves (Justine, 28 December 2026, after finding them gone in the headset at 60 to 72 frames): a Quest and a phone have less, a computer full. The headset's Controls page shows the level.
  - Cost on a laptop: about 0.5 to 2.5 ms of a frame of 11 to 19 ms at 1800 by 1900. The Quest: see below.
- **Frame rate on Justine's Quest 3S** (27 December 2026, with shadows): 72, the cap, at the dock most of the time, a little less under way, about 67 with the sails out. Justine finds 67 visually fine: do not cut the look back for it. Switching shadows between none, less and full made no difference, so the graphics chip is probably not what holds it up. Timed on a laptop, setting sail made the page's own work on the processor about four times as long and added some 45 things to draw for each eye, while the waves behind her cost too little to measure. So all ropes and yarns are now one mesh (`line`, `strands`), their sums are plainer, and the slope of her waves is worked out once instead of three times: half the processor time under sail and 47 fewer things to draw, with the same picture. Not measured on the Quest yet.
  - Sunlit and shaded brightness are judged by eye. Light bounced up from a patch of sun is not worked out.

### How she turns

Justine suspected that she turned too easily for a heavy boat with a full keel, and was right (27 December 2026). She came round in 1.6 boat lengths; now it is about 3.7 with full rudder. The figures are in `HULL` in `sim.js`; `tests/turning.mjs` and `tests/tacking.mjs` measure it.

- **From the design:** weight, dry yaw inertia, side profile, rudder size, place and limit. The sideways drag and the lift are worked out section by section from her hull.
- **From published methods:** the angle of the water at the rudder in a turn (Masuyama and Fukasawa, SNAME 2011), which was wrong before and was the largest error; water moving with her, 70 t sideways and 1,300 t m2 in yaw, from her sections, cut by about 15% for the ends (`BOAT_DATA.md` found the earlier 1.35 million kg m2 in total reasonable; it is now 1.93 million); extra resistance to turning, with speed, drift and rate of turn (`turn`, `drift`, `spin`), from Inoue 1981 and Kijima 1990 (`turn` was .011 by the formula, see below). The Inoue terms used by Masuyama were read in that paper; the Kijima ones are quoted from memory and not checked against the source.
- **Guesses:** the drag coefficient 1.2, how much of the drift and of her speed reaches the rudder (0.75 and 0.85).
- **Tuned:** with the formulas as they are she took 3.3 lengths. The same ship formulas alone, with her size, give 3.7. Justine thinks 3.7 is right for so full a keel, so `turn` is set to .055 to get it: an estimate, not a finding. The hull sections do count the whole keel: 29.5 m2 in side profile against 29.9 in `BOAT_DATA.md`, 1.9 m or deeper from the heel to past amidships.
- **How far to trust it:** the ship formulas were fitted to much fuller ships. No measured turning circle of a similar yacht was found. Anything from 3 to 4 lengths is plausible.
- **Tacking:** the crew puts the helm hard over. In 6 knots of wind she takes 104 s to come through, 83 s in 8, 60 to 73 s in 10 to 14, and stops on the way. At 15 she can miss on one side; from 16 up the crew wears round instead, which takes 3 to 4 minutes.

- **Backing and filling** (Justine found the fault, 28 December 2026: from astern to ahead with the rudder hard over she started round the wrong way, then snapped back and rolled). The rudder took its direction from the boat's speed and its strength from speed and propeller wash together, so with sternway on, the full wash pushed the wrong way until she stopped, some 23 kN one way and then the other. Now the water she moves through and the wash each have their own direction. The wash was also too strong for a boat lying still: nearly twice the propeller's whole thrust. `GEAR.jet` holds two shares of the thrust: .5 at rest and with sternway, and 2.04, the old figure, once she makes a fifth of the wash's speed. The first is an estimate (a rudder cannot turn aside more push than the propeller makes; no measured figure was found). The second is still more than the wash alone could give, and is kept because the turning circle of 3.7 lengths was tuned with it. The settled circles and the zigzag are the same to the digit. The end of `tests/turning.mjs` tries the maneuver to both sides.

**Leave it so** (Justine, 27 December 2026, after trying it): this is a boat that is really being built, and it already turns better than Justine had imagined for this hull shape. If she does better in real life, all the better. CFD may come later with the boat design chat, and would replace these estimates.

### Sound

Since 28 December 2026 a mix of both. **Recordings** (short clips in `site/sounds/`, sources and licenses in `docs/SOUNDS.md`, cut by `tools/cut_sounds.py`): gulls, halyards on poles and masts, the marina in the wind, groaning ropes, creaks, thumps on the hull. **Made by the page:** wind, luffing, the wash of propeller and thruster, splashes, gurgles, and a low push under each thump. Justine likes the recordings idea and may bring her own; `docs/SOUNDS.md` says how to put them in.

Her brief: under sail almost nothing from the water, the gentle buffeting of the wind, perhaps sails and lines; no steady whoosh; the motor is electric, so only the labored wash of the propeller; docklines that moan under load, silent below about 200 kg; gurgles belong to the bow thruster and to a change in the direction of the wash; bumps are thumps with no ringing note. Gulls call by day near land. Halyards clank where boats are moored and the wind is above about 5 knots. `LOUD` in `site/sound.js` has the levels, set by measuring, not by listening. `vr.au.count` tells which clips have played.

### By hand, and both kinds of drive

- **Manual by default** (Justine, 27 December 2026): autopilot, sheets and reefs are off until someone turns them on (`pilot()`, `crew(on)`). Setting sail hoists all six with the sheets loose. A tack by hand works in 12 knots if the main is hauled in first and the headsails are held aback. `sim.js` itself still starts with both on, which the physics tests use.
- **Held keys:** a key whose release never reaches the page used to hold the rudder hard over. Now a right click, a change of window or focus, the opposite arrow and Space all let go, and so does an arrow that was repeating and has been quiet for 1.2 seconds. Space centers the rudder under sail too.
- **Motorsailing:** `mode` is `sail`, `motor` (sails down, throttle anywhere) or `moored`. Throttle and thruster work in all of them. With more than 15% throttle the autopilot steers straight upwind if asked.
- **The console** (Justine, 28 December 2026) has five tabs: World (places, hour, wind, sea, current, tide, view, sound), Boat (rudder, lights, autopilot, crew, lines, fenders, anchor), Sails, Map, Controls. Shadows have no setting any more. A plain list of places is not in it, see below.
- **Ropes for the sheets** (28 December 2026, Justine: "Brilliant idea!"): the Sails page has one rope for each sheet and one for all that are set, drawn by `drawRack`, the same on a screen and in the headset. Pull down to haul, push up to ease. The sheet moves as far as the rope (220 pixels to a meter on a screen), slack comes in three times as fast, and it stays where it is let go. The figure in the block is how far out the sheet is, 0 being hard in. A click without a drag moves it a step. From the keyboard: Tab to it, then the arrows.
- **The arrow keys** up and down work the throttle only, never the sails (Justine). The first card has five lines in her words.
- **The canting helm** swings under two pins, `sim.ha`, and keeps the seat level: within about 1 degree on average up to 30 knots of wind, 6 at worst in an open sea, against 13 to 17 degrees of heel (by the simulator's own estimated damping). Whoever sits in it sees a level horizon, also with "Cabin stays level".
- **Stars** are one point of the screen each, brighter or fainter but never bigger, and twinkle (Justine wants them as points).
- **Places** (Justine's list, 28 December 2026): Below, Canting Helm (the seat inside), Wet Helm port and stbd (the stations outside), Main Deck, Aft Deck, Ashore, Outside. They are only in the bar at the bottom of the screen, and in the headset in two rows below every page of the menu: `spots()` makes both. Everything else is found by walking. Main Deck is at the starboard rail beside the foremast, where the foresail boom never reaches. There is no button that casts off all the lines; let them go one at a time on the Boat page.
- **The data box** holds sailing data only (Justine). VMG is the part of her speed through the water that goes to windward, called "VMG downwind" when she goes the other way. While rudder, throttle or thruster change, a line at the bottom of the screen says how much.
- **The controls box is gone, for now** (Justine, 28 December 2026: it "adds clutter", but it may come back). It had the throttle slider, bow thruster buttons, docklines and "center the rudder". The last version with it is commit `a8a3ca5`, `#dock` and `dockUi()` in `site/index.html`.
- **On a phone** (width up to 900 or height up to 500) the menu folds behind the ☰ button and closes when a place is chosen or the view is touched, the bar of places comes with the menu, and the data box is one line that opens at a touch. At the helm and outside, the circle at the left steers sideways and works the throttle up and down.
- **Off the boat** (Justine, 28 December 2026): docks, wharves, floats, bridges, land and the water can all be walked on. `site/ashore.js` knows the surfaces and what stops you (houses, piles, other boats) and has no graphics. While somebody is ashore, `land` in the page holds their feet in world coordinates, and the boat moves without them. Ways off and on: the places Ashore and From the water, a click or the left trigger on any surface (also her deck), or walking where the two are level. A dock can be climbed from the water. Woods are walked on at the height of the tree tops, as the land is drawn.
- **What counts as floor** (Justine, 28 December 2026: leaning over a rail lifted the view, and so did the settees). `foot()` in the page takes a spot as footing when it is level, has 0.95 m of room above it and floor within 0.27 m of its height at seven of eight points 0.15 m around. That rules out rails, coamings, winches, sloping sides and the roof, without a list of parts, so it follows the boat's design. A step is at most `RISE`, 0.30 m, which rules out seats: the aft deck settees are 0.39 m high. `pace()` is one step, ducking under a low doorway or striding over a sill. `survey()` works out, a little in every frame, all footing that can be reached from the places on the list; pointing and clicking only go there. All these limits are judged.
- **The gangplank** (Justine, 28 December 2026) is all in `site/gangway.js`, so that one designed into the boat can replace it. The two ropes across the stern are where one comes aboard (Justine). They are part of the boat's static model and collision mesh, so `splitRopes()` finds them by shape, anything long, thin and level across the stern, and takes them out as the page loads; `boat-vr.bin` is not changed. If a new boat has none, there is no gangplank and nothing else breaks. Ropes and plank are entries in `doors` with their own `set()`, `can()` and `say()`: point and pull the trigger, click, or use the Boat page. `find()` tries six places along the stern and 15 directions for a way nothing is in, no steeper than 27 degrees. The dock end follows the boat and the tide every frame and rests on the 0.30 m timber of a wide wharf (`rail` in `ashore.js`), with a hinged flap down to the deck behind it. It comes off and is lost when she moves faster than 0.7 m/s or out of reach; the Boat page gets another. 0.6 m wide, 2.25 m stowed and 5.6 m out are guesses.
- **Leaning and real steps:** the feet (`bl`, in the space of the headset) no longer hang under the head. `stay()` lets them follow it where there is footing. Where there is none the head goes on alone, up to `LEAN`, 0.7 m, or until a wall is 0.12 m away; past that the whole room is carried along, with a buzz in both hands. How comfortable that is has not been tried on a headset. On a screen, walking on against a rail leans 0.5 m out, and letting go comes back.
- **Time of day** (Justine, 28 December 2026): night (`Moonlight`) behind the first card, afternoon once aboard, on a screen and in the headset. "Now" on the World page follows the clock.
- **The anchor** (same day) replaces the old "at anchor" mode, which did everything by itself. `sim.drop()` lets it go and touches neither sails nor motor, `sim.veer(m)` changes the chain, and `sim.anc` holds its state. The chain is a catenary. The anchor digs in as it is pulled along, holds less as the chain lifts, and drags when that is not enough. The windlass gives up above about 900 kg. Roller and anchor weight are from `BOAT_DATA.md`; the chain's weight, holding power, digging in and windlass are **estimates** (`ANCHOR` in `sim.js`). Checked in `tests/docking.mjs`. The model's anchor (mover `anchor`) is hidden while it is down.
- **Her lights:** `site/nav.js` has the design's `navLights`: sidelights and sternlight (Running), red over green at the masthead, the steaming light and the anchor light, each with its own switch and arc. What the deck floods shine on is baked with the other lamps, on the boat below 4.4 m only, not on the water, the dock or the sails.
- **Helm stations** on the pilothouse's aft wall: `ST`, `stations()` and `follow()` in the page. Using a wheel, lever or thruster button takes control of its station, and so does its Take control button; a green light on that (drawn by the page) shows who has it. (Until 28 December 2026 the button had to be pressed first, and in the headset a wheel that refused looked broken to Justine.) A hand takes the rim from up to 0.2 m, or by pointing at it from up to 1.5 m, and the rim lights up. Both sides follow. Stop works from both sides once its guard is up. Three full turns take the rudder from centered to hard over (Justine, 28 December 2026: at least three for a boat this size): `TURNS` in the page, whatever limits the boat file gives. Hand over hand works. Buttons take a fingertip or the trigger; wheel and lever take trigger or grip; on a screen all of it works with the mouse. The seat, the tiller and the keys work whoever has control.
- **Same abilities on a screen and in a headset** (Justine): both use the same lists `P0` to `P3`. The headset has the chart as menu page 6 and an outside view from above; the screen has sit or stand. Put new controls in those lists.

### Controls

`CONTROLS` in the page holds the wording for the first card, the menu's Controls page and the headset. Keep the two lists alike (Justine). W A S D walk; in the headset you move with the left trigger, which jumps at once to where the left hand points, or on your own feet, and neither stick moves you (Justine, 28 December 2026). The arrow keys and the left stick work the rudder and throttle from anywhere, and the rudder stays where it is left. On the keyboard, Shift with left eases and with right hauls every sheet that is set. In the headset the sheets are hauled by the ropes themselves or on the Sails page. The tiller, which is part of the `rudder` mover, can be taken with trigger or grip, by hand or by pointing within 1.7 m, or dragged on a screen; `tillerLine` finds its end in the model. While a hand has it, the rudder follows at 25 degrees a second instead of 5, a guess. `reach(c)` decides what a hand would take. A label by the left hand and a highlight say what that is.

**The left trigger moves you, the right trigger takes hold** (Justine, 28 December 2026). It took three tries: the right trigger made for jumps nobody wanted, and pushing the right stick forward to aim was cumbersome. So the left trigger jumps at once, with no hold and no cancel, and no longer works the sheets. The left hand's ray and the ring show where. It also opens doors, and takes what the hand really touches. The right trigger presses menu buttons, then opens the door it points at, then takes hold as the grip does, near misses included. A single controller does both (`walker`). Under From the water the right stick changes your height.

**Rudder and throttle are always in sight** (Justine, same day): `gauges()` draws both at the foot of the headset's menu, on the left hand while the menu is closed, and at the top of the figures on a screen. Filled is where the rudder and the motor are, the ring is what has been asked for.

**Ralph's Fishing Station and the spit at Mt. Sinai** (28 December 2026): `site/sinai.js` draws the ground, the buildings and what stands around them within a box of 692 by 268 m; `shore.cut` leaves the map's own ground out there, `layIn` hands the heights to `bay.height` and the trees to `town.js`, and `ashore.add` gets the walls and decks. `charts/sinai_shore.py` makes `sinai.bin` and `sinai.png` from the USGS lidar of 2024 (`charts/laz.c` unpacks it) and polygons read off the State of New York's aerial photograph.
- Measured: the ground on land, trees, footprints, roof heights, the pole and the frame beside it. From pictures Justine showed, which are not in the repository and must not be: colors, porch, white canopy, tan sails, flags, planters, the sign (it faces east; none faces the water).
- Invented: windows no picture shows, each car and boat ashore, where the furniture stands, how far the flagpole goes above its arm, the ornament in the frame beyond its crossed oars, the slope of the bottom right off the shore.
- Seasons: canopy, sails, chairs and flowers go in winter; boats ashore are then many and under white wrap, as in the winter photograph, and lobster pots are stacked by the bulkhead.
- Trees close by, everywhere, have crowns of seven lumps with ragged edges (`lumpy` in `town.js`).

**The bluffs** (Justine, 28 December 2026: "real trees and grasses on the bluffs"): where the ground is steep, faces north and has the open Sound right below it, `bluff()` in `site/shore.js` marks it, and the ground's shader draws bare sand with gullies running down. Shape and height are the map's; which stretches are bare and which overgrown, and the colors, are invented. `site/beach.js` adds boulders at the foot within 750 m and tufts of beach grass within 110 m, all invented by rule; `FAR` at its top thins them.

**Lighthouses** (28 December 2026): `site/lighthouse.js` draws Orient Point, Bug Light (Long Beach Bar), Stratford Shoal, Plum Island, Old Field Point and Horton Point after public photographs, in place of the plain tower. Position and height of the light are NOAA's, the houses ashore stand on their real footprints. Dimensions between are judged from the pictures. Guessed: which way each front looks, the direction of the two arms of stone at Orient Point, and the rocks at the other two. The photograph of Bug Light shows the old house, which burned in 1963; today's is a replica from 1990. `OWN` in `site/shore.js` lists the lights that must not get the plain tower. Breakwaters everywhere are covered with loose boulders within 750 m (`site/beach.js`).

**Greenport's waterfront** (29 December 2026): `site/greenport.js`, drawn by `site/lighthouse.js`, has Claudio's, Claudio's Marina, the red Shipyard, the carousel pavilion and the old station (Seaport Museum). Footprints are the building data's, looks are from public photographs, heights by eye. No photograph of the carousel was at hand: only its place, size and gray roof are from the aerial photograph, the glass walls and horses are from general knowledge. Lettering is drawn at run time. `GONE` lists the plain houses they replace.

**Port Jefferson's waterfront** (29 December 2026): `site/portjeff.js`, drawn the same way: the red 1917 Shipyard Building that is the Village Center, the brick Chandlery, Danfords, its marina house on the pier, and the wooden boat on the playground. Footprints and directions are OpenStreetMap's and the building data's, looks are from public photographs, some of them old. By eye or guessed: heights, the backs, Danfords' rear wings and the length of the playground boat. The ferry terminal and the shops are still plain houses, because no usable picture was found.

**Shelter Island and Great Peconic Bay** (29 December 2026): `site/shelter.js`, drawn the same way: the Shelter Island Yacht Club with its blue awnings, the shingled house beside it, the paved North Ferry landing with waiting cars, and cars on the lots of Great Peconic Bay Marina. The club's look is from two public photographs from across the harbor. The shingled house has no footprint in the data, so its place is good to some meters. The paving is from the aerial photograph, every car is invented, and the ferry company's two buildings are still plain because no picture was found.

**Weather** (29 December 2026): `site/weather.js`, chosen on the World tab: Dry, Rain (Snow in winter), Fog, Squall. It is dry until somebody chooses. Rain, snow and squalls close the sky. Fog comes in banks a few hundred meters across that drift with the wind, so she can sail in and out of them. A squall runs once, about six minutes (`SQUALL`): a lull, a front that shifts the wind 40 degrees to the right and takes it to 30 knots, heavy rain with lightning, and then the wind she had before. What is changed on the menu during it is kept. All of it is judged by eye.
- `U.mist` is the color of the air and how much of it there is per meter. `hazy` in `shore.js`, the water, the sky's `veil` and the lamps read it. The buoy course does not, on purpose.
- Rain and snow fall in a box of 16 m around the eye. `shadow.above` draws her once from above, and nothing falls under her roofs.
- Lightning flashes twice at most and then waits at least six seconds, and never strikes her. Thunder follows by the time sound takes.

**Birds** (29 December 2026): `site/birds.js`. Ospreys hunt from nest platforms and bring fish home, in spring and summer; the empty platforms stay up. Gulls all year, cormorants from spring to fall, swans in pairs by the marshes, and buffleheads in winter that dive. Birds that sit get up when somebody comes close. The kinds and seasons fit these waters, but every place, each nest included, is invented from the map's marsh and depths, not from a survey. Colors and movements are by eye.

**Other boats under way** (Justine, 28 December 2026): `site/traffic.js` moves them and holds no graphics, `site/fleet.js` draws them with their wakes and night lights, the shapes are at the end of `site/craft.js`, and `node tests/traffic.mjs` checks them.
- *Port Jefferson ferry.* The route is OpenStreetMap's, the slip is where the aerial photograph shows a ferry. Crossing 75 minutes; three boats an hour apart in summer, two every 90 minutes otherwise, which are the real numbers, but the minute of each departure is invented. Size and look from public pictures of the Grand Republic (91 by 16 m). That she turns in the harbor and backs in is a guess. The names on the bows are the three real boats'.
- *North Ferry* between Greenport and Shelter Island: route, four slips and 7.5 minutes from OpenStreetMap, look from a public picture of the Menhaden, the slips' towers from one of the Greenport slip. Two boats, every 15 minutes. Which side the cabin is on, and the cars, are guesses.
- Ferries run by the clock with a delay. When Seafolk is in the way they slow down and wait, sound five short blasts, and make up the time later. They are solid (`traffic.near`, added to `sim.solids`), so running into one is a crash. The horns are made in `site/sound.js`.
- *Optimists:* in summer, by day, below 24 knots of wind, some of the harbors in `CLASS` have 5 to 10 kids and a coach's boat. Which harbors is drawn anew every 90 minutes. **Nobody can run them down:** they are never solid, they sail out of her way, and whoever would still end up beside her hull is moved aside (`keep`). The test chases them on purpose at 2 to 11 knots; the closest she has got is 3 m. Keep that test passing.
- *Passing sailboats and motorboats* appear 1.9 km or more away in open water, not in winter, and keep clear of her, the shore, docks and moored boats. *A lobsterman* works a string of 14 pots off Mt. Sinai, another off Orient. All invented.

**Harbors by season** (Justine, 28 December 2026): `bay.crowd(season)` sets `gone` on every boat on a mooring or in a slip: none gone in summer, a random half in spring and the other half in fall, all in winter. Draggers, barges and seven lobster boats (kind 7) stay all year; which slips those have is invented (`WORK` in `bay.js`). A `gone` boat is not drawn, not lit, not heard and not hit. An empty mooring shows its ball in spring and fall. No boat turns up where she lies: it waits for the next change of season.

**Nothing on her moves by itself** (Justine, same day, after the fenders came up on leaving the wharf). No code did that. The likely cause was the grip, which took the nearest fender when it was meant for a dockline and lifted it aboard, so fenders are no longer among the near misses; that is a guess, since it was not seen happening. A line put ashore under sail used to take the sails down, and does not any more. What still acts for you: the autopilot and the crew, both off until asked, choosing a place on the Map tab with a dock, which ties her up with fenders out on the dock side (Justine is fine with that). A crash used to end with the sails down; now they stay as they were unless you start again at the wharf.

**The grips only take hold of things** (Justine, 28 December 2026). `exact(c)` is a real hold, for trigger and grip. When there is none, `nearly(c)` gives the grip the nearest wheel, throttle, tiller or rope within 0.4 m of the hand or 12 degrees of its aim, both guesses, and it lights up beforehand. Buttons are left out of that, and a grip never presses Stop. What is taken this way moves as far as the hand moves along its own path. The bow thruster is on left X (to port) and Y (to starboard) while held, and the menu is on right A.

**Sheets in the hand:** take the rope anywhere. The points of `ropes` and `tails` run from the sail to the winch, and the hand's movement along the rope, in that direction, hauls by as much; the other way eases. It is cleated where it is let go. Slack comes in three times as fast, and above about 130 kg of pull the hand gains less. Dragging on a screen does the same (`dragAlong`). Until 28 December 2026 the hand's distance from the lead block counted instead, so that easing ran out as soon as the hand reached the block.

**Docklines in the hand** (Justine, 28 December 2026): along the rope toward the boat takes up, toward the dock lets out (`sim.work`). Held within 0.8 m of either end, a lift of 0.25 m takes the line off its cleat; put back down it stays on, let go it is cast off. A line that is off lies as a coil by its cleat (`coils`) while there is a dock near enough; swing the coil toward the dock and let go to put it ashore. On a screen: drag, and click to cast off or put ashore. Where a coil lies is worked out from the deck, not designed.

**Fenders** are eight separate ones: `sim.hung.port` and `.stbd` hold where each is along the rail, how high its middle hangs (`y`) and whether it is out, and `sim.fend` is still the whole side. They are 38 cm thick and 147 cm long, which Polyform's own size table gives as its F-8 for boats of 56 to 65 feet; Justine asked for bigger ones on 28 December 2026. Slide one along the rail, raise or lower it, pull it 0.3 m past its highest place or 0.45 m inboard to bring it aboard, and swing it 0.3 m outboard to hang it out. When it is hung out or slid along, `fit` gives it the height of the nearest dock, and after that it never moves by itself, not with the tide either; a height set by hand is kept while it slides. One that is in lies on the nearest level piece of deck, and stays there under sail too. Each keeps her off 2.4 m to either side (`PAD.each`, an estimate), so a gap in the row leaves bare hull. The trigger takes ropes, lines and fenders only where the hand touches them, so that pointing to walk still works; the grip also takes them from a distance.

**Start screen:** the usual outside view. For a day it was turned so that the trail to the first gate came out of the k in the logo; Justine liked the imperfect one better (28 December 2026).

**Stars** are one pixel each. The vertex shader moves each to the middle of its pixel, because one that falls between pixels is smeared over four by the smoothing of edges. In the headset the edges of the picture are drawn coarser to save time (foveation), which also made blocks of them, so that is off at night on deck.

**Estimates, not validated:** hull resistance, keel and rudder forces, sail coefficients, added mass, roll damping, moments of inertia, waves on the hull. Typical result: 7.2 knots on a beam-to-close reach in 14 knots of wind, about 10 degrees of heel. Never offer these as design results.

**The mainsheet** goes to the car on the arch and to its winch, read from `mainsheet` in `seafolk.json` by both `sim.js` and the page. The car stays in the middle of its track. **Made up for now:** where the other two boom sheets meet the deck (`RIG` in `sim.js`), and which winch serves which sheet.

**Known weak spots**
- Tacks take 50 to 90 seconds. Above about 18 knots she often misses them, partly because of the wind on the masts; the crew then goes round through a gybe, which takes 80 to 240 seconds.
- Sails do not affect each other apart from a simple blanketing factor.
- The wake and bow wave are drawn by a formula. They do not spread, cross or reflect.
- The heaviest views draw about 1.0 to 1.2 million triangles, up from 780,000 before the map. Frame rate has not been measured on the 3S since the rig and exterior were restored. The menu shows it.
- `boat-vr.bin` still carries flat sails that the page hides. Dropping them saves a little.

### The visitor

Virtual Justine, Justine's own idea (28 December 2026): a diver in full gear who comes in from out of sight, says who she is and how to reach the real Justine, and walks away. **She is a secret: no menu, key list or help text mentions her, and none should.** Her words, the address and the subject are Justine's.

- `site/diver.js`: she comes once in a visit to the page, after 90 seconds in the cabin (`WAIT`; time below adds up over several visits). `#diver` at the end of the page's address brings her in 6 seconds, for looking at her.
- She walks on a grid that is worked out from the boat's own walls while the page runs, so it follows new boat files. She starts where nobody can see her, opens the doors on her way, and disappears only when out of sight. A click or tap on her last bubble opens an email.
- `site/diver.bin` is her shape, fetched 30 seconds before she is due (1.8 MB, 194,000 triangles, drawn only while she is there). `.venv/bin/python tools/make_diver.py` makes it. She is a cartoon with a big head: Justine found the literal likeness wanting (28 December 2026) and asked for cute, with the skin tone, eye color and hair from the photographs. Those are in `LOOK` at the top, with her height, 5'7" at Justine's request. The photographs it was judged from are private: keep them out of this repository, which is public.
- The slap of her fins is `flop` in `sound.js`, made on the spot. Its level was set from the numbers and not by ear.

### The wind vane

On top of the main mast, above its lights (Justine, 29 December 2026): the dark point into the wind, the red tail away from it. It shows the apparent wind (`sim.awa`), as the instruments do, and swings and settles by itself. `vaneUp` and `vaneTurn` in `site/index.html`. Its size, 1.3 m, two or three times the usual so that it can be read from the deck, and its shape are chosen here and are not in the boat design.

### Where a headset begins at Mt. Sinai

Choosing Mt. Sinai Harbor in the headset puts you on the pier, about halfway between her and Ralph's, facing her (Justine, 29 December 2026; facing her is a guess). The spot is the fifth entry of that line in `b.starts` in `site/bay.js`; any other berth can have one too. On a screen nothing changes. The page itself still opens in Port Jefferson.

### The dolphin

A small cartoon bottlenose dolphin with a notch in its fin, Justine's idea (28 December 2026), all of it approved on 29 December 2026: `site/dolphin.js`, with the speech bubble in `site/bubble.js`, which Virtual Justine shares. **It has no name yet; Justine has not given one.**

- It comes in open water (deep all around to 150 m, nothing moored near), from spring to fall, by day, in less than 26 knots of wind, when somebody is on deck. First after 4 to 7 minutes of that, then every 8 to 14 (`EVERY`). `#dolphin` at the end of the page's address brings it in 6 seconds. These times are chosen, not asked for.
- It rides the bow wave, swings out and leaps, then puts its head up where it is in the picture, not behind a menu, the hull or a fender, and off to the side of her course. It calls, and speaks only once somebody looks. After 15 seconds of nobody looking it leaves.
- Hints bring it at once: a dock ahead within 150 m and no fender out, shallows ahead (the same `shoal` as the page's own warning), and a jib that flaps for some seconds with the wind far enough aft to fill it. Each at most every 7 minutes. All its words are in `HINTS`, `JOKES` and `ASK`, and are the ones Justine approved.
- "Have you met Justine yet?" is asked only while Virtual Justine has not appeared since the page was opened (Justine). It is the one place that hints at her.
- It is not in the physics: nothing can hit it. It goes round her hull or well below it. Its sounds are made in `site/sound.js` (`dolphin`, `blow`); how loud they are was worked out and not judged by ear.

## Checks

```
node tests/physics.mjs 14        floats at 1.033 with the boat file of 28 December, righting arms, period, speeds
node tests/handling.mjs          tacks, gybe, backed jib, strong wind
node tests/traffic.mjs           ferries, and that nobody can run down a kid
node tests/docking.mjs           thruster, propeller walk, current, lines, coming alongside
node tests/course.mjs            depth and room along the ways between the ports, the numbers of the gates, and running them
node tests/lines.mjs             pushing against the docklines, swinging on a spring
node tests/map.mjs               grid against the soundings, starting places, running aground
python3 tests/map_view.py        pictures from around the bay; look at tests/out/map_*
npm install && python3 tests/browser.py     desktop and simulated headset; look at tests/out
```

## Chart data

`charts/data` was extracted from NOAA's 1:22,000 harbor charts for 73.17 W to 72.02 W, 40.87 N to 41.18 N (Port Jefferson at 1:12,000). Longitude and latitude, WGS84. Depths are meters below **mean lower low water**, so the tide is added on top. Heights of lights and bridges use mean high water.

43,032 soundings, 465 buoys and beacons, 264 lights, 1,318 wrecks, rocks and obstructions. Buoy colors use the S-57 codes: 1 white, 2 black, 3 red, 4 green, 6 yellow. One light can have several entries, one per sector.

Finer data that this workspace could download when checked:
- **2023 NOAA topobathymetric lidar**, 1 m grid, `noaa-nos-coastal-lidar-pds.s3.amazonaws.com/dem/NGS_LongIslandSound_NY_Topobathy_2023_10274/`. 57 tiles touch the area and cover about 61% of the charted water by footprint. It has gaps where the laser did not reach the bottom. Good for beaches and shallows; NAVD88 heights, so convert before mixing with chart depths.
- NYSDEC 2011-2012 lidar covers the land around the Peconics, for terrain west of that.
- NOAA tide and current predictions, not looked into yet.
- U.S. Fish and Wildlife Service, 2003, inventory of submerged vegetation and hardened shorelines for the Peconic Estuary, for eelgrass.

## Suggested order of work

1. **The map.** *Early version done; left: a finer grid by the shore and in the creeks, numbers on the buoys, frame rate on the headset.* A local flat projection centered on the bay. A seabed grid from soundings, contours and depth areas (about 20 m in the open bays, finer by the shore), blended with lidar. Shoreline and low terrain in tiles with several levels of detail. Real buoys and beacons with the right shape, color, light rhythm and bobbing. Grounding on the keel, which is 2.1 m deep. A chart on the helm's display with her position. Start her off New Suffolk.
2. **Water that knows where it is.** *A uniform current and a fixed tide level are in, and waves already depend on the open water upwind.* Tide height and current that vary, strongest around Shelter Island and Plum Gut. Waves from fetch, shelter and depth in place of one setting. A small height-field simulation on the graphics chip around the boat for wakes. Color by depth and bottom.
3. **Shores worth looking at.** *Trees, houses, docks, bridges and real hills are in; left: the ferries at Shelter Island, moored boats, roads and better waterfront buildings at New Suffolk and Sag Harbor.*
4. **Life.** Ospreys, gulls, eelgrass, bay scallops, horseshoe crabs, bluefish and menhaden schools, jellyfish. Seasons.
5. **A game.** *Gates between all the ports are in.* Destinations, weather, day and night sailing by the lights, a guided first sail for people who do not sail.

Measure the frame rate on the headset after each step. That is the real limit.

## Publishing

The live page is a running update: publish finished changes once the checks pass. Copy `site/` over `seafolk-vr/` in `jhaupt/justine-haupt.com` and push to `main`; GitHub Pages does the rest. Leave `bay.jpg` alone if Justine has replaced it. That site's `publish.sh --go` moves `seafolk-vr` out of the site, so it must not be used.
