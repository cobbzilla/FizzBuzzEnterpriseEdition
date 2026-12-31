# Office pest specimens

The twelve existing pest identities, points, sounds and trophies are preserved.
Each now has its own articulated body, footfall pattern and adult reference.
Inspect the production models at `/pest-specimens/`, also linked from the badge
cabinet. The page supports orbit, zoom, pause, quarter/half speed, turns, rest,
defensive behavior and a Roomba-height view. It never awards points or captures.

| Pest | Visible identity | Movement |
| --- | --- | --- |
| Cockroach | Flat brown wing covers, dark pronotal stripes, spiny legs, long antennae | Six-leg tripod scuttle |
| Ant | Narrow waist, dark abdomen, elbowed antennae | Tripod runs and investigative pauses |
| House spider | Two body regions, eight eyes, pedipalps, tapered hairy legs, abdomen chevrons | Alternating four-leg groups and planted pivots |
| House centipede | Thirty fine banded legs, longer rear legs, striped body | Traveling footfall waves under a relatively steady body |
| Cricket | Thick folded hind thighs, narrow wings, long feelers | Crouch, launch, airborne tuck and grounded landing |
| Silverfish | Tapered scales and three trailing filaments | Low darting gait and flexible rear segments |
| Earwig | Short wing covers, segmented abdomen, rear forceps | Brisk steps, occasional backward retreat |
| Woodlouse | Common pillbug reference: seven overlapping plates and fourteen legs | Rippling steps, brief defensive curl near the robot |
| Carpet beetle | Rounded mottled shell and clubbed antennae | Short deliberate steps |
| Millipede | Dark cylindrical rings, many short pale legs | Traveling leg waves, rear rings follow turns, defensive coil |
| Weevil | Long rostrum, elbowed antennae and grooved wing covers | Measured probing steps |
| Stink bug | Broad shield, triangular back marking and banded edges | Wide six-legged shuffle |

## References and interpretation

These are procedural game models at readable game scale, not microscopic
reconstructions. Species names select consistent reference forms; adult size,
color and millipede segment counts vary. The millipede depicts a representative
41-ring, 150-leg adult inspired by *Tachypodoiulus niger*. The woodlouse is
specifically a pillbug, because other common woodlice cannot roll into a ball.
Only its large antenna pair is resolved. Small eye clusters are simplified.

- [University of Maine cockroach anatomy](https://extension.umaine.edu/home-and-garden-ipm/fact-sheets/common-name-listing/cockroaches/).
- [Spider locomotion study](https://pmc.ncbi.nlm.nih.gov/articles/PMC6935789/) informs coordinated groups; the studied tarantula is not our house-spider reference.
- [University of Minnesota centipedes and millipedes](https://extension.umn.edu/garden-and-home/home-maintenance/household-insects/sowbugs-millipedes-and-centipedes) describes the house centipede's fifteen pairs of long striped legs.
- [University of Minnesota crickets](https://extension.umn.edu/nuisance-insects/crickets).
- [University of Florida silverfish](https://ask.ifas.ufl.edu/publication/in1211).
- [University of Kentucky pillbugs and sowbugs](https://entomology.mgcafe.uky.edu/ef439) distinguishes their defensive behavior.
- [British Myriapod and Isopod Group: white-legged millipede](https://bmig.org.uk/node/174) supplies the dark body, pale legs and cylindrical reference.
- [Field Museum millipede anatomy](https://www.fieldmuseum.org/page/science/special-projects/milli-peet-class-diplopoda/milli-peet-millipedes-made-easy/milli-peet-1) informs leg placement on rings.

No third-party model, texture or recording is incorporated.

## Animation and resource contract

`CustodialCoordinator` owns heading, travel, jump height and behavior phases.
Presentation interpolates accepted snapshots without predicting captures.
Supporting feet retain their floor contact until their swing; joint poses are
solved from those contacts. Travel drives stepping, while authoritative age
drives antenna checks. Explicit pause therefore freezes the pose. Cricket
capture still requires a grounded intake opportunity. Existing cat claims win
before Roomba capture credit, and no more than three pests are active.

Each animal has three batched geometry surfaces plus one contact shadow, under
16,000 vertices, and shares four materials with all other pests. Fine details
are omitted at distance; reduced-motion mode suppresses decorative body and
antenna motion while retaining readable locomotion. Captures shrink for 250
active milliseconds and then release geometry. Eaten and escaped pests release
it immediately. Ending a drive and leaving the specimen page release resources.

Focused checks cover anatomy counts, planted contact, interpolated pause,
cricket phases, defensive behavior, existing capture/scoring rules, three-pest
limits, geometry bounds and disposal. Browser checks exercise all twelve
specimens, playback and camera controls, page lifecycle, graphics fallback,
the production driving camera and shared/local Roomba driving.
