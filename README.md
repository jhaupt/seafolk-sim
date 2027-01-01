# Seafolk sailing simulator

Walk through and sail *Seafolk*, a staysail schooner being designed by Justine Haupt, in a browser or a Quest headset.

**Try it:** https://justine-haupt.com/seafolk-vr/

![Chart data for the Peconic bays](charts/peconic.png)

The boat floats, heels and sails from her own 3D model. She sails in the real Peconic Bay, from Riverhead to Gardiners Island, and in Long Island Sound west to Port Jefferson, where you can practice docking, on depths and buoys from NOAA's charts, past the real houses, trees and docks (early version).

Run it locally: `cd site && python3 -m http.server`, then open http://localhost:8000

| Folder | What is in it |
|---|---|
| `site/` | the whole app: page, physics, boat, textures |
| `charts/` | NOAA chart features for the bays, the script that extracts them, and the ones that build the map and the shore |
| `tools/` | scripts that pack the boat model and paint the textures |
| `tests/` | physics, handling and browser checks |
| `docs/HANDOFF.md` | how it all works, and what is next |

Film on the cabin television: from *Teenagers from Outer Space* (1959), public domain in the United States, see [docs/TELEVISION.md](docs/TELEVISION.md).
Chart data: NOAA Office of Coast Survey, Electronic Navigational Charts, public domain. Docks and boats in Port Jefferson, Greenport, Mt. Sinai, South Jamesport, Sag Harbor, Lake Montauk, Orient, New Suffolk, Smith Cove, Northwest Harbor, Gardiners Island, Plum Island, Fishers Island, Robins Island, Great Gull Island, the Shinnecock Canal, North Sea, Acabonack, Napeague, Three Mile Harbor, Coecles Harbor, Mattituck, Southold, Cutchogue, James Creek, West Neck, Flanders Bay, Sebonac Creek, Cold Spring Pond, Stirling Basin, Gull Pond, Dering Harbor, Mill Creek, Orient Point, Noyack, Sag Harbor Cove, Richmond Creek, Corey Creek and the creeks at Mattituck's bay side were traced from USGS aerial imagery, public domain. **Not for navigation.**
Buildings, docks and bridges: © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, [ODbL](https://opendatacommons.org/licenses/odbl/1-0/); `site/town.bin` and the landmarks in `site/map.bin` are derived from it and are available under the same license.
Tree heights: Meta and World Resources Institute, CC BY 4.0. Land cover: © ESA WorldCover project 2021, contains modified Copernicus Sentinel data, CC BY 4.0. Ground heights: USGS 3D Elevation Program, public domain.
Uses [three.js](https://threejs.org) and [three-mesh-bvh](https://github.com/gkjohnson/three-mesh-bvh), both MIT.
