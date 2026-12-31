// Generated from TypeScript by pnpm sounds:generate.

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
var soundEffects = soundDefinitions.map(([id, group2, description, recipe, duration]) => ({
  id,
  group: group2,
  description,
  recipe,
  duration,
  file: group2 === "traction" ? `traction/${id.replace(/^traction-/, "")}.wav` : group2 === "feline" ? `feline/${id}.wav` : group2 === "putting" ? `putting/${id.replace(/^golf-/, "")}.wav` : group2 === "custodial" ? custodialSoundFile(id) : `${group2}/${id}.wav`,
  gain: group2 === "traction" ? id.endsWith("-loop") ? 0.09 : 0.36 : group2 === "feline" ? id === "cat-purr-loop" ? 0.08 : id.includes("aggressive") ? 0.36 : 0.5 : group2 === "putting" ? id.endsWith("-loop") ? 0.08 : 0.5 : id.startsWith("robot-") ? 0.13 : id.startsWith("pest-") ? id.endsWith("-loop") ? 0.13 : 0.6 : id.endsWith("-loop") ? 0.18 : quietGroups.includes(group2) ? 0.38 : group2 === "controls" ? 0.4 : 0.65,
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

// web/sound-traction-edits.ts
var tractionRecordedEdits = {
  "traction-pad-lower": { layers: [{ source: "typewriter-key", start: 0.15, length: 0.1, gain: 0.4 }, { source: "pest-cloth", start: 0.72, length: 0.24, at: 0.11 }], note: "Recorded mechanical key and cloth contact represent a buffing-pad latch lowering. Not a field recording of that attachment." },
  "traction-pad-lift": { layers: [{ source: "typewriter-key", start: 0.2, length: 0.07 }, { source: "drawer-open", start: 0.86, length: 0.17, at: 0.1, gain: 0.4 }], note: "A different key contact and wooden mechanism, used for attachment release." },
  "traction-polisher-loop": { layers: [{ source: "robot-vacuum", start: 63, length: 2, gain: 0.32, lowpassHz: 1700 }, { source: "pest-cloth", start: 4.65, length: 0.32, at: 0.08, gain: 0.11 }, { source: "pest-cloth", start: 0.62, length: 0.4, at: 0.85, gain: 0.1 }, { source: "pest-cloth", start: 6.7, length: 0.25, at: 1.55, gain: 0.1 }], note: "Real Roomba motor with low cloth-contact detail; a crossfaded Foley composite, replacing the motor loop while buffing rather than adding an audio voice." },
  "traction-wheel-glide-01": { layers: [{ source: "chair-on-tile", start: 0.66, length: 0.38, lowpassHz: 2400 }], note: "Short actual furniture friction on tile used as controlled wheel-slip Foley, natural speed." },
  "traction-wheel-glide-02": { layers: [{ source: "chair-on-tile", start: 7.91, length: 0.44, lowpassHz: 2100 }], note: "Separate friction contact from the tile recording; not a pitch-shifted duplicate." },
  "traction-wheel-grip-return": { layers: [{ source: "rolling-chair", start: 10.02, length: 0.21, lowpassHz: 1400 }], note: "Recorded caster contact used as a subdued grip-return cue." },
  "traction-shoe-skid-01": { layers: [{ source: "pest-cloth", start: 0.71, length: 0.25 }, { source: "drawer-close", start: 1.01, length: 0.11, at: 0.25, gain: 0.25, lowpassHz: 1200 }], note: "Physical cloth scuff followed by a low wooden foot-like contact; shoe-skid Foley." },
  "traction-shoe-skid-02": { layers: [{ source: "pest-cloth", start: 4.71, length: 0.28 }, { source: "drawer-open", start: 0.92, length: 0.1, at: 0.29, gain: 0.3, lowpassHz: 1300 }], note: "Separate cloth movement and wood contact; second shoe-skid Foley performance." },
  "traction-cat-paw-scrabble-01": { layers: [{ source: "pest-comb", start: 0.04, length: 0.07 }, { source: "typewriter-key", start: 0.17, length: 0.04, at: 0.08, gain: 0.2 }, { source: "pest-comb", start: 0.22, length: 0.08, at: 0.17, gain: 0.65 }, { source: "pest-cloth", start: 0.72, length: 0.1, at: 0.28, gain: 0.3 }], note: "Irregular comb, key and cloth contacts represent small claws scrabbling for grip. No animal distress recording." },
  "traction-cat-paw-scrabble-02": { layers: [{ source: "pest-comb", start: 0.31, length: 0.08 }, { source: "pest-cloth", start: 4.74, length: 0.09, at: 0.13, gain: 0.3 }, { source: "typewriter-key", start: 0.2, length: 0.05, at: 0.22, gain: 0.3 }, { source: "pest-comb", start: 0.51, length: 0.08, at: 0.33, gain: 0.7 }], note: "A distinct four-contact comb/cloth/key rhythm, used as paw-scrabble Foley." },
  "traction-golf-slick-roll": { layers: [{ source: "golf-roll", start: 6.02, length: 0.6 }], note: "Actual marble rolling on wood at natural speed, used as a brief ball-on-polish contact cue." }
};

// web/sound-feline-sources.ts
var felineRecordingSources = {
  "cat-protest": {
    "title": "Angry Cat Meow",
    "author": "bevibeldesign",
    "url": "https://freesound.org/people/bevibeldesign/sounds/350411/"
  },
  "cat-meow-short": {
    "title": "Cat Meowing",
    "author": "lextrack",
    "url": "https://freesound.org/people/lextrack/sounds/333916/"
  },
  "cat-azul": {
    "title": "Cat (Gato) Meowing",
    "author": "bagenzo",
    "url": "https://freesound.org/people/bagenzo/sounds/714179/"
  },
  "cat-various": {
    "title": "Cat meowing cute various.wav",
    "author": "felipeborges",
    "url": "https://freesound.org/people/felipeborges/sounds/559362/"
  },
  "cat-angry": {
    "title": "Angry Cat",
    "author": "Kinoton",
    "url": "https://freesound.org/people/Kinoton/sounds/656619/"
  },
  "cat-purr": {
    "title": "Cat Purring",
    "author": "aunrea",
    "url": "https://freesound.org/people/aunrea/sounds/485373/"
  },
  "feline-mud": {
    "title": "Squelch.flac",
    "author": "billox30",
    "url": "https://freesound.org/people/billox30/sounds/167927/"
  },
  "feline-cough": {
    "title": "Person coughing",
    "author": "Sadiquecat",
    "url": "https://freesound.org/people/Sadiquecat/sounds/806703/"
  },
  "feline-spray": {
    "title": "Spray Bottle",
    "author": "OwlStorm",
    "url": "https://freesound.org/people/OwlStorm/sounds/212178/"
  }
};

// web/sound-feline-edits.ts
var felineRecordedEdits = {
  "cat-gentle-01": { layers: [{ source: "cat-meow-short", start: 0.01, length: 1.35 }], note: "A real short cat meow, natural speed." },
  "cat-gentle-02": { layers: [{ source: "cat-azul", start: 5e-3, length: 0.99 }], note: "Azul, an orange cat, in a separate natural recording." },
  "cat-gentle-03": { layers: [{ source: "cat-various", start: 1.95, length: 1.1 }], note: "A distinct chirping performance from the cat-meow series, natural speed." },
  "cat-gentle-04": { layers: [{ source: "cat-various", start: 18.6, length: 1.1 }], note: "Another separate cat call, not a pitch-shifted duplicate." },
  "cat-aggressive-01": { layers: [{ source: "cat-angry", start: 0.3, length: 2.1 }], note: "First growling meow from the actual angry-cat recording, natural speed." },
  "cat-aggressive-02": { layers: [{ source: "cat-angry", start: 2.9, length: 1.9 }], note: "Second independent growling cat performance, natural speed." },
  "cat-aggressive-03": { layers: [{ source: "cat-angry", start: 7.05, length: 1.5 }], note: "Third independent cat complaint, natural speed." },
  "cat-aggressive-04": { layers: [{ source: "cat-angry", start: 9.4, length: 2.1 }], note: "Fourth independent growling meow, natural speed." },
  "cat-aggressive-05": { layers: [{ source: "cat-protest", start: 5e-3, length: 1.49 }], note: "The source author performed and pitch-bent a human cat impression. Used as a comic fifth protest, not represented as an animal recording." },
  "cat-defecate-01": { layers: [{ source: "feline-mud", start: 2.6, length: 0.7 }, { source: "pest-cloth", start: 0.72, length: 0.25, at: 0.8, gain: 0.2 }], note: "Wet muddy boot plop and a paw-like cloth shuffle, used as defecation Foley." },
  "cat-defecate-02": { layers: [{ source: "feline-mud", start: 7.2, length: 1.2 }], note: "Two separate boot contacts in a muddy puddle; natural-speed deposit Foley." },
  "cat-defecate-03": { layers: [{ source: "feline-mud", start: 8.6, length: 0.9 }, { source: "drawer-close", start: 0.7, length: 0.18, at: 0.9, gain: 0.2, lowpassHz: 800 }], note: "A third muddy squelch and softened wooden thump, used as deposit Foley." },
  "cat-defecate-04": { layers: [{ source: "feline-mud", start: 10.4, length: 1.5 }], note: "A different, longer muddy contact; no synthesized noise or pitched duplicates." },
  "cat-hairball-01": { layers: [{ source: "feline-cough", start: 1.95, length: 1.1, rate: 1.2 }, { source: "feline-mud", start: 2.8, length: 0.4, at: 1.05, gain: 0.3 }], note: "A performed human cough sped up 20% and a soft muddy landing, explicitly hairball Foley." },
  "cat-hairball-02": { layers: [{ source: "feline-cough", start: 4.8, length: 1.45, rate: 1.2 }, { source: "pest-cloth", start: 4.7, length: 0.25, at: 1.3, gain: 0.3 }], note: "A separate double-cough performance and soft cloth flop; human Foley, not a distressed animal." },
  "cat-hairball-03": { layers: [{ source: "feline-cough", start: 8.1, length: 1.3, rate: 1.2 }, { source: "feline-mud", start: 7.9, length: 0.35, at: 1.2, gain: 0.25 }], note: "A third performed cough sequence with a distinct landing." },
  "cat-hairball-04": { layers: [{ source: "feline-cough", start: 16.15, length: 1.4, rate: 1.2 }, { source: "pest-cloth", start: 0.72, length: 0.25, at: 1.25, gain: 0.35 }], note: "A fourth separate cough performance and dry cloth drop." },
  "cat-purr-loop": { layers: [{ source: "cat-purr", start: 2, length: 2 }], note: "Actual close-recorded purring, natural speed, quiet crossfaded loop." },
  "cat-paw-ball": { layers: [{ source: "golf-hit", start: 2.28, length: 0.23, lowpassHz: 1800 }], note: "The existing recorded golf contact, softened for a small paw tap." },
  "cat-hop": { layers: [{ source: "pest-cloth", start: 4.7, length: 0.3, lowpassHz: 1500 }], note: "A short cloth landing used as soft-paw Foley." },
  "cat-scamper": { layers: [{ source: "pest-cloth", start: 0.72, length: 0.2 }, { source: "pest-cloth", start: 4.7, length: 0.22, at: 0.24 }, { source: "pest-cloth", start: 0.72, length: 0.2, at: 0.52, gain: 0.6 }], note: "Alternating recorded cloth footfalls; a short, dry scamper." },
  "cat-pest-play": { layers: [{ source: "pest-paper", start: 0, length: 0.2 }, { source: "golf-hit", start: 2.28, length: 0.14, at: 0.24, gain: 0.25 }], note: "Tiny paper flick and soft physical tap used for pawing a pest." },
  "cat-pest-eat": { layers: [{ source: "pest-mouth", start: 0.45, length: 0.3 }, { source: "pest-paper", start: 0.2, length: 0.2, at: 0.28, gain: 0.2 }], note: "Recorded mouth contact and tiny dry crunch, deliberately understated eating Foley." },
  "spray-trigger": { layers: [{ source: "feline-spray", start: 0.56, length: 0.16 }], note: "Mechanical onset from a real hand-pumped spray bottle." },
  "spray-water": { layers: [{ source: "feline-spray", start: 1.55, length: 0.55 }], note: "One actual water-mist spray, natural speed." },
  "roomba-defecation-clean": { layers: [{ source: "feline-mud", start: 7.7, length: 0.55 }, { source: "robot-vacuum", start: 40, length: 0.68, gain: 0.08 }], note: "Physical wet pickup Foley over a recorded Roomba motor." },
  "roomba-hairball-clean": { layers: [{ source: "pest-paper", start: 0, length: 0.55 }, { source: "robot-vacuum", start: 40, length: 0.63, gain: 0.1 }], note: "Dry paper-fiber pickup Foley over a recorded Roomba motor." }
};

// web/sound-putting-sources.ts
var puttingRecordingSources = {
  "golf-cup": {
    "title": "golf_putting.wav",
    "author": "inbeeld",
    "url": "https://freesound.org/people/inbeeld/sounds/21878/"
  },
  "golf-hit": {
    "title": "golf club hit series.wav",
    "author": "Mikes-MultiMedia",
    "url": "https://freesound.org/people/Mikes-MultiMedia/sounds/402994/"
  },
  "golf-clap": {
    "title": "Light, slow uncomfortable clapping",
    "author": "TurboFool",
    "url": "https://freesound.org/people/TurboFool/sounds/561020/"
  },
  "golf-roll": {
    "title": "Marble (single) rolling on wooden floor.wav",
    "author": "LiezelDippenaar",
    "url": "https://freesound.org/people/LiezelDippenaar/sounds/707545/"
  }
};

// web/sound-putting-edits.ts
var puttingRecordedEdits = {
  "golf-putt-soft": { layers: [{ source: "golf-hit", start: 2.28, length: 0.23 }], note: "A lighter strike from the actual golf club / ball series at natural speed." },
  "golf-putt-firm": { layers: [{ source: "golf-hit", start: 0.89, length: 0.31 }], note: "A stronger golf contact from a different strike, natural speed." },
  "golf-roll-felt-loop": { layers: [{ source: "golf-roll", start: 3, length: 1.2, lowpassHz: 650 }], note: "A single rolling marble, softened for felt Foley. The source surface is wood, not felt." },
  "golf-roll-wood-loop": { layers: [{ source: "golf-roll", start: 5.1, length: 1.4 }], note: "Actual hard ball rolling on a wooden floor; crossfaded loop, natural speed." },
  "golf-impact-wood": { layers: [{ source: "golf-hit", start: 7.4, length: 0.2, gain: 0.6 }, { source: "drawer-open", start: 0.9, length: 0.17, at: 0.02, gain: 0.4 }], note: "Recorded golf contact plus a wooden drawer stop, used as ball/wood Foley." },
  "golf-impact-metal": { layers: [{ source: "golf-hit", start: 9.2, length: 0.14 }, { source: "pest-glass", start: 0.15, length: 0.3, at: 0.025, gain: 0.3 }], note: "Golf contact and glass resonance used as a small metal-obstacle Foley; not a field recording of metal." },
  "golf-impact-rubber": { layers: [{ source: "golf-hit", start: 2.28, length: 0.16, lowpassHz: 1300 }, { source: "pest-cork", start: 1.405, length: 0.19, at: 0.04, gain: 0.4 }], note: "Softened real ball strike and cork pop for rubber contact." },
  "golf-sand-settle": { layers: [{ source: "pest-cloth", start: 0.72, length: 0.3, lowpassHz: 2400 }], note: "A short physical cloth scrape used as sand-settling Foley." },
  "golf-cup-drop": { layers: [{ source: "golf-cup", start: 0.36, length: 0.84 }], note: "Actual golf ball dropping into a hole, recorded from one metre away." },
  "golf-ball-return": { layers: [{ source: "drawer-open", start: 0.8, length: 0.22 }, { source: "golf-cup", start: 0.48, length: 0.23, at: 0.24 }], note: "Recorded wood mechanism followed by the golf ball settling in a return tray." },
  "golf-applause": { layers: [{ source: "golf-clap", start: 2.3, length: 1.79 }], note: "A short excerpt of a real small, awkwardly polite audience; no crowd synthesis." },
  "golf-impact-chair-caster": { layers: [{ source: "rolling-chair", start: 9.7, length: 0.28 }, { source: "golf-hit", start: 2.28, length: 0.15, at: 0.12, gain: 0.7 }], note: "Actual caster rattle plus golf-ball contact, layered for the collision." },
  "golf-impact-shoe": { layers: [{ source: "pest-cloth", start: 4.7, length: 0.17, gain: 0.5 }, { source: "golf-hit", start: 2.28, length: 0.19, at: 0.08 }], note: "Recorded cloth scuff and light golf contact used as shoe/ball Foley." },
  "golf-roomba-ball-ingestion": { layers: [{ source: "golf-cup", start: 0.4, length: 0.62 }, { source: "pest-rattle", start: 4.22, length: 0.47, at: 0.32, gain: 0.6 }, { source: "robot-vacuum", start: 40, length: 0.45, at: 0.15, gain: 0.08 }], note: "Golf-ball clatter, toy-bin rattle and an actual Roomba motor. A comic composite, not a real golf-ball vacuum experiment." },
  "golf-hole-in-none": { layers: [{ source: "pest-spring", start: 0.25, length: 0.42, gain: 0.6 }, { source: "golf-clap", start: 4.15, length: 0.95, at: 0.28 }], note: "A real spring twang followed by sheepish claps; first-time trophy only." }
};

// web/sound-custodial-sources.ts
var custodialRecordingSources = {
  "robot-vacuum": {
    "title": "Robot vacuum",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/robot-vacuum-s1623.html"
  },
  "pest-zipper": {
    "title": "Zipper #3",
    "author": "DenisChardonnet",
    "url": "https://bigsoundbank.com/zipper-3-s0271.html"
  },
  "pest-paper": {
    "title": "Ball paper #5",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/ball-paper-5-s1224.html"
  },
  "pest-cricket": {
    "title": "Field cricket",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/field-cricket-s1020.html"
  },
  "pest-cork": {
    "title": "Champagne Cork #1",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/champagne-cork-s0211.html"
  },
  "pest-foil": {
    "title": "Aluminium foil #3",
    "author": "DenisChardonnet",
    "url": "https://bigsoundbank.com/aluminium-foil-2-s0348.html"
  },
  "pest-ratchet": {
    "title": "Ratchet tensioner",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/ratchet-tensioner-s1824.html"
  },
  "pest-comb": {
    "title": "Comb teeth #1",
    "author": "DenisChardonnet",
    "url": "https://bigsoundbank.com/comb-teeth-1-s0349.html"
  },
  "pest-cloth": {
    "title": "Cloth",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/cloth-s0013.html"
  },
  "pest-spring": {
    "title": "Large spring",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/large-spring-s0206.html"
  },
  "pest-mouth": {
    "title": "Mouth Noises #1",
    "author": "DavidGreck",
    "url": "https://bigsoundbank.com/mouth-noises-1-s0352.html"
  },
  "pest-rattle": {
    "title": "Rattle (toy)",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/rattle-toy-s0371.html"
  },
  "pest-glass": {
    "title": "Glass, Placed on Table",
    "author": "Joseph SARDIN",
    "url": "https://bigsoundbank.com/glass-placed-on-table-s1204.html"
  }
};

// web/sound-custodial-edits.ts
var cut = (source, start, length, at = 0, gain = 1, lowpassHz) => ({ source, start, length, at, gain, ...lowpassHz ? { lowpassHz } : {} });
var taps = (source, start, length, times, gain = 1) => times.map((at, i) => cut(source, start + i * 7e-3, length, at, gain * (i % 2 ? 0.7 : 1)));
var designs = [
  ["cockroach", [cut("pest-ratchet", 3.08, 0.13), cut("drawer-close", 0.96, 0.09, 0.13, 0.5)], [cut("pest-paper", 0.62, 0.17), cut("pest-paper", 1.02, 0.16, 0.25), cut("pest-paper", 1.48, 0.12, 0.54), cut("pest-paper", 0.88, 0.1, 0.8)], [cut("drawer-close", 0.92, 0.18, 0, 1, 1600), cut("pest-rattle", 4.22, 0.23, 0.22, 0.65)], "Dry mechanism clack, irregular paper scuttle, wooden intake thud and bin rattle."],
  ["ant", [cut("typewriter-key", 0.16, 0.05), cut("typewriter-key", 0.19, 0.04, 0.12, 0.4)], [...taps("typewriter-key", 0.17, 0.025, [0, 0.09, 0.2, 0.32, 0.46, 0.6, 0.73, 0.88], 0.45)], [cut("pest-mouth", 0.25, 0.22), cut("pest-cork", 1.41, 0.1, 0.27, 0.15)], "Tiny mechanical ticks in an eight-footfall rhythm, ending with recorded mouth Foley."],
  ["house-spider", [cut("pest-spring", 0.25, 0.4, 0, 0.7)], [...taps("pest-mouth", 0.88, 0.045, [0, 0.17, 0.25, 0.55, 0.65], 0.6), cut("pest-cloth", 0.51, 0.08, 0.83, 0.5)], [cut("pest-mouth", 1.81, 0.25), cut("pest-spring", 7.55, 0.22, 0.23, 0.35)], "Real spring twang, uneven mouth/cloth taps and a springy suction-like mouth sound."],
  ["house-centipede", [cut("pest-ratchet", 0.88, 0.4)], [cut("pest-ratchet", 2.7, 0.93, 0, 0.8)], [cut("pest-zipper", 0.01, 0.53)], "Recorded ratchet flourish and many-legged rattle, with a real zipper capture."],
  ["cricket", [cut("pest-cricket", 1.55, 0.43)], [cut("typewriter-key", 0.15, 0.09), cut("typewriter-key", 0.18, 0.06, 0.4, 0.65), cut("pest-cricket", 4.25, 0.18, 0.69, 0.2)], [cut("pest-cricket", 5.2, 0.25), cut("pest-mouth", 0.9, 0.18, 0.28)], "Actual field-cricket chirps, separated takeoff/landing taps, then chirp and mouth pop."],
  ["silverfish", [cut("pest-foil", 1.86, 0.25)], [cut("pest-foil", 5.23, 0.2), cut("pest-foil", 6.08, 0.18, 0.33), cut("pest-foil", 6.3, 0.16, 0.72)], [cut("pest-zipper", 0.31, 0.24), cut("pest-foil", 3.5, 0.18, 0.3, 0.4)], "Recorded foil flicks and skitters, ending with a short zipper and foil slide."],
  ["earwig", [cut("pest-comb", 0.04, 0.08), cut("pest-comb", 0.21, 0.08, 0.17)], [...taps("pest-ratchet", 1.01, 0.06, [0, 0.24, 0.49, 0.8]), cut("pest-cloth", 4.7, 0.12, 0.59, 0.3)], [cut("typewriter-key", 0.16, 0.09), cut("typewriter-key", 0.2, 0.08, 0.15, 0.7), cut("drawer-close", 1.01, 0.13, 0.3, 0.55)], "Paired comb snaps, ratchet feet with cloth contact, and a double click-clunk."],
  ["woodlouse", [cut("drawer-open", 0.87, 0.2, 0, 0.8, 1800)], [cut("pest-rattle", 0.54, 0.3, 0, 0.7, 1300), cut("pest-rattle", 0.92, 0.3, 0.5, 0.5, 1300)], [cut("pest-glass", 0.15, 0.3, 0, 1, 2200), cut("drawer-close", 1.04, 0.09, 0.33, 0.15)], "Wooden contact, a soft rolling rattle, and a rounded glass tock."],
  ["carpet-beetle", [cut("pest-cork", 5e-3, 0.17, 0, 0.6, 2200)], [cut("pest-cloth", 0.72, 0.28), cut("pest-cloth", 4.72, 0.24, 0.43), cut("pest-cloth", 6.77, 0.18, 0.75)], [cut("pest-mouth", 1.33, 0.22, 0, 1, 1500), cut("pest-paper", 1.2, 0.13, 0.29, 0.2)], "A cork click, actual cloth scrabbling, and a hollow mouth-Foley bop."],
  ["millipede", [cut("pest-comb", 0.01, 0.43)], [cut("pest-comb", 0.13, 0.8, 0, 0.8, 1900)], [cut("pest-rattle", 4.26, 0.5, 0, 1, 2600)], "A real comb flutter and rolling teeth, followed by a tumbling toy rattle."],
  ["weevil", [cut("drawer-close", 0.94, 0.13, 0, 1, 2500), cut("pest-glass", 3.19, 0.05, 0.22, 0.12)], [...taps("drawer-open", 0.91, 0.04, [0, 0.13, 0.39, 0.7, 0.83], 0.7)], [cut("pest-cork", 1.405, 0.21, 0, 1, 1800), cut("pest-mouth", 1.4, 0.15, 0.29, 0.35)], "A wooden knock, five stuttering clops, and a real cork plop with mouth resonance."],
  ["stink-bug", [cut("pest-paper", 1.02, 0.27), cut("pest-rattle", 0.1, 0.12, 0.28, 0.4)], [cut("pest-paper", 1.52, 0.19), cut("pest-paper", 0.7, 0.22, 0.36), cut("pest-comb", 0.6, 0.14, 0.75, 0.45)], [cut("pest-mouth", 3.06, 0.48, 0, 1, 1800)], "Dry paper-and-rattle wings, papery shuffle, and a comic recorded mouth gulp."]
];
var custodialRecordedEdits = {
  "robot-start": { layers: [cut("robot-vacuum", 5.3, 2.4)], note: "Actual Roomba i7 motor engaging at natural speed; mechanical source for the classic-looking robot." },
  "robot-idle-loop": { layers: [cut("robot-vacuum", 30, 2, 0, 1, 1800)], note: "Subdued real vacuum bed; crossfaded loop." },
  "robot-hardfloor-loop": { layers: [cut("robot-vacuum", 73, 3)], note: "Recorded running Roomba motor and brush at natural speed." },
  "robot-carpet-loop": { layers: [cut("robot-vacuum", 105, 3, 0, 1, 1400)], note: "A separate recorded pass, softened for carpet; the source does not identify its floor surface." },
  "robot-turn": { layers: [cut("pest-ratchet", 4.23, 0.28, 0, 0.4), cut("robot-vacuum", 40, 0.3, 0.03, 0.7)], note: "Recorded short mechanism adjustment layered with real Roomba motor." },
  "robot-bumper": { layers: [cut("drawer-close", 0.95, 0.22, 0, 1, 1e3)], note: "A soft wooden impact used as bumper Foley, not a recorded Roomba collision." },
  "robot-debris-pickup": { layers: [cut("pest-paper", 0.96, 0.28)], note: "A recorded paper crackle used for the brush collecting a scrap." },
  "robot-wind-down": { layers: [cut("robot-vacuum", 156, 2)], note: "The actual end of the vacuum run and motor spin-down." },
  "robot-dock": { layers: [cut("drawer-open", 0.9, 0.18, 0, 0.8, 1700), cut("typewriter-key", 0.18, 0.13, 0.23, 0.3)], note: "Gentle mechanical seating Foley assembled from two recorded contacts." },
  "robot-stop": { layers: [cut("robot-vacuum", 156.65, 0.65)], note: "The final recorded release of the Roomba motor." }
};
for (const [id, spawn, move, capture, note] of designs) {
  custodialRecordedEdits[`pest-${id}-spawn`] = { layers: spawn, note };
  custodialRecordedEdits[`pest-${id}-move-loop`] = { layers: move, note };
  custodialRecordedEdits[`pest-${id}-capture`] = { layers: capture, note };
}

// web/sound-recordings.ts
var recordingSources = {
  ...custodialRecordingSources,
  ...puttingRecordingSources,
  ...felineRecordingSources,
  "rolling-chair": { title: "ROLLING CHAIR.wav", author: "slugore", url: "https://freesound.org/people/slugore/sounds/94640/" },
  "airliner-approach": { title: "airliner_approach_1.aif", author: "Heigh-hoo", url: "https://freesound.org/people/Heigh-hoo/sounds/51490/" },
  "airliner-takeoff": { title: "Embraer 175: Take off and climb (more engine)", author: "flood-mix", url: "https://freesound.org/people/flood-mix/sounds/504723/" },
  "electric-fan": { title: "Electric fan #1", author: "Joseph SARDIN", url: "https://bigsoundbank.com/electric-fan-1-s0078.html" },
  "laser-printer": { title: "Laser printer start", author: "Joseph SARDIN", url: "https://bigsoundbank.com/laser-printer-start-s0394.html" },
  "chair-on-tile": { title: "Chair", author: "Joseph SARDIN", url: "https://bigsoundbank.com/chair-s0666.html" },
  "typewriter-typing": { title: "Typewriter #1", author: "Joseph SARDIN", url: "https://bigsoundbank.com/typewriter-s1065.html" },
  "drawer-open": { title: "Wooden drawer, opening", author: "Joseph SARDIN", url: "https://bigsoundbank.com/wooden-drawer-opening-s1499.html" },
  "drawer-close": { title: "Wooden drawer, closing", author: "Joseph SARDIN", url: "https://bigsoundbank.com/wooden-drawer-closing-s1500.html" },
  "typewriter-key": { title: "Typewriter, Key", author: "Joseph SARDIN", url: "https://bigsoundbank.com/typewriter-key-s2842.html" }
};
var recordingLicense = { name: "CC0 1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/" };
var recordedEdits = {
  ...tractionRecordedEdits,
  ...custodialRecordedEdits,
  ...puttingRecordedEdits,
  ...felineRecordedEdits,
  "flight-launch": { layers: [{ source: "airliner-takeoff", start: 1.1, length: 2.8 }], note: "Actual Embraer engine accelerating; natural pitch and speed." },
  "flight-glide-loop": { layers: [{ source: "airliner-approach", start: 4, length: 4 }], note: "Exterior airliner engine; crossfaded loop at natural speed." },
  "flight-holding-loop": { layers: [{ source: "airliner-takeoff", start: 7.5, length: 4.8 }], note: "Steady cabin engine from the climb; crossfaded loop at natural speed." },
  "flight-land": { layers: [{ source: "airliner-approach", start: 9.7, length: 2.2 }], note: "Receding aircraft pass-by, used for arrival; this is not a recorded touchdown." },
  "flight-fan-turn": { layers: [{ source: "typewriter-key", start: 0.14, length: 0.11, gain: 0.15 }, { source: "electric-fan", start: 0.2, length: 0.6, at: 0.04, gain: 12 }], note: "Recorded switch-like key click followed by a real fan motor." },
  "flight-gust": { layers: [{ source: "electric-fan", start: 1.4, length: 0.65 }], note: "Short excerpt of a real electric fan at natural pitch." },
  "race-grid-assembly": { layers: [{ source: "rolling-chair", start: 4.2, length: 1 }], note: "Caster movement and floor knocks from the rolling-chair recording." },
  "race-casters-loop": { layers: [{ source: "rolling-chair", start: 3, length: 4 }], note: "Actual plastic casters over concrete grit; crossfaded loop, natural speed." },
  "race-corner-squeak": { layers: [{ source: "chair-on-tile", start: 0.5, length: 0.7 }], note: "Recorded chair friction on tile, used for the corner scrape." },
  "race-handoff-rolling": { layers: [{ source: "rolling-chair", start: 9.7, length: 0.55 }], note: "A short caster rattle and floor-joint knock." },
  "race-handoff-stamp": { layers: [{ source: "rolling-chair", start: 9.8, length: 0.2, gain: 0.4 }, { source: "drawer-close", start: 0.92, length: 0.19, at: 0.22, rate: 0.82, lowpassHz: 1400 }], note: "Recorded wheel stop and a wooden closure impact used as stamp Foley." },
  "relocation-furniture-slide": { layers: [{ source: "chair-on-tile", start: 5.8, length: 1.2 }], note: "Real chair dragged across a tiled floor." },
  "prop-chair-squeak": { layers: [{ source: "chair-on-tile", start: 7.8, length: 0.8 }], note: "A different movement in the chair-on-tile recording." },
  "printer-line": { layers: [{ source: "laser-printer", start: 7.1, length: 1.1 }], note: "Epson laser-printer mechanism; natural pitch and speed." },
  "prop-ticket-dispenser": { layers: [{ source: "laser-printer", start: 1.7, length: 0.8 }], note: "Recorded printer feed mechanism used for the ticket dispenser." },
  "glyph-requisition": { layers: [{ source: "typewriter-typing", start: 2.1, length: 0.7 }], note: "Actual mechanical typing with its original uneven rhythm." },
  "output-number": { layers: [{ source: "typewriter-key", start: 0.145, length: 0.14 }], note: "Recorded Hermes Precisa 305 key strike." },
  "ui-button-click": { layers: [{ source: "typewriter-key", start: 0.145, length: 0.12 }], note: "Shortened recording of a mechanical key." },
  "ui-copy-confirmed": { layers: [{ source: "typewriter-key", start: 0.145, length: 0.22, rate: 0.92 }], note: "Mechanical key and its return; slightly slowed." },
  "prop-drawer-open": { layers: [{ source: "drawer-open", start: 0.05, length: 0.95 }], note: "Actual wooden drawer opening, including its end-stop clunk." },
  "mandate-stopped": { layers: [{ source: "drawer-close", start: 0.22, length: 0.95 }], note: "Actual wooden drawer closing, including the final thud." },
  "audit-filed": { layers: [{ source: "drawer-close", start: 0.8, length: 0.35 }], note: "The final travel and latch of the recorded wooden drawer." },
  "approval-stamp": { layers: [{ source: "drawer-close", start: 0.92, length: 0.19, rate: 0.82, lowpassHz: 1400 }], note: "Recorded wooden closure thud, slowed and darkened for stamp Foley." },
  "rejection-stamp": { layers: [{ source: "drawer-close", start: 0.92, length: 0.17, rate: 0.9, lowpassHz: 1400 }, { source: "drawer-close", start: 0.92, length: 0.19, at: 0.21, rate: 0.82, lowpassHz: 1400 }], note: "Two edits of a recorded wooden impact, used as impatient stamp Foley." },
  "notary-seal": { layers: [{ source: "typewriter-key", start: 0.145, length: 0.15, gain: 0.16 }, { source: "drawer-close", start: 0.92, length: 0.19, at: 0.14, rate: 0.75, lowpassHz: 1100 }], note: "Recorded mechanical click and weighted wooden impact, used as seal-press Foley." },
  "heist-stamp-returned": { layers: [{ source: "drawer-close", start: 0.91, length: 0.22, rate: 0.9, lowpassHz: 1800 }], note: "A recorded wooden impact used for the stamp being set down." }
};

// web/sound-review.ts
var query = (id) => document.getElementById(id);
var asset = (path) => new URL(path, new URL(document.documentElement.dataset.soundBase || "./", document.baseURI)).href;
var search = query("search");
var group = query("group");
var mode = query("mode");
var volume = query("volume");
var status = query("status");
for (const name of new Set(soundEffects.map((s) => s.group))) {
  const option = document.createElement("option");
  option.textContent = name;
  group.append(option);
}
for (const sound of soundEffects) {
  const row = document.createElement("tr");
  row.dataset.sound = sound.id;
  row.dataset.group = sound.group;
  const file = row.insertCell(), link = document.createElement("a"), small = document.createElement("small");
  link.href = asset(sound.file);
  link.download = "";
  link.textContent = sound.id + ".wav";
  small.textContent = sound.group + (sound.loop ? " \xB7 loops in the demo" : "");
  file.append(link, small);
  const description = row.insertCell();
  description.textContent = sound.description;
  const edit = recordedEdits[sound.id], provenance = document.createElement("small");
  if (edit) {
    provenance.append("Recording: ");
    for (const [index, id] of [...new Set(edit.layers.map((layer) => layer.source))].entries()) {
      if (index) provenance.append(" + ");
      const source = recordingSources[id], credit = document.createElement("a");
      credit.href = source.url;
      credit.textContent = source.title + " \u2014 " + source.author;
      provenance.append(credit);
    }
    const license = document.createElement("a");
    license.href = recordingLicense.url;
    license.textContent = recordingLicense.name;
    provenance.append(" \xB7 ", license);
    const note = document.createElement("small");
    note.textContent = edit.note;
    description.append(note);
  } else provenance.textContent = "Original synthesized effect";
  description.append(provenance);
  row.insertCell().textContent = sound.duration.toFixed(2) + "s";
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.play = sound.id;
  button.textContent = "Play";
  button.setAttribute("aria-label", "Play " + sound.id);
  row.insertCell().append(button);
  query("effects").append(row);
}
var player = new Audio();
player.preload = "none";
var serial = 0;
var timer;
var finish;
var mix;
var mixVolume;
var current;
function level() {
  player.volume = Number(volume.value) / 100 * (mode.value === "demo" && current ? soundById.get(current).gain : 1);
  if (mixVolume) mixVolume.gain.value = Number(volume.value) / 100;
}
function stop() {
  ++serial;
  clearTimeout(timer);
  finish?.();
  finish = void 0;
  player.pause();
  player.removeAttribute("src");
  player.load();
  current = void 0;
  if (mix) void mix.close();
  mix = void 0;
  mixVolume = void 0;
  for (const row of document.querySelectorAll("[data-playing]")) row.removeAttribute("data-playing");
}
function matching() {
  const text = search.value.trim().toLowerCase();
  return soundEffects.filter((s) => (!group.value || s.group === group.value) && (!text || (s.id + " " + s.description).toLowerCase().includes(text)));
}
function filter() {
  const matches = new Set(matching().map((s) => s.id));
  for (const row of document.querySelectorAll("[data-sound]")) row.hidden = !matches.has(row.dataset.sound);
  query("count").textContent = `${matches.size} of ${soundEffects.length} effects`;
}
async function play(ids) {
  stop();
  const ticket = serial;
  for (const id of ids) {
    if (ticket !== serial) break;
    current = id;
    const sound = soundById.get(id);
    level();
    player.src = asset(sound.file);
    const row = document.querySelector(`[data-sound="${id}"]`);
    row.dataset.playing = "true";
    status.textContent = `Playing ${id}.wav \xB7 ${sound.description}`;
    try {
      await new Promise((resolve, reject) => {
        finish = resolve;
        player.onended = () => resolve();
        player.onerror = () => reject(Error("This WAV could not be played."));
        void player.play().catch(reject);
      });
    } catch (error) {
      if (ticket === serial) {
        stop();
        status.textContent = error.message;
      }
      break;
    } finally {
      row.removeAttribute("data-playing");
    }
    if (ticket !== serial) break;
    await new Promise((resolve) => {
      finish = resolve;
      timer = setTimeout(resolve, 450);
    });
  }
  if (ticket === serial) {
    stop();
    status.textContent = "Listening complete. Choose another sound or sequence.";
  }
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-play]");
  if (button) void play([button.dataset.play]);
});
query("stop").addEventListener("click", () => {
  stop();
  status.textContent = "Listening stopped.";
});
query("play-group").addEventListener("click", () => void play(matching().map((s) => s.id)));
search.addEventListener("input", filter);
group.addEventListener("change", filter);
volume.addEventListener("input", level);
mode.addEventListener("change", level);
for (const [name, ids] of Object.entries(soundSequences)) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = name;
  button.addEventListener("click", () => void play(ids));
  query("sequences").append(button);
}
var chase = document.createElement("button");
chase.type = "button";
chase.textContent = "Roomba + cricket: full chase mix";
query("sequences").prepend(chase);
chase.addEventListener("click", () => void (async () => {
  stop();
  const ticket = serial, context = new AudioContext();
  mix = context;
  mixVolume = context.createGain();
  mixVolume.connect(context.destination);
  level();
  await context.resume();
  status.textContent = "Loading the eight-second chase mix\u2026";
  const events = [["robot-start", 0], ["robot-hardfloor-loop", 0.7, 6], ["pest-cricket-spawn", 2], ["pest-cricket-move-loop", 2.5, 2.7], ["pest-cricket-capture", 5.2], ["robot-wind-down", 6.6]];
  try {
    const buffers = await Promise.all(events.map(async ([id]) => context.decodeAudioData(await (await fetch(asset(soundById.get(id).file))).arrayBuffer())));
    if (ticket !== serial) return;
    const start = context.currentTime + 0.1;
    events.forEach(([id, at, duration], index) => {
      const sound = soundById.get(id), source = context.createBufferSource(), gain = context.createGain();
      source.buffer = buffers[index];
      source.loop = !!duration;
      gain.gain.value = sound.gain;
      source.connect(gain);
      gain.connect(mixVolume);
      if (id === "robot-hardfloor-loop") for (const cue of [2, 5.2]) {
        gain.gain.setValueAtTime(sound.gain * 0.22, start + cue);
        gain.gain.linearRampToValueAtTime(sound.gain, start + cue + 0.65);
      }
      source.start(start + at);
      if (duration) source.stop(start + at + duration);
    });
    status.textContent = "Full chase mix: recorded vacuum, cricket arrival and movement, capture, then parking. Demo balance; volume remains adjustable.";
    timer = setTimeout(() => {
      if (ticket === serial) {
        stop();
        status.textContent = "Chase mix complete.";
      }
    }, 8500);
  } catch (error) {
    if (ticket === serial) {
      stop();
      status.textContent = "Chase preview failed: " + error.message;
    }
  }
})());
query("source-credits").href = asset("SOURCES.md");
var requestedGroup = new URL(location.href).searchParams.get("group");
if (requestedGroup && [...group.options].some((o) => o.value === requestedGroup)) group.value = requestedGroup;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stop();
    status.textContent = "Listening stopped while the gallery is hidden.";
  }
});
addEventListener("pagehide", stop);
filter();
