# Handoff: Seafolk sailing simulator

Written 27 December 2026, when this split off from the boat design work.

## What this is

*Seafolk* is a liveaboard aluminum staysail schooner that Justine Haupt is designing. The design lives in Claude's 3D Builds and carries on in its own chat. This repository is the simulator: walk through her at true size, and sail her with physics taken from the real geometry.

Goals, in Justine's words: "an immersive game", "as immersive as possible, but also able to be updated without too much fuss from the mechanical design side", with a full map of Peconic Bay "all the way west to Riverhead and all the way East to, let's say, Gardiner's Island, including accurate depths, buoys, etc", better water "including wake generation and sea life".

It is meant to show the design to people who have never seen it, so a link that opens in seconds matters.

## Where things stand

Working and live: walking with collisions, doors, sitting at the helm, full rig, real buoyancy, six-direction boat motion, five sails with stall and luffing, swinging booms, sheets that can be hauled by hand, a crew that trims, tacks, gybes and reefs, wind and waves for the bay or open ocean, wind and water sound, mouse, keyboard, touch and headset controls.

**The map.** Real shoreline, depths, buoys, beacons, lights and rocks from Riverhead to Gardiners Island, and along Long Island Sound west to 73.17 W, just past Port Jefferson, with the real houses, trees, docks, breakwaters and bridges along the shore, grounding on the keel, a chart on screen (C) and on the helm's right display. See "The map" below for what is real and what is invented.

**Docking.** Port Jefferson harbor in detail, where she starts, tied up alongside a wharf, bow thruster, throttle, propeller walk, current, tide level, docklines, fenders. See "Docking" below.

## Decisions already made

- **Stay in the browser** (three.js, WebXR). Move to an engine only for rich underwater scenes, multiplayer or a headset store release. Godot is the first candidate. Keep physics and map data free of graphics code so that they can move.
- Headset: **Quest 3S**, run standalone in its browser.
- The boat heels around a person who stands plumb. Two calmer settings exist for motion sickness.
- The rigging stays in view, on the headset too.
- The bay should look like the bay: a far shore and sky at infinity, with a real water surface to the horizon. Justine may supply her own 360 photo; `OUTSIDE` at the top of the page's script takes it.
- The helm is being redesigned in the design work: a flat desk replaces the console, there is **no wheel**, and Justine has her own idea for the control. Do not build new features around the wheel. Everything that uses it already copes when `mv.wheel` is missing.

## The line between the two projects

The design sends two files, and nothing else is shared:

| File | Made by | Holds |
|---|---|---|
| `site/boat-vr.bin` | `tools/export_boat.py model.json` | everything you see of the boat, plus moving parts, displays, collision shape, hull outline |
| `site/seafolk.json` | `tools/export_sailing_data.py model.json` | hull sections, sails, sheet leads, winches, mass, center of gravity |

`model.json` is the design model's built export (about 57 MB). It is not here. Ask for new versions of the two files from the design chat.

The seated eye position comes from `helmEye: [x, y, z]` in `seafolk.json` (meters, boat axes). If it is missing, the page uses `HELM_EYE` near the top of its script. The design chat pushes new versions of both files straight to `main`, so pull `main` in and rerun the checks before merging other work.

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
2. `charts/build_map.py` makes `site/map.bin` (4.8 MB): a 20 m grid, 4836 by 1721, of heights in tenths of a meter above mean lower low water and of the kind of ground, with buoys, lights, rocks, landmarks and names in the header, then finer grids listed in `fine` (Port Jefferson at 5 m). In woods the height is the tree tops.
3. `charts/build_town.py` makes `site/town.bin` (3.6 MB): 61,904 buildings within 700 m of the water (1,500 m in Port Jefferson), 557,491 trees, docks, breakwaters, walls and bridges. It calls `charts/harbor.py` for Port Jefferson.

`site/bay.js` reads both and has no graphics. `site/shore.js` draws ground, buoys and landmarks, `site/town.js` draws houses, trees, docks and bridges near the boat (distances in `REACH`), `site/harbor.js` draws boats, the ferry, barges, tanks and stacks. The page still sails, with the painted shore, if `map.bin` is missing, and with bare land if `town.bin` is.

- She starts tied up at the wharf in Port Jefferson (Justine, 27 December 2026); the page puts that first in `bay.starts`. While `town.bin` loads she lies there at anchor. If it does not load, she starts off New Suffolk. On a screen the page opens in the outside view (Justine, same day); a headset starts below, in the saloon, since it has no outside view. The Below view matches a screenshot from Justine. The chart opens with C or from the Map menu; the aft deck view has its place in the bottom bar.
- The New Suffolk start is toward Mattituck, at 40.9700 N 72.4850 W: 5.2 m deep, 1.3 km from the shore, 2.8 km from the slips by Legends, with 3 m or more for 450 m around. Justine asked for room to sail (27 December 2026); before that she started close to the slips.
- World origin: 40.935 N, 72.500 W, the middle of Great Peconic Bay. `bay.lonlat(x,z)` and `bay.xz(lon,lat)` convert.
- **From the chart:** shoreline (to about one grid step), depths (half of the soundings match within 0.01 m, 90% within 0.13 m), positions, colors and shapes of buoys and beacons, light color, rhythm, height and sectors.
- **From other real data:** ground heights (USGS 3DEP, 10 m), woods and single trees with their heights (Meta and WRI canopy height), fields, marsh and beach (ESA WorldCover), footprints of buildings, docks, breakwaters, sea walls, bridges, water towers and windmills (OpenStreetMap, with NOAA's charts for shoreline structures).
- **Estimates and inventions:** high water and the height of the land's zero (NAVD88) between NOAA's tide stations, and one value for all the Peconics; most building heights, and all roof shapes, colors and windows; the exact place of each tree within its patch, and its species; dock heights and piles; heights of bridges the chart does not give; buoy sizes; the tops of rocks with no charted depth; light range where the chart gives none (4 miles); the two corners with no chart; the look of the lighthouses.
- **Grounding** is in `sim.js`: 10 or so sections, keel and both bilges, on a soft bottom. Stiffness and friction are estimates. `sim.floor` is the ground height, `sim.tide` the water level above chart zero (the page sets it from the Dock menu: low, half or high water), `sim.ground` the share of her weight on the bottom.
- Breakwaters stop the boat as steep ground. Docks, walls, piles and other boats are things she can lie against (`bay.solids`). Buoys, buildings and bridges do not, and the masts pass through bridges.
- Land is a quadtree of 64 by 64 tiles. Land, houses and trees together are about 80,000 to 240,000 triangles. The Map menu has "Houses and trees: full, less, none", and the headset drops to "less" by itself after 5 seconds under 50 frames a second. Not measured on the headset.

## Docking

- **Figures** for the thruster, motor, propeller, rudder and wind areas come from `docs/BOAT_DATA.md` and sit in `GEAR` at the top of `sim.js`. The thruster (10 kW, 1,800 N) and the propeller are provisional there.
- **Throttle:** power goes with the cube of the lever, thrust with its square, so half a lever is 15 kW. Going astern walks the stern to port; 13% of the thrust goes sideways, an estimate.
- **Current** is one uniform stream, speed and direction from the Dock menu, none to start with. `sim.u`, `sim.v` are through the water, `sim.ug`, `sim.vg` over the ground. **Tide** is a fixed level, not a cycle: the land, docks and marks are drawn lower as the water rises; floats, boats and buoys stay on it.
- **Contact:** fenders all round her, against boxes and round piles. Stiffness, damping and friction (`FEND`) are estimates. `sim.bump` is the speed of the last touch.
- **Lines:** `sim.tie()` puts out a bow line, a stern line and two springs when she lies within about 2 m of a dock and is nearly still; `sim.put(key)` puts out one. The bow spring leads aft from the bow, the stern spring forward from the stern. They act like 16 mm nylon: they only pull, stretch more the harder they are pulled, and part at about 6 tonnes. The motor and thruster work while she is tied up, so she can swing on a spring (`tests/lines.mjs`). Each line can be cast off, eased or hauled in; hauling stops at about 600 kg. When the tide setting changes, the lines are tended. Line size, stretch and where they lead from on deck are estimates.
- **What the tests show** (`tests/docking.mjs`): from rest the thruster turns her 24 degrees in 10 s and 64 in 20 s. With 20 knots on the beam it still brings her bow up into the wind, which is stronger than the "roughly holds" in `BOAT_DATA.md`; in 25 knots it only just does.
- **Port Jefferson, what is real:** shoreline and depths (NOAA), wharves, floats and slips (traced from a public USGS aerial photograph), charted rows of piles, about 160 moored boats and 125 in slips where the photograph shows them, the ferry and barges at their berths in it, buildings and roads (OpenStreetMap), the two 425 ft stacks and the tanks (positions and stack height from OpenStreetMap). **Invented:** which boats are sailboats, how all of them look, the ferry's details, dock heights, which docks float, tank heights, the number and width of the stripes. The chart draws wharves as land; `build_map.py` turns them back into water there (`WHARVES`).

## The buoy course

Justine's idea (27 December 2026), after the rings in Pilotwings: gates of two buoys to sail between, in a style that nobody takes for a real mark, on by default, with an obvious way from one to the next. Justine is still thinking about the mechanics, so this is a first version to react to.

- `site/course.js` has the gates and the rules, no graphics. `COURSES` holds one course: eight gates, 4.5 km, from off the Port Jefferson wharf out between the breakwaters into the Sound. Add another list to add a course; the page only uses the first so far.
- `site/gates.js` draws them: toy buoys with dark outlines, no haze or light, the next gate magenta and glowing with numbered pins, later ones violet, passed ones gray, and a trail of lights along the leg.
- Gates count in order, sailed in the direction of the course. The clock starts at gate 1 and gate 1 always starts it over. The best time stays in the browser. Boats pass through the buoys.
- The way to the next gate shows at the top of the screen, on the chart and on the helm's right display. The Map menu hides the course or starts it over.
- `tests/course.mjs`: every leg has 3 m or more at low water and is clear of moored boats and marks. It takes 16 to 17 minutes at 12 knots of wind from the southwest or at 85% throttle.

## Physics, and how far to trust it

**Checked against the design's own numbers**

| | Simulator | Design |
|---|---|---|
| Displacement afloat | 33.3 t | 33.4 t |
| Height of the center of gravity | 1.068 m | 1.065 m |
| Largest righting arm | 0.84 m at 70 degrees | 0.83 m at 70 degrees |
| Roll period | 5.0 s | nearly 5 s (estimate) |

**Estimates, not validated:** hull resistance, keel and rudder forces, sail coefficients, added mass, roll damping, moments of inertia, waves on the hull. Typical result: 7.2 knots on a beam-to-close reach in 14 knots of wind, about 10 degrees of heel. Never offer these as design results.

**Made up for now:** where the three boom sheets meet the deck (`RIG` in `sim.js`), and which winch serves which sheet.

**Known weak spots**
- Tacks take 50 to 90 seconds. Above about 18 knots she often misses them, partly because of the wind on the masts; the crew then goes round through a gybe, which takes 80 to 240 seconds.
- Sails do not affect each other apart from a simple blanketing factor.
- The wake and bow wave are drawn by a formula. They do not spread, cross or reflect.
- The heaviest views draw about 1.0 to 1.2 million triangles, up from 780,000 before the map. Frame rate has not been measured on the 3S since the rig and exterior were restored. The menu shows it.
- `boat-vr.bin` still carries flat sails that the page hides. Dropping them saves a little.

## Checks

```
node tests/physics.mjs 14        floats at 1.068, righting arms, period, speeds
node tests/handling.mjs          tacks, gybe, backed jib, strong wind
node tests/docking.mjs           thruster, propeller walk, current, lines, coming alongside
node tests/course.mjs            depth and room along the buoy course, and running it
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
3. **Shores worth looking at.** *Trees, houses, docks, bridges and real hills are in; left: the ferries at Shelter Island, moored boats, roads, better waterfront buildings at New Suffolk, Greenport and Sag Harbor.*
4. **Life.** Ospreys, gulls, eelgrass, bay scallops, horseshoe crabs, bluefish and menhaden schools, jellyfish. Seasons.
5. **A game.** *A first buoy course is in.* Destinations, weather, day and night sailing by the lights, a guided first sail for people who do not sail.

Measure the frame rate on the headset after each step. That is the real limit.

## Publishing

The live page is a running update: publish finished changes once the checks pass. Copy `site/` over `seafolk-vr/` in `jhaupt/justine-haupt.com` and push to `main`; GitHub Pages does the rest. Leave `bay.jpg` alone if Justine has replaced it. That site's `publish.sh --go` moves `seafolk-vr` out of the site, so it must not be used.
