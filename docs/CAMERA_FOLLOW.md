# Camera subject picker

The camera icon beside Drive Roomba opens a compact subject picker in the demo
and live office controls, including fullscreen. Tabulator is always first,
followed by the current Cat, Paper airplane and Chair race when present. The
stamp thief is never offered. The button is disabled without another subject,
without a 3D display, or while driving, decorating or relocating the office.
A sitting cat, race handoff or paused simulation remains observable.

Each newly appearing cat, paper airplane or chair race automatically becomes the
camera target. A manual choice remains in effect until another subject appears;
ordinary movement and repeated snapshots never reclaim the camera. Each tab
chooses independently. Selection identifies a particular visit or incident;
its departure returns to Tabulator. Simultaneous arrivals prefer the chair race,
then the airplane, then the cat. Automatic switches never open panels, move
keyboard focus or leave recorded-office mode. Simulation,
controls and notifications continue normally. Following the race frames the
whole field. Heading and tilt remain visitor-controlled; each subject kind keeps
its zoom so returning to the tablet restores its previous distance. Pinch,
wheel, camera buttons and orbit gestures remain available.
When following the cat, its room uses the existing putting transparency treatment.
The selected cat also stays readable through intervening scenery, as aircraft
and racers already do.

Opening or dismissing the picker while golfing leaves the round active. Choosing
a subject cancels held input and performs Step away without spending a stroke.
Resume putting retains the round and ball motion. Roomba driving closes and
locks the picker throughout the drive; afterwards the selected subject returns
if its original instance still exists. Otherwise the tablet resumes camera duty.
Arrivals during active golf, driving, decorating or relocation are observed but
do not take the camera or queue a delayed switch when that activity finishes.

The popup supports keyboard focus, arrow navigation and Escape, and uses the
browser's top layer to remain visible above fullscreen controls. Its choices
update by subject identity rather than replacing focused elements every frame.
Camera operations are silent and do not issue simulation or scoring commands,
apart from the explicitly requested putting handoff.

`CameraFollowModel` owns selection and expiry. The existing office renderer
updates actors independently before applying the effective camera owner. There
is no additional animation loop or timer. The no-graphics view explains why
following is unavailable. Reduced motion omits the short transition between
subjects. Focused checks are in `scripts/office-camera-follow.test.ts` and
`tests/camera-follow.spec.ts`, alongside the existing camera and rendering tests.
