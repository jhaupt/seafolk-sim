# Recordings

The clips in `site/sounds/` are cut by `tools/cut_sounds.py` from eleven field recordings. Justine approved the download of the first seven on 28 December 2026 and asked for recordings of water on a hull on 30 December. The license was read on each recording's own page on the day it was fetched. Nobody has to be credited, but here is who made them.

| Clips | Recording | By | License |
|---|---|---|---|
| `gull` | [Herring gulls in flight, Carolles, Normandy](https://commons.wikimedia.org/wiki/File:XC707075_-_European_Herring_Gull_-_Larus_argentatus.mp3) | Sonothèque ADVL | CC0 1.0 |
| `pole` | [Steel wire on a flagpole, Śrem](https://archive.org/details/aporee_27074_31207) (`pole.mp3`) | maciej janasik | Public Domain Mark 1.0 |
| `mast` | [Ropes striking the mast of a small yacht, Gdynia](https://archive.org/details/aporee_38745_44263) (`mast.mp3`) | wpioter | Public Domain Mark 1.0 |
| `marina` | [Mast symphony, Belém marina, Lisbon](https://archive.org/details/aporee_19895_23154) (`marina.mp3`) | maciej janasik | Public Domain Mark 1.0 |
| `rope` | [Boat rope, La Caletta, Sardinia](https://archive.org/details/aporee_63401_72939) (`rope.mp3`) | maciej janasik | Public Domain Mark 1.0 |
| `thump` | [Oscillating boat, Lisbon](https://archive.org/details/aporee_66475_76862), contact microphones on a hull (`hull.mp3`) | Carlos Santos | Public Domain Mark 1.0 |
| `lap` | [Waves lap at a small boat's hull](https://freesound.org/people/kyles/sounds/637980/) (`lap.mp3`); the last 60 s of it repeat the first | kyles | CC0 1.0 |
| `wash`, `gurgle` 1 to 3 | [Bow wave of an 8 m sailing boat in calm water, close](https://freesound.org/people/Pfannkuchn/sounds/360631/) (`bow.mp3`) | Pfannkuchn | CC0 1.0 |
| `gurgle` 4 to 6 | [Bow of a metal barge under sail, no motor, Arcachon](https://freesound.org/people/bruno.auzet/sounds/570927/) (`barge.mp3`) | bruno.auzet | CC0 1.0 |
| `gurgle` 7 and 8 | [Water gurgling under a small moving boat, Manitoulin](https://freesound.org/people/TRP/sounds/574866/) (`under.mp3`) | TRP | CC0 1.0 |
| `pump` | [Heat pump fan](https://freesound.org/people/Anthousai/sounds/398819/) (`heatpump.mp3`), 24 s, played round and round; everything below 80 Hz is taken out | Anthousai | CC0 1.0 |
| `creak` | [Creaking jetty, Tromsø](https://archive.org/details/aporee_64136_73985) (`jetty.mp3`) | anguscarlyle | Public Domain Mark 1.0 |

**To use other recordings,** such as Justine's own: put short MP3 files in `site/sounds/` and name them in `site/sounds/sounds.json` under the same words. The page picks one at random each time. Each clip should start at once and peak at about the same level. `LOUD` in `site/sound.js` sets how loud each kind is.

The five from Freesound were cut from the MP3 previews that site gives out. `tools/cut_sounds.py` leaves a kind alone when its recordings are not in the folder.

Wind, sails, swinging booms (with the `mast`, `rope`, `thump` and `creak` clips in them), the motor, thruster wash, splashes and gurgles are made by the page, because they follow the conditions all the time. The clips were chosen from measurements and pictures of the sound, not by ear.
