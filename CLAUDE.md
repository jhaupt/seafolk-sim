# Seafolk sailing simulator

Read `docs/HANDOFF.md` before changing anything. It has the layout, conventions, checks and open problems.

- The page in `site/` is hand-maintained source with no build step. It must keep working on a Quest 3S, on a desktop and on a phone.
- Do not edit `site/boat-vr.bin` or `site/seafolk.json`. They come from the boat design, which is a separate piece of work.
- The boat's shape, layout and finishes are Justine's decisions, made in the design work. Do not change them here.
- `site/sim.js` holds the physics and no graphics. After touching it, run `node tests/physics.mjs` and `node tests/handling.mjs` and compare with the figures in the handoff.
- After touching the page, run `python3 tests/browser.py` and look at the pictures.
- Say plainly which figures are estimates. The chart data is not for navigation.
- The live copy is `seafolk-vr/` in the `jhaupt/justine-haupt.com` repository. Justine wants it to be a running update of the design (27 December 2026): once the checks pass, publish the latest changes there, as the handoff describes.
