# Camera subject picker

The camera button beside Drive Roomba is always available, including fullscreen
and when no other subjects are present. The first two choices are **Follow
tablet** and **Follow nothing**, with an eye icon for the latter. Cat, Paper
airplane and Chair race appear for current visits/incidents. The stamp thief
is never offered. A sitting cat, race handoff or paused simulation remains
observable. Each browser tab chooses independently.

Follow nothing stops tracking at the current camera position. Drag with a mouse
or one finger to pan around the office; pinch or scroll to zoom. Shift-drag or
right-drag rotates. Two-finger gestures pan and pinch, with twisting for rotation.
With the canvas focused, arrow keys or WASD pan, Shift-arrow keys rotate, plus
and minus zoom, and Home restores the starting free view. Panning stays within
the office bounds. Free view persists through arrivals and departures until
another subject is chosen; the numerical run continues normally.

In follow mode, a newly appearing cat, paper airplane or chair race becomes the
camera target. A manual subject choice lasts until another arrival. Ordinary
movement and repeated snapshots never reclaim the camera. Subject departure
returns to the tablet. Simultaneous arrivals prefer the race, then airplane,
then cat. Following a race frames the whole field. Heading and tilt remain
visitor-controlled, and returning to the tablet restores its zoom. The selected
cat stays readable through scenery, with transparency in its current room.

Opening or dismissing the picker during golf leaves the game active. Choosing
a view performs Step away without spending a stroke, preserving the unfinished
round. During Roomba driving, decorating or relocation, the picker stays usable
and explains that the choice applies afterwards. These activities retain their
camera while active; the picker never silently ends a drive. Departed targets
still expire. Arrivals during these activities or active golf do not queue an
automatic cutaway. Without graphics, choices remain available as preferences,
and the picker explains why a 3D camera cannot currently be displayed.

The popup supports keyboard focus, arrow navigation and Escape, and uses the
browser's top layer in fullscreen. Choices keep stable DOM identity. Camera
operations are silent, never steal keyboard focus or navigate away from recorded
work automatically, and issue no simulation or scoring commands except the
explicit putting handoff. There is no additional timer or animation loop.
Reduced motion omits the short transition between followed subjects.

`CameraFollowModel` owns selection and expiry. `OfficeCameraOrbit` preserves
tracking zoom and a bounded, stationary free-view anchor. The renderer updates
all actors before applying the effective camera owner. Focused checks live in
`scripts/office-camera-follow.test.ts`, `scripts/office-camera-controls.test.ts`
and `tests/camera-follow.spec.ts`.
