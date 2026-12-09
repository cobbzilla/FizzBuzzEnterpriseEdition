# ADR 0051: Visual decorating studio and quiet navigation

Status: Accepted. Date: 8 December 2026. Supersedes the editing, placement and
persistence decisions in ADR 0050; retains its catalogue, artwork and reactions.

The small inspector buried the room beneath forms and nested scrolling. The
replacement puts the existing room canvas into a viewport-filling modal studio.
A shallow bottom catalogue has five icon-and-label categories, illustrated items,
previous/next controls and an optional expanded grid. Selected furnishings expose
move, rotate, replace, duplicate, remove and inspect controls. Room switching,
visual style portfolios, sharing and occasional tools use dismissible sheets.
The room remains visible while browsing; new placement minimizes the catalogue.

## Placement and persistence

Rooms retain whole-room finish/carpet choices and at most eight numbered instances
of plants, poster stands and desk objects. Positions are room-local, quantized to
centimetres for storage (five-centimetre pointer snapping); rotations use fifteen
degree increments. Floor objects avoid architectural furniture, door approaches
and circulation. Desk objects stay within its usable surface and avoid equipment.
Conservative rotated footprints prevent overlaps. Invalid drops cancel; cancelled
or interrupted gestures never enter history. One completed drag or key-hold is one
of thirty undo decisions. Layout changes cancel unfinished manipulation.

Every completed personal edit, undo and redo is saved. The browser uses Web Locks
to serialize writes across tabs; revision checks occur within that lock. Conflicts
retain the current work and offer explicit latest/overwrite choices. An overwrite
only authorizes the revision reviewed. Storage failure preserves an in-memory,
shareable office and displays Not saved. Shared visits remain separate until
Make this my office. Old unapproved drafts recover without silently saving.

The bounded decor-v2 charter encodes eight rooms and up to sixty-four instances
in at most 673 characters. Parsing validates IDs, counts, coordinates, rotations,
category membership and exact length. decor-v1 links and saved records migrate,
preserving positions and old quarter-turn rotations. Original v1 storage remains
available as a recovery copy. No URL, executable markup or remote asset is accepted.

## Rendering, navigation and access

The studio reparents the existing canvas and restores it on exit; it creates no
second engine. Furnishing geometry is cached by finite catalogue identity and
cloned with shared geometry/materials. Moving changes transforms. A selected ring,
rotation handle and valid/invalid preview provide scene feedback. All owned mesh,
texture, material and multi-material resources are disposed with the scene.

Arrows and physical WASD codes share frame-time-based movement: forward/back and
turning, Shift at twice walking speed, Option/Alt for strafing. Aliases do not
multiply speed and diagonals are normalized. Blur, visibility changes and incidents
clear held inputs. Footsteps follow actual translation. Drag sensitivity is three
times the previous walking setting. On-screen buttons also remain available.

A 2D placement view and labelled placed-item list use the same model. Keyboard
arrows nudge, Shift enlarges steps, Enter places, Delete removes, and Escape
unwinds sheets, placement, selection, then the studio. Undo also supports Cmd/Ctrl-Z.
Native modal focus containment and return focus, 44px targets, reduced motion,
responsive layouts and a flowing 200% text mode preserve access. Optional offline
building installation includes the same catalogue and personal saved design.

Navigation, accordions, preferences and link copying emit no cues. Explicit office
activities, actual furnishing reactions, production and achievements retain their
existing sample-based, overlapping sound playback.

## Verification

Pure checks cover strict v1/v2 parsing, migration, all catalogue entries, caps,
placement constraints, history, serialized writes, revision races, shared adoption,
recovery and storage refusal. Movement checks cover aliases, modifiers, cancellation,
diagonals and frame-rate independence. The NullEngine fixture warms and repeatedly
cycles the full catalogue, checking resource plateaus, shared drag geometry,
department transforms, reactions and complete disposal. Guarded serial browser
checks cover actual placement, persistence, shared/cross-tab behavior, fallback,
mobile accessibility, enlarged text, estate moves, offline use, sound boundaries
and keyboard/mouse walking. Gallery charters run as separate browser cases so
the resource guard can retire each process before loading another 3D estate.
Existing numerical and release gates remain mandatory.
