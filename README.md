# Seafolk sailing simulator

Walk through and sail *Seafolk*, a staysail schooner being designed by Justine Haupt, in a browser or a Quest headset.

**Try it:** https://justine-haupt.com/seafolk-vr/

![Chart data for the Peconic bays](charts/peconic.png)

The boat floats, heels and sails from her own 3D model. The next step is a real Peconic Bay to sail in, from Riverhead to Gardiners Island.

Run it locally: `cd site && python3 -m http.server`, then open http://localhost:8000

| Folder | What is in it |
|---|---|
| `site/` | the whole app: page, physics, boat, textures |
| `charts/` | NOAA chart features for the bays, and the script that extracts them |
| `tools/` | scripts that pack the boat model and paint the textures |
| `tests/` | physics, handling and browser checks |
| `docs/HANDOFF.md` | how it all works, and what is next |

Chart data: NOAA Office of Coast Survey, Electronic Navigational Charts, public domain. **Not for navigation.**
Uses [three.js](https://threejs.org) and [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh), both MIT.
