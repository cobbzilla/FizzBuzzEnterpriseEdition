# ADR 0050: Department of Unnecessary Interior Design

Status: Accepted. Date: 7 December 2026.

Visitors can decorate the actual eight departments without introducing another
dashboard, altering FizzBuzz or turning rearrangement into a points farm. The
existing Facilities inspector becomes the decorating desk, including its mobile
and fullscreen drawer. Its illustrated catalogue has eight finishes, six carpets,
twelve posters, six plants and ten desk objects, plus original/none choices.

The six portfolios are Budget Freeze, Executive Excess, Mandatory Fun, Wellness
Initiative, Permanent Interim and Archive Chic. Visitors can preview one department
or all eight, copy another room, or supply a reference to a deterministic
consultant. The revised icon-led catalogue supports up to eight room-local
plant, poster and desk-object instances per room, centimetre placement and
24 rotation stops. The earlier fixed anchors remain migration defaults.
Each furnishing has an authored description and inspectable
response; visible objects react briefly with appropriate approved sound effects.
The existing mixer retains its overlapping playback and mute preferences.

## State and custody

The pure TypeScript catalogue and model validate every category, identifier and
placement. `decor-v2` encodes eight rooms with a bounded item count and validated
coordinates; the former 97-character `decor-v1` format migrates on read. It accepts
no external image URLs, HTML, out-of-range coordinates or executable content. Legacy
office links remain valid. A consultant reference reproduces the same proposal.

The editing history retains at most thirty reversible decisions. Facilities
previews that history; Observe receives only the approved design. Ratification
persists the approved version in `slopbuzz:office-design:v1`. Session storage
keeps the current tab's draft and history separately. A second, bounded draft
record supports shared visits without erasing an unrelated personal draft.
Reload restores a pending installation as an unapproved draft, never a commit.

A shared URL is a visit. It cannot overwrite the visitor's personal design until
they choose Keep this design. Saved revisions and storage events identify
conflicting tabs, and ratification rechecks storage immediately before writing.
The visitor can load the saved design or explicitly ratify their own draft.
Browser storage denial preserves an in-memory visit and a copyable proposal URL.

During a move, one pending installation tracks the newest draft. Installation
waits for the estate to settle and checks the saved revision again. Cancellation
retains the draft. The editor temporarily holds route following and admission of
new autonomous incidents, preserving the visitor's department and keyboard focus.
Existing activity must finish before opening the editor. Closing restores the
prior route/camera settings and resumes ordinary incident admission.

## Rendering and access

Each department owns a decoration root under its existing room transform. Its
furnishings therefore follow address changes, rotations and both estate shapes.
Placement is validated against furniture and protected circulation routes. Shared materials
and generated carpet/poster textures are cached by finite catalogue identity.
Only changed room geometry is replaced; reactions expire after 900 milliseconds.
Reduced motion presents the final state immediately. Scene disposal releases the
catalogue resources. Original architectural curiosities retain their identities.

The lazy renderer receives immutable-style snapshots, never imports the mutable
browser store. Both office views use the same stage. The HTML catalogue and
actions remain available without WebGL, with native labelled controls, visible
focus, selected-state text, 44px targets and an Escape path back to the opener.
Artwork is original procedural canvas/SVG/mesh content bundled with the release;
the existing verified optional building pack supplies offline 3D operation.

## Verification

`pnpm test:design` checks catalogue identities, strict links, reproducible
consultants, bounded history, malformed/refused storage, shared adoption, draft
recovery, revision races, queued installation, incident ownership and anchors.
A NullEngine fixture cycles the entire catalogue three times across all rooms,
checking transform attachment, picking metadata, material/mesh plateaus, finite
reactions and complete disposal.

The guarded serial browser suite covers the visible catalogue, approval and
undo, copying/presets, recovery, real cross-tab conflicts, fallback controls,
fullscreen/mobile accessibility, native placement, both estate shapes, Observe
parity, ongoing production and offline furnishings. The public release verifier
also saves, reloads and inspects an approved furnishing in all three engines.
Existing numerical parity, runtime, sound and browser gates remain mandatory.
