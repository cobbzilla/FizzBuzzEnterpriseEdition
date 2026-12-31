// Generated from web/*.ts by scripts/build.ts. Do not edit.

// web/sound-traction-catalog.ts
var tractionSoundDefinitions = [
  ["traction-pad-lower", "traction", "Buffing attachment: small mechanical latch and cloth contact", "wood", 0.36],
  ["traction-pad-lift", "traction", "Buffing attachment: latch release and light lift", "wood", 0.3],
  ["traction-polisher-loop", "traction", "Quiet real vacuum motor with textured cloth buffing Foley", "wheels", 2],
  ["traction-wheel-glide-01", "traction", "Short rubber-like friction from a chair on tile", "wheels", 0.4],
  ["traction-wheel-glide-02", "traction", "A separate brief tile friction contact", "wheels", 0.46],
  ["traction-wheel-grip-return", "traction", "Softened caster contact as wheel grip returns", "wheels", 0.23],
  ["traction-shoe-skid-01", "traction", "Cloth scuff and wooden foot contact", "wood", 0.38],
  ["traction-shoe-skid-02", "traction", "A different physical scuff and lighter foot contact", "wood", 0.41],
  ["traction-cat-paw-scrabble-01", "traction", "Uneven tiny physical claw-like taps, comic paw Foley", "wood", 0.4],
  ["traction-cat-paw-scrabble-02", "traction", "A second uneven paw-scrabble performance", "wood", 0.43],
  ["traction-golf-slick-roll", "traction", "Single hard ball rolling freely on wood", "wheels", 0.62]
];

// web/sound-feline-catalog.ts
var felineSoundDefinitions = [
  ["tablet-fired-loop", "feline", "User-created firing announcement; repeats until dismissal is acknowledged", "wood", 8.342833333333333],
  ["cat-gentle-01", "feline", "Cat greeting: short natural meow", "wood", 1.35],
  ["cat-gentle-02", "feline", "Azul the orange cat says hello", "wood", 0.99],
  ["cat-gentle-03", "feline", "A curious, chirping cat call", "wood", 1.1],
  ["cat-gentle-04", "feline", "A second playful cat greeting", "wood", 1.1],
  ["cat-aggressive-01", "feline", "First recorded growling meow", "wood", 2.1],
  ["cat-aggressive-02", "feline", "Second recorded feline complaint", "wood", 1.9],
  ["cat-aggressive-03", "feline", "Third recorded indignant cat call", "wood", 1.5],
  ["cat-aggressive-04", "feline", "Fourth recorded growling objection", "wood", 2.1],
  ["cat-aggressive-05", "feline", "Comic feline protest, performed by a human", "wood", 1.49],
  ["cat-defecate-01", "feline", "Unscheduled deposit: soft muddy plop and paw shuffle", "wood", 1.6],
  ["cat-defecate-02", "feline", "Unscheduled deposit: two wet mud contacts", "wood", 1.6],
  ["cat-defecate-03", "feline", "Unscheduled deposit: short squelch and low thump", "wood", 1.6],
  ["cat-defecate-04", "feline", "Unscheduled deposit: longer wet plop", "wood", 1.6],
  ["cat-hairball-01", "feline", "Hairball Foley: first performed cough and soft landing", "wood", 1.8],
  ["cat-hairball-02", "feline", "Hairball Foley: two small hacks and a flop", "wood", 1.8],
  ["cat-hairball-03", "feline", "Hairball Foley: a rougher cough and landing", "wood", 1.8],
  ["cat-hairball-04", "feline", "Hairball Foley: rapid coughs and a soft drop", "wood", 1.8],
  ["cat-purr-loop", "feline", "Quiet, naturally recorded cat purring", "wood", 2],
  ["cat-paw-ball", "feline", "Soft physical ball tap under a paw", "wood", 0.3],
  ["cat-hop", "feline", "Light soft landing", "wood", 0.32],
  ["cat-scamper", "feline", "Quick recorded cloth footfalls", "wood", 0.85],
  ["cat-pest-play", "feline", "Small taps and dry paper flicks", "wood", 0.45],
  ["cat-pest-eat", "feline", "Recorded mouth click and a tiny paper crunch", "wood", 0.6],
  ["spray-trigger", "feline", "Actual spray bottle trigger click", "wood", 0.16],
  ["spray-water", "feline", "Actual water mist from a spray bottle", "wood", 0.55],
  ["roomba-defecation-clean", "feline", "Wet pickup with a real vacuum motor underneath", "wood", 0.7],
  ["roomba-hairball-clean", "feline", "Dry fiber pickup and vacuum motor", "wood", 0.65]
];

// web/sound-putting-catalog.ts
var puttingSoundDefinitions = [
  ["golf-putt-soft", "putting", "Light contact from an actual golf-club recording", "wood", 0.24],
  ["golf-putt-firm", "putting", "Firm recorded golf-club contact", "wood", 0.32],
  ["golf-roll-felt-loop", "putting", "A real rolling ball, filtered and quieted for felt Foley", "wheels", 1.2],
  ["golf-roll-wood-loop", "putting", "A single marble rolling on a wooden floor", "wheels", 1.4],
  ["golf-impact-wood", "putting", "Hard ball contact and a wooden end-stop", "wood", 0.24],
  ["golf-impact-metal", "putting", "Hard contact with a short glass resonance as metal Foley", "wood", 0.34],
  ["golf-impact-rubber", "putting", "Softened golf contact and a cork tock", "wood", 0.25],
  ["golf-sand-settle", "putting", "A short recorded cloth contact used as sand Foley", "paper", 0.32],
  ["golf-cup-drop", "putting", "An actual golf ball dropping into the cup", "wood", 0.85],
  ["golf-ball-return", "putting", "A wooden mechanism and returned ball clunk", "wood", 0.48],
  ["golf-applause", "putting", "A small group of deliberately uncomfortable claps", "wood", 1.8],
  ["golf-impact-chair-caster", "putting", "Recorded chair caster and ball contact", "wood", 0.35],
  ["golf-impact-shoe", "putting", "Cloth scuff and a soft ball tap", "wood", 0.3],
  ["golf-roomba-ball-ingestion", "putting", "Hard ball clatter, toy-bin rattle and real Roomba motor", "wood", 0.95],
  ["golf-hole-in-none", "putting", "A recorded spring twang and two sheepish claps", "wood", 1.25]
];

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
function generate(seed, edition2, rows, columns) {
  if (!/^[a-f0-9]{32}$/.test(seed) || !Number.isSafeInteger(edition2) || edition2 < 0 || edition2 > 1e6) throw new Error("Facilities received an unfamiliar estate charter.");
  const rng = random(seed + ":" + edition2), slots = Array.from({ length: rows * columns }, (_, i) => i), amenitySlot = rows === 3 ? Math.floor(rng() * 9) : -1;
  const available = slots.filter((i) => i !== amenitySlot), order = edition2 === 0 ? rooms.map((r) => r.id) : shuffle(rooms.map((r) => r.id), rng);
  const palette = shuffle([...partitionStyles.map((s) => s.id)], rng);
  if (edition2 === 1) {
    palette.splice(palette.indexOf("hearts"), 1);
    palette.splice(palette.indexOf("bars"), 1);
    palette.unshift("hearts", "bars");
  }
  const placements = order.map((room, i) => {
    const slot = available[i], row = Math.floor(slot / columns);
    return Object.freeze({ room, slot, address: slotAddress(slot, columns), position: Object.freeze(slotPosition(slot, rows, columns)), yaw: edition2 === 0 ? 0 : row === rows - 1 ? Math.PI : 0, partition: edition2 === 0 ? "classic" : palette[i] });
  });
  const amenity = amenitySlot < 0 ? void 0 : Object.freeze({ slot: amenitySlot, address: slotAddress(amenitySlot, columns), kind: rng() < 0.5 ? "atrium" : "breakroom", position: Object.freeze(slotPosition(amenitySlot, rows, columns)) });
  return Object.freeze({ version: layoutVersion, seed, edition: edition2, rows, columns, placements: Object.freeze(placements), amenity, bounds: Object.freeze({ minX: -columns * width / 2, maxX: columns * width / 2, minZ: -rows * depth / 2, maxZ: rows * depth / 2 }) });
}
var rowEstate = { create: (s, e) => generate(s, e, 2, 4) };
var squareEstate = { create: (s, e) => generate(s, e, 3, 3) };
function estate(seed, edition2) {
  return (edition2 % 2 ? squareEstate : rowEstate).create(seed, edition2);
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

// web/sound-custodial-catalog.ts
var custodialSoundDefinitions = [
  ["robot-start", "custodial", "Roomba starts: recorded motor engaging", "wood", 2.4],
  ["robot-idle-loop", "custodial", "Roomba waiting: subdued real vacuum motor", "wood", 2],
  ["robot-hardfloor-loop", "custodial", "Roomba on hard floor: recorded brush and motor", "wood", 3],
  ["robot-carpet-loop", "custodial", "Roomba on carpet: softened recorded motor and brush", "wood", 3],
  ["robot-turn", "custodial", "Roomba steering: short mechanical adjustment", "wood", 0.35],
  ["robot-bumper", "custodial", "Roomba bumper: soft physical contact", "wood", 0.25],
  ["robot-debris-pickup", "custodial", "Paper scrap enters the brush with a small crackle", "wood", 0.3],
  ["robot-wind-down", "custodial", "Roomba parking: real motor winding down", "wood", 2],
  ["robot-dock", "custodial", "Roomba finishes parking: gentle mechanical seating", "wood", 0.45],
  ["robot-stop", "custodial", "Roomba stops: recorded motor release", "wood", 0.65],
  ...pestCatalog.flatMap((p) => [
    [`pest-${p.id}-spawn`, "custodial", `${p.name} appears: its own recorded Foley cue`, "wood", 0.45],
    [`pest-${p.id}-move-loop`, "custodial", `${p.name} moves: a distinctive miniature foot rhythm`, "wood", 1],
    [`pest-${p.id}-capture`, "custodial", `${p.name} captured: a distinct comic collection sound`, "wood", 0.55]
  ])
];
var custodialSoundFile = (id) => id.startsWith("robot-") ? `custodial/robot/${id}.wav` : `custodial/pests/${id.replace(/^pest-/, "").replace(/-(spawn|move-loop|capture)$/, "")}/${id.endsWith("-spawn") ? "spawn" : id.endsWith("-capture") ? "capture" : "move"}.wav`;

// web/sound-catalog.ts
var soundDefinitions = [
  ...tractionSoundDefinitions,
  ...custodialSoundDefinitions,
  ...puttingSoundDefinitions,
  ...felineSoundDefinitions,
  ["ui-button-click", "controls", "Accepted action: recorded typewriter key click", "key", 0.12],
  ["ui-toggle-on", "controls", "Enable an option: upward switch", "switch-up", 0.16],
  ["ui-toggle-off", "controls", "Disable an option: downward switch", "switch-down", 0.16],
  ["ui-panel-open", "controls", "Open a panel: brief folder rustle", "paper", 0.28],
  ["ui-panel-close", "controls", "Close a panel: soft cardboard flap", "flap", 0.2],
  ["ui-department-change", "controls", "Change department: index cards shuffled and tapped flat", "shuffle", 0.32],
  ["ui-paper-inspect", "controls", "Inspect evidence: crisp page turn and fingertip contact", "paper", 0.4],
  ["ui-copy-confirmed", "controls", "Copy succeeded: recorded mechanical key and return", "key", 0.25],
  ["mandate-authorized", "mandates", "Start a mandate: lever ratchet and decisive stamp thud", "authorize", 0.8],
  ["mandate-paused", "mandates", "Pause: mechanism settling", "switch-down", 0.25],
  ["mandate-resumed", "mandates", "Resume: mechanism engaging", "switch-up", 0.25],
  ["mandate-stopped", "mandates", "Stop: recorded wooden drawer closing with a thud", "drawer", 0.95],
  ["mandate-completed", "mandates", "Complete: miniature corporate fanfare", "fanfare", 1.4],
  ["mandate-zero-completed", "mandates", "Produce nothing: one dignified triangle", "triangle", 1.1],
  ["mandate-rejected", "mandates", "Invalid mandate: questioning wooden knocks", "objection", 0.4],
  ["runtime-cache-hit", "mandates", "Reuse approved work: archive mechanism and one receipt bell", "memory", 0.7],
  ["runtime-request-failed", "mandates", "Operation failed: subdued descending cue", "descending", 0.6],
  ["file-arrives", "production", "File reaches desk: short envelope slide and tray slap", "mail-pop", 0.3],
  ["committee-vote", "production", "Ballot decision: wooden voting click", "wood", 0.12],
  ["approval-stamp", "production", "Approval: stamp THUD made from a recorded wooden impact", "stamp", 0.28],
  ["rejection-stamp", "production", "Rejection: two impatient recorded impact thuds", "reject", 0.48],
  ["personnel-hired", "production", "Number One hired: badge clip and warm welcome", "welcome", 0.8],
  ["premises-survey", "production", "Survey premises: tape-measure ratchet and metal end stop", "tape", 0.35],
  ["premises-tenant-found", "production", "Invisible tenant found: curious plink", "curious", 0.32],
  ["premises-eviction", "production", "Evict tenant: springy boing and departing whistle", "evict", 0.45],
  ["premises-lease", "production", "Issue lease: key jingle and paper seal", "lease", 0.5],
  ["glyph-requisition", "production", "Request letters: real mechanical typewriter clatter", "typewriter", 0.7],
  ["glyph-delivery", "production", "Receive letters: heavy cardboard crate lands and settles", "crate", 0.3],
  ["glyph-accepted", "production", "Accept glyph: inspection tick", "wood", 0.1],
  ["glyph-assembled", "production", "Assemble word: irregular plastic snap-fit clicks", "assembly", 0.45],
  ["notary-seal", "production", "Notarize output: recorded mechanism click and heavy wooden thud", "seal", 0.45],
  ["printer-line", "production", "Print completed line: actual Epson laser-printer mechanism", "printer", 1.1],
  ["audit-filed", "production", "Append audit: recorded drawer travel and latch", "file", 0.35],
  ["output-number", "output", "Disclose numeral: recorded Hermes typewriter strike", "key", 0.14],
  ["output-fizz", "output", "Disclose Fizz: three rising bubble pops", "fizz", 0.25],
  ["output-buzz", "output", "Disclose Buzz: friendly rounded reed", "buzz", 0.24],
  ["output-fizzbuzz", "output", "Disclose FizzBuzz: soda bubbles around a brief buzzy flutter", "fizzbuzz", 0.42],
  ["companion-common", "companions", "Common appointment: friendly wooden pop", "wood", 0.18],
  ["companion-uncommon", "companions", "Uncommon appointment: two mallet notes", "double", 0.4],
  ["companion-rare", "companions", "Rare appointment: sparkling flourish", "sparkle", 0.7],
  ["companion-legendary", "companions", "Legendary appointment: miniature brass and bells", "fanfare", 1.2],
  ["companion-mythic", "companions", "Mythic appointment: improbably grand celestial flourish", "celestial", 1.9],
  ["companion-new-discovery", "companions", "New companion discovered: bookmark sparkle", "sparkle", 0.55],
  ["companion-retained", "companions", "Retained employment: stamp and warm chord", "welcome", 0.7],
  ["companion-departure", "companions", "Companions depart: scuttle and suitcase snap", "departure", 0.6],
  ["points-pending", "recognition", "Pending work: quiet counting tick", "wood", 0.1],
  ["points-banked", "recognition", "Points banked: compact cash register", "register", 0.4],
  ["points-stolen", "recognition", "Theft deduction: downward coin tumble", "coins-down", 0.4],
  ["points-recovered", "recognition", "Recovered points: upward coin return", "coins-up", 0.45],
  ["score-boost-start", "recognition", "Multiplier starts: accelerating ratchet, motor and small spring", "windup", 0.65],
  ["score-boost-end", "recognition", "Multiplier ends: mechanism winds down", "winddown", 0.5],
  ["badge-unlocked", "recognition", "Badge earned: medal clink and flourish", "medal", 0.95],
  ["leaderboard-qualified", "recognition", "Newly qualifies: modest victory signal", "double", 0.6],
  ["leaderboard-submitted", "recognition", "Submission confirmed: official receipt stamp", "seal", 0.45],
  ["heist-stamp-snatch", "heists", "Stamp stolen: rubber squeak, suction pop and quick snap", "snatch", 0.45],
  ["heist-sneak-loop", "heists", "Active chase: uneven soft shoe taps and scuffs", "steps", 2],
  ["heist-stamp-handoff", "heists", "Stamp changes holder: quick hand sweep and contact", "swish", 0.25],
  ["heist-trail-revealed", "heists", "Footprints revealed: detective taps", "detective", 0.5],
  ["heist-wrong-suspect", "heists", "Innocent suspect: indignant raspberry-like splutter", "wobble", 0.5],
  ["heist-biscuit-offered", "heists", "Biscuit accepted: dry crumbly crunches and a small gulp", "crunch", 0.5],
  ["heist-caught", "heists", "Thief intercepted: two emphatic brass chords, ta-DA!", "catch", 0.95],
  ["heist-escaped", "heists", "Chase times out: sheepish descending flourish", "descending", 0.7],
  ["heist-stamp-returned", "heists", "Stamp returns: recorded wooden set-down thump", "stamp", 0.3],
  ["flight-paper-fold", "aviation", "Folding phase: three short paper creases", "fold", 0.65],
  ["flight-launch", "aviation", "Takeoff: actual Embraer 175 engines accelerating", "launch", 2.8],
  ["flight-glide-loop", "aviation", "Cruise: recorded jet airliner passing overhead", "air", 4],
  ["flight-fan-turn", "aviation", "Fan setting changes: recorded key click and electric fan motor", "fan", 0.65],
  ["flight-gust", "aviation", "Pass an active fan: real electric fan recording", "swish", 0.65],
  ["flight-rerouted", "aviation", "Destination accepted: cockpit switch and two navigation beeps", "reroute", 0.4],
  ["flight-holding-loop", "aviation", "Holding pattern: recorded cabin engine rumble during climb", "air-hold", 4.8],
  ["flight-land", "aviation", "Arrival: recorded airliner pass-by fading into the distance", "landing", 2.2],
  ["race-grid-assembly", "racing", "Grid assembles: actual chair casters rattling over concrete", "chairs", 1],
  ["race-countdown-tick", "racing", "Countdown stage: bureaucratic clock tick", "clock", 0.15],
  ["race-start", "racing", "Race begins: short, ridiculous air-horn blast", "race-start", 0.55],
  ["race-casters-loop", "racing", "Racing: real plastic caster rattle, grit and uneven floor knocks", "wheels", 4],
  ["race-corner-squeak", "racing", "Cornering: recorded chair friction on tile", "squeak", 0.7],
  ["race-route-selected", "racing", "Route choice accepted: indicator and chirp", "switch-up", 0.25],
  ["race-handoff-stamp", "racing", "Stopped exchange: recorded caster knock and stamp-impact Foley", "handoff", 0.5],
  ["race-handoff-rolling", "racing", "Rolling exchange: real caster rattle and floor-joint knock", "swish", 0.55],
  ["race-finish", "racing", "Racer finishes: finish-line bell", "bell", 0.6],
  ["race-golden-caster", "racing", "Golden Caster awarded: toy-band fanfare and comic spring", "caster-award", 1.5],
  ["relocation-announced", "facilities", "Reorganization starts: two attention knocks and a memo flap", "announce", 0.65],
  ["relocation-box-tape", "facilities", "Packing: cardboard thump, short tape tear and snap", "packing", 0.6],
  ["relocation-furniture-slide", "facilities", "Moving: actual chair dragged across a tiled floor", "scrape", 1.2],
  ["relocation-wall-click", "facilities", "Partitions settle: plastic and wood snap-fit clacks", "assembly", 0.45],
  ["relocation-unpack", "facilities", "Unpacking: cardboard flaps and packing-paper rustle", "shuffle", 0.55],
  ["relocation-complete", "facilities", "Move completed: self-congratulatory flourish", "fanfare", 1],
  ["office-door-open", "facilities", "Enter office or room: friendly latch", "door", 0.45],
  ["office-footsteps-loop", "facilities", "Walk through office: alternating steps", "steps", 2.4],
  ["prop-ticket-dispenser", "props", "Reception ticket: recorded printer feed mechanism", "ticket", 0.8],
  ["prop-suggestion-shredder", "props", "Feedback processed: grinding motor and intermittent paper crunch", "shred", 0.85],
  ["prop-chair-squeak", "props", "Orientation chair: real chair movement on tile", "squeak", 0.8],
  ["prop-forklift-beep", "props", "Tiny forklift: miniature warehouse beep", "beep", 0.45],
  ["prop-phone-ring", "props", "Supplier telephone: muffled office ring", "phone", 0.8],
  ["prop-gavel-tap", "props", "Fictional court: small officious gavel", "gavel", 0.3],
  ["prop-drawer-open", "props", "Stored memory: actual wooden drawer opening and end-stop clunk", "drawer", 0.95],
  ["prop-clock-wind", "props", "Expiry clock: small metal winding ratchet", "windup", 0.55],
  ["prop-confetti-pop", "props", "Celebration budget: pop, little burst and fluttering paper", "confetti", 0.5],
  ["prop-whiteboard-scribble", "props", "Corporate strategy: irregular rubbery marker squeaks and friction", "marker", 0.7],
  ["prop-coffee-pour", "props", "Coffee request: uneven bubble glugs and a tiny cup clink", "pour", 0.9]
];
var quietGroups = ["production", "output"];
var soundEffects = soundDefinitions.map(([id, group, description, recipe, duration]) => ({
  id,
  group,
  description,
  recipe,
  duration,
  file: group === "traction" ? `traction/${id.replace(/^traction-/, "")}.wav` : group === "feline" ? `feline/${id}.wav` : group === "putting" ? `putting/${id.replace(/^golf-/, "")}.wav` : group === "custodial" ? custodialSoundFile(id) : `${group}/${id}.wav`,
  gain: group === "traction" ? id.endsWith("-loop") ? 0.09 : 0.36 : group === "feline" ? id === "cat-purr-loop" ? 0.08 : id.includes("aggressive") ? 0.36 : 0.5 : group === "putting" ? id.endsWith("-loop") ? 0.08 : 0.5 : id.startsWith("robot-") ? 0.13 : id.startsWith("pest-") ? id.endsWith("-loop") ? 0.13 : 0.6 : id.endsWith("-loop") ? 0.18 : quietGroups.includes(group) ? 0.38 : group === "controls" ? 0.4 : 0.65,
  loop: id.endsWith("-loop")
}));
var soundById = new Map(soundEffects.map((effect) => [effect.id, effect]));
var soundGroups = [...new Set(soundEffects.map((effect) => effect.group))];
var audioPolicy = { maxVoices: 24, maxLoops: 5, retriggerGapMs: 60, maxBufferBytes: 16 * 1024 * 1024, maxPackBytes: 16 * 1024 * 1024, defaultVolume: 0.35 };
var soundSequences = {
  "Questionable Traction": tractionSoundDefinitions.map((s) => s[0]),
  "Chief Feline Officer": felineSoundDefinitions.map((s) => s[0]),
  "Mandatory Putting": puttingSoundDefinitions.map((s) => s[0]),
  "Roomba drive": ["robot-start", "robot-idle-loop", "robot-hardfloor-loop", "robot-turn", "robot-carpet-loop", "robot-bumper", "robot-debris-pickup", "robot-wind-down", "robot-dock", "robot-stop"],
  ...Object.fromEntries(pestCatalog.map((p) => [p.name + " chase", [`pest-${p.id}-spawn`, `pest-${p.id}-move-loop`, `pest-${p.id}-capture`]])),
  "Recorded wheels & aircraft": ["race-grid-assembly", "race-casters-loop", "race-corner-squeak", "race-handoff-rolling", "flight-launch", "flight-glide-loop", "flight-holding-loop", "flight-land"],
  "Recorded office objects": ["glyph-requisition", "printer-line", "prop-ticket-dispenser", "prop-drawer-open", "mandate-stopped", "approval-stamp", "notary-seal", "prop-chair-squeak", "relocation-furniture-slide"],
  "Stamp, jet & ta-da": ["approval-stamp", "notary-seal", "flight-launch", "flight-glide-loop", "flight-land", "heist-caught"],
  "Mixed palette": ["file-arrives", "glyph-requisition", "glyph-delivery", "glyph-assembled", "premises-eviction", "printer-line", "output-fizz", "heist-wrong-suspect", "heist-biscuit-offered", "heist-caught", "prop-coffee-pour"],
  "Production cycle": ["mandate-authorized", "file-arrives", "committee-vote", "approval-stamp", "glyph-requisition", "glyph-delivery", "glyph-assembled", "notary-seal", "printer-line", "output-fizzbuzz", "audit-filed", "points-banked"],
  "Stamp heist": ["heist-stamp-snatch", "heist-sneak-loop", "heist-stamp-handoff", "heist-trail-revealed", "heist-wrong-suspect", "heist-caught", "heist-stamp-returned", "points-recovered"],
  "Paper flight": ["flight-paper-fold", "flight-launch", "flight-glide-loop", "flight-fan-turn", "flight-gust", "flight-rerouted", "flight-holding-loop", "flight-land"],
  "Chair race": ["race-grid-assembly", "race-countdown-tick", "race-countdown-tick", "race-start", "race-casters-loop", "race-corner-squeak", "race-handoff-stamp", "race-handoff-rolling", "race-finish", "race-golden-caster"]
};

// web/release-assets.ts
var scope = new URL("../", import.meta.url).href;
var releaseFile = (path) => new URL(
  (typeof RELEASE_ASSET_DIRECTORY === "string" ? RELEASE_ASSET_DIRECTORY : "") + path,
  scope
);

// web/runtime-protocol.ts
var runtimeProtocol = 1;
function isTransientOperation(path, method = "GET") {
  return method === "GET" && ["/premises/rehearsal", "/companions/catalog", "/companions/strategies", "/companions/window", "/operations/runtime", "/fizzbuzz/window", "/fizzbuzz/window/explained", "/capacity/forecast/extended", "/procurement/dossier", "/onboarding/rehearsal", "/precedent/rehearsal"].includes(path.split("?")[0]);
}

// web/runtime-core.ts
var BrowserRuntimeClient = class _BrowserRuntimeClient {
  constructor(configuration, scope2, isolated, transient = false, externalOwner = false) {
    this.configuration = configuration;
    this.scope = scope2;
    if (!navigator.locks || !globalThis.crypto?.subtle) throw new Error("This browser requires a secure context, Web Locks, IndexedDB and Web Crypto.");
    this.channel = new BroadcastChannel(`slopbuzz:${scope2}${isolated ? `:rehearsal:${isolated}` : ""}`);
    this.channel.onmessage = (event) => this.pending.get(event.data.id)?.(event.data);
    if (!externalOwner) {
      this.worker = new Worker(new URL(`${configuration.assets}runtime-worker.js`, scope2));
      this.worker.postMessage({ config: configuration, scope: scope2, isolated, transient });
    }
    addEventListener("pagehide", this.onHide, { once: true });
  }
  configuration;
  scope;
  channel;
  worker;
  pending = /* @__PURE__ */ new Map();
  compatibleOwners = /* @__PURE__ */ new Map();
  transientClient;
  narrativeCapabilities = /* @__PURE__ */ new Map();
  closed = false;
  onHide = () => this.close();
  close() {
    if (this.closed) return;
    this.closed = true;
    removeEventListener("pagehide", this.onHide);
    this.transientClient?.close();
    this.worker?.terminate();
    this.channel.close();
  }
  async owner() {
    if (this.closed) throw Error("This runtime client has been closed.");
    const id = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const send = () => this.channel.postMessage({ kind: "hello", id, revision: this.configuration.revision });
      const retry = setInterval(send, 150);
      const timeout = setTimeout(() => {
        clearInterval(retry);
        this.pending.delete(id);
        reject(new Error("Runtime initialization timed out. No request was submitted."));
      }, 6e4);
      this.pending.set(id, (reply) => {
        clearInterval(retry);
        clearTimeout(timeout);
        this.pending.delete(id);
        resolve(reply);
      });
      send();
    });
  }
  ownerIdentity() {
    return this.owner();
  }
  async request(path, options = {}) {
    const owner = await this.owner();
    if (owner.error) throw new Error(owner.error);
    if (owner.revision !== this.configuration.revision) {
      if (!this.compatibleOwners.has(owner.leader)) {
        this.compatibleOwners.set(owner.leader, this.verifyCompatibility(owner));
      }
      await this.compatibleOwners.get(owner.leader);
      if (isTransientOperation(path, options.method)) {
        this.transientClient ||= new _BrowserRuntimeClient(this.configuration, this.scope, crypto.randomUUID(), true);
        return this.transientClient.request(path, options);
      }
    }
    return this.dispatch(owner, path, options);
  }
  async proclamation(path) {
    const owner = await this.owner();
    if (owner.error) throw new Error(owner.error);
    if (owner.revision !== this.configuration.revision) {
      if (!this.compatibleOwners.has(owner.leader)) this.compatibleOwners.set(owner.leader, this.verifyCompatibility(owner));
      await this.compatibleOwners.get(owner.leader);
      if (isTransientOperation(path)) {
        this.transientClient ||= new _BrowserRuntimeClient(this.configuration, this.scope, crypto.randomUUID(), true);
        return this.transientClient.proclamation(path);
      }
    }
    if (!this.narrativeCapabilities.has(owner.leader)) this.narrativeCapabilities.set(owner.leader, this.dispatch(owner, "/operations/runtime").then(async (response) => response.ok ? response.json() : {}));
    const info = await this.narrativeCapabilities.get(owner.leader);
    return annotate(await this.dispatch(owner, info.narrative === 1 ? explainedPath(path) : path), info);
  }
  async verifyCompatibility(owner) {
    const response = await this.dispatch(owner, "/operations/runtime");
    const runtime2 = response.ok ? await response.json() : {};
    if (runtime2.protocol !== runtimeProtocol || runtime2.mode !== "browser" || runtime2.revision !== owner.revision || runtime2.storage !== "IndexedDB") {
      throw new Error("The open audit runtime uses an unsupported protocol. Close other site tabs, then reload. No mandate was submitted.");
    }
  }
  dispatch(owner, path, options = {}) {
    const id = crypto.randomUUID();
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error("The runtime stopped responding. The outcome is unknown; inspect the audit before resubmitting."));
      }, 12e4);
      this.pending.set(id, (reply) => {
        if (reply.kind !== "reply" || reply.leader !== owner.leader || reply.revision !== owner.revision) return;
        clearTimeout(timeout);
        this.pending.delete(id);
        if (reply.error) reject(new Error(reply.error));
        else {
          const headers = new Headers(reply.result.headers);
          headers.set("X-SlopBuzz-Executing-Revision", reply.revision);
          resolve(new Response(reply.result.body, { status: reply.result.status, headers }));
        }
      });
      this.channel.postMessage({ kind: "request", id, leader: owner.leader, revision: owner.revision, path, method: options.method || "GET", traceparent: new Headers(options.headers).get("traceparent") || "" });
    });
  }
};
var ServerRuntimeClient = class {
  constructor(config2) {
    this.config = config2;
  }
  config;
  capabilities;
  request(path, options = {}) {
    return fetch(`${(this.config.apiBaseUrl || "").replace(/\/$/, "")}${path}`, { ...options, cache: "no-store" });
  }
  async proclamation(path) {
    this.capabilities ||= this.request("/operations/runtime").then(async (response) => response.ok ? response.json() : {});
    const info = await this.capabilities;
    return annotate(await this.request(info.narrative === 1 ? explainedPath(path) : path), info);
  }
};
function explainedPath(path) {
  const split = path.indexOf("?");
  return (split < 0 ? path : path.slice(0, split)) + "/explained" + (split < 0 ? "" : path.slice(split));
}
function annotate(response, info) {
  const headers = new Headers(response.headers);
  const safe = Object.fromEntries(["mode", "engine", "storage", "cache", "revision", "protocol", "narrative"].filter((key) => info[key] !== void 0).map((key) => [key, info[key]]));
  headers.set("X-SlopBuzz-Execution-Runtime", JSON.stringify(safe).replace(/[^\x20-\x7e]/g, (char) => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0")));
  return new Response(response.body, { status: response.status, headers });
}

// web/live-office-protocol.ts
var liveOfficeProtocol = 1;

// web/discovery-model.ts
var discoveryStorageKey = "slopbuzz:extraordinary-appointments:v1";

// web/scoring-language.ts
var integer = (value) => ({ constant: String(value) });
var field = (variable) => ({ variable });
var operation = (op, ...args) => ({ op, args });
var lookup = (table, key) => ({ lookup: table, key });
var sum = (...args) => operation("add", ...args);
var product = (...args) => operation("multiply", ...args);
var clamp = (value, low, high) => operation("min", high, operation("max", low, value));
var arities = { add: [1, 100], subtract: [2, 2], multiply: [1, 100], floorDivide: [2, 2], ceilDivide: [2, 2], min: [2, 100], max: [2, 100], mod: [2, 2], equal: [2, 2], atLeast: [2, 2], digits: [1, 1], digitSum: [1, 1], trailingZeroes: [1, 1], palindrome: [1, 1], identicalDigits: [1, 1], powerOfTen: [1, 1] };
function validateExpression(e, tables) {
  if ("constant" in e) {
    if (!/^-?\d+$/.test(e.constant)) throw Error("Non-integer scoring constant");
    return;
  }
  if ("variable" in e) {
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(e.variable)) throw Error("Invalid scoring variable");
    return;
  }
  if ("lookup" in e) {
    if (!tables[e.lookup] || !e.key) throw Error("Missing scoring table");
    return;
  }
  const arity = arities[e.op];
  if (!arity || e.args.length < arity[0] || e.args.length > arity[1]) throw Error("Undocumented scoring operator");
  for (const arg of e.args) validateExpression(arg, tables);
}

// web/office-race-policy.ts
var racePolicy = { version: "chair-grand-prix-v1", firstAppointments: 24, appointmentIntervals: [36, 42, 48, 54, 60], recentAppointments: 12, entrants: 3, assemblyMs: 3e3, startMs: 5e3, routeLockMs: 8e3, handoffLockMs: 12e3, podiumMs: 3e3, maxMs: 3e4 };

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

// web/scoring-rules.ts
var scoringVersion = "enterprise-v2";
var rates = (category2, scope2, items) => items.map(([id, title, rate, eligibility, cap]) => ({ id, title, category: category2, scope: scope2, formula: product(integer(rate), field("quantity")), eligibility: eligibility || "Each actual completed occurrence, once per unique receipt.", ...cap === void 0 ? {} : { cap } }));
var rarityTables = { salary: { Common: "100", Uncommon: "250", Rare: "1000", Legendary: "10000", Mythic: "100000" }, rarity: { Common: "1", Uncommon: "2", Rare: "5", Legendary: "10", Mythic: "25" }, entrance: { Common: "0", Uncommon: "0", Rare: "0", Legendary: "250000", Mythic: "2500000" } };
var boostSchedule = [{ every: "5000", factor: 10, cycles: 1 }, { every: "1000", factor: 5, cycles: 4 }, { every: "500", factor: 3, cycles: 10 }, { every: "250", factor: 2, cycles: 20 }];
var scoringPolicy = { recentReceipts: 100, companionIdentities: 3200, reorganizationEvery: "100", initialWarrants: "1", graceMs: 3e3, chaseMs: 15e3, fullRecoveryThroughMs: 4e3, minimumRecoveryFromMs: 14e3, heistCaptureLimit: 10, flightPersonalities: 13, partitionStyles: 12, departments: 8, loyaltyEvery: "10" };
var financialRules = {
  firingPenalty: operation("floorDivide", field("availablePoints"), integer(2)),
  budget: operation("floorDivide", product(field("openingScore"), integer(800)), integer(1e4)),
  stolen: operation("floorDivide", product(field("budget"), clamp(operation("subtract", field("elapsedMs"), integer(scoringPolicy.graceMs)), integer(0), integer(scoringPolicy.chaseMs - scoringPolicy.graceMs))), integer(scoringPolicy.chaseMs - scoringPolicy.graceMs)),
  recoveryBasisPoints: clamp(operation("subtract", integer(1e4), operation("floorDivide", product(integer(9), operation("max", integer(0), operation("subtract", field("elapsedMs"), integer(scoringPolicy.fullRecoveryThroughMs)))), integer(10))), integer(1e3), integer(1e4)),
  recovery: operation("min", field("stolen"), operation("ceilDivide", product(field("stolen"), field("recoveryBasisPoints")), integer(1e4)))
};
var meritRules = [
  ...rates("Procedural work", "cycle", [
    ["runtime", "Runtime readiness confirmed", 2],
    ["ownership", "Execution ownership confirmed", 2],
    ["mandate", "Mandate accepted", 5],
    ["bounds", "Bounds validated", 2],
    ["boundDigit", "Canonical bound digit validated", 1],
    ["cacheLookup", "Cache lookup", 2],
    ["cacheDisposition", "Cache hit, miss or bypass established", 3],
    ["priorExam", "Prior-work authority examination", 5],
    ["priorReuse", "Prior-work reuse authorized", 10],
    ["window", "New extended window admitted", 5],
    ["hrPlanning", "Headcount Planning approval", 5],
    ["hrRecruitment", "Recruitment approval", 5],
    ["hrIdentity", "Identity approval", 5],
    ["hrOffer", "Offer approval", 5],
    ["hrInduction", "Induction approval", 5],
    ["hrProbation", "Probation approval", 5],
    ["hrAudit", "Independent personnel audit", 5],
    ["ballot", "Continuation ballot", 1],
    ["continuation", "Continuation certified", 2],
    ["context", "Fizz, Buzz or numeral context appointed", 2],
    ["visitor", "Shared visitor convened", 2],
    ["classification", "Classification vote", 2],
    ["witness", "Arithmetic witness", 3],
    ["printer", "Printer consultation, including correct refusal", 2],
    ["premises", "Request-owned premises allocation", 2],
    ["vacancy", "Initial vacancy inspection", 2],
    ["hiddenGlyph", "Hidden character identified", 1],
    ["evictionDecision", "Eviction decision, including not required", 3],
    ["evictedGlyph", "Hidden character removed", 1],
    ["reinspection", "Vacancy reinspection", 3],
    ["lease", "Single-use lease", 3],
    ["premisesAudit", "Independent premises audit", 5],
    ["vacancyCertificate", "Vacancy certificate filed", 3],
    ["transaction", "Transaction opened", 3],
    ["requisition", "Product requisition", 4],
    ["allocation", "Position-specific glyph allocated", 1],
    ["delivery", "Product delivered", 3],
    ["acceptedGlyph", "Glyph accepted", 4],
    ["placedGlyph", "Accepted glyph placed", 1],
    ["assembly", "Completed word assembly certified", 8],
    ["numeral", "Numeral conversion", 3],
    ["digit", "Decimal digit placed", 1],
    ["fragment", "Output fragment staged", 2],
    ["notary", "Independent arithmetic or lexical notarization", 8],
    ["payload", "Complete payload published", 10],
    ["audit", "Audit record appended", 8],
    ["enqueue", "Queue entry created", 2],
    ["acknowledge", "Consumer acknowledgement", 3],
    ["commit", "Transaction committed", 5],
    ["release", "Occupancy released", 2],
    ["cleanup", "Staging cleanup", 2],
    ["successionPetition", "Succession petition", 1],
    ["successor", "Successor certified", 2],
    ["advance", "Ordinal advanced", 1],
    ["complete", "Mandate completion recorded", 10],
    ["rejection", "Certified rejection", 3, "First certified rejection per logical operation; retries do not pay again."],
    ["rollback", "Certified rollback", 4, "Once per rejected logical operation. Errors themselves earn nothing."]
  ]),
  ...rates("Publication", "cycle", [["line", "New output line", 5], ["character", "Visible output character", 1], ["separator", "Line separator", 1], ["fizz", "Fizz classification", 10, "Exclusive of Buzz and FizzBuzz."], ["buzz", "Buzz classification", 15, "Exclusive of Fizz and FizzBuzz."], ["fizzbuzz", "FizzBuzz classification", 50, "Exclusive of Fizz and Buzz."]]),
  ...[
    ["digitSum", "Decimal digit sum", operation("digitSum", field("ordinal"))],
    ["zeroes", "Trailing decimal zeroes", product(integer(25), operation("trailingZeroes", field("ordinal")))],
    ["palindrome", "Multi-digit palindrome", product(integer(100), operation("digits", field("ordinal")), operation("palindrome", field("ordinal")))],
    ["identical", "Multi-digit identical digits", product(integer(150), operation("digits", field("ordinal")), operation("identicalDigits", field("ordinal")))],
    ["powerTen", "Exact power of ten", product(integer(100), operation("powerOfTen", field("ordinal")))]
  ].map(([id, title, formula]) => ({ id, title, formula, category: "Numerical distinctions", scope: "cycle", eligibility: "Once per newly disclosed ordinal. Qualifying numerical distinctions stack." })),
  { id: "appointment", title: "Companion salary and supplements", category: "Companions", scope: "cycle", formula: sum(product(lookup("rarity", "rarity"), sum(lookup("salary", "rarity"), product(integer(250), field("paired")), product(integer(500), field("loyalty")))), product(integer(1e3), field("first"))), eligibility: "Every genuine appointment, including repeats. Pair supplement once per appointment; loyalty every tenth appointment of the identity; first identity once per run." },
  { id: "entrance", title: "Legendary or Mythic entrance grant", category: "Companions", scope: "flat", formula: lookup("entrance", "rarity"), eligibility: "Every genuine appointment, including repeats. Never multiplied." },
  ...rates("Extraordinary operations", "incident", [
    ["raceCharter", "Grand Prix charter registered", 100],
    ["raceEntrant", "Actual racer registered", 50, "Two or three actually appointed companions; no extra salary.", 3],
    ["raceInspection", "Caster inspection completed", 25, void 0, 3],
    ["raceStart", "Race started", 200],
    ["raceLeg", "Racing leg completed", 100, "Three actual legs per racer.", 9],
    ["raceHandoff", "Departmental handoff completed", 150, "Two actual handoffs per racer.", 6],
    ["raceSignature", "Signature racing maneuver", 200, void 0, 3],
    ["raceRoute", "Effective route instruction used", 150, "One non-default visitor instruction actually completed."],
    ["raceExchange", "Effective handoff instruction used", 150, "One non-default visitor exchange actually completed."],
    ["raceFinish", "Racer crossed the finish", 300, void 0, 3],
    ["racePodium", "Podium certified", 500],
    ["raceResults", "Results filed", 250],
    ["raceCompletion", "Heat completed", 1e3],
    ["raceClean", "Clean stewardship", 250, "Both effective instructions improved the supported racer\u2019s default execution."],
    ["raceWinner", "Supported racer won", 500, "Support locks at the start; default support goes to the host."],
    ["flightManifest", "Flight manifest registered", 100],
    ["flightCrew", "Actual crew boarded", 50, "Actual crew only; no companion appointment awarded.", 3],
    ["flightFold", "Aircraft folded", 200],
    ["flightDeparture", "Departure completed", 300],
    ["flightCheckpoint", "Fan checkpoint passed", 100, void 0, 3],
    ["flightLoop", "Authorized holding loop completed", 150, void 0, 3],
    ["flightPersonality", "Signature personality maneuver completed", 300],
    ["flightApproach", "Final approach", 200],
    ["flightLanding", "Landing completed", 1e3],
    ["flightFinding", "Delivery finding recorded", 500],
    ["flightDelivery", "Successful direct, courier or expedited delivery", 500],
    ["flightFan", "Final effective non-default fan policy", 100, "Once per fan; repeated adjustment does not repay.", 3],
    ["flightDestination", "Non-default destination actually served", 200],
    ["flightFirstPilot", "First completed flight by this personality", 500, "Once per personality per run."],
    ["flightResume", "Flight continued after reorganization", 500, "Once per flight, after actual progress resumes."],
    ["heistCase", "Heist case registered", 100],
    ["heistSuspect", "Actual suspect registered", 50, void 0, 3],
    ["heistTactic", "Signature tactic identified", 300, "Once at identification; waiting for escape earns nothing."],
    ["heistFootprints", "Footprints inspected", 200, "Once per case."],
    ["heistAlibi", "Distinct innocent alibi", 100, void 0, 2],
    ["heistCatch", "Successful player interception or amnesty", 1e3, "No award for automatic return, skip, disable or cancellation."],
    ["heistReturn", "Stamp returned", 500],
    ["heistReport", "Case report filed", 250],
    ["heistResume", "Heist continued after reorganization", 500, "Once per case, after actual progress resumes."]
  ]),
  ...rates("Extraordinary operations", "flat", [
    ["felineClean", "Feline mess cleaned", 5e3, "One physical defecation or hairball removed by a manually driven Roomba during an active scored 3D run. No multiplier; practice earns trophies only."],
    ["felineDelivery", "Executive passenger delivered", 2500, "One voluntary cat delivery per visit, completed during an active scored 3D run. Boarding alone awards nothing."],
    ["golfUnderPar", "Golf strokes under par", 1e4, "Each completed non-practice hole: max(0, par \u2212 strokes) \xD7 10,000 during its active scored 3D run. No multiplier or deductions."],
    ["custodialClean", "Paper scrap swept up", 50, "One actual scrap, at most ten per earned drive.", 10],
    ["custodialComplete", "Cleanliness certificate", 500, "Once after an earned drive with at least five seconds of actual movement.", 1],
    ["custodialStandard", "Small pest captured", 1e3, "One physically captured standard pest; at most twelve pests of all tiers per drive.", 12],
    ["custodialAgile", "Agile pest captured", 1500, "One physically captured agile pest; at most twelve pests of all tiers per drive.", 12],
    ["custodialExpert", "Expert pest captured", 2e3, "One physically captured expert pest; at most twelve pests of all tiers per drive.", 12],
    ["custodialEscape", "Rare escape intercepted", 1e3, "An additional award for a captured pest with an escape opportunity.", 12],
    ["moveCharter", "Reorganization charter", 100],
    ["movePack", "Room packed", 25, void 0, 8],
    ["moveRoom", "Room moved", 50, void 0, 8],
    ["moveUnpack", "Room unpacked", 25, void 0, 8],
    ["moveAddress", "Room address rebound", 10, void 0, 8],
    ["movePartition", "Room partition certified", 25, void 0, 8],
    ["moveRoute", "Directed route validated", 1, void 0, 56],
    ["moveAmenity", "Ninth amenity accommodated", 100],
    ["moveMinutes", "Reorganization minutes filed", 100],
    ["moveResume", "Interrupted work advanced afterward", 250]
  ]),
  ...rates("Office literacy", "flat", [
    ["biography", "Appointed companion biography inspected", 25, "First inspection of each actually appointed identity in this run."],
    ["evidence", "Procedural evidence kind inspected", 5, "First inspection of each kind of actual evidence in this run."],
    ["department", "Department inspected", 10, "First inspection of each department in this run."],
    ["curiosity", "Authored curiosity response inspected", 20, "First inspection of each authored response in this run."]
  ]),
  ...rates("Achievements", "flat", [
    ["bingo", "Bureaucratic Bingo", 500, "Every fresh set of numeral, Fizz, Buzz and FizzBuzz; collection resets after award."],
    ["century", "Century of Consequences", 1e4, "Every 100 newly disclosed lines."],
    ["committee", "Appointment Committee", 2500, "Every ten appointments, including repeats."],
    ["airline", "Paper Airline", 25e3, "Every five successful natural flights."],
    ["affairs", "Internal Affairs", 15e3, "Three player-resolved natural heists, once per run."],
    ["spectrum", "Full Spectrum of Improbability", 1e5, "All five rarities appointed, once per run."],
    ["census", "Personality Census", 25e4, "All thirteen pilot personalities completed, once per run."],
    ["partitions", "Partition Connoisseur", 25e3, "All twelve styles installed through scored reorganizations, once per run."],
    ["departments", "Departmental Completionist", 2e3, "All eight departments inspected, once per run."]
  ]),
  { id: "magnitude", title: "Orders of Magnitude", category: "Achievements", scope: "flat", formula: product(integer(1e3), field("threshold")), eligibility: "Once at each completed-line count 10, 100, 1,000 and subsequent powers of ten." },
  { id: "dividend", title: "Completion dividend", category: "Completion dividend", scope: "flat", formula: sum(integer(5e3), product(integer(100), field("completed")), operation("floorDivide", field("netScore"), integer(10))), eligibility: "Once after a positive-length mandate finishes and its incidents settle. Uses net score before this dividend; abandoned runs do not qualify." }
];
var ruleById = new Map(meritRules.map((rule) => [rule.id, rule]));
var badgeRules = [
  { id: "fired", title: "Involuntary Separation", counter: "firings", target: "1", repeat: false, description: "Be fired after messes block every route while the Roomba is still locked. Recognition only." },
  ...[
    ["frictionless-leadership", "Frictionless Leadership", "Coat ten distinct square metres of floor in one drive. Retracing adds no area."],
    ["controlled-slide", "Controlled Slide", "Turn through 90 degrees while travelling one metre on polish without a collision."],
    ["streamlined-procedure", "Streamlined Procedure", "Finish under par after the played ball travels at least one Roomba diameter on effective polish."]
  ].map(([id, title, description]) => ({ id, title, counter: id, target: "1", repeat: false, description: description + " Practice counts. Recognition only." })),
  ...[
    ["felineCleanup", "Call of Duty", "Clean your first feline mess."],
    ["felineCleanupTen", "Senior Sanitation Officer", "Clean ten feline messes across visits and practice drives."],
    ["felineDismissal", "Motion to Dismiss", "Spray an approaching cat to protect the entire golf round."],
    ["felineChauffeur", "Executive Chauffeur", "Deliver a voluntary feline passenger to a sunny resting spot."],
    ["felineCaddie", "Unauthorized Caddie", "Finish a cat-assisted hole after at least one player stroke."]
  ].map(([id, title, description]) => ({ id, title, counter: id, target: "1", repeat: false, description: description + " Cosmetic trophy; practice is eligible." })),
  ...pestBadgeRules,
  { id: "holeInNone", title: "Hole in None", counter: "golfBallsCollected", target: "1", repeat: false, description: "Drive the Roomba over a golf ball. Complete the course cleanup before completing the course. Roomba equipment-loss fine: 500 points. The trophy itself awards no points." },
  { id: "raceLicense", title: "Licensed to Sit", counter: "races", target: "1", repeat: false, description: "Complete a natural Grand Prix heat." },
  { id: "raceLaurel", title: "No Standing Ovation", counter: "races", target: "5", repeat: false, description: "Complete five natural Grand Prix heats." },
  { id: "raceUnderdog", title: "Against Bureaucratic Odds", counter: "raceUnderdogs", target: "1", repeat: false, description: "Support a Common winner against a Legendary or Mythic entrant." },
  { id: "raceMove", title: "Reclassified While Rolling", counter: "raceMoves", target: "1", repeat: false, description: "Finish a heat that resumed after an office reorganization." },
  { id: "bingo", title: "Bureaucratic Bingo", counter: "bingo", target: "1", repeat: true, award: "bingo", description: "Complete a fresh set of numeral, Fizz, Buzz and FizzBuzz." },
  { id: "century", title: "Century of Consequences", counter: "lines", target: "100", repeat: true, award: "century", description: "Disclose a century of output lines." },
  { id: "committee", title: "Appointment Committee", counter: "appointments", target: "10", repeat: true, award: "committee", description: "Appoint ten companions. Repeats count." },
  { id: "airline", title: "Paper Airline", counter: "flights", target: "5", repeat: true, award: "airline", description: "Complete five successful natural flights." },
  { id: "affairs", title: "Internal Affairs", counter: "heists", target: "3", repeat: false, award: "affairs", description: "Resolve three natural heists by interception or amnesty." },
  { id: "stampRetirement", title: "Cease and De-stamp", counter: "heists", target: String(scoringPolicy.heistCaptureLimit), repeat: false, description: "Capture ten natural stamp thieves in one run, by interception or biscuit amnesty. Heists then stop for that run. Rehearsals do not count. Recognition only." },
  { id: "spectrum", title: "Full Spectrum of Improbability", counter: "rarities", target: "5", repeat: false, award: "spectrum", description: "Appoint all five rarities." },
  { id: "census", title: "Personality Census", counter: "pilots", target: String(scoringPolicy.flightPersonalities), repeat: false, award: "census", description: "Complete flights with every pilot personality, including the acting clerk." },
  { id: "partitions", title: "Partition Connoisseur", counter: "partitions", target: String(scoringPolicy.partitionStyles), repeat: false, award: "partitions", description: "Install every partition style through scored moves." },
  { id: "departments", title: "Departmental Completionist", counter: "departments", target: String(scoringPolicy.departments), repeat: false, award: "departments", description: "Inspect every department." },
  { id: "magnitude", title: "Orders of Magnitude", counter: "magnitude", target: "1", repeat: true, description: "Cross a power-of-ten completed-line milestone; award is 1,000 times the threshold." },
  { id: "untouched", title: "Not One Point", counter: "untouched", target: "1", repeat: false, description: "Stop a heist with a positive budget before its first debit. Recognition only." },
  { id: "reappropriation", title: "Reappropriation", counter: "reappropriation", target: "1", repeat: false, description: "Recover stolen points. Recognition only." },
  { id: "authority", title: "Temporary Executive Powers", counter: "boosted", target: "1", repeat: false, description: "Complete a boosted cycle. Recognition only." },
  { id: "ratified", title: "Ratified at Last", counter: "completed", target: "1", repeat: false, description: "Earn a completion dividend. Recognition only." },
  { id: "legendary", title: "Legendary Appointment", counter: "legendary", target: "1", repeat: false, description: "Receive a Legendary appointment. Recognition only." },
  { id: "mythic", title: "Mythic Appointment", counter: "mythic", target: "1", repeat: false, description: "Receive a Mythic appointment. Recognition only." }
];
var rulesManifest = { version: scoringVersion, tables: rarityTables, boosts: boostSchedule, policy: scoringPolicy, racing: racePolicy, equipment: { golfBallLoss: "500", collection: "Manual Roomba ball capture incurs a 500-point equipment-loss fine, collected from available scored-run earnings without a negative balance. Unpaid amounts carry forward; closed receipts and previously waived captures remain unchanged. Golf scores never deduct points." }, financial: financialRules, rules: meritRules, badges: badgeRules };
function validateRules() {
  if (ruleById.size !== meritRules.length || new Set(badgeRules.map((b) => b.id)).size !== badgeRules.length) throw Error("Duplicate rule or badge");
  for (const rule of meritRules) {
    validateExpression(rule.formula, rarityTables);
    if (!rule.eligibility || !rule.title || rule.cap !== void 0 && rule.cap < 1) throw Error("Incomplete rule");
  }
  for (const formula of Object.values(financialRules)) validateExpression(formula, rarityTables);
  for (const badge of badgeRules) if (badge.award && !ruleById.has(badge.award) || BigInt(badge.target) < 1n) throw Error("Invalid badge criterion");
  for (const boost of boostSchedule) if (boost.cycles < 1 || boost.cycles >= Number(boost.every) || boost.factor <= 1) throw Error("Unbounded boost");
}
validateRules();
function manifestIdentity() {
  let hash2 = 2166136261;
  for (const c of JSON.stringify(rulesManifest)) hash2 = Math.imul(hash2 ^ c.charCodeAt(0), 16777619) >>> 0;
  return hash2.toString(16).padStart(8, "0");
}
var rulesIdentity = manifestIdentity();
var guidePath = `scoring/${scoringVersion}/${rulesIdentity}/`;

// web/portfolio-model.ts
var portfolioStorageKey = "slopbuzz:companion-portfolio:v1";
var pointRates = Object.freeze({ Common: 10n, Uncommon: 25n, Rare: 100n, Legendary: 400n, Mythic: 1000n });
var scoreRarities = Object.keys(pointRates);

// web/scoring-service.ts
var scoringStorageKey = "slopbuzz:enterprise-score:v2";
var cabinetStorageKey = "slopbuzz:badge-cabinet:v2";
var scoreCategories = [...new Set(meritRules.map((r) => r.category))];

// web/live-office-storage.ts
var liveLegacyKeys = ["slopbuzz:traction:v1", scoringStorageKey, cabinetStorageKey, portfolioStorageKey, discoveryStorageKey, "slopbuzz:custodial:v1", "slopbuzz:putting:v1", "slopbuzz:feline:v1"];

// web/live-office-connection.ts
var LiveOfficeConnection = class {
  pending = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  heartbeat;
  closed = false;
  presenting = false;
  instance;
  opening;
  configuration;
  snapshot;
  joined;
  audio = false;
  publisher = false;
  session = "";
  view = "";
  notice = "";
  worker;
  constructor(worker) {
    this.worker = worker;
    worker.port.onmessage = (event) => this.receive(event.data);
    worker.port.start();
  }
  receive(message) {
    if (message.kind === "hello") {
      const restarted = this.instance !== void 0 && this.instance !== message.instance;
      this.instance = message.instance;
      if (restarted && !this.closed) {
        this.failPending("The browser restarted the shared runtime. Pending operations were not resubmitted; inspect the audit before trying again.");
        this.receive({ kind: "presenter", audio: false, publisher: false });
        void this.handshake().catch((error) => this.receive({ kind: "rejected", id: "", reason: error.message }));
      }
      return;
    }
    if ("id" in message) {
      const waiter = this.pending.get(message.id);
      if (waiter) {
        clearTimeout(waiter.timer);
        this.pending.delete(message.id);
        if (message.kind === "reply" && message.error) waiter.reject(Error(message.error));
        else waiter.resolve(message);
      }
    }
    if (message.kind === "reply" || message.kind === "ready") return;
    if ((message.kind === "snapshot" || message.kind === "joined") && this.snapshot && message.snapshot.session === this.snapshot.session && message.snapshot.sequence < this.snapshot.sequence) {
      if (!this.closed) this.send({ kind: "ack", sequence: message.snapshot.sequence });
      return;
    }
    if (message.kind === "snapshot") this.snapshot = message.snapshot;
    if (message.kind === "joined") {
      this.joined = message;
      this.snapshot = message.snapshot;
    }
    if (this.joined) {
      if (message.kind === "traction" && this.joined.traction) {
        const cells = new Map(this.joined.traction.cells);
        for (const [key, at] of message.delta.set) cells.set(key, at);
        for (const key of message.delta.removed) cells.delete(key);
        this.joined.traction = { ...this.joined.traction, cells: [...cells], estate: message.delta.estate ?? this.joined.traction.estate, floors: message.delta.floors ?? this.joined.traction.floors };
      }
      if (message.kind === "feline-messes") {
        const records = new Map((this.joined.messes || []).map((m) => [m.id, m]));
        for (const m of message.delta.added) records.set(m.id, m);
        for (const id of message.delta.removed) records.delete(id);
        this.joined.messes = [...records.values()];
      }
      if (message.kind === "snapshot") {
        if (this.joined.snapshot.run !== message.snapshot.run) {
          this.joined.folios = [];
          this.joined.finds = [];
          this.joined.packet = void 0;
          this.joined.headers = {};
        }
        this.joined.snapshot = message.snapshot;
      }
      if (message.kind === "score") {
        this.joined.score = message.state;
        this.joined.pending = message.pending;
      }
      if (message.kind === "discoveries") this.joined.discoveries = message.state;
      if (message.kind === "packet") {
        this.joined.packet = message.packet;
        this.joined.headers = message.headers;
      }
      if (message.kind === "disclosed") {
        this.joined.folios = [...this.joined.folios, ...message.folios].slice(-1e3);
        this.joined.finds = [...this.joined.finds, ...message.finds].slice(-100);
      }
    }
    if (message.kind === "presenter") {
      this.audio = message.audio;
      this.publisher = message.publisher;
    }
    try {
      for (const listener of this.listeners) listener(message);
    } finally {
      if ((message.kind === "snapshot" || message.kind === "joined") && !this.closed) this.send({ kind: "ack", sequence: message.snapshot.sequence });
    }
  }
  send(message) {
    if (this.closed) throw Error("The live office connection has closed.");
    this.worker.port.postMessage(message);
  }
  rpc(message, timeout = 12e4) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(message.id);
        reject(Error("The shared runtime stopped responding. The outcome is unknown; inspect the audit before resubmitting."));
      }, timeout);
      this.pending.set(message.id, { resolve, reject, timer });
      try {
        this.send(message);
      } catch (error) {
        clearTimeout(timer);
        this.pending.delete(message.id);
        reject(error);
      }
    });
  }
  failPending(reason) {
    for (const p of this.pending.values()) {
      clearTimeout(p.timer);
      p.reject(Error(reason));
    }
    this.pending.clear();
  }
  handshake() {
    const opening = (async () => {
      const reply = await this.rpc({ ...this.configuration, id: crypto.randomUUID(), session: this.session || this.configuration.session }, 15e3);
      if (reply.kind !== "ready") throw Error("The shared office could not be opened.");
      this.session = reply.session;
      this.view = reply.view || "";
      this.notice = reply.notice || "";
    })();
    this.opening = opening;
    void opening.then(() => {
      if (this.opening === opening) {
        this.opening = void 0;
        this.presence();
      }
    }, () => {
    });
    return opening;
  }
  async connect(config2, scope2) {
    const legacy = {};
    try {
      const keys = [...liveLegacyKeys];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && /^slopbuzz:feline:v1:mess:[1-9][0-9]*$/.test(key)) keys.push(key);
      }
      for (const key of keys) {
        const value = localStorage.getItem(key);
        if (value) legacy[key] = value;
      }
    } catch {
    }
    this.configuration = { kind: "connect", id: "", protocol: liveOfficeProtocol, config: config2, scope: scope2, session: new URL(location.href).searchParams.get("session") || void 0, legacy };
    await this.handshake();
    const presence = () => this.presence();
    for (const event of ["visibilitychange", "site-page-change", "demo-desk-change"]) document.addEventListener(event, presence);
    let beat = 0;
    addEventListener("focus", presence);
    addEventListener("blur", presence);
    this.heartbeat = setInterval(() => {
      if (++beat % 5 === 0 || this.snapshot?.custodial?.drive?.owner === this.view) presence();
    }, 1e3);
    this.presence();
    addEventListener("pagehide", (event) => {
      if (event.persisted) this.send({ kind: "presence", visible: false, eligible: false, focused: false, presenting: this.presenting });
      else this.close();
    });
    addEventListener("pageshow", () => this.presence());
    return this;
  }
  presenterReady() {
    this.presenting = true;
    this.presence();
  }
  presence() {
    if (this.closed || this.opening) return;
    this.send({ kind: "presence", visible: !document.hidden, eligible: this.presenting && document.body?.dataset.sitePage === "demo", focused: document.hasFocus(), presenting: this.presenting });
  }
  subscribe(listener) {
    this.listeners.add(listener);
    if (this.joined) listener({ ...this.joined, snapshot: this.snapshot || this.joined.snapshot });
    return () => this.listeners.delete(listener);
  }
  command(action) {
    if (!this.snapshot) return;
    const run = this.snapshot.run;
    const send = () => {
      if (run !== this.snapshot?.run) {
        this.receive({ kind: "rejected", id: "", reason: "The run changed before this action could be sent." });
        return;
      }
      this.send({ kind: "command", command: { id: crypto.randomUUID(), session: this.session, run, action } });
    };
    if (this.opening) void this.opening.then(send).catch((error) => this.receive({ kind: "rejected", id: "", reason: error.message }));
    else send();
  }
  async request(path, options = {}, proclamation = false) {
    if (this.opening) await this.opening;
    const reply = await this.rpc({ kind: "request", id: crypto.randomUUID(), path, method: options.method, headers: Object.fromEntries(new Headers(options.headers)), proclamation });
    if (reply.kind !== "reply" || !reply.result) throw Error("Unrecognized runtime reply.");
    return new Response(reply.result.body, { status: reply.result.status, headers: reply.result.headers });
  }
  proclamation(path) {
    return this.request(path, {}, true);
  }
  close() {
    if (this.closed) return;
    this.send({ kind: "detach" });
    this.closed = true;
    clearInterval(this.heartbeat);
    this.worker.port.close();
    this.failPending("The view closed; the shared run may still be active.");
  }
};
var connectionKey = /* @__PURE__ */ Symbol.for("slopbuzz:live-office-connection:v1");
async function connectLiveOffice(config2, scope2) {
  const host = globalThis;
  return host[connectionKey] ??= (async () => {
    if (typeof SharedWorker === "undefined") {
      document.documentElement.dataset.liveOfficeUnavailable = "This browser does not support shared office sessions. The demo and live tour run together in this tab.";
      return;
    }
    let connection;
    try {
      connection = new LiveOfficeConnection(new SharedWorker(new URL(config2.assets + "live-office-worker.js", scope2), { name: "slopbuzz-live-v1:" + scope2 + ":" + config2.revision }));
      return await connection.connect(config2, scope2);
    } catch (error) {
      connection?.close();
      document.documentElement.dataset.liveOfficeUnavailable = error.message;
      console.info("Separate-tab tours unavailable:", error.message);
      return;
    }
  })();
}

// web/runtime.ts
var configurationKey = /* @__PURE__ */ Symbol.for("slopbuzz:runtime-configuration:v1");
var configurationURL = releaseFile("runtime-config.json").href;
var configurations = globalThis;
if (configurations[configurationKey] && configurations[configurationKey].url !== configurationURL) throw Error("A different release configuration already owns this page.");
configurations[configurationKey] ||= { url: configurationURL, load: fetch(configurationURL, { cache: "no-cache" }).then((r) => {
  if (!r.ok) throw Error("Deployment configuration is unavailable");
  return r.json();
}) };
var config = await configurations[configurationKey].load;
var BrowserRuntimeClient2 = class extends BrowserRuntimeClient {
  constructor(configuration = config, isolated, transient = false) {
    super(configuration, scope, isolated, transient);
  }
};
if (!["browser", "server"].includes(config.mode)) throw new Error("Unrecognized runtime mode");
var ownerKey = /* @__PURE__ */ Symbol.for("slopbuzz:runtime-owner:v1");
var owners = globalThis;
var edition = [scope, config.mode, config.revision, config.engine].join("|");
if (owners[ownerKey] && owners[ownerKey].edition !== edition) throw Error("A different release already owns this page. Finish the current mandate before refreshing.");
var liveConnection = await connectLiveOffice(config, scope);
owners[ownerKey] ||= { edition, client: liveConnection || (config.mode === "server" ? new ServerRuntimeClient(config) : new BrowserRuntimeClient2(config)) };
var runtime = owners[ownerKey].client;
var request = (path, options) => path === "/openapi.json" && (!options?.method || options.method === "GET") ? fetch(releaseFile("openapi.json")) : runtime.request(path, options);
if ("serviceWorker" in navigator && config.mode === "browser") {
  void (async () => {
    const script = new URL("sw.js", scope), registration = await navigator.serviceWorker.getRegistration(scope);
    const current = registration?.scope === scope && (registration.installing || registration.waiting || registration.active);
    if (current) {
      const installed = new URL(current.scriptURL), recovery = installed.searchParams.get("recovery");
      if (installed.origin === script.origin && installed.pathname === script.pathname && installed.searchParams.size === 1 && recovery && /^[0-9a-f-]{36}$/.test(recovery)) script.search = installed.search;
    }
    await navigator.serviceWorker.register(script, { scope: new URL(scope).pathname });
  })().catch((error) => console.warn("Offline installation unavailable", error));
}
var desks = /^\/(?:companions\/|fizzbuzz|onboarding\/rehearsal|precedent\/rehearsal|procurement\/dossier|capacity\/forecast|healthz|readyz|cache\/status|operations\/|audit\/)/;
function mapOperationalLinks() {
  if (config.mode === "browser") document.querySelectorAll("a[href]").forEach((link) => {
    const url = new URL(link.href);
    const base = new URL(scope).pathname.replace(/\/$/, "");
    const path = url.pathname.slice(base.length) + url.search;
    if (url.origin !== location.origin || !desks.test(path)) return;
    link.href = new URL(`response/?path=${encodeURIComponent(path)}`, scope).href;
  });
}
if (!owners[ownerKey].linksBound) {
  owners[ownerKey].linksBound = true;
  document.addEventListener("site-page-change", mapOperationalLinks);
}
mapOperationalLinks();

// web/companion-story.ts
function node(tag, text) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  return n;
}
function characterStory(c) {
  const fragment = document.createDocumentFragment();
  const glyph = node("span", c.emoji);
  glyph.className = "companion-glyph";
  glyph.setAttribute("aria-hidden", "true");
  fragment.append(glyph, node("p", (c.kind === "pair" ? "Themed emoji pair" : "Single emoji") + " \xB7 " + c.category + " \xB7 " + c.rarity + " \xB7 target frequency: " + c.weight.toLocaleString() + " of 1,000,000,000 tickets."));
  const dl = node("dl");
  for (const [label, value] of [["Personality", c.personality], ["Previously in this extraordinary career", c.backstory], ["Motivating energy", c.energy], ["Ultimate goal", c.goal]]) dl.append(node("dt", label), node("dd", value));
  fragment.append(dl);
  return fragment;
}

// web/companions.ts
var catalogPromise;
async function companionCatalog() {
  if (!catalogPromise) catalogPromise = (async () => {
    const r = await request("/companions/catalog");
    if (!r.ok) throw new Error("The bestiary returned " + r.status + ".");
    const data = await r.json();
    if (data.schema !== "slopbuzz-companions/v1" || data.tickets !== 1e9 || !Array.isArray(data.entries) || data.entries.length < 200) throw new Error("The bestiary supplied an unfamiliar charter.");
    return data;
  })().catch((error) => {
    catalogPromise = void 0;
    throw error;
  });
  return catalogPromise;
}

// web/bestiary.ts
var search = document.querySelector("#bestiary-search");
var category = document.querySelector("#bestiary-category");
var rarity = document.querySelector("#bestiary-rarity");
var kind = document.querySelector("#bestiary-kind");
var list = document.querySelector("#bestiary-results");
var status = document.querySelector("#bestiary-status");
var previous = document.querySelector("#bestiary-previous");
var next = document.querySelector("#bestiary-next");
search.closest("form").addEventListener("submit", (event) => event.preventDefault());
var entries = [];
var page = 0;
var pageSize = 24;
function render() {
  const term = search.value.toLocaleLowerCase().trim();
  const matches = entries.filter((c) => (!kind.value || c.kind === kind.value) && (!category.value || c.category === category.value) && (!rarity.value || c.rarity === rarity.value) && [c.name, c.emoji, c.personality, c.backstory, c.energy, c.goal].join(" ").toLocaleLowerCase().includes(term));
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  page = Math.min(page, pages - 1);
  list.replaceChildren();
  for (const c of matches.slice(page * pageSize, (page + 1) * pageSize)) {
    const article = node("article");
    article.className = "panel bestiary-card";
    article.append(node("h2", c.name), characterStory(c));
    list.append(article);
  }
  status.textContent = matches.length + " companions found. Page " + (page + 1) + " of " + pages + ".";
  previous.disabled = false;
  next.disabled = false;
  previous.setAttribute("aria-disabled", String(page === 0));
  next.setAttribute("aria-disabled", String(page + 1 === pages));
}
for (const control of [search, category, rarity, kind]) control.addEventListener(control === search ? "input" : "change", () => {
  page = 0;
  render();
});
previous.addEventListener("click", () => {
  if (previous.getAttribute("aria-disabled") === "true") return;
  page--;
  render();
});
next.addEventListener("click", () => {
  if (next.getAttribute("aria-disabled") === "true") return;
  page++;
  render();
});
async function load() {
  try {
    status.textContent = "Opening the nonhuman personnel archive\u2026";
    entries = (await companionCatalog()).entries;
    for (const c of [...new Set(entries.map((c2) => c2.category))]) {
      const option = node("option", c);
      option.value = c;
      category.append(option);
    }
    render();
  } catch (error) {
    status.textContent = "The bestiary could not be opened: " + error.message;
    document.querySelector("#bestiary-retry").hidden = false;
  }
}
document.querySelector("#bestiary-retry").addEventListener("click", () => void load());
void load();
