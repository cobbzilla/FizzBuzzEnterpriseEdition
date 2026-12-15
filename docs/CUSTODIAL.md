# Office of Certified Cleanliness

The first genuine stamp-thief capture permanently unlocks **Drive Roomba** for
this browser. Interception and biscuit amnesty both count; rehearsals and
automatic returns do not. Existing captured-thief badges and receipts migrate.
An airplane landing cannot grant the initial unlock.

Press Drive in Observe or Facilities whenever ready. Driving always starts with
you in control, from a camera on the lid behind the front bumper. WASD and arrows
move forward/reverse and turn. Hold the onscreen arrows on touch devices. Overhead
opens a nearby map and also supplies the driving view when WebGL is unavailable.
The round silver/ivory body, black bumper, CLEAN button, carrying handle, dustbin,
sensor and side brush evoke a classic 500-series floor cleaner.

Each drive lasts 60 seconds, including five seconds to park. Escape or End drive
starts parking early. A drive with at least five seconds of actual movement earns
the completion award. Blur, another department or an open dialog releases held
input; the drive and existing pests continue to age. Explicit Pause freezes the
shared clock. Stop, a replacement mandate or a disconnected driver ends the drive.
The ordinary camera and keyboard focus return after parking.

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
| Drive finishes parking | No | Counts down from 7 seconds |
| Subsequent ordinary drive finishes | No | Counts down from 20 seconds |

Failure does not reset the timer. Natural expiry during the incident does not
erase its candidate. Starting a newer drive invalidates candidates from the old
cycle. Ready-state incidents cannot create a zero-second bank; duplicate results
cannot add credit. One bank is retained, and another success never lengthens it.
Saved readiness and bank survive reload; an interrupted drive restores its owed
cooldown instead of restarting itself.

## Small, inconvenient visitors

Only a focused visitor actually driving can cause pests to appear. The first
appears after 3–6 seconds of movement; later arrivals wait another 7–12 seconds.
There is one live chase at a time, at most three pests per drive, and no new
arrival in the last fifteen seconds. Idle viewing and automatic office activity
cannot farm pests. All remaining pests disappear when the drive ends.

The roster is cockroach, ant, house spider, house centipede, cricket, silverfish,
earwig, woodlouse, carpet beetle, millipede, weevil and stink bug. Distinct shapes,
leg counts, motion patterns and three sounds identify each species. Most stay in
robot-reachable space and alternate quick bursts with catchable pauses. Five
percent receive a rare escape opportunity: they can enter a narrow refuge after
several seconds, but remain catchable until they do. Crickets must be grounded.
Capture uses the swept front intake and side-brush reach, with a small nongory
shrink into the machine.

Standard/agile/expert captures award 1,000/1,500/2,000 points. Intercepting a rare
escape artist adds 1,000. Paper scraps award 50 each, up to ten; completion awards
500. Awards are flat, bounded and exactly once. After the numerical mandate
finishes, the drive continues as practice and cannot alter its completed receipt.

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
and release held input. Only the active audio presenter sounds events. Three
bounded loop voices allow ordinary office movement, the motor and one moving
pest together; capture effects complete normally. The motor ducks around pest
cues. No sound is attached to navigation or collapsing panels.

46 new sample-based effects are reviewable in `/sound-effects/`, with individual
downloads, species sequences, a mixed chase and pinned CC0 provenance. The full
pack remains below 12 MiB; decoded buffers remain bounded at 16 MiB. Geometry is
limited to one robot, three pests and ten scraps per scene, disposed on teardown.

Run `pnpm test:custodial`, `pnpm test:live`, `pnpm test:sounds` and the guarded
serial `tests/custodial.spec.ts` browser cases. The ordinary release gates still
cover numerical parity, offline operation, score auditing and public browsers.
