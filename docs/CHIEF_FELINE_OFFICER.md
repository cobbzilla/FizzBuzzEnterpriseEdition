# Chief Feline Officer

An orange tabby occasionally inspects the live office. The **Office cat** option
is on by default and is available in Office mischief and run preferences. Visits
automatically become the camera subject unless free view is selected or a game
or editing owns the camera;
the camera button remains available for manual selection. Visits do not open a
modal or hold an incident. The first
visit begins after 30–60 active seconds. The cat walks in through an exterior
corridor entrance. After 45–90 active seconds, it picks a random reachable
exterior exit and walks all the way out before disappearing. Covered entryways
conceal its arrival and departure beyond the threshold. The next 3–5 active
minute gap starts only once it has left. If every exit is blocked, it waits for
cleanup; it never teleports through piles. Spraying sends it out faster, and
switching visits off lets the current cat leave while preventing new arrivals.
A scored 3D run or explicit golf/Roomba practice advances the cat clock. Pause
freezes it, Stop suspends it, and a closed browser earns no time. A saved entry
or departure resumes from its position and chosen entrance.

## Deposits and housekeeping

Each visit has one mess opportunity, regardless of whether Roomba privileges
have been unlocked:
60% any mess, then 66% defecation or 34% hairball. Outcomes and visit timing are
saved. One in five producing visits chooses a hallway center for a “statement
of authority.” The other four choose a random room, then sample its weighted
probability map: beside an existing pile is most likely, furniture, plants and
corners are favored, and open floor is very unlikely. The cat approaches an
open, reachable site and never stacks a new pile on an old footprint. Physically full floor space delays a
deposit instead of deleting or merging existing messes.
Messes accumulate before the first stamp-thief capture, providing an incentive
to earn Roomba access and clean the office.

There is **no gameplay count cap** on uncleared messes. They survive departures,
new runs, reloads, and disabling visits. Positions belong to departments and move
with those rooms. Hallway deposits use separate local frames: reorganization
moves each hallway cluster intact to a different hallway, with its spacing and
orientation preserved. No pile is scattered or silently removed. Later
decoration cannot silently clean or delete a pile.
The Roomba fits beneath raised surfaces while individual supports and low
furniture remain obstacles. Sweep the intake or side brush across a pile to
remove it once. Each cleanup awards **5,000 flat points** in an active scored 3D
run; practice awards no points.

Hairballs are deposited in front of the mouth; poop is deposited behind the
cat. Each mess has one of three stable shapes per type: brown coils/clumps,
rounded gray/tan hairballs, or flat irregular tablet-vomit puddles. Each hairball
has 120 fine, tapered spline hairs wrapped irregularly around a compact clump,
with mixed shades and short loose curls over a dense matted-fur undercoat. The
undercoat uses shared, mipmapped color and surface-normal textures generated
from short cubic fibers. The map draws the same loose-hair cubic curves.
The three hairball templates retain three material groups each, independent of
the number of deposits. Shape, color,
rotation and small size differences derive from the persistent mess identity,
so reloads and reorganization never reroll them. The overhead map uses the same
shape families. All variants fit the existing collision and cleanup footprint.

The tablet and cat walk around messes instead of crossing them. Room deposits retain the weighted placement map, while occasional hallway statements use open corridor centers. Existing piles stay in place until cleanup or the normal relocation of their local frame. If no route remains, the tablet vomits once and waits for cleanup. A still-locked Roomba instead causes terminal failure, a 50% current-run net deduction, and the Involuntary Separation trophy. See [Feline obstructions](FELINE_OBSTRUCTIONS.md) for recovery, sound and accounting details.

## Golf and the spray bottle

An approaching cat crouches for at least three seconds before a short physical
batting episode, at most once per hole. Its taps use the actual ball collision
geometry. Displacement invalidates an armed putt without spending a stroke.
External out-of-bounds movement receives a free return. A cat that sinks an
untouched tee ball causes a free tee reset, not a zero-stroke award. After at
least one player stroke, a cat-assisted hole keeps its usual under-par bonus.
A cat at the cup steps aside before a rolling ball arrives.

The contextual **spray bottle** button, or **Q** while golfing, automatically
sprays an approaching or interfering cat. There is no ammunition or aiming
minigame. A successful squirt cancels a held charge, makes the cat flee, and
protects the **whole current round**, through later holes, activity switches,
visits, and reloads. A rolling ball continues normally. Protection ends with the
completed, abandoned, or lost round. Spraying awards no points.

## Driving, passengers, and competing pest control

A nearby cat can request a lift when at least 20 seconds of driving remain and
the destination is reachable in time. Stop beside it for one second to accept.
Its body rides behind the camera, with an occasional curved tail swish at the
edge of the view and a passenger icon in the driving controls. It meows on
boarding and every four to seven active seconds, using the existing varied
gentle recordings. Pause freezes passenger behavior. Deliver it
to the sunny resting spot for **2,500 flat points**, once per visit, in an active
scored run. Timeout, disconnection, and ending the drive dismount it without a
fine. The normal full 60-second drive and cooldown banking are unchanged.

The single holographic guide cycles between pests, messes, and a passenger's
destination. It defaults to pests, or messes when no catchable pest is available.
Accepting a passenger selects its destination. Maps show the cat and other messes
in both driving and golf, including fullscreen and the 2D fallback.

The cat competes for **existing** live Roomba pests. An atomic claim makes one
pest unavailable to the intake and guide, while keeping its active spawn slot.
After playing, the cat may eat it; otherwise it escapes unscored. Neither outcome
earns points, a species trophy, capture count, or ten-capture progress. It still
consumes the original 1–12 pest budget. Its departure frees a slot for an already
budgeted spawn, within the existing maximum of three active pests.

A riding cat also intercepts pests immediately before the intake would capture
them. Its paw reaches forward, takes the pest, and retracts with the stolen snack.
The claim precedes all Roomba accounting, so stolen pests earn no points, capture
count or trophies. Claimed pests briefly keep their existing spawn slots, then
are eaten. The passenger stays aboard and the original drive budget is unchanged.
Ending the ride, departure or a reorganization clears pending passenger claims.

The cat cannot be vacuumed. The separate **500-point Roomba golf-ball fine** and
Hole in None trophy remain unchanged.

## Recognition and sound review

Five cosmetic trophies can also be earned in practice: **Call of Duty** (first
cleanup), **Senior Sanitation Officer** (ten lifetime cleanups), **Motion to
Dismiss** (spray), **Executive Chauffeur** (delivery), and **Unauthorized Caddie**
(a played hole finished with cat assistance). Cleanup and delivery points belong
only to the active scored run when the work finishes. Closed receipts reject
late credit; physical mess and visit identities prevent repeat awards.

The 28 individually reviewable files live in `sound-effects/feline/`. The gallery
supports `?group=feline`. Four gentle meows, five protests, four deposit actions,
and four hairball actions use separate recorded performances or documented Foley
sequences, selected authoritatively without immediate repeats. Arrival and
occasional walking meows are gentle; attacks, genuine impacts, and spraying use
the protest pool. Sustained contact does not emit a new complaint each frame.
Boarding is not an impact. The source manifest explicitly distinguishes real cat
recordings from human performances and mud/cloth Foley.

The nine original source recordings carry CC0 licenses; original URLs, creators,
download checksums, pinned PCM checksums, and editing instructions are recorded
in `sound-effects/SOURCES.md` and `sources.json`. Existing mute, one audio
presenter, positional mixing, and complete overlapping one-shots apply. The
download pack is bounded at 16 MiB; decoded audio remains separately bounded at
16 MiB. The additional firing announcement is the repository owner's supplied
recording, retained in `data/user-sounds/`; it is not labeled CC0. Menus and tab
navigation remain silent.

## Authority, persistence, and rendering

`FelineCoordinator` owns visits and interactions. `FelineFloor` keeps immutable
room- and hallway-relative records with a spatial index, cached reachable floor, and small
addition/removal deltas. `TabletMessTravel` follows clear routes, replans around
piles and holds production when no route remains. Shared-worker joins include the current collection;
ordinary snapshots carry only its revision/count, while changes travel as deltas.
Slow or hidden views receive a fresh authoritative collection when resynchronized.
IndexedDB writes only changed keys, with one key per persistent mess. The local
fallback reuses the golf ticker and saves individual mess changes.

Nine instanced mesh batches render the three shapes for each kind of mess; a growing mess collection does not
allocate one scene graph per pile. Rendering and camera visibility do not decide
cleanup, visits, pest ownership, golf outcomes, or rewards. Storage failures leave
the in-memory office usable and display an unsaved-progress notice.

The prior scoring edition `50c39284` remains immutable and accepted by the public
receipt audit. Current prose and tables describe the new rates and cosmetic
recognition without reinterpreting old scores.
