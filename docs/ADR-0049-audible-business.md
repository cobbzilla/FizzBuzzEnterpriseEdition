# ADR 0049: Department of Audible Business

Status: implemented; serial browser and publication gates enforce release qualification.

The demo previously owned one optional oscillator in Facilities. A single
TypeScript sound service now supplies 100 WAV effects for controls,
production, output, companions, recognition, heists, aviation, chair racing,
relocation and office curiosities. Java numerical decisions and scoring remain
independent of successful audio playback.

## Visitor control

Sound defaults on at 35% master volume. A stored mute or volume choice takes
precedence. The shared speaker control appears in department navigation and both
office toolbars, including fullscreen. Facilities' sound checkbox addresses the
same setting; Observe's Options contains volume. The preference is local to the
site and survives reloads. Storage failure retains an in-memory choice.

Browser autoplay admission occurs on a trusted pointer or keyboard interaction.
Waiting for that gesture is distinct from being muted. Unsupported or interrupted
audio never blocks numerical work. The control retains a readable action label;
all outcomes retain their existing text and keyboard controls.

Only the focused, visible demo can play sound. Leaving it suspends the context
and stops owned voices. Pausing, muting and replacement invalidate pending
one-shots. Returning resumes an applicable loop without replaying past events.
Production and output cues require Observe; modal inspection suppresses scene
audio while retaining user interface feedback. Reduced motion remains an
independent preference. The confiscated BEL remains a visual joke.

## Audio custody

`web/sound-catalog.ts` names every asset and defines its individual gain,
priority, cooldown, duration and loop status. Revision 4 replaces 26 effects
with edits of 10 CC0 recordings: rolling chair casters, airliner approach and
Embraer takeoff/climb, electric fan, chair on tile, laser printer, typewriter
keys and wooden drawers. Stamp Foley uses a recorded wooden impact, while the
arrival cue uses a receding aircraft pass-by. `web/sound-recordings.ts` records
every trim, layer, speed change and filter. `scripts/sound-recordings.ts` reads
the pinned source WAVs, validates their hashes, and renders these edits without
synthetic fallback. Loops use a 60 ms crossfade. The other 74 effects remain
deterministic original designs in `scripts/sound-synthesis.ts` and
`scripts/sound-foley.ts`, including the successful-interception brass ta-DA.
Filenames remain stable; all files remain within the per-file loading cap.
`pnpm sounds:generate` writes 48 kHz mono 16-bit PCM files with approximately
6 dB of source peak headroom. Ordinary generation requires no network or ffmpeg.
`data/sound-sources/manifest.json` pins source provenance, download hashes and
excerpt hashes; `sound-effects/SOURCES.md` and `sources.json` publish credits,
CC0 license links and modifications. Gallery rows link to original sources.

`sound-effects/` contains the reviewable masters, a SHA-256 manifest and the
compiled listening gallery. `pnpm sounds:preview` serves it at localhost:18091.
Individual files, category queues, raw/mixed levels and example sequences share
one preview player. It stops on navigation and never autoplays. Static releases
also publish `/sound-effects/`, using immutable release-addressed assets.

The runtime uses one lazily created AudioContext, at most three concurrent loads,
an LRU decoded-buffer budget of 16 MiB, at most six simultaneous voices and one
movement loop. Routine events share a four-per-second ceiling and category
cooldowns. Important awards duck routine audio. The entire PCM library is below
8 MiB and enters the existing offline release cache. The JVM adapter serves the
same files with audio/wav MIME. Failing downloads and decode failures are silent;
an asset arriving more than 350 milliseconds after its one-shot event is stale.

Logical coordinators supply flight, heist, race and relocation transitions.
Neither GPU scene owns an independent audio subscription. Scoring notifications
describe completed work; sound cannot award points. New badges and discoveries
are compared with existing state, and restored scores receive no retroactive
fanfare. Bulk disclosure suppresses per-line sound. Explicit office replay may
repeat procedural Foley without repeating financial or discovery recognition.

## Qualification

`pnpm test:sounds` checks every WAV's PCM header, duration, signal, peak headroom,
start/end silence, hash, unique contents and reproducibility, including source
integrity, published provenance and waveform correlation with real recordings.
It also exercises
preference corruption, muted-event consumption, cooldowns, bounded deduplication,
loop resumption and actual incident transitions, including rejected actions.

`tests/sounds.spec.ts` covers browser decoding of all 100 files, gallery playback,
saved mute, default-on control, exact FizzBuzz output while muted, bulk playback,
active-loop cancellation, late downloads, fullscreen mute, offline assets and mobile keyboard access. It uses the
existing guarded serial browser harness. Native browser qualification waits when
the host reports warning or critical memory pressure. The established bounded
release profile permits warning pressure with a verified 1.5 GiB browser
container, no additional swap, two CPUs, fresh browser processes per case and a
2 GiB host-process limit. Critical pressure stops either profile. Public checks
verify the recording gallery, audio MIME, decoded wheel/aircraft recordings,
default-on controls and persisted mute in all three browser engines. No deployment
claim is made before the required release checks pass.
