# Office of Certified Cleanliness

The first genuine stamp-thief capture permanently unlocks **Drive Roomba** for
this browser. Interception and biscuit amnesty both count; rehearsals and
automatic returns do not. Existing captured-thief badges and receipts migrate.
An airplane landing cannot grant the initial unlock.

Press the Roomba icon beside sound in Observe or Facilities whenever ready.
Its gold highlight and sparkle indicate an earned drive is available. Hover or
focus for its name; the tooltip explains locked and cooldown states. The same
icons remain available in fullscreen, and launching an activity keeps that view.
Driving always starts with
you in control, from a camera on the lid behind the front bumper. WASD and arrows
move forward/reverse and turn. Hold the onscreen arrows on touch devices. Overhead
opens a nearby map and also supplies the driving view when WebGL is unavailable.
The round silver/ivory body, black bumper, CLEAN button, carrying handle, dustbin,
sensor and side brush evoke a classic 500-series floor cleaner.

Each drive allows the full 60 seconds of steering and capture. Escape or End drive
ends it immediately. A scored drive with at least five seconds of actual movement earns
the completion award. Blur, another department or an open dialog releases held
input; the drive and existing pests continue to age. Explicit Pause freezes the
shared clock. Stop, a replacement mandate or a disconnected driver ends the drive.
Driving stays in the department where you press the button. In Observe, the same
canvas switches to the Roomba camera, with its guide and controls overlaid in place;
ending or timing out restores observation without navigating. Fullscreen remains
open throughout. Other Observe layouts temporarily show Office while driving and
restore afterward. Practice does not enable scoring on text-only mandates.
Facilities drives stay in Facilities. Deliberately navigating elsewhere releases
input; neither drive completion nor another tab's drive changes this tab's page.

## The cooldown promise

The normal cooldown is 20 seconds **after** a drive ends. A further thief capture
or successful airplane landing clears it immediately but never starts a drive.
The visitor still presses Drive. At the start of an eligible heist or flight, the
authority remembers any remaining cooldown. Success banks that duration for the
cooldown after the next drive. For example:

| Event | Ready to drive? | Following cooldown |
| --- | --- | --- |
| Flight starts with 7 seconds remaining | Not yet | Candidate: 7 seconds |
| Plane lands successfully | Yes | Banked: 7 seconds |
| Visitor waits any length of time | Yes | Still 7 seconds |
| Visitor presses Drive | Driving | 7 seconds |
| Drive ends | No | Counts down from 7 seconds |
| Subsequent ordinary drive finishes | No | Counts down from 20 seconds |

Failure does not reset the timer. Natural expiry during the incident does not
erase its candidate. Starting a newer drive invalidates candidates from the old
cycle. Ready-state incidents cannot create a zero-second bank; duplicate results
cannot add credit. One bank is retained, and another success never lengthens it.
Saved readiness and bank survive reload; an interrupted drive restores its owed
cooldown instead of restarting itself.

## Small, inconvenient visitors

Each visitor-controlled drive draws a budget of 1–12 pests. The first reachable
pest appears after approximately 1–2 seconds, including while stopped or turning.
Up to three pests chase simultaneously. Further randomized arrivals wait for
an open slot; ordinary pests are never forced out to make room. No new pest
appears during the final five seconds, so fewer than the budget may arrive.
All remaining pests disappear when the drive ends.

A holographic guide points toward the nearest reachable pest, following a floor
route around furniture. Its long, narrow arrow becomes short and broad nearby;
the species icon and distance identify the target. The overhead map shows the
same waypoint and target ring. Target hysteresis avoids rapid switching.

The roster is cockroach, ant, house spider, house centipede, cricket, silverfish,
earwig, woodlouse, carpet beetle, millipede, weevil and stink bug. Distinct shapes,
leg counts, motion patterns and three sounds identify each species. Most stay in
robot-reachable space and alternate quick bursts with catchable pauses. Five
percent receive a rare escape opportunity: they can enter a narrow refuge after
several seconds, but remain catchable until they do. Crickets must be grounded.
Capture uses the swept front intake and side-brush reach, with a small nongory
shrink into the machine.

Articulated joints, planted feet, flexible antennae and species-specific shell
details replace the former sliding models. The badge cabinet links to the
public specimen register for close inspection and slow motion. See
[PEST_ANATOMY.md](PEST_ANATOMY.md) for the twelve reference forms and resource
limits. Simulation time governs the gait and defensive poses, including pause.

Standard/agile/expert captures award 1,000/1,500/2,000 points. Intercepting a rare
escape artist adds 1,000. Paper scraps award 50 each, up to ten; completion awards
500. Awards are flat, bounded and exactly once. After the numerical mandate
finishes, the drive continues as practice and cannot alter its completed receipt.
Practice earns no points. Capturing each of the twelve species earns its own
persistent cosmetic trophy; ten captures in one drive earn **Tenured Exterminator**.
Both trophy types can be earned in practice without manufacturing a scored run.

## Shared authority and resources

`CustodialCoordinator` is a pure TypeScript simulation. The SharedWorker owns its
clock, accepted input, rewards and persistence. A server-issued view identity
owns each drive; another tab sees the same robot but cannot steer it or inherit
its camera. Input expires after 350 ms without renewal. Presence is renewed once
a second while driving; five seconds without presence ends a disconnected drive.
The ordinary local coordinator provides the single-tab fallback.

Custodial activity never acquires the exclusive heist/flight/race incident lease.
Production and those incidents continue under their existing policies. Approved
furnishings and partitions block movement; estate moves carry room-local poses
and release held input. Only the active audio presenter sounds events.
Five bounded loop voices allow ordinary office movement, the motor and three moving
pests together; capture effects complete normally. Pest movement is attenuated
and panned by distance. The motor ducks around pest
cues. No sound is attached to navigation or collapsing panels.

46 new sample-based effects are reviewable in `/sound-effects/`, with individual
downloads, species sequences, a mixed chase and pinned CC0 provenance. The full
pack remains below 16 MiB; decoded buffers remain bounded at 16 MiB. Geometry is
limited to one robot, twelve pest records (three active) and ten scraps per scene,
disposed on teardown.

Run `pnpm test:custodial`, `pnpm test:live`, `pnpm test:sounds` and the guarded
serial `tests/custodial.spec.ts` browser cases. The ordinary release gates still
cover numerical parity, offline operation, score auditing and public browsers.
