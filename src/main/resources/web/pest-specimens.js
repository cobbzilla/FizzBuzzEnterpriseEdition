// Generated from web/*.ts by scripts/build.ts. Do not edit.

// web/office-pest-anatomy.ts
var pestAnatomy = {
  cockroach: { reference: "German cockroach \xB7 Blattella germanica", body: "Flattened wing covers, spiny legs and long feelers", gait: "Alternating tripod scuttle", length: 2.1, width: 1.05, height: 0.43, stride: 1.8, legs: 6, antennae: 2, eyes: 2, palette: ["#775034", "#b7834c", "#3c281d"] },
  ant: { reference: "Pavement ant \xB7 Tetramorium immigrans", body: "Elbowed antennae, narrow waist and polished abdomen", gait: "Tripod runs and investigative stops", length: 2.5, width: 0.65, height: 0.52, stride: 1.8, legs: 6, antennae: 2, eyes: 2, palette: ["#523022", "#986448", "#281d18"] },
  "house-spider": { reference: "Giant house spider \xB7 Eratigena atrica group", body: "Eight tapered legs, pedipalps and patterned abdomen", gait: "Alternating tetrapod skitter and planted pivots", length: 1.8, width: 0.85, height: 0.67, stride: 2.5, legs: 8, antennae: 0, eyes: 8, palette: ["#66513f", "#a18a65", "#382b23"] },
  "house-centipede": { reference: "House centipede \xB7 Scutigera coleoptrata", body: "Thirty slender banded legs and long rear legs", gait: "Rapid traveling waves beneath a steady body", length: 3.5, width: 0.53, height: 0.68, stride: 2.1, legs: 30, antennae: 2, eyes: 2, palette: ["#b39557", "#d9c38c", "#5d4930"] },
  cricket: { reference: "House cricket \xB7 Acheta domesticus", body: "Folded jumping thighs, wings and long antennae", gait: "Walk, crouch, launch, flight and landing", length: 2.1, width: 0.8, height: 0.68, stride: 1.9, legs: 6, antennae: 2, eyes: 2, palette: ["#a4824e", "#d4b779", "#4a3824"] },
  silverfish: { reference: "Silverfish \xB7 Lepisma saccharina", body: "Tapered silver scales and three trailing filaments", gait: "Low darting steps with flexible trailing abdomen", length: 2.4, width: 0.9, height: 0.25, stride: 1.65, legs: 6, antennae: 2, eyes: 2, palette: ["#9aaeb4", "#d9e3e2", "#5c7078"] },
  earwig: { reference: "European earwig \xB7 Forficula auricularia", body: "Short wing covers, segmented abdomen and rear forceps", gait: "Brisk walking with occasional backward steps", length: 2.6, width: 0.65, height: 0.36, stride: 1.7, legs: 6, antennae: 2, eyes: 2, palette: ["#784831", "#b88651", "#39291f"] },
  woodlouse: { reference: "Common pillbug \xB7 Armadillidium vulgare", body: "Seven overlapping armor plates over fourteen legs", gait: "Rippling steps with a brief defensive curl", length: 2.1, width: 1.2, height: 0.6, stride: 1.1, legs: 14, antennae: 2, eyes: 2, palette: ["#606b68", "#9ca39a", "#333d39"] },
  "carpet-beetle": { reference: "Varied carpet beetle \xB7 Anthrenus verbasci", body: "Domed, mottled wing covers and clubbed antennae", gait: "Short deliberate steps and antenna checks", length: 1.6, width: 1.12, height: 0.65, stride: 1.15, legs: 6, antennae: 2, eyes: 2, palette: ["#574233", "#d8c393", "#251f1b"] },
  millipede: { reference: "White-legged snake millipede \xB7 Tachypodoiulus niger", body: "Dark cylindrical rings, paired pale legs and short antennae", gait: "Slow traveling footfall waves and following body rings", length: 4.1, width: 0.6, height: 0.42, stride: 0.95, legs: 150, antennae: 2, eyes: 2, palette: ["#403931", "#88796b", "#cbb790"] },
  weevil: { reference: "Rice weevil \xB7 Sitophilus oryzae", body: "Long rostrum, elbowed antennae and grooved wing covers", gait: "Measured steps and probing pauses", length: 1.7, width: 0.9, height: 0.57, stride: 1.25, legs: 6, antennae: 2, eyes: 2, palette: ["#66503b", "#a4794c", "#30271d"] },
  "stink-bug": { reference: "Brown marmorated stink bug \xB7 Halyomorpha halys", body: "Shield outline, triangular back plate and banded edges", gait: "Broad, deliberate six-legged shuffle", length: 1.9, width: 1.45, height: 0.46, stride: 1.5, legs: 6, antennae: 2, eyes: 2, palette: ["#776c4b", "#b7aa7d", "#403b2b"] }
};

// web/office-content.ts
var prop = (id, name, object, story, a, aa, b, bb) => ({ id, name, object, story, actions: [{ label: a, answer: aa }, { label: b, answer: bb }] });
var rooms = [
  { id: "reception", name: "Reception & Queue Formation", short: "Reception", subtitle: "Please take a number. Numbers must first take a number.", color: "#d7bf83", props: [
    prop("ticket-machine", "The ticket machine", "kiosk", "A brass plaque explains that the queue for tickets is ticketed. The machine is very proud of having eliminated uncertainty about where to wait.", "Request a ticket", "Your request has been placed in the queue for permission to join the queue. The estimated waiting time is one successful organizational transformation.", "Ask who is ahead of you", "The machine prints a blank ticket. Nobody is ahead of you. Nobody has seniority."),
    prop("authorized-shortcut", "Authorized shortcut", "door", "The arrow promises Reception in only one corridor. You are standing in Reception. The arrow is technically delivering exceptional value.", "Take the shortcut", "You arrive at Reception. A congratulatory notice welcomes you back from your successful cross-functional journey. Your departure and arrival have been recorded as two office visits.", "Suggest a shorter route", "The Committee for Reducing Corridors requests a longer corridor in which to discuss your suggestion."),
    prop("suggestion-shredder", "Your Voice Matters", "shredder", "The suggestion box sits directly on a shredder. A little green lamp indicates that stakeholder feedback is being processed in real time.", "Submit a suggestion", "The machine makes a thoughtful noise and produces twelve narrow action items. The company celebrates its most granular feedback to date.", "Ask for a receipt", "A receipt is printed, read aloud to the shredder, and processed. You are thanked for your commitment to a paperless feedback culture."),
    prop("visitor-badge", "Visitor identity desk", "badge", "A badge says VISITOR. Under it, in smaller type: A visitor is someone wearing a visitor badge. The definition has survived three independent audits.", "Request a permanent badge", "Your permanent badge says TEMPORARY PERMANENT VISITOR. It expires when permanence is redefined.", "Ask to leave", "Departure is available at any time through the visible Close office control. Reception is disappointed by this unusually humane policy.")
  ] },
  { id: "personnel", name: "First Ordinal Recruitment", short: "Recruitment", subtitle: "One vacancy. One candidate. Seven offices. Tremendous competition.", color: "#b7d0ba", props: [
    prop("portrait-of-one", "Employee of the Entire Sequence", "portrait", "A framed numeral 1 looks down upon an empty chair. Nobody can remember whether the portrait was taken before or after its induction.", "Congratulate One", "One thanks you for recognizing its individual contribution. It would also like to recognize itself as the team that made the contribution possible.", "Nominate Two", "Two has excellent potential but was not present at the beginning. The panel encourages it to apply for a later beginning."),
    prop("orientation-chair", "Orientation chair", "chair", "The chair has completed orientation six times. It understands the company better than anyone and is therefore ineligible for promotion.", "Offer the chair a promotion", "The chair declines a standing appointment. HR records a regrettable lack of flexibility.", "Ask where One sits", "One has been granted a flexible seating arrangement consisting of this one chair. The company calls this choice."),
    prop("welcome-cake", "The induction cake", "cake", "A cake reads WELCOME TO YOUR PROBATIONARY COMMENCEMENT. The slice marked 1 has its own probationary period.", "Request a slice", "Catering asks whether you intend to eat the slice or merely occupy it. Facilities has strong views about unauthorized occupancy.", "Read the ingredients", "Sugar, flour, and the unanimous confidence of seven independently appointed offices. May contain traces of ambition."),
    prop("headcount-chart", "Strategic headcount forecast", "chart", "A chart rises impressively from zero to one. The vertical axis begins at 0.999. The board has described the growth as unprecedented.", "Ask about recruitment costs", "The company recruited exactly one employee and established seven offices to support the appointment. HR describes the ratio as people-first.", "Set a stretch target", "The stretch target is 1.0. HR has already convened a working group to distinguish it from 1.")
  ] },
  { id: "procurement", name: "Glyph Procurement & Receiving", short: "Procurement", subtitle: "The second z is a separate commercial obligation.", color: "#e0b19c", props: [
    prop("second-z", "The second z", "crate", "Two identical crates contain two different contractual obligations. The second z insists that similarity is not consent to unpaid overtime.", "Ask to reuse the first z", "Receiving refuses. The first z is already at work. Asking it to appear twice would constitute an undocumented secondment.", "Offer the second z a title", "The z accepts Senior Terminal Consonant. The other z immediately requests a parity review."),
    prop("approved-forklift", "The requisition forklift", "forklift", "A tiny forklift is licensed to carry one letter. It has been waiting all morning for written confirmation that F is not two letters standing on each other.", "Load a capital B", "The forklift requests a structural drawing showing whether the two bulges are independent business units.", "Ask about lowercase stock", "Lowercase inventory is competitively priced and entirely inadmissible. Procurement calls this a strong supplier relationship."),
    prop("purchase-order", "Eight positions, eight promises", "papers", "An enormous purchase order itemizes F, i, z, z, B, u, z, z. Each z has initialed its own row, creating an exciting new legibility problem.", "Consolidate the line items", "Four z requisitions are merged into one requisition to request four separate z requisitions. Procurement reports a 75% reduction in top-level complexity.", "Request expedited shipping", "Your letters arrive in alphabetical order. Assembly requests that they return through the approved entrance."),
    prop("supplier-phone", "The inexhaustible supplier", "phone", "A telephone connects to an inexhaustible fictional supplier. Its hold message says that your character is very important to us.", "Ask when z will arrive", "The supplier says z is last on its list, then clarifies that the list is alphabetical and delivery is immediate.", "Request a supplier review", "The supplier awards Procurement five stars for ordering the same five things forever. Both parties describe this as a diversified portfolio.")
  ] },
  { id: "premises", name: "Vacant String Estate Agency", short: "Premises", subtitle: "Certified nothing. Ready for immediate numerical occupation.", color: "#b4c9d9", props: [
    prop("invisible-tenant", "The invisible tenant", "room", "An apparently empty miniature room contains a tiny sign reading SITTING TENANT. This is fictional tour scenery; an actual discovered character is identified in the evidence panel.", "Knock politely", "A non-breaking space says it cannot leave because it has made a binding commitment to remain attached to the premises.", "Request an inspection", "The sign produces a tenancy agreement whose signature is a blank space. Legal considers the execution flawless."),
    prop("bel-doorbell", "The confiscated BEL", "bell", "A brass bell is labeled BEL, NOT A PERSONALITY TRAIT. The inspector keeps it in a soundproof evidence cabinet.", "Ring the bell", "The cabinet displays DING. An internal memo apologizes for the unauthorized appearance of a word outside the numerical production system.", "Ask why it was evicted", "The bell was found occupying an empty string and repeatedly announcing that nobody was there."),
    prop("vertical-staircase", "The vertical tab staircase", "stairs", "A staircase goes up exactly one decorative step and immediately comes back down. The sign calls it an executive development pathway.", "Take the development pathway", "You return with exactly the same elevation and a certificate of increased potential.", "Ask for a horizontal tab", "The horizontal tab has requested a transfer to Workplace Spacing. Both departments have become considerably wider."),
    prop("vacancy-certificate", "Certificate of nothing", "frame", "A large frame contains no picture. It is the most comprehensively documented object in the room.", "Inspect the frame", "The frame is occupied by its vacancy certificate. Facilities has opened an incident concerning the certificate\u2019s effect on vacancy.", "Move in", "This is a tour display. Actual numerical occupants obtain real request-bound leases through the production offices. The miniature landlord nevertheless asks for three references.")
  ] },
  { id: "notary", name: "Independent Proclamation Notary", short: "Notary", subtitle: "Trust, but convene a separate office to inspect the trust.", color: "#c3bad6", props: [
    prop("rubber-stamp", "The approval stamp", "stamp", "The stamp reads APPROVED. A smaller stamp reads APPROVED FOR APPROVAL. The second stamp is waiting for the first to become available.", "Stamp the approval", "A third stamp appears: ACKNOWLEDGED. It declines to express an opinion on the first two stamps.", "Ask for a digital signature", "The stamp is photographed at extremely high resolution. Digital transformation is declared complete."),
    prop("magnifying-glass", "The independent lens", "lens", "A magnifying glass sits under a second magnifying glass. The second has been appointed to ensure that the first is not making things up.", "Look more closely", "The company becomes larger while its purpose remains exactly the same. Strategy considers this a successful growth intervention.", "Ask who inspects the second lens", "The inspector points to the perfectly visible lens directory. The tour mercifully declines to generate an infinite number of lenses."),
    prop("capitalization-court", "The capitalization bench", "papers", "A capital F and a lowercase f sit at opposite ends of a desk. The lowercase f has brought excellent references and the wrong identity.", "Hear the lowercase appeal", "The bench recognizes the applicant\u2019s potential while declining to recognize it as Fizz.", "Approve BuzzFizz", "Both words have arrived, but the independent witness notices that they are standing in the wrong order. Communications blames a matrix reporting structure."),
    prop("notary-plant", "Independent botanical witness", "plant", "A plant has been placed beside the desk to make scrutiny feel more welcoming. It has received no instructions and is therefore the most independent thing in the room.", "Ask for its opinion", "The plant offers a new leaf. The bench records this as constructive feedback.", "Request more transparency", "The pot is replaced by an identical pot containing a policy on transparency. The plant\u2019s roots remain undisclosed.")
  ] },
  { id: "memory", name: "Institutional Memory Archives", short: "Memory", subtitle: "We remember everything except why.", color: "#c4c5a0", props: [
    prop("forgotten-shelf", "The forgotten shelf", "shelves", "Rows of files are impeccably indexed under THINGS WE WILL CERTAINLY REMEMBER. A sticky note asks whose files these are.", "Ask whether we met before", "The archive finds a perfect record of our previous meeting and asks you to introduce yourself for continuity purposes.", "Find the filing policy", "The policy is filed under FINDING THE FILING POLICY. Access requires familiarity with the filing policy."),
    prop("memory-ladder", "The career ladder", "stairs", "A ladder reaches a shelf labeled LOW-HANGING FRUIT. A second sign says the ladder is reserved for senior stakeholders.", "Climb the career ladder", "At the top is a memorandum congratulating you on the climb and inviting you to support someone else\u2019s ladder.", "Ask what is on the bottom shelf", "The bottom shelf contains strategic priorities. They have been placed there to ensure that everyone can step over them."),
    prop("reuse-court", "The Non-Performance Award", "trophy", "A trophy celebrates work that was correctly not done again. Its maker has produced an identical second trophy pending review.", "Congratulate the archive", "The archive recalls your congratulations from an earlier engagement and returns a certified copy of its thanks.", "Demand fresh work", "The archive asks why. It records your answer, in case someone asks the same question again."),
    prop("expiry-clock", "The relevance clock", "clock", "A clock has two hands: CURRENT and FORMERLY CURRENT. Their disagreement is described as a healthy succession pipeline.", "Ask what time it is", "It is the right time to revisit our assumptions. The clock declines to give a more operational answer.", "Request permanent relevance", "Your request will remain permanently relevant until the applicable expiry policy changes.")
  ] },
  { id: "publication", name: "Official Publication & Distribution", short: "Publication", subtitle: "Please remain calm. A complete line is about to happen.", color: "#9fc9c2", props: [
    prop("serious-printer", "The very serious printer", "printer", "A printer waits beneath a banner reading EVERY LINE A MILESTONE. It has never experienced a normal day.", "Print a test page", "The test page says TEST PAGE. A committee is astonished by the precision of the deliverable.", "Ask why it is so large", "The printer accommodates both the numerical output and the organization\u2019s expectations of itself."),
    prop("paper-airport", "The paper departure lounge", "papers", "A single sheet waits at a miniature departure gate. Its destination is THE USER. It has arrived three hours early.", "Announce boarding", "The sheet is asked to prove that it is the same sheet whose boarding was announced. Boarding pauses for document reconciliation.", "Request priority boarding", "Priority boarding gives the sheet permission to wait in a smaller, more exclusive queue."),
    prop("output-conveyor", "The complete-line conveyor", "conveyor", "A conveyor carries perfectly ordinary sheets with extraordinary confidence. A sign warns that fragments must travel together.", "Separate the fragments", "The belt refuses to stage a family separation. Fizz and its line ending continue under joint custody.", "Accelerate the conveyor", "The conveyor writes URGENT on the same delivery schedule. Operations calls this an escalation path."),
    prop("celebration-budget", "Strategic confetti reserve", "confetti", "A small jar contains a single paper triangle. The celebration budget has been optimized for shareholder confidence.", "Release the confetti", "The triangle moves ceremonially to the other side of the jar. Leadership thanks everyone for making the moment possible.", "Request a larger celebration", "The company authorizes a larger jar. The triangle is encouraged to grow into its expanded responsibilities.")
  ] },
  { id: "executive", name: "Executive Alignment & Exemptions", short: "Executive", subtitle: "The organization has never been more organized around organizing.", color: "#c9b48c", props: [
    prop("open-door", "Open Door Policy", "door", "A closed door carries an OPEN DOOR POLICY poster. Behind it is another closed door, demonstrating depth of commitment.", "Open the door", "The second door welcomes you to a more senior level of openness. It has requested that you knock through the appropriate channels.", "Ask to speak directly", "Direct communication is available by scheduling a conversation with the office that schedules direct communication."),
    prop("work-life-plant", "Work\u2013Life Balance", "plant", "A plant labeled WORK\u2013LIFE BALANCE leans toward the exit. It has submitted a flexible growing request.", "Water the plant", "The plant receives a resilience webinar. It would still quite like water.", "Approve flexible growing", "The plant may lean toward any window, provided it remains facing its desk during core hours."),
    prop("strategy-whiteboard", "The strategy whiteboard", "chart", "The board contains one enormous circle labeled ALIGNMENT. Around it is a second circle labeled ALIGNMENT ON ALIGNMENT.", "Request a concrete action", "A third circle is drawn. It is labeled ACTION ORIENTATION. The meeting declares itself outcome-focused.", "Erase a circle", "The company forms a task force to understand the emerging alignment gap."),
    prop("exit-strategy", "The Exit Strategy", "badge", "An exquisitely framed EXIT STRATEGY points toward a stationery cupboard. The actual Close office control remains available to every visitor.", "Inspect the strategy", "The cupboard contains several ways forward, all of them folders. The company celebrates a diversified exit portfolio.", "Leave a final thought", "Thank you for your time and attention. Your continued ability to leave has been approved as an exceptional stakeholder benefit.")
  ] }
];

// web/office-layout.ts
var layoutVersion = "estate-v1";
var partitionStyles = [
  { id: "hearts", name: "Giant pink hearts", claim: "Psychological Safety Infrastructure", placard: "PSYCHOLOGICAL SAFETY" },
  { id: "bars", name: "Jail bars", claim: "Employee Autonomy Framework", placard: "EMPLOYEE AUTONOMY" },
  { id: "picket", name: "White picket fences", claim: "Boundaryless Collaboration", placard: "BOUNDARYLESS COLLABORATION" },
  { id: "cheese", name: "Giant cheese panels", claim: "A More Porous Organization", placard: "POROUS ORGANIZATION" },
  { id: "blinds", name: "Venetian blinds", claim: "Radical Transparency", placard: "RADICAL TRANSPARENCY" },
  { id: "tape", name: "Tangled red tape", claim: "Frictionless Delivery", placard: "FRICTIONLESS DELIVERY" },
  { id: "hedges", name: "Tall hedges", claim: "Organic Growth", placard: "ORGANIC GROWTH" },
  { id: "cardboard", name: "Cardboard fortifications", claim: "Permanent Interim Arrangements", placard: "PERMANENT INTERIM" },
  { id: "cabinets", name: "Filing cabinets", claim: "Open Access to Information", placard: "OPEN ACCESS" },
  { id: "bubbles", name: "Bubble-wrap panels", claim: "Organizational Resilience", placard: "RESILIENCE" },
  { id: "dominoes", name: "Oversized dominoes", claim: "Independent Risk Containment", placard: "RISK CONTAINMENT" },
  { id: "waffles", name: "Waffle grids", claim: "Matrix Management", placard: "MATRIX MANAGEMENT" }
];
var width = 7.2;
var depth = 6.8;
var hash = (value) => {
  let n = 2166136261;
  for (const c of value) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return n >>> 0;
};
function random(seed) {
  let n = hash(seed);
  return () => {
    n += 1831565813;
    let t = n;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function shuffle(values, rng) {
  const out = [...values];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
var rounded = (n) => Math.round(n * 1e6) / 1e6;
var slotPosition = (slot, rows, columns) => ({ x: rounded((slot % columns - (columns - 1) / 2) * width), y: 0, z: rounded((Math.floor(slot / columns) - (rows - 1) / 2) * depth) });
var slotAddress = (slot, columns) => String.fromCharCode(65 + slot % columns) + (Math.floor(slot / columns) + 1);
function generate(seed, edition, rows, columns) {
  if (!/^[a-f0-9]{32}$/.test(seed) || !Number.isSafeInteger(edition) || edition < 0 || edition > 1e6) throw new Error("Facilities received an unfamiliar estate charter.");
  const rng = random(seed + ":" + edition), slots = Array.from({ length: rows * columns }, (_, i) => i), amenitySlot = rows === 3 ? Math.floor(rng() * 9) : -1;
  const available = slots.filter((i) => i !== amenitySlot), order = edition === 0 ? rooms.map((r) => r.id) : shuffle(rooms.map((r) => r.id), rng);
  const palette = shuffle([...partitionStyles.map((s) => s.id)], rng);
  if (edition === 1) {
    palette.splice(palette.indexOf("hearts"), 1);
    palette.splice(palette.indexOf("bars"), 1);
    palette.unshift("hearts", "bars");
  }
  const placements = order.map((room, i) => {
    const slot = available[i], row = Math.floor(slot / columns);
    return Object.freeze({ room, slot, address: slotAddress(slot, columns), position: Object.freeze(slotPosition(slot, rows, columns)), yaw: edition === 0 ? 0 : row === rows - 1 ? Math.PI : 0, partition: edition === 0 ? "classic" : palette[i] });
  });
  const amenity = amenitySlot < 0 ? void 0 : Object.freeze({ slot: amenitySlot, address: slotAddress(amenitySlot, columns), kind: rng() < 0.5 ? "atrium" : "breakroom", position: Object.freeze(slotPosition(amenitySlot, rows, columns)) });
  return Object.freeze({ version: layoutVersion, seed, edition, rows, columns, placements: Object.freeze(placements), amenity, bounds: Object.freeze({ minX: -columns * width / 2, maxX: columns * width / 2, minZ: -rows * depth / 2, maxZ: rows * depth / 2 }) });
}
var rowEstate = { create: (s, e) => generate(s, e, 2, 4) };
var squareEstate = { create: (s, e) => generate(s, e, 3, 3) };
function estate(seed, edition) {
  return (edition % 2 ? squareEstate : rowEstate).create(seed, edition);
}
var foundingEstate = estate("00000000000000000000000000000000", 0);

// web/office-partition-model.ts
function partitionParts(style, width2) {
  if (!Number.isFinite(width2) || width2 < 1 || width2 > 6) throw new Error("A partition requires a comprehensible width.");
  const parts = [], add = (shape, color, size, position, angle = 0) => parts.push({ shape, color, size, position, angle });
  const box = (color, w, h, d, x, y, z = 0, angle = 0) => add("box", color, [w, h, d], [x, y, z], angle);
  const spread = (spacing, callback) => {
    const count = Math.max(1, Math.floor(width2 / spacing));
    for (let i = 0; i < count; i++) callback((i - (count - 1) / 2) * (width2 / count), i);
  };
  if (style === "hearts") {
    spread(1.7, (x) => {
      add("heart", "pink", [Math.min(1.65, width2 - 0.12), 1.8, 0.14], [x, 1.12, 0]);
      box("brass", 0.07, 0.8, 0.07, x, 0.4);
    });
  }
  if (style === "bars") {
    spread(0.25, (x) => add("cylinder", "steel", [0.065, 1.85, 0.065], [x, 0.95, 0]));
    for (const y of [0.15, 1.8]) box("black", width2, 0.09, 0.1, 0, y);
  }
  if (style === "picket") {
    spread(0.26, (x) => {
      box("white", 0.16, 1.05, 0.1, x, 0.55);
      add("cone", "white", [0.2, 0.18, 0.14], [x, 1.165, 0]);
    });
    for (const y of [0.3, 0.82]) box("white", width2, 0.09, 0.08, 0, y, 0.07);
  }
  if (style === "cheese") {
    const count = Math.max(1, Math.floor(width2 / 1.5));
    for (let i = 0; i < count; i++) add("cheese", "yellow", [width2 / count - 0.035, 1.8, 0.18], [(i - (count - 1) / 2) * (width2 / count), 1, 0]);
  }
  if (style === "blinds") {
    for (let i = 0; i < 9; i++) box("wood", width2, 0.13, 0.16, 0, 0.25 + i * 0.19, 0, 0.06);
    for (const x of [-width2 * 0.3, width2 * 0.3]) box("white", 0.025, 1.9, 0.025, x, 1, 0.1);
  }
  if (style === "tape") {
    for (const x of [-width2 / 2 + 0.08, width2 / 2 - 0.08]) add("cylinder", "brass", [0.07, 1.8, 0.07], [x, 0.9, 0]);
    const length = Math.hypot(width2 - 0.16, 0.8), angle = Math.atan2(0.8, width2 - 0.16);
    for (const y of [0.65, 1.1]) for (const sign of [-1, 1]) box("red", length, 0.075, 0.045, 0, y, sign * 0.03, sign * angle);
  }
  if (style === "hedges") {
    box("green", width2, 1.35, 0.22, 0, 0.76);
    spread(0.5, (x) => add("sphere", "green", [0.55, 0.6, 0.34], [x, 1.48, 0]));
    box("wood", width2, 0.16, 0.32, 0, 0.15);
  }
  if (style === "cardboard") {
    spread(0.8, (x, i) => {
      for (let row = 0; row < 2; row++) {
        box("cardboard", width2 / Math.max(1, Math.floor(width2 / 0.8)) - 0.04, 0.73, 0.24, x, 0.43 + row * 0.76);
        box("white", 0.08, 0.69, 0.025, x, 0.43 + row * 0.76, -0.135);
      }
      box("wood", 0.35, 0.035, 0.03, x, 0.7, -0.15, i % 2 ? 0.08 : -0.08);
    });
  }
  if (style === "cabinets") {
    spread(0.85, (x) => {
      box("steel", 0.7, 1.8, 0.25, x, 0.94);
      for (let i = 0; i < 4; i++) {
        box("black", 0.63, 0.025, 0.03, x, 0.35 + i * 0.4, -0.14);
        box("brass", 0.17, 0.04, 0.065, x, 0.45 + i * 0.4, -0.18);
      }
    });
  }
  if (style === "bubbles") {
    for (let y = 0; y < 4; y++) spread(0.38, (x) => add("sphere", "bubble", [0.33, 0.33, 0.2], [x, 0.35 + y * 0.38, 0]));
    for (const y of [0.15, 1.7]) box("white", width2, 0.045, 0.05, 0, y, 0.06);
  }
  if (style === "dominoes") {
    spread(0.9, (x, i) => {
      box("white", 0.72, 1.8, 0.18, x, 0.95);
      box("black", 0.63, 0.035, 0.025, x, 0.95, -0.105);
      for (const y of [0.4, 0.65, 1.25, 1.5]) for (const dx of [-0.17, 0.17]) add("sphere", "black", [0.08, 0.08, 0.035], [x + dx, y, -0.11]);
      if (i % 2 === 0) add("sphere", "black", [0.08, 0.08, 0.035], [x, 1.1, -0.11]);
    });
  }
  if (style === "waffles") {
    spread(0.3, (x) => box("waffle", 0.11, 1.75, 0.17, x, 0.95));
    for (let i = 0; i < 6; i++) box("waffle", width2, 0.11, 0.17, 0, 0.2 + i * 0.3);
  }
  return parts;
}
var strategy = (style) => ({ parts: (width2) => partitionParts(style, width2) });
var partitionStrategies = { hearts: strategy("hearts"), bars: strategy("bars"), picket: strategy("picket"), cheese: strategy("cheese"), blinds: strategy("blinds"), tape: strategy("tape"), hedges: strategy("hedges"), cardboard: strategy("cardboard"), cabinets: strategy("cabinets"), bubbles: strategy("bubbles"), dominoes: strategy("dominoes"), waffles: strategy("waffles") };

// web/office-putting-geometry.ts
var deskLegPositions = [-0.95, 0.95].flatMap((x) => [-0.38, 0.38].map((z) => ({ x: x * 0.76, z })));

// web/office-custodial-model.ts
var pestCatalog = [
  { id: "cockroach", name: "Cockroach", color: "#69412b", legs: 6, size: 0.12, tier: "agile", motion: "wall" },
  { id: "ant", name: "Ant", color: "#8e3628", legs: 6, size: 0.07, tier: "standard", motion: "corners" },
  { id: "house-spider", name: "House spider", color: "#49334f", legs: 8, size: 0.11, tier: "agile", motion: "sideways" },
  { id: "house-centipede", name: "House centipede", color: "#a87938", legs: 30, size: 0.13, tier: "expert", motion: "bursts" },
  { id: "cricket", name: "Cricket", color: "#47713c", legs: 6, size: 0.11, tier: "expert", motion: "hops" },
  { id: "silverfish", name: "Silverfish", color: "#71939f", legs: 6, size: 0.1, tier: "agile", motion: "curves" },
  { id: "earwig", name: "Earwig", color: "#704e35", legs: 6, size: 0.1, tier: "standard", motion: "reverse" },
  { id: "woodlouse", name: "Woodlouse", color: "#65777e", legs: 14, size: 0.09, tier: "standard", motion: "curl" },
  { id: "carpet-beetle", name: "Carpet beetle", color: "#ad7047", legs: 6, size: 0.08, tier: "standard", motion: "arcs" },
  { id: "millipede", name: "Millipede", color: "#8a5341", legs: 150, size: 0.13, tier: "standard", motion: "winding" },
  { id: "weevil", name: "Weevil", color: "#94834e", legs: 6, size: 0.08, tier: "standard", motion: "stutter" },
  { id: "stink-bug", name: "Stink bug", color: "#678047", legs: 6, size: 0.1, tier: "agile", motion: "shuffle" }
];

// web/office-pest-achievements.ts
var titles = { cockroach: "Cockroach Offboarding", ant: "Antitrust Division", "house-spider": "Web Services Terminated", "house-centipede": "Headcount Reduction", cricket: "Silence Compliance", silverfish: "Archive Protection", earwig: "Listening Device Confiscated", woodlouse: "Pillbug Reassignment", "carpet-beetle": "Textile Audit Closed", millipede: "Thousand-Step Exit", weevil: "The Weevil Has Left the Building", "stink-bug": "Odor Complaint Resolved" };
var pestBadgeId = (species) => "pest-" + species;
var pestBadgeRules = [...pestCatalog.map((p) => ({ id: pestBadgeId(p.id), title: titles[p.id], counter: "pest:" + p.id, target: "1", repeat: false, description: "Capture a " + p.name.toLowerCase() + " while driving the Roomba. Practice counts. Recognition only." })), { id: "pestTen", title: "Tenured Exterminator", counter: "pestTen", target: "1", repeat: false, description: "Capture at least ten pests in one Roomba drive. Practice counts. Recognition only." }];
function pestBadgeArt(species) {
  const p = pestCatalog.find((p2) => p2.id === species), long = p.legs > 8, segments = long ? 6 : species === "ant" ? 3 : 2;
  const body = Array.from({ length: segments }, (_, i) => `<ellipse cx="32" cy="${20 + i * (long ? 4 : 10)}" rx="${long ? 5 : 8}" ry="${long ? 5 : 8}"/>`).join("");
  const legs = Array.from({ length: Math.min(7, p.legs / 2) }, (_, i) => {
    const y = 21 + i * (long ? 3 : 8);
    return `<path d="M26 ${y}l-9 -4-5 5m26-1 9-4 5 5"/>`;
  }).join("");
  const details = { cockroach: '<path d="M27 26l5 15 5-15M32 23v19"/>', ant: '<path d="M25 30h14"/>', "house-spider": '<circle cx="29" cy="19" r="1"/><circle cx="35" cy="19" r="1"/>', "house-centipede": '<path d="m27 43-6 5m16-5 6 5"/>', cricket: '<path d="m25 30-9 12 8 5m15-17 9 12-8 5"/>', silverfish: '<path d="M32 39v12m-4-13-6 12m14-12 6 12"/>', earwig: '<path d="M27 37c-9 13 5 15 3 7m7-7c9 13-5 15-3 7"/>', woodlouse: '<path d="M24 27h16m-16 5h16m-14 5h12"/>', "carpet-beetle": '<circle cx="28" cy="28" r="2"/><circle cx="36" cy="32" r="2"/><circle cx="29" cy="36" r="2"/>', millipede: '<path d="M29 22h6m-6 4h6m-6 4h6m-6 4h6m-6 4h6m-6 4h6"/>', weevil: '<path d="M32 14V5m-3 3h6"/>', "stink-bug": '<path d="m23 25 9-5 9 5-3 13-6 6-6-6z"/>' };
  return '<circle cx="32" cy="32" r="29"/>' + body + legs + (species !== "house-spider" ? '<path d="M29 15l-7-7m13 7 7-7"/>' : "") + details[species] + '<path d="m23 53 6 5 13-12"/>';
}
var pestBadgeArtwork = Object.fromEntries(pestCatalog.map((p) => [pestBadgeId(p.id), pestBadgeArt(p.id)]));
pestBadgeArtwork.pestTen = '<path d="M13 8h38v25c0 25-38 25-38 0zM13 15H5v12c0 7 6 10 11 10m35-22h8v12c0 7-6 10-11 10M24 57h16M32 48v9M22 19v20m13-20h9v20h-9z"/>';

// web/release-assets.ts
var scope = new URL("../", import.meta.url).href;
var releaseAsset = (path) => new URL((typeof RELEASE_ASSET_DIRECTORY === "string" ? RELEASE_ASSET_DIRECTORY : "assets/") + path, scope);

// web/pest-specimens.ts
var byId = (id) => document.getElementById(id);
var canvas = byId("pest-canvas");
var renderer;
var selected = "house-spider";
var playing = true;
var loading = false;
canvas.dataset.module = import.meta.url;
var visible = () => !document.hidden && document.body.dataset.sitePage === "pest-specimens";
function description() {
  const a = pestAnatomy[selected];
  byId("pest-description").textContent = a.body + ". " + a.gait + ".";
  byId("pest-reference").textContent = a.reference + " \xB7 " + a.legs + " legs";
  for (const b of byId("pest-species").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.species === selected));
}
for (const p of pestCatalog) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.species = p.id;
  button.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">' + pestBadgeArt(p.id) + "</svg><span>" + p.name + "</span>";
  button.addEventListener("click", () => {
    selected = p.id;
    renderer?.species(selected);
    description();
  });
  byId("pest-species").append(button);
}
function options() {
  renderer?.species(selected);
  renderer?.play(playing);
  renderer?.speed(Number(byId("pest-speed").value));
  renderer?.camera(byId("pest-camera").value);
  renderer?.motion(byId("pest-motion").value);
}
async function open() {
  if (loading || renderer || !visible()) return;
  loading = true;
  byId("pest-loading").hidden = false;
  byId("pest-retry").hidden = true;
  try {
    const pack = await import(releaseAsset("office-world.js").href);
    if (!visible()) return;
    renderer = pack.createPestSpecimen(canvas, () => {
      byId("pest-loading").hidden = true;
    });
    options();
  } catch {
    renderer?.dispose();
    renderer = void 0;
    byId("pest-loading").textContent = "The graphics display is unavailable. Select a specimen to read its anatomy and movement description.";
    byId("pest-retry").hidden = false;
  } finally {
    loading = false;
  }
}
byId("pest-play").addEventListener("click", () => {
  playing = !playing;
  byId("pest-play").textContent = playing ? "Pause" : "Play";
  byId("pest-play").setAttribute("aria-pressed", String(!playing));
  renderer?.play(playing);
});
for (const id of ["pest-speed", "pest-camera", "pest-motion"]) byId(id).addEventListener("change", () => {
  if (id === "pest-speed") renderer?.speed(Number(byId(id).value));
  else if (id === "pest-camera") renderer?.camera(byId(id).value);
  else renderer?.motion(byId(id).value);
});
byId("pest-retry").addEventListener("click", () => {
  const fresh = canvas.cloneNode(false);
  canvas.replaceWith(fresh);
  canvas = fresh;
  void open();
});
var activity = () => {
  if (!visible()) {
    renderer?.dispose();
    renderer = void 0;
    const fresh = canvas.cloneNode(false);
    fresh.removeAttribute("data-rendered");
    canvas.replaceWith(fresh);
    canvas = fresh;
  } else void open();
};
for (const event of ["visibilitychange", "site-page-change", "site-page-ready"]) document.addEventListener(event, activity);
new ResizeObserver(() => renderer?.resize()).observe(byId("pest-species"));
addEventListener("resize", () => renderer?.resize());
addEventListener("pagehide", () => {
  renderer?.dispose();
  renderer = void 0;
});
var inspectSpecimen = () => renderer?.inspect();
description();
void open();
export {
  inspectSpecimen
};
