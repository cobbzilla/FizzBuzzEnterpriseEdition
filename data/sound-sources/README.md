# Recorded source excerpts

These ten mono PCM WAVs are excerpts of CC0 recordings. They are build inputs,
not browser downloads. `manifest.json` records the creator, source page, license,
download URL, original download hash, original excerpt offset/duration, import
gain and pinned WAV hash for each recording. The imported Freesound files came
from their public high-quality MP3 previews; BigSoundBank supplied original WAVs.

The clips preserve actual recorded waveforms. Import only trims, converts to
48 kHz mono PCM16, and lowers gain where required to avoid clipping during
conversion. No denoising, generated noise, pitch modeling or synthetic replacement
is applied at import. Some original recordings already contain clipped transients.

Effect edits live in `web/sound-recordings.ts`; source offsets there are relative
to these pinned excerpts. Speed changes, filtering, layering and loop crossfades
are documented in the generated [credits](../../sound-effects/SOURCES.md).

Normal builds read these files directly and verify their hashes. Re-importing
requires ffmpeg and a local folder with the original downloads plus their
provenance JSON files, as described by `scripts/import-sound-sources.ts`.
