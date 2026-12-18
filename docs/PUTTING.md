# Bureau of Mandatory Putting

Open **Live demo → Observe → Play putting**, or use **Play putting** in
Facilities. The Executive Putting Green furnishing also offers the game.
No unlock or cooldown is required. Three holes have par 2, 3 and 4. Approved
furniture stays in place; the course uses a compatible departmental floor area.

Pull back from the ball and release to putt. Drag empty floor to rotate; pinch
or use the wheel to zoom. A second touch cancels an armed putt. The short aim
line stops at the first obstacle. **Course** frames the whole hole. With the
**Putt** button focused, left/right arrows adjust aim, up/down adjust power,
and Enter or Space strikes. **2D** provides the same game without 3D graphics.
Reduced motion uses a stable course view.

**Step away** preserves the round and releases its controls. The ball keeps
rolling and the office continues. Capture a thief, direct a flight, support a
chair racer or drive an available Roomba, then choose **Resume** deliberately.
Another tab can take over after the original player steps away. Closing a view
releases its controls. Global Pause freezes both the office and golf; Stop saves
the round for later resumption. Browser recovery preserves the latest checkpoint,
without claiming that the simulation ran while the browser was closed.

Actual heist participants and racing chairs can knock the ball around. These
contacts cost no stroke and mark the result **Office-assisted**, including a
possible zero-putt hole. An externally caused exit receives a free safe drop;
your own out-of-bounds shot adds one stroke. A retry makes the round practice.
After eight strokes, pickup records an unfinished result with a plus sign.
Practice and picked-up rounds do not improve personal bests. Clean and assisted
bests remain separate for compatible course variants. Advance between holes
explicitly; download a certificate from **Scorecard & options**.

Driving the Roomba's intake over a live ball ends the entire round and assesses
one **500 Enterprise Point equipment-loss fine**. The driver retains control,
completed holes and the partial scorecard remain recorded, and the first loss
earns **Hole in None**. The trophy is cosmetic. A bumper graze deflects the ball;
idle robots, repositioning and final parking cannot swallow it. A ball already
in the cup is safe. Existing earned unlock and cooldown banking remain intact.

Fines use a dedicated debit ledger. They consume available active-run points,
respect reserved heist funds, and carry any unpaid balance into later earnings
or the next mandate. Finalized accounts remain immutable. Public score audits
reconcile collections before and after the completion dividend. Reopening or
observing the same loss in another tab does not duplicate its fine or trophy.

Review the fifteen new recorded effects in `sound-effects/putting/`, or run
`pnpm sounds:preview` and select **Putting**. Source recordings and licenses are
listed in [the sound provenance register](../sound-effects/SOURCES.md).

Implementation: `web/office-putting-model.ts` owns the round and physical rules;
`office-actor-paths.ts` supplies canonical participant positions; the live worker
owns simulation and persistence. `office-putting-stage.ts` and
`office-putting-view.ts` provide 3D and 2D views and local camera/input controls.
Focused checks live in `scripts/office-putting.test.ts` and `tests/putting.spec.ts`.
Run browser checks with the repository's serial resource guard.
