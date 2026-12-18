# Bureau of Mandatory Putting

Open the flag icon beside sound, or use the Executive Putting Green furnishing.
Golf requires no unlock or cooldown. Hold either curved arrow to aim: it starts slowly,
accelerates over a second, and stops on release. Left/right arrows and A/D do the
same. Hold Putt (or Space/Enter while it is focused) to charge. Its displayed meter
rises from 0 to 100% in two seconds, wraps to zero, and repeats. Release uses the
displayed power once. Zero cancels without a stroke. Escape, focus loss, leaving
the activity, or an externally displaced ball cancels a held shot.

The gold aim guide follows every turn and shows the first rebound in turquoise,
using the same contact geometry as the ball. It shows direction, not the eventual
rolling distance; the held Putt button still determines stroke power. Overhead
tables, chair seats and desk contents become mostly transparent during play,
while legs and low collision obstacles remain visible. The guide stays readable
over furniture and also appears in the top-down view.

Dragging back from the ball remains available. Drag empty space to rotate, pinch
to zoom, and use the overview or top-down icons to inspect the course. Tables and
walls become translucent during play so the course and ball remain visible. The
fullscreen activity bar remains accessible below the game.

The three courses are Reception's **Take a Number** (par 2), Procurement's
**Three Quotes Required** (par 3), and **The Executive Shortcut** (par 4). Each
uses an authored route, obstacles and a shortcut. The course tries a reflected
layout or another suitable department when decorations occupy its route.
Furniture and decorations are never moved to make space.

A cup drop records the result and advances after a brief acknowledgement. The
seventh shot is allowed to finish; a miss records exactly seven with a cap marker.
Penalties count toward the cap. After three results the scorecard opens with the
total and relation to par. Replay and close are its main actions. Course edition
`putting-v2` keeps personal bests separate from older layouts. Completed historical
scorecards remain; an incompatible unfinished hole restarts as practice while
preserving earlier results.

Stepping away keeps the shared office clock running. A ball in motion continues;
chair racers and thieves may still nudge it. Completed holes advance without a
renderer acknowledgement, even with nobody watching. A finished scorecard waits
for the player's return. Driving over the ball with the Roomba still ends the
round, incurs the separate 500-point Roomba equipment-loss fine, and earns Hole in None.

Golf uses swept contacts against visible bumpers, room partitions and ball-height
furniture shapes, including individual legs rather than a solid table footprint.
The 2D view, aim previews and simulation use the same shapes, derived from the
rendered office geometry.
Painted return lines mark the boundary; crossing felt alone does not reset a ball.
External interference receives a free return; a player shot crossing the return
line receives one penalty, capped at seven.

Global Pause freezes the office and golf; Stop saves the round for later resumption.
Closing a view releases its controls. Browser recovery resumes from the saved
checkpoint; it does not claim the simulation ran while the browser was closed.
Retries make a round practice. Clean and office-assisted bests remain separate;
practice does not improve them. A capped round is now eligible under the new
seven-stroke rules, separately from historical course editions.

Each completed non-practice hole earns **10,000 Enterprise Points per stroke
under par**, with no multiplier. Par and over-par results award zero. The hole
belongs to the scored 3D run in which play began; practice, text-only play and
closed accounts cannot receive bonuses. The scorecard records points actually
awarded. Repaints, reattachment and retries cannot pay a completed hole again.

Golf scores never deduct points. Driving the Roomba over a live ball is a separate
action: it ends the round, incurs a **500-point equipment-loss fine**, and earns
the cosmetic **Hole in None** trophy. Idle robots and bumper grazes cannot swallow
a ball; a ball already in the cup is safe. Fines use available scored-run earnings,
never make the balance negative, and carry unpaid amounts forward. Previously
waived captures and finalized historical accounts remain unchanged.

The existing recorded effects remain in `sound-effects/putting/`. Run
`pnpm sounds:preview` and select Putting to review them. Recordings and licenses
are listed in [the sound provenance register](../sound-effects/SOURCES.md).

Focused checks live in `scripts/office-putting*.test.ts`, `scripts/live-office.test.ts`,
`tests/putting-play.spec.ts` and `tests/putting.spec.ts`. Browser checks must run
serially through the repository guard, with memory checks and owned-process cleanup.
