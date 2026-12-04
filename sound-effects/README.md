# Department of Audible Business

100 WAV sound effects for SlopFizzBuzz. Each file is 48 kHz, mono, 16-bit PCM
with approximately 6 dB of peak headroom. Revision 4 uses **10 CC0 recordings
for 26 effects**, alongside 74 original synthesized effects. See
[SOURCES.md](SOURCES.md) for creator credits, original download links, licenses
and descriptions of the edits; `sources.json` includes exact source trims and hashes.

Wheels now use actual plastic casters rolling over concrete. Aircraft use
recorded Embraer takeoff/climb and an exterior airliner approach. Other recorded
objects include a laser printer, typewriter, fan, chair on tile and wooden drawers.
Stamp Foley edits a recorded wooden impact; the arrival cue is a receding aircraft
pass-by, not a recorded touchdown. Trimming, gain, short fades and loop crossfades
preserve natural motion. Speed changes and low-pass filtering are documented
where used. Musical rewards, including the thief-capture ta-DA, remain available.
Start with **Recorded wheels & aircraft** and **Recorded office objects**.

Run `pnpm sounds:preview`, then open http://localhost:18091/ to listen.
The gallery supports individual playback, search, categories, sequence previews,
downloads and raw/in-demo levels. It plays one sound at a time, never autoplays,
and stops when hidden. You can also open each WAV directly in an audio player.

`manifest.json` contains every filename, trigger description, duration, mix gain,
priority, cooldown, loop designation, byte count and SHA-256 digest.

Edit `web/sound-recordings.ts` for recording edits and credits, or
`scripts/sound-synthesis.ts` / `scripts/sound-foley.ts` for the remaining designs.
Durations and triggers live in `web/sound-catalog.ts`. Run `pnpm sounds:generate`
to regenerate the library and gallery. Generation is deterministic and offline:
the pinned WAV excerpts and their provenance are in `data/sound-sources/`.
Missing, altered or unlicensed source excerpts fail generation; there is no
synthetic fallback. `scripts/import-sound-sources.ts` documents the one-time
ffmpeg import from the downloaded originals. Normal builds need no ffmpeg.
The checked-in JavaScript gallery is compiled from TypeScript.

The raw preview plays the recorded level. In-demo preview applies the effect's
individual gain as well as the review volume (initially 35%). The live demo also
applies voice limits, cooldowns and priority ducking. Loop files play once in the
gallery. Sequence previews pause briefly between files so each can be identified.
