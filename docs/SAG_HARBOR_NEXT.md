# Sag Harbor, unfinished (30 December 2026)

Not live and not tested. Merge this branch only when the list below is done, then delete this file.

**Done:** `charts/sagharbor.py` (Long Wharf, docks, fingers, slips, yachts, moorings; docks from OpenStreetMap, the rest from the aerial photograph), a fifth finer piece of the map, `site/map.bin` and `site/town.bin` rebuilt with it.

**Known faults in the tables:**
- Boats lie on land: outer rows of the small basin west of the cove marinas (photo pixels 1765-1911, 4097-4214), by the road at about 1970,4190, on the lot at about 2490,4060, and at the dock at 2639,3846. Those rows need one side only.
- The cove's big float from 2106,4223 ends at 2223,4150; the photograph shows it going on to about 2323,4083 (it is on the chart so).
- Slips stay empty in places where the photograph shows boats: between 3640,3700 and 3720,3780, the boats north of 3985-4075,3745, the south side of the grass quay.

**Next:**
1. Mend those, rebuild (`build_map.py`, `build_town.py`), check the depth at the berth and in the way in (she draws 2.1 m).
2. `site/sagharbor.js`, drawn by `lighthouse.js` like `greenport.js`:
   - Windmill at the head of the wharf (pixel 3003,3783): eight-sided, gray shingles, about 5.5 m across at the foot, 5.6 m to the eave, low shingled cap with a small box dormer, four lattice sails about 4.7 m long facing south. Sizes judged from a photograph, with a door for scale.
   - Long Wharf: asphalt with parking down the middle, a turning circle at the end, gray timber walks along both edges.
   - The theater's building at 1 Bay Street: long, low, gray, flat roof.
   - Sag Harbor Yacht Club on its dock (3709,3859): small, white, steep hipped dark roof with a little cupola, blue awning.
   - Breakwater Yacht Club (3933,3968): two stories of brown shingles, gray gable roof, brick chimney at the end, covered porch.
   - Take the plain blocks in those places out (`GONE`).
3. A start in `bay.starts` (berth -17181.8, 7727.2, heading 1.8, tied up), a port in `course.js` with its first gate well off the dock, gates to the others (`tools/paths.mjs`), a mooring field in `traffic.js` (`CLASS`).
4. Tests (`browser.py` ties up in each port), pictures, handoff, then live.
