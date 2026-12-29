# Department of Questionable Traction

During an earned Roomba drive, press the buffing-pad icon or **B** to toggle
polishing. Every drive starts with the pad raised. Vacuum cleanup continues.
Polish is deposited only by actual movement; stationary spinning paints nothing.
The controls remain available in fullscreen, on touch screens and in the
keyboard-drivable overhead fallback.

Each patch retains its last-polished Unix timestamp. For 120 real seconds its
strength is one, then it falls linearly to zero over 60 seconds. After 180 seconds
it is removed. Pausing, stopping, finishing a drive or closing the browser does
not extend this lifetime. A fresh pass refreshes the timestamp without stacking.
There is no clear-polish action or consumable supply.

The authoritative field uses 15 cm cells in room coordinates, with a separate
corridor field. Room movement carries its field; rebuilding corridors retires
their coating. Replacing a room's carpet retires its coating. Furniture movement
masks covered cells. Walls, supports, golf obstacles, sand, cups and uncleared
messes do not receive effective coating. Vacuum cleanup runs before deposition.
The rendered satin pattern and overhead hatching use the same strength samples.

A polished hard surface halves golf drag; felt reduces it to 65%. Sand is
unchanged. No energy is added, and an untouched ball remains still. Coated parts
of the existing direction and first-bank guide carry double chevrons. Scorecards
and personal bests distinguish clean, prepared, externally assisted and combined
results. Normal under-par bonuses remain 10,000 per stroke under par; practice
has no points. The 500-point manual Roomba ball-capture fine remains in force.

On polish the Roomba's velocity briefly follows its heading with a small delay.
Release actively brakes; blur, pause and ownership loss stop movement. Swept
clearance checks prevent tunnelling. A thief can stumble at a polished turn at
most twice for 400 ms each, without extending the incident deadline. Walking
cats can make a small, floor-clear scrabble; protected golf rounds stay protected.
Chair races, pests, tablet production and paper flights have no traction changes.

Three cosmetic trophies, including practice:

- **Frictionless Leadership:** coat ten distinct square metres in one drive.
- **Controlled Slide:** travel a metre through a 90-degree polished-floor turn
  without collision during the manoeuvre.
- **Streamlined Procedure:** finish under par after the played ball travels at
  least one Roomba diameter on effective polish.

The eleven named WAVs are in `sound-effects/traction/`. The sound review page has
a Questionable Traction sequence. All are edits of pinned CC0 recordings; exact
sources and Foley substitutions are documented in `sound-effects/SOURCES.md`
and `sound-effects/sources.json`. Buffing replaces the existing motor loop so it
does not increase the loop budget. Variants alternate and contact cues are
rate-limited. Mute, presenter election and complete overlapping one-shots retain
their existing policies.
