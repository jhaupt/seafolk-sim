# Handoff: Seafolk sailing simulator

Written 27 December 2026, when this split off from the boat design work.

## What this is

*Seafolk* is a liveaboard aluminum staysail schooner that Justine Haupt is designing. The design lives in Claude's 3D Builds and carries on in its own chat. This repository is the simulator: walk through her at true size, and sail her with physics taken from the real geometry.

Goals, in Justine's words: "an immersive game", "as immersive as possible, but also able to be updated without too much fuss from the mechanical design side", with a full map of Peconic Bay "all the way west to Riverhead and all the way East to, let's say, Gardiner's Island, including accurate depths, buoys, etc", better water "including wake generation and sea life".

It is meant to show the design to people who have never seen it, so a link that opens in seconds matters.

## Where things stand

Working and live: walking with collisions, doors, sitting at the helm, full rig, real buoyancy, six-direction boat motion, five sails with stall and luffing, swinging booms, sheets that can be hauled by hand, a crew that trims, tacks, gybes and reefs, wind and waves for the bay or open ocean, wind and water sound, mouse, keyboard, touch and headset controls.

**The map, early version.** Real shoreline, depths, buoys, beacons, lights and rocks from Riverhead to Gardiners Island, the real houses, trees, docks, breakwaters and bridges along the shore, grounding on the keel, a chart on screen (C) and on the helm's right display. See "The map" below for what is real and what is invented. No tide or current yet: the water stands at charted low water.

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

1. `charts/fetch_land.py` downloads the land data, about 130 MB, into `charts/.cache`, which is not in the repository.
2. `charts/build_map.py` makes `site/map.bin` (2.7 MB): a 20 m grid, 2733 by 1721, of heights in tenths of a meter above mean lower low water and of the kind of ground, with buoys, lights, rocks, landmarks and names in the header. In woods the height is the tree tops.
3. `charts/build_town.py` makes `site/town.bin` (2.9 MB): 46,556 buildings within 700 m of the water as 62,808 boxes, 454,607 trees, 1,388 docks, 135 breakwaters, 2,560 walls and 60 bridges.

`site/bay.js` reads both and has no graphics. `site/shore.js` draws ground, buoys and landmarks, `site/town.js` draws houses, trees, docks and bridges near the boat (distances in `REACH`). The page still sails, with the painted shore, if `map.bin` is missing, and with bare land if `town.bin` is.

- She starts off New Suffolk toward Mattituck, at 40.9700 N 72.4850 W: 5.2 m deep, 1.3 km from the shore, 2.8 km from the slips by Legends, with 3 m or more for 450 m around. Justine asked for room to sail (27 December 2026); before that she started close to the slips. `bay.starts[0]` is the default.
- World origin: 40.935 N, 72.500 W, the middle of Great Peconic Bay. `bay.lonlat(x,z)` and `bay.xz(lon,lat)` convert.
- **From the chart:** shoreline (to about one grid step), depths (half of the soundings match within 0.03 m, 90% within 0.20 m), positions, colors and shapes of buoys and beacons, light color, rhythm, height and sectors.
- **From other real data:** ground heights (USGS 3DEP, 10 m), woods and single trees with their heights (Meta and WRI canopy height), fields, marsh and beach (ESA WorldCover), footprints of buildings, docks, breakwaters, sea walls, bridges, water towers and windmills (OpenStreetMap, with NOAA's charts for shoreline structures).
- **Estimates and inventions:** the 0.5 m between the land's zero (NAVD88) and the chart's; most building heights, and all roof shapes, colors and windows; the exact place of each tree within its patch, and its species; dock heights and piles; heights of bridges the chart does not give; buoy sizes; the tops of rocks with no charted depth; light range where the chart gives none (4 miles); high water at 0.8 m; the two corners with no chart; the look of the lighthouses.
- **Grounding** is in `sim.js`: 10 or so sections, keel and both bilges, on a soft bottom. Stiffness and friction are estimates. `sim.floor` is the ground height, `sim.tide` the water level above chart zero (0 for now), `sim.ground` the share of her weight on the bottom.
- Docks, breakwaters and walls stop the boat, as steep ground (`bay.addLines`). Buoys, buildings and bridges do not, and the masts pass through bridges.
- Flats that dry at low water show as wide sand in the creeks and basins, because there is no tide yet.
- Land is a quadtree of 64 by 64 tiles. Land, houses and trees together are about 80,000 to 240,000 triangles. The Map menu has "Houses and trees: full, less, none", and the headset drops to "less" by itself after 5 seconds under 50 frames a second. Not measured on the headset.

## Physics, and how far to trust it

**Checked against the design's own numbers**

| | Simulator | Design |
|---|---|---|
| Displacement afloat | 33.3 t | 33.4 t |
| Height of the center of gravity | 1.068 m | 1.065 m |
| Largest righting arm | 0.84 m at 70 degrees | 0.83 m at 70 degrees |
| Roll period | 4.4 s | not known |

**Estimates, not validated:** hull resistance, keel and rudder forces, sail coefficients, added mass, roll damping, moments of inertia, waves on the hull. Typical result: 7.2 knots on a beam-to-close reach in 14 knots of wind, about 10 degrees of heel. Never offer these as design results.

**Made up for now:** where the three boom sheets meet the deck (`RIG` in `sim.js`), and which winch serves which sheet.

**Known weak spots**
- Close to the wind in about 30 knots she can stall and struggle to recover.
- Tacks are slow in 8 knots. The crew's stall recovery sometimes takes over and she ends up reaching.
- Sails do not affect each other apart from a simple blanketing factor.
- The wake and bow wave are drawn by a formula. They do not spread, cross or reflect.
- The heaviest views draw about 1.0 to 1.15 million triangles, up from 780,000 before the map. Frame rate has not been measured on the 3S since the rig and exterior were restored. The menu shows it.
- `boat-vr.bin` still carries flat sails that the page hides. Dropping them saves a little.

## Checks

```
node tests/physics.mjs 14        floats at 1.068, righting arms, period, speeds
node tests/handling.mjs          tacks, gybe, backed jib, strong wind
node tests/map.mjs               grid against the soundings, starting places, running aground
python3 tests/map_view.py        pictures from around the bay; look at tests/out/map_*
npm install && python3 tests/browser.py     desktop and simulated headset; look at tests/out
```

## Chart data

`charts/data` was extracted from NOAA's 1:22,000 harbor charts for 72.67 W to 72.02 W, 40.87 N to 41.18 N. Longitude and latitude, WGS84. Depths are meters below **mean lower low water**, so a tide model has to be added on top. Heights of lights and bridges use mean high water.

15,991 soundings, 292 buoys, 66 beacons, 223 light entries, 32 wrecks, 764 rocks. Buoy colors use the S-57 codes: 1 white, 2 black, 3 red, 4 green, 6 yellow. One light can have several entries, one per sector.

Finer data that this workspace could download when checked:
- **2023 NOAA topobathymetric lidar**, 1 m grid, `noaa-nos-coastal-lidar-pds.s3.amazonaws.com/dem/NGS_LongIslandSound_NY_Topobathy_2023_10274/`. 57 tiles touch the area and cover about 61% of the charted water by footprint. It has gaps where the laser did not reach the bottom. Good for beaches and shallows; NAVD88 heights, so convert before mixing with chart depths.
- NYSDEC 2011-2012 lidar covers the land around the Peconics, for terrain west of that.
- NOAA tide and current predictions, not looked into yet.
- U.S. Fish and Wildlife Service, 2003, inventory of submerged vegetation and hardened shorelines for the Peconic Estuary, for eelgrass.

## Suggested order of work

1. **The map.** *Early version done; left: a finer grid by the shore and in the creeks, numbers on the buoys, frame rate on the headset.* A local flat projection centered on the bay. A seabed grid from soundings, contours and depth areas (about 20 m in the open bays, finer by the shore), blended with lidar. Shoreline and low terrain in tiles with several levels of detail. Real buoys and beacons with the right shape, color, light rhythm and bobbing. Grounding on the keel, which is 2.1 m deep. A chart on the helm's display with her position. Start her off New Suffolk.
2. **Water that knows where it is.** Tide height and current, strongest around Shelter Island and Plum Gut. Waves from fetch, shelter and depth in place of one setting. A small height-field simulation on the graphics chip around the boat for wakes. Color by depth and bottom.
3. **Shores worth looking at.** *Trees, houses, docks, bridges and real hills are in; left: the ferries at Shelter Island, moored boats, roads, better waterfront buildings at New Suffolk, Greenport and Sag Harbor.*
4. **Life.** Ospreys, gulls, eelgrass, bay scallops, horseshoe crabs, bluefish and menhaden schools, jellyfish. Seasons.
5. **A game.** Destinations, weather, day and night sailing by the lights, a guided first sail for people who do not sail.

Measure the frame rate on the headset after each step. That is the real limit.

## Publishing

The live page is a running update: publish finished changes once the checks pass. Copy `site/` over `seafolk-vr/` in `jhaupt/justine-haupt.com` and push to `main`; GitHub Pages does the rest. Leave `bay.jpg` alone if Justine has replaced it. That site's `publish.sh --go` moves `seafolk-vr` out of the site, so it must not be used.
