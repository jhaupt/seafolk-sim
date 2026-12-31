# The film on the television

`site/tv/teenagers.mp4` is five minutes from the opening of **Teenagers from Outer Space** (Tom Graeff, 1959), 384 × 288, 6.6 MB, with its own sound. Justine left the choice open and had hoped for a clip of Mystery Science Theater 3000. That show's episodes are under copyright; this is one of the films it made fun of, taken from the film itself and not from the episode.

- **Rights:** the film's United States copyright was registered in 1959 and not renewed in its 28th year, so it is in the public domain there since 1987 ([Wikipedia](https://en.wikipedia.org/wiki/Teenagers_from_Outer_Space_(film)), [Film Threat](https://filmthreat.com/uncategorized/the-bootleg-files-teenagers-from-outer-space/)). This was read there and not checked in the Copyright Office's own records. Other countries can differ.
- **Copy used:** [archive.org/details/TeenagersFromOuterSpace1959](https://archive.org/details/TeenagersFromOuterSpace1959), marked Public Domain Mark 1.0 there. Fetched 30 December 2026.
- **Cut:** 1:05.4 to 6:24.0, with `ffmpeg`: scaled down, contrast × 1.25, loudness evened out to -20 LUFS, a short fade at both ends, H.264 and AAC so that every browser plays it.

**To show something else:** replace the file, or change `FILM` in `site/hearth.js`. The picture may be 4:3 only (`asp` in the screen's shader). `LEVEL` in the same file is how bright the picture is, twice a second, for the light it throws on the cabin; the command is `ffmpeg -i FILM -vf "fps=2,scale=1:1:flags=area,format=gray" -f rawvideo -`, and each byte becomes the character 48 + value/3, at most 48 + 62.
