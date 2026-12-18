# Live office sessions

Start a mandate in **Authorize**, then choose **Tour live office** in Observe.
On compact screens, the map icon opens the tour and the adjacent arrow opens a
second tab; both controls retain their names and tooltips.
Facilities offers **Live** and **Recorded** views. Live shows the run's current
production decision and incidents. Recorded keeps the existing disclosed-file
inspections and route playback.

**Open tour in new tab** connects another view to the same run in the same
browser profile and origin. It does not submit another mandate. Either tab can
catch a suspect, turn a flight fan, select a runway, support a racer, inspect a
department, or reorganize the estate. The original tab can close while the tour
continues. Camera choices and recorded-route playback belong to each view.

Walking remains available during incidents. **Follow activity** temporarily lends
the camera to the director; turning it off restores the previous camera position.
Use arrows or WASD to move and turn, Shift to run, and Alt/Option to strafe.
Readable incident controls remain available when graphics cannot run.
In Observe, drag the camera to rotate around the tracked paperwork and pinch or
scroll to zoom. The target continues following the activity. With the canvas
focused, arrows rotate, plus/minus zoom and Home resets; the visible zoom and
reset buttons provide the same adjustments. These viewing preferences belong to
the current tab and survive temporary display suspension.
The chosen tracking distance stays fixed between rooms; zoom-out can frame the
whole estate. Incident camera framing does not overwrite that distance.
In fullscreen Facilities, the inspector contains the Live/Recorded controls and
returns them to the ordinary view on exit, including after a failed graphics retry.

## Time and ownership

Authorize chooses either a scored 3D demo or a silent, unscored text-only run.
That mode is fixed for the mandate. Executive Fiat remains animated in 3D and
uses immediate, interruptible batches in text mode. There is no Reveal, Waive
disclosure delays or Restore autonomy action, nor a mid-run hovering checkbox.
Numerical identity, progress and recovery are independent of the scoring ledger.
Previous earnings remain banked when a text run starts. Explicit practice games
remain available independently of production.

The [Chief Feline Officer](CHIEF_FELINE_OFFICER.md) uses that same shared clock
for visits, golf interference, pest claims and voluntary Roomba rides. Switching
desks does not pause the cat. Each uncleared mess has its own persistent record;
ordinary snapshots carry only its revision and count. Views receive additions
and removals, and an attaching or suspended view reconciles the complete floor
once. Cleaning a pile removes the same authoritative record for every view and
releases any remaining tablet delay at that location.

Completed and stopped runs close live controls and remove Return to current run,
including in newly attached tabs. Output and recorded Evidence remain available.
Stop cancels queued and playing run audio and rejects late score/audio work;
completion discards the backlog and may play one completion cue. Normal play
still overlaps sounds. The Evidence ordinal menu freezes its choices while
focused, then reconciles them after the visitor leaves it.

Scores, biographies, other desks, background tabs and unavailable WebGL do not
hold incident clocks. Each incident resolves unattended and releases its brief
production hold. **Pause run** freezes production, incidents and room moves;
resolving an incident while paused does not resume the run. **Stop run** closes
the current proceedings. **Land now** completes a paused flight directly, retaining
the production pause rather than waiting for a frozen landing animation. A run
still ends at its authorized numerical limit.
Security rehearsals started during a run belong to the shared session too. They
hold disclosure, remain unscored, and end in every view on Stop or replacement.
Numerical and companion responses that arrive after Pause wait before changing
the disclosed output or its score. An explicit step releases only its authorized
publication. Stop and replacement discard obsolete responses without crediting
the earlier run or submitting its numerical operation again.

```mermaid
flowchart LR
  Observe[Observe view] <-->|Snapshots and commands| Session[Shared office session]
  Tour[Live tour view] <-->|Snapshots and commands| Session
  Session --> Clock[Logical production and incident clocks]
  Session --> Score[Scoring and discovery ledger]
  Session --> Java[Java runtime under exclusive audit lock]
  Score --> Store[(IndexedDB)]
  Java --> Audit[(Existing audit repository)]
```

`live-office-engine.ts` owns disclosure, existing incident models and the existing
scoring rules. `live-office-worker.ts` hosts that engine and the Java runtime in
a versioned SharedWorker. The runtime retains its BroadcastChannel protocol,
serialized request queue and exclusive Web Lock. A closing presenter cannot
terminate a pending numerical operation. Numerical requests are never retried
after an unknown outcome.

Commands identify the session, run and incident and have a unique command ID.
The owner rejects stale targets and deduplicates recent commands. Sequence
numbers order snapshots. Renderers receive the current production cue, layout,
approved design and incident state; rendering acknowledgement never authorizes
business progress. Slow views have at most one unacknowledged snapshot and a
replacement current snapshot. Historical sounds are not replayed on attachment.
Hidden or stalled views coalesce score and disclosure delivery into a bounded
archive refresh. Old snapshot sequence numbers cannot replace newer state.
Same-run catch-up preserves the visitor's selected recorded paper and its
original evidence, including papers older than the worker's retained window.
Chronicle inspections, reading positions and follow preferences also remain local
to the view during catch-up; previously rendered prose retains its wording.
Companion readers retain their focused encounter and choose when to follow newer
arrivals. New-run evidence waits for its run identity; a coalesced completed run
installs its packet before describing completion, including cached zero mandates.
The default display releases its scene and graphics context when its browser
tab is hidden, then rebuilds from current state when visible again. A new tour
tab allocates its Facilities scene only; it does not also create an unseen
default display.

The archive retains at most 1,000 disclosed folios, 100 recent appointments and
ten records per incident type. Retained folios share their original window packet
and bounds, so replay includes its opening and closing decisions after attachment
or catch-up. Ordinary line updates reuse the already-delivered packet.
One eligible view presents audio, preserving the
overlapping one-shot mixer. One view publishes score receipts and presents
leaderboard invitations; the existing run/revision protocol also protects
publication during a presenter handoff. Views display scoring receipts without
locally inferring that an attached run was interrupted.
The elected publisher also relays the existing sanitized usage event once per
run. Attaching, catching up or handing off presenters does not replay usage,
and a refused analytics delivery cannot interrupt numerical work.

## Persistence and limits

The worker's score adapter imports existing score, badge and discovery records
without deleting the originals. IndexedDB stores the authoritative ledger and a
session checkpoint. A presenter mirrors receipts for the existing browser
registers. Explicit commands checkpoint the current presentation policy, estate
and approved design immediately; recovered receipts keep their saved settings.
Closing every tab or the browser may terminate the worker. Saved
receipts and the Java audit remain recoverable; the application does not promise
execution while the browser is closed or the operating system is suspended.
WebKit can also [replace a worker while another tab remains open](https://bugs.webkit.org/show_bug.cgi?id=318873).
Each worker announces its identity so surviving views reconnect automatically.
Saved completed or interrupted receipts remain inspectable and a new mandate can
be authorized. Pending numerical requests are rejected with an unknown-outcome
message and never replayed; a browser-terminated run is not silently restarted.

Browsers that refuse SharedWorker retain single-tab playback and touring. The
separate-tab action explains why it is unavailable. An older audit-runtime owner
keeps its lock; the application does not force a release takeover. A live-session
URL is distinct from a shareable decorating/estate charter and does not restart
an expired mandate. Existing offline installation includes the new worker; the
optional 3D pack retains its existing installation control.

Run model checks with `node --test scripts/live-office.test.ts`. Browser regression
cases are in `tests/live-office.spec.ts`; use the guarded, serial browser commands
and the repository's resource limits.

The [earned Roomba](CUSTODIAL.md) is an auxiliary simulation in the same authority.
Its driver has a server-issued view identity and expiring input lease; its camera
remains local to that view. Driving does not acquire the exclusive incident lease
or stop production. Unlock, remaining cooldown and a banked following cooldown
are checkpointed separately from presentation. Active drives are not replayed
after owner recovery. The score service admits capped auxiliary receipts alongside
an active incident, and rejects them once the numerical account has completed.


The [Bureau of Mandatory Putting](PUTTING.md) is another auxiliary simulation.
Its floor ball advances on the same 25 ms authority clock, using swept contacts
against the canonical heist and race routes. A view owns shot controls until it
steps away, switches activities or disconnects; that ownership never holds
production or a moving ball. Global Pause freezes the world. Roomba intake,
round termination, under-par bonuses and trophy recognition are checkpointed
with the score ledger in the same coalesced IndexedDB transaction. Recovered
rounds await an explicit Resume; finalized losses cannot be resumed. Golf scores never
deduct points; manual Roomba ball capture incurs a separate 500-point equipment
fine. Under-par bonuses belong only to an active scored 3D run. Cameras and two-dimensional presentation never decide collision outcomes.
