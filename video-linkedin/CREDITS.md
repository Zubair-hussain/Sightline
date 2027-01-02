# Credits: Sightline for LinkedIn

28 seconds, 1080 x 1350 (4:5), 30 frames per second. Every frame is drawn by the TypeScript in `src/`; the words, scores and timings are all in `src/data.ts`.

To change it: `npm run build` (needs the repository's `tsc`), `npm run audio` if timings moved, then `npm run render`.

## Style

The look (white ground, dotted lines, icons, counters, lines that become a chart) follows a reference clip the project owner supplied. No picture, text or data from that clip is used.

## Numbers

The ten scores come from a real Sightline audit of sightaud.com on 26 December 2026. Healthy means 90 or more, the same line the report draws. The `security.txt` finding is from the audit of 1 January 2027, and its wording is shortened from the report.

## Sound

`assets/audio/sound.mp3` is composed in code by `scripts/make-audio.mts`. No samples or outside tracks are used, so there is nothing to license.

## Fonts

Inter (`assets/fonts/OFL.txt`) and Geist Mono, both SIL Open Font License 1.1.
