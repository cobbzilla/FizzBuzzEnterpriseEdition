// Generated from web/*.ts by scripts/build.ts. Do not edit.

// web/leaderboard-model.ts
var leaderboardAPI = "/api/high-scores";
var participationKey = "slopbuzz:high-scores:participation:v1";
var pendingScoresKey = "slopbuzz:high-scores:pending:v1";
function leaderboardName(value) {
  if (typeof value !== "string") throw Error("Enter a name using letters, digits, spaces, hyphens and underscores.");
  const name = value.trim();
  if (!/^[A-Za-z0-9 _-]{1,24}$/.test(name) || !/[A-Za-z0-9]/.test(name)) throw Error("Use 1\u201324 ASCII letters, digits, spaces, hyphens or underscores, including at least one letter or digit.");
  return name;
}
function publicationReceipt(run) {
  if (run.publicationProtocol !== 1 || !Number.isSafeInteger(run.revision) || run.partial || BigInt(run.verification.through) < 1n) return;
  if (run.publicationInterrupted) {
    const original = run.publicationInterrupted;
    run = structuredClone(run);
    delete run.publicationInterrupted;
    run.revision = original.revision;
    run.updatedAt = original.updatedAt;
    run.status = "active";
    run.verification.status = "active";
    run.incident = structuredClone(original.incident);
    run.closedHeists = structuredClone(original.closedHeists);
  }
  return { schema: "slopbuzz-leaderboard/v1", sequence: run.revision, run };
}

// web/scoreboards.ts
var anonymousName = "Anonymous Coward";
var dayMs = 864e5;
var scoreboards = [
  { id: "daily", label: "Daily", window: "Last 24 hours", duration: dayMs },
  { id: "weekly", label: "Weekly", window: "Last 7 days", duration: 7 * dayMs },
  { id: "monthly", label: "Monthly", window: "Last 30 days", duration: 30 * dayMs },
  { id: "all-time", label: "All-time", window: "All recorded scores", duration: 0 }
];
function isScoreboard(value) {
  return scoreboards.some((b) => b.id === value);
}
function scoreboardIcon(board) {
  const paths = {
    daily: '<circle cx="22" cy="22" r="13"/><path d="M22 2v4m0 32v4M2 22h4m32 0h4M8 8l3 3m22 22 3 3M8 36l3-3m22-22 3-3"/>',
    weekly: '<path d="m4 7 8 31 10-19 10 19 8-31"/>',
    monthly: '<rect x="4" y="7" width="36" height="33" rx="4"/><path d="M4 15h36M13 3v8M31 3v8"/>',
    "all-time": '<path d="M10 5h24v13c0 8-5 13-12 13s-12-5-12-13V5Zm0 5H3v7c0 6 4 10 11 10m20-17h7v7c0 6-4 10-11 10M22 31v8m-8 2h16"/>'
  };
  return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[board]}</g></svg>`;
}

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

// web/office-design-catalog.ts
var item = (category, id, name, description, colors, motif = id, action, answer, sound) => ({ category, id, name, description, colors, motif, action, answer, sound });
var designCatalog = [
  item("finish", "peach", "Procurement Peach", "A warm welcome for a second, separately requisitioned z.", ["#c5795d", "#f2d4bb", "#534034"]),
  item("finish", "sage", "Institutional Sage", "Calm has been adopted as a mandatory operating principle.", ["#55745b", "#d5dfc5", "#354638"]),
  item("finish", "burgundy", "Executive Burgundy", "The furniture has acquired signing authority.", ["#753c52", "#dfc19d", "#bd9445"]),
  item("finish", "yellow", "Motivational Yellow", "Every surface is very pleased about your deadline.", ["#be8429", "#f5df8f", "#564327"]),
  item("finish", "blue", "Archive Blue", "The future is filed beside the former future.", ["#42677d", "#c3dce1", "#354752"]),
  item("finish", "grey", "Budget Freeze", "Management has deferred the remaining wavelengths.", ["#686d70", "#d3d3ce", "#45494a"]),
  item("finish", "mint", "Compulsory Freshness", "A refreshing change from the last refreshing change.", ["#338878", "#c4eadb", "#315e55"]),
  item("finish", "violet", "Visionary Violet", "An expensive-looking commitment to an unspecified future.", ["#77578c", "#e2cfe8", "#4f3b58"]),
  item("carpet", "swirl", "Conference Hotel Swirl", "An original looping pattern designed to conceal strategic uncertainty.", ["#863f51", "#ebc986", "#324f69"]),
  item("carpet", "grid", "Quarterly Grid", "Every square has a measurable target.", ["#415865", "#d2bc87", "#71918c"]),
  item("carpet", "green", "Executive Putting Green", "A hole in the strategy has become an amenity.", ["#427b4c", "#95b269", "#eee2bb"]),
  item("carpet", "runner", "Permanent Temporary Runner", "Temporary boundaries renewed until further permanence.", ["#b29067", "#653e36", "#e7d5b2"]),
  item("carpet", "beige", "Accountancy Beige", "A subtle herringbone tribute to the approved minimum.", ["#b8a88e", "#ddcfb7", "#8e806b"]),
  item("carpet", "marble", "Marble of Questionable Provenance", "Printed stone. Authentic confidence.", ["#e4ded1", "#a49686", "#706d69"]),
  ...[
    ["milestone", "EVERY LINE A MILESTONE", "mountain"],
    ["alignment", "ALIGNMENT IS A DIRECTION", "arrows"],
    ["template", "PLEASE INNOVATE WITHIN THE TEMPLATE", "grid"],
    ["meeting", "THIS MEETING HAS BEEN A ROOM", "circles"],
    ["growth", "GROWTH IS A DESK PLANT", "leaf"],
    ["urgent", "URGENT IS A COLOUR", "sun"],
    ["synergy", "TOGETHER WE CAN SCHEDULE MORE", "circles"],
    ["nothing", "CERTIFIED TO CONTAIN NOTHING", "frame"],
    ["temporary", "PERMANENTLY READY FOR TEMPORARY CHANGE", "arrows"],
    ["potential", "YOUR POTENTIAL REQUIRES A FORM", "mountain"],
    ["wellness", "RELAX WITH GREATER URGENCY", "sun"],
    ["archive", "REMEMBER TO FILE THIS MEMORY", "grid"]
  ].map(([id, name, motif], index) => item("poster", id, name, "An original departmental composition. The slogan has passed its own approval process.", [["#f4dcaf", "#683d47"], ["#dce7d1", "#315447"], ["#e8d4e9", "#553c65"]][index % 3], motif, "Read the fine print", "Facilities confirms that this message applies even when its meaning does not.", "ui-paper-inspect")),
  item("plant", "fern", "Director of Photosynthesis", "Six fronds, six direct reports.", ["#426c48", "#8bab63", "#e2d6b9"], "fern", "Request a growth forecast", "The fern produces a new leaf. Management schedules a meeting to establish how it happened.", "prop-whiteboard-scribble"),
  item("plant", "cactus", "Boundary-Setting Cactus", "Maintains a clear stakeholder engagement perimeter.", ["#59866a", "#b9ce86", "#c47a56"], "cactus", "Offer constructive feedback", "The cactus maintains its position. Human Resources records exemplary consistency.", "ui-button-click"),
  item("plant", "bonsai", "Strategic Downsizing Bonsai", "A deliberately small tree with an exceptionally large remit.", ["#476941", "#83674b", "#445d6e"], "bonsai", "Approve the next branch", "The tree gains one branch. Two committees immediately claim oversight.", "approval-stamp"),
  item("plant", "plastic", "Artificial Growth Initiative", "Guaranteed evergreen projections.", ["#4e9781", "#b0dfac", "#797979"], "plastic", "Inspect its performance", "The plant has achieved another quarter of exactly zero organic growth. Its forecast remains excellent.", "prop-gavel-tap"),
  item("plant", "vine", "Scope Creep", "It began as a modest request for one leaf.", ["#4f774b", "#9db75d", "#b18e65"], "vine", "Clarify the remit", "A tendril reaches beyond the agreed scope. The amended scope now includes the tendril.", "prop-drawer-open"),
  item("plant", "flowers", "Executive Bouquet", "A cross-functional arrangement of individually accountable petals.", ["#bd637e", "#f3c763", "#ece2c5"], "flowers", "Convene the petals", "The petals open in different directions. Leadership celebrates a diversity of alignment.", "ui-panel-open"),
  item("object", "duck", "Executive Rubber Duck", "An advisor with a documented listening strategy.", ["#e4b43f", "#d87939", "#273e43"], "duck", "Squeeze the executive duck", "The duck nods. Its advisory opinion is to consider the implications of considering the implications.", "heist-stamp-snatch"),
  item("object", "stapler", "Golden Stapler", "A capital asset capable of joining two opinions.", ["#bc9448", "#e6cf83", "#37464b"], "stapler", "Staple an approval", "An approval is attached to an otherwise empty sheet. The sheet is now substantially more accountable.", "approval-stamp"),
  item("object", "boardroom", "Miniature Boardroom", "A meeting small enough to fit inside the meeting about it.", ["#896d50", "#4a736b", "#e6d8b8"], "boardroom", "Rearrange the tiny chairs", "The chairs convene another meeting to discuss the disruption caused by their previous meeting.", "prop-chair-squeak"),
  item("object", "button", "Emergency Approval Button", "For urgent authorizations of the authorization process.", ["#ae4845", "#e1c079", "#465357"], "button", "Press the emergency button", "A request for permission to press this button has been printed. Please attach evidence that it was necessary.", "prop-ticket-dispenser"),
  item("object", "garden", "Desk Sand Garden", "Small grains working toward a larger absence of deliverables.", ["#d8c196", "#6e5943", "#898c7d"], "garden", "Rake the strategic sand", "The sand is aligned. A single pebble has requested an exception.", "prop-whiteboard-scribble"),
  item("object", "trophy", "Trophy for Modesty", "A disproportionately large recognition of understated achievement.", ["#c19b45", "#f1d68d", "#4d4139"], "trophy", "Accept the modest distinction", "The trophy rises slightly to ensure nobody overlooks your humility.", "prop-gavel-tap"),
  item("object", "cradle", "Executive Consequence Machine", "A pendulum-powered illustration of forwarding responsibility.", ["#657580", "#d6dfe1", "#754f3d"], "cradle", "Forward responsibility", "Responsibility reaches the final sphere and is immediately returned to the originating department.", "ui-toggle-on"),
  item("object", "inbox", "Bottomless In-Tray", "A finite model of an infinite expectation.", ["#4c756e", "#e7dfc7", "#b76850"], "inbox", "Process one item", "One memo has been processed. A second memo certifies that processing took place.", "glyph-delivery"),
  item("object", "globe", "Global Alignment Globe", "A world of opportunities to rearrange the same desk.", ["#507e98", "#b5c87e", "#c49d59"], "globe", "Rotate the global strategy", "The strategy has changed direction. The planet remains approximately where it was.", "prop-clock-wind"),
  item("object", "hourglass", "Deadline Extension Hourglass", "Time divided into upper management and lower management.", ["#d2ae6e", "#89705c", "#cfdfde"], "hourglass", "Extend the deadline", "The hourglass turns over. The deadline is now equally urgent from the opposite direction.", "relocation-wall-click")
];

// web/office-custodial-model.ts
var pestCatalog = [
  { id: "cockroach", name: "Cockroach", color: "#69412b", legs: 6, size: 0.12, tier: "agile", motion: "wall" },
  { id: "ant", name: "Ant", color: "#8e3628", legs: 6, size: 0.07, tier: "standard", motion: "corners" },
  { id: "house-spider", name: "House spider", color: "#49334f", legs: 8, size: 0.11, tier: "agile", motion: "sideways" },
  { id: "house-centipede", name: "House centipede", color: "#a87938", legs: 24, size: 0.13, tier: "expert", motion: "bursts" },
  { id: "cricket", name: "Cricket", color: "#47713c", legs: 6, size: 0.11, tier: "expert", motion: "hops" },
  { id: "silverfish", name: "Silverfish", color: "#71939f", legs: 6, size: 0.1, tier: "agile", motion: "curves" },
  { id: "earwig", name: "Earwig", color: "#704e35", legs: 6, size: 0.1, tier: "standard", motion: "reverse" },
  { id: "woodlouse", name: "Woodlouse", color: "#65777e", legs: 14, size: 0.09, tier: "standard", motion: "curl" },
  { id: "carpet-beetle", name: "Carpet beetle", color: "#ad7047", legs: 6, size: 0.08, tier: "standard", motion: "arcs" },
  { id: "millipede", name: "Millipede", color: "#8a5341", legs: 30, size: 0.13, tier: "standard", motion: "winding" },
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

// web/scoring-rules.ts
var scoringVersion = "enterprise-v2";
var rates = (category, scope2, items) => items.map(([id, title, rate, eligibility, cap]) => ({ id, title, category, scope: scope2, formula: product(integer(rate), field("quantity")), eligibility: eligibility || "Each actual completed occurrence, once per unique receipt.", ...cap === void 0 ? {} : { cap } }));
var rarityTables = { salary: { Common: "100", Uncommon: "250", Rare: "1000", Legendary: "10000", Mythic: "100000" }, rarity: { Common: "1", Uncommon: "2", Rare: "5", Legendary: "10", Mythic: "25" }, entrance: { Common: "0", Uncommon: "0", Rare: "0", Legendary: "250000", Mythic: "2500000" } };
var boostSchedule = [{ every: "5000", factor: 10, cycles: 1 }, { every: "1000", factor: 5, cycles: 4 }, { every: "500", factor: 3, cycles: 10 }, { every: "250", factor: 2, cycles: 20 }];
var scoringPolicy = { recentReceipts: 100, companionIdentities: 3200, reorganizationEvery: "100", initialWarrants: "1", graceMs: 3e3, chaseMs: 15e3, fullRecoveryThroughMs: 4e3, minimumRecoveryFromMs: 14e3, heistLimit: 3, flightPersonalities: 13, partitionStyles: 12, departments: 8, loyaltyEvery: "10" };
var financialRules = {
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

// web/discovery-model.ts
var seedPolicy = "mandate-v1";

// web/portfolio-model.ts
var portfolioRules = "companion-portfolio/v1";
var pointRates = Object.freeze({ Common: 10n, Uncommon: 25n, Rare: 100n, Legendary: 400n, Mythic: 1000n });
var scoreRarities = Object.keys(pointRates);
var scorePolicies = ["factor-resonance-v1", "ordinal-constellation-v1"];
var decimal = (value) => typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value);
var appointmentCount = (r) => scoreRarities.reduce((sum2, tier) => sum2 + BigInt(r.counts[tier]), 0n);
function decodePortfolio(value) {
  try {
    const r = value;
    if (!r || r.rules !== portfolioRules || r.seedPolicy !== seedPolicy || typeof r.id !== "string" || !r.id || !decimal(r.mandate) || !decimal(r.through) || BigInt(r.through) > BigInt(r.mandate)) return;
    if (!["active", "completed", "stopped", "replaced", "interrupted"].includes(r.status) || ![r.startedAt, r.updatedAt].every((d) => typeof d === "string" && Number.isFinite(Date.parse(d)))) return;
    if (typeof r.catalogVersion !== "string" || !scoreRarities.every((tier) => decimal(r.counts?.[tier])) || !["disabled", "unscored", "authorityChanges"].every((key) => decimal(r[key]))) return;
    if (![r.initialAuthority, r.lastAuthority].every((p) => scorePolicies.includes(p))) return;
    if (!r.authorities || Object.entries(r.authorities).some(([key, count2]) => !scorePolicies.includes(key) || !decimal(count2))) return;
    if (!Array.isArray(r.seen) || r.seen.length > 3200 || r.seen.some((id) => typeof id !== "string" || !id) || new Set(r.seen).size !== r.seen.length) return;
    const count = appointmentCount(r), through = BigInt(r.through), eligible = through / 3n + through / 5n - through / 15n;
    if (count + BigInt(r.disabled) + BigInt(r.unscored) !== eligible || BigInt(r.seen.length) > count || Object.values(r.authorities).reduce((n, c) => n + BigInt(c), 0n) !== count) return;
    if (count > 0n) {
      const h = r.highest;
      if (!r.catalogVersion || !h || !r.seen.includes(h.id) || typeof h.name !== "string" || !h.name || typeof h.emoji !== "string" || !h.emoji || !scoreRarities.includes(h.rarity) || !decimal(h.ordinal) || BigInt(h.ordinal) < 1n || BigInt(h.ordinal) > through) return;
      if (scoreRarities.some((tier) => BigInt(r.counts[tier]) > 0n && pointRates[tier] > pointRates[h.rarity])) return;
    } else if (r.highest || r.seen.length) return;
    return structuredClone(r);
  } catch {
    return;
  }
}

// web/scoring-service.ts
var netPoints = (r) => BigInt(r.gross) - BigInt(r.stolen) + BigInt(r.recovered) + BigInt(r.dividend) - BigInt(r.equipmentDebits || "0");
var decimal2 = (s) => typeof s === "string" && /^(0|[1-9][0-9]*)$/.test(s);
function decodeScoringRun(value) {
  try {
    const r = value;
    if (!r || r.rules !== scoringVersion || !/^[a-f0-9]{8}$/.test(r.identity) || !r.id || !decodePortfolio(r.verification) || r.verification.id !== r.id || r.verification.status !== r.status || ![r.startedAt, r.updatedAt].every((d) => Number.isFinite(Date.parse(d)))) return;
    if (r.equipmentDebits !== void 0 && !decimal2(r.equipmentDebits)) return;
    if (r.equipmentBeforeDividend !== void 0 && (!decimal2(r.equipmentBeforeDividend) || BigInt(r.equipmentBeforeDividend) > BigInt(r.equipmentDebits || "0"))) return;
    if (!["gross", "stolen", "recovered", "dividend", "warrants", "pendingResume"].every((k) => decimal2(r[k])) || BigInt(r.recovered) > BigInt(r.stolen) || netPoints(r) < 0n) return;
    if (!Array.isArray(r.recent) || r.recent.length > scoringPolicy.recentReceipts || !Array.isArray(r.inspections) || r.inspections.length > 1e4 || Object.keys(r.identities).length > scoringPolicy.companionIdentities) return;
    for (const map of [r.counters, r.badges, r.identities, r.categories]) if (!map || Object.values(map).some((v) => !decimal2(v))) return;
    if (!r.buckets || Object.keys(r.buckets).length > 2e3 || Object.entries(r.buckets).some(([id, b]) => !/^\w+\|[1-9][0-9]*$/.test(id) || ![b.points, b.quantity, b.awards].every(decimal2))) return;
    const total = BigInt(r.gross) + BigInt(r.dividend);
    if (Object.values(r.buckets).reduce((sum2, b) => sum2 + BigInt(b.points), 0n) !== total || Object.values(r.categories).reduce((sum2, p) => sum2 + BigInt(p), 0n) !== total) return;
    if (r.recent.some((x) => !/^\w+$/.test(x.rule) || ![x.points, x.quantity, x.factor].every(decimal2))) return;
    if (![r.rarities, r.pilots, r.partitions, r.departments, r.bingo].every((a) => Array.isArray(a) && a.length <= 3200 && a.every((v) => typeof v === "string"))) return;
    if (r.incident && (![r.incident.opening, r.incident.budget, r.incident.stolen, r.incident.recovered].every(decimal2) || !Number.isFinite(r.incident.elapsed) || r.incident.elapsed < 0 || BigInt(r.incident.budget) > BigInt(r.incident.opening) || BigInt(r.incident.stolen) > BigInt(r.incident.budget) || BigInt(r.incident.recovered) > BigInt(r.incident.stolen))) return;
    return structuredClone(r);
  } catch {
    return;
  }
}
var scoreCategories = [...new Set(meritRules.map((r) => r.category))];

// web/leaderboard-client.ts
var LeaderboardHTTPError = class extends Error {
  status;
  retryAfter;
  constructor(message, status, retryAfter = 0) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
};
var LeaderboardClient = class {
  mayPublish = () => true;
  publicationAuthority(allow) {
    this.mayPublish = allow;
    this.resume();
  }
  state = { choice: "undecided", error: "", stale: false, enabled: false, sitekey: "", invitation: false };
  listeners = /* @__PURE__ */ new Set();
  queue = /* @__PURE__ */ new Map();
  accepted = /* @__PURE__ */ new Map();
  rejected = /* @__PURE__ */ new Map();
  timer;
  polling;
  busy = false;
  disposed = false;
  connected = false;
  failures = 0;
  retryAt = 0;
  lastSend = 0;
  lastCheck = 0;
  lastPoll = 0;
  cutoff;
  unsubscribe;
  store;
  epoch = 0;
  timerAt = Infinity;
  attempted = /* @__PURE__ */ new Set();
  persistedFinals = "";
  restored = /* @__PURE__ */ new Set();
  storageError = "";
  verification;
  enrollment;
  setVerification(verify) {
    this.verification = verify;
    this.schedule(0);
  }
  async ensureEnrollment() {
    if (this.state.personal?.participating) return;
    if (!this.verification) return;
    this.enrollment ??= (async () => {
      const turnstileToken = await this.verification();
      const personal = await this.request("/me", "PUT", { anonymous: true, turnstileToken });
      this.apply(personal);
      this.publish();
    })().finally(() => {
      this.enrollment = void 0;
    });
    await this.enrollment;
  }
  send;
  now;
  visible;
  constructor(send = fetch, storage, now = Date.now, visible = () => !document.hidden) {
    this.send = (input, init) => send(input, init);
    this.now = now;
    this.visible = visible;
    this.store = storage;
    try {
      const choice = storage?.getItem(participationKey);
      if (choice === "public" || choice === "anonymous") this.state.choice = choice;
      else if (choice === "private") this.state.choice = "anonymous";
    } catch {
    }
    try {
      const raw = storage?.getItem(pendingScoresKey) || "[]";
      if (raw.length > 16 * 1024 * 1024) throw Error("Oversized pending receipts");
      const saved = JSON.parse(raw);
      if (!Array.isArray(saved) || saved.length > 1e4) throw Error("Invalid pending receipts");
      for (const item2 of saved) {
        const run = decodeScoringRun(item2.run), receipt = run && publicationReceipt(run);
        if (receipt && (run.status !== "active" || item2.restored === true)) {
          this.queue.set(run.id, receipt);
          if (item2.attempted) this.attempted.add(run.id);
          if (item2.restored) this.restored.add(run.id);
        }
      }
    } catch {
    }
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  publish() {
    for (const listener of this.listeners) listener();
  }
  async request(path, method = "GET", body) {
    const response = await this.send(leaderboardAPI + path, { method, credentials: "same-origin", cache: "no-store", ...body === void 0 ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, signal: AbortSignal.timeout(12e3) });
    const data = await response.json();
    if (!response.ok) throw new LeaderboardHTTPError(data.error || "The register could not be reached.", response.status, Number(response.headers.get("Retry-After") || 0) * 1e3);
    return data;
  }
  async start() {
    if (this.connected) return;
    this.connected = true;
    await this.refresh();
    this.polling = setInterval(() => {
      if (this.visible()) this.schedule(0);
    }, 15e3);
  }
  async refresh() {
    const epoch = this.epoch;
    try {
      try {
        const saved = this.store?.getItem(participationKey);
        if (saved === "anonymous" || saved === "public") this.state.choice = saved;
        else if (saved === "private") this.state.choice = "anonymous";
      } catch {
      }
      const personal = await this.request("/me");
      if (epoch !== this.epoch) return;
      this.apply(personal);
      if (personal.participating && personal.name !== anonymousName) this.choice("public");
      else if (this.state.choice === "public") this.choice("anonymous");
      this.lastPoll = this.now();
      this.success();
    } catch (error) {
      this.failure(error);
    }
    this.publish();
    this.schedule(0);
  }
  attach(scoring) {
    this.unsubscribe?.();
    const read = () => {
      const snapshot = scoring.snapshot();
      this.state.current = snapshot.current;
      for (const run2 of [snapshot.saved, snapshot.current]) {
        if (!run2) continue;
        const receipt = publicationReceipt(run2);
        if (receipt && receipt.sequence > (this.accepted.get(run2.id) || 0) && receipt.sequence > (this.rejected.get(run2.id) || 0)) {
          this.queue.set(run2.id, receipt);
          if (run2.publicationInterrupted) {
            this.restored.add(run2.id);
            this.attempted.add(run2.id);
          }
        }
      }
      for (const [id, receipt] of this.queue) if (id !== snapshot.current?.id && id !== snapshot.saved?.id && receipt.run.status === "active" && !this.restored.has(id)) this.queue.delete(id);
      this.persistFinals();
      this.publish();
      const run = snapshot.current, prior = this.state.qualification;
      const immediate = run?.status !== "active" || !!prior && prior.runId !== run?.id || !run?.incident && this.lastIncident;
      this.schedule(immediate ? 0 : 250);
    };
    this.unsubscribe = scoring.subscribe(read);
    read();
    void this.start();
  }
  choice(value) {
    this.state.choice = value;
    try {
      this.store?.setItem(participationKey, value);
    } catch {
    }
  }
  persistFinals() {
    const serialized = JSON.stringify([...this.queue.values()].filter((r) => r.run.status !== "active" || this.restored.has(r.run.id)).map((r) => ({ run: r.run, attempted: this.attempted.has(r.run.id), restored: this.restored.has(r.run.id) })));
    if (serialized !== this.persistedFinals) try {
      if (serialized.length > 16 * 1024 * 1024) throw Error("Outbox too large");
      this.store?.setItem(pendingScoresKey, serialized);
      this.persistedFinals = serialized;
      this.storageError = "";
    } catch {
      this.state.error = this.storageError = "Pending scores remain in this tab; browser storage is full. Keep the tab open until synchronization finishes.";
    }
  }
  decline() {
    this.choice("anonymous");
    this.state.invitation = false;
    this.publish();
    this.schedule(0);
  }
  dismissInvitation() {
    this.state.invitation = false;
    this.publish();
  }
  async enroll(name, turnstileToken) {
    if (this.enrollment) await this.enrollment;
    ++this.epoch;
    const personal = await this.request("/me", "PUT", { name, turnstileToken });
    this.apply(personal);
    this.choice("public");
    this.state.invitation = false;
    this.success();
    this.publish();
    this.schedule(0);
    this.persistFinals();
  }
  async withdraw() {
    ++this.epoch;
    const personal = await this.request("/me", "DELETE");
    this.apply(personal);
    this.choice("anonymous");
    this.state.invitation = false;
    this.success();
    this.publish();
    this.schedule(0);
  }
  async list(offset = 0, board = "all-time") {
    const page = await this.request("?board=" + board + "&offset=" + offset + "&limit=50");
    this.state.enabled = page.enabled && this.state.personal?.enabled !== false;
    this.state.sitekey = page.sitekey;
    return page;
  }
  resume() {
    this.retryAt = 0;
    this.schedule(0);
  }
  apply(personal) {
    this.state.personal = personal;
    this.state.enabled = personal.enabled;
    this.state.sitekey = personal.sitekey;
    for (const entry of Object.values(personal.standings || { "all-time": personal.entry })) {
      if (entry?.status === "active") this.attempted.add(entry.runId);
      if (this.state.choice === "undecided" && entry?.runId === this.state.current?.id && entry && entry.rank <= 1e3) this.state.invitation = true;
    }
  }
  success() {
    this.failures = 0;
    this.retryAt = 0;
    this.state.error = this.storageError;
    this.state.stale = false;
  }
  failure(error) {
    this.state.error = error instanceof Error ? error.message : "The register could not be reached.";
    this.state.stale = true;
    this.failures++;
    this.retryAt = this.now() + Math.max(error instanceof LeaderboardHTTPError ? error.retryAfter : 0, Math.min(6e4, 1e3 * 2 ** Math.min(6, this.failures)));
  }
  schedule(delay) {
    if (this.disposed) return;
    const at = this.now() + delay;
    if (this.timer && this.timerAt <= at) return;
    clearTimeout(this.timer);
    this.timerAt = at;
    this.timer = setTimeout(() => {
      this.timer = void 0;
      this.timerAt = Infinity;
      void this.flush();
    }, delay);
  }
  async flush() {
    if (!this.mayPublish()) return;
    if (this.busy || this.disposed) return;
    const now = this.now();
    if (now < this.retryAt) {
      this.schedule(this.retryAt - now);
      return;
    }
    this.busy = true;
    const epoch = this.epoch;
    try {
      if (now - this.lastPoll >= 15e3 && this.visible()) {
        const personal = await this.request("/me");
        if (epoch !== this.epoch) return;
        this.apply(personal);
        this.lastPoll = now;
      }
      if (!this.state.enabled) return;
      if (!this.state.personal?.participating && this.queue.size && this.verification) await this.ensureEnrollment();
      if (this.state.personal?.participating) {
        const receipt = [...this.queue.values()][0];
        if (receipt) {
          const heist = receipt.run.incident?.kind === "heist", urgent = receipt.run.status !== "active" || this.restored.has(receipt.run.id) || !receipt.run.incident && this.lastIncident;
          const delay = (heist ? 1e3 : 5e3) - (now - this.lastSend);
          if (!urgent && delay > 0) {
            this.schedule(delay);
            return;
          }
          this.lastIncident = !!receipt.run.incident;
          try {
            this.attempted.add(receipt.run.id);
            this.persistFinals();
            const result = await this.request("/runs/" + receipt.run.id, "PUT", receipt);
            if (epoch !== this.epoch) return;
            if (!this.accepted.has(receipt.run.id) && !this.restored.has(receipt.run.id) && receipt.run.id === this.state.current?.id && typeof document !== "undefined") document.dispatchEvent(new CustomEvent("leaderboard-sound", { detail: { kind: "submitted", run: receipt.run.id } }));
            this.accepted.set(receipt.run.id, result.acceptedSequence);
            this.apply(result);
            if ((this.queue.get(receipt.run.id)?.sequence || 0) <= result.acceptedSequence) this.queue.delete(receipt.run.id);
            if (!this.queue.has(receipt.run.id) && (receipt.run.status !== "active" || this.restored.has(receipt.run.id))) {
              this.attempted.delete(receipt.run.id);
              this.restored.delete(receipt.run.id);
            }
            this.persistFinals();
          } catch (error) {
            if (error instanceof LeaderboardHTTPError && error.status === 401) {
              this.choice("undecided");
              this.state.personal = void 0;
            }
            if (error instanceof LeaderboardHTTPError && [409, 422].includes(error.status)) {
              this.rejected.set(receipt.run.id, receipt.sequence);
              if (this.queue.get(receipt.run.id)?.sequence === receipt.sequence) this.queue.delete(receipt.run.id);
              if (!this.queue.has(receipt.run.id)) {
                this.attempted.delete(receipt.run.id);
                this.restored.delete(receipt.run.id);
              }
              this.persistFinals();
            }
            throw error;
          }
          this.lastSend = now;
        }
      } else {
        const current = this.state.current, receipt = current ? publicationReceipt(current) : void 0;
        if (receipt) {
          if (now - this.lastCheck >= 5e3 || this.state.qualification?.runId !== current?.id) {
            const result = await this.request("/check", "POST", receipt);
            this.lastCheck = now;
            if (this.state.current?.id === result.runId && this.state.current.revision === result.sequence) {
              if ((result.qualifiesAny ?? result.qualifies) && !(this.state.qualification?.qualifiesAny ?? this.state.qualification?.qualifies) && typeof document !== "undefined") document.dispatchEvent(new CustomEvent("leaderboard-sound", { detail: { kind: "qualified", run: result.runId } }));
              this.state.qualification = result;
              if ((result.qualifiesAny ?? result.qualifies) && this.state.choice === "undecided") this.state.invitation = true;
            }
          }
        }
      }
      this.success();
    } catch (error) {
      this.failure(error);
    } finally {
      this.busy = false;
      this.publish();
      if (this.state.enabled && this.state.personal?.participating && this.queue.size || this.retryAt > this.now()) this.schedule(Math.max(250, this.retryAt - this.now()));
    }
  }
  lastIncident = false;
  dispose() {
    this.disposed = true;
    clearTimeout(this.timer);
    clearInterval(this.polling);
    this.unsubscribe?.();
    this.listeners.clear();
  }
};

// web/scoring-format.ts
function pointsFormatter(locales) {
  return new Intl.NumberFormat(locales, { useGrouping: true, maximumFractionDigits: 0 });
}
var formatPoints = (value, locales) => pointsFormatter(locales || (typeof navigator === "undefined" ? void 0 : [...navigator.languages])).format(value);

// web/leaderboard-name-input.ts
function restrictLeaderboardName(input) {
  input.addEventListener("beforeinput", (event) => {
    if (!event.isComposing && event.inputType === "insertText" && event.data && event.data.length === 1 && /[^A-Za-z0-9 _-]/.test(event.data)) event.preventDefault();
  });
  const clean = () => {
    const position = input.selectionStart ?? input.value.length, before = input.value.slice(0, position);
    const value = input.value.replace(/[^A-Za-z0-9 _-]/g, "").slice(0, 24);
    if (value !== input.value) {
      input.value = value;
      const caret = Math.min(before.replace(/[^A-Za-z0-9 _-]/g, "").length, value.length);
      input.setSelectionRange(caret, caret);
    }
    input.setCustomValidity("");
  };
  input.addEventListener("input", (event) => {
    if (!event.isComposing) clean();
  });
  input.addEventListener("compositionend", clean);
}

// web/release-assets.ts
var scope = new URL("../", import.meta.url).href;

// web/high-scores.ts
var element = (tag, text) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  return e;
};
var number = (value) => formatPoints(BigInt(value));
var selectedBoard = (queryFirst = true) => {
  const query = new URL(location.href).searchParams.get("board");
  if (queryFirst && isScoreboard(query)) return query;
  try {
    const saved = localStorage.getItem("slopbuzz:scoreboard");
    if (isScoreboard(saved)) return saved;
  } catch {
  }
  return "daily";
};
var RankingView = class {
  constructor(host, client) {
    this.host = host;
    this.client = client;
    host.innerHTML = '<div class="scoreboard-tabs" role="tablist" aria-label="Scoreboards"></div><p class="scoreboard-window"></p><p class="leaderboard-own"></p><p class="leaderboard-list-status" role="status"></p><div class="leaderboard-table" tabindex="0" role="region" aria-label="Top scores table"><table><caption>Top 1,000 \xB7 one entry per browser</caption><thead><tr><th scope="col">Rank</th><th scope="col">Name and mandate</th><th scope="col">Enterprise Points</th></tr></thead><tbody></tbody></table></div><div class="leaderboard-pagination"><button type="button" data-page="previous">Previous 50</button><button type="button" data-page="next">Next 50</button></div>';
    try {
      localStorage.setItem("slopbuzz:scoreboard", this.selected);
    } catch {
    }
    const tabs = host.querySelector(".scoreboard-tabs");
    for (const b of scoreboards) {
      const button = element("button");
      button.type = "button";
      button.dataset.scoreboard = b.id;
      button.setAttribute("role", "tab");
      button.innerHTML = scoreboardIcon(b.id);
      button.append(document.createTextNode(b.label));
      button.addEventListener("click", () => this.select(b.id));
      button.addEventListener("keydown", (event) => {
        const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const i = scoreboards.findIndex((b2) => b2.id === this.selected), next = event.key === "Home" ? 0 : event.key === "End" ? 3 : (i + (event.key === "ArrowRight" ? 1 : 3)) % 4;
        this.select(scoreboards[next].id);
        tabs.children[next].focus();
      });
      tabs.append(button);
    }
    this.updateTabs();
    this.table = host.querySelector("tbody");
    this.status = host.querySelector(".leaderboard-list-status");
    this.own = host.querySelector(".leaderboard-own");
    this.previous = host.querySelector('[data-page="previous"]');
    this.next = host.querySelector('[data-page="next"]');
    this.previous.addEventListener("click", () => {
      this.offset = Math.max(0, this.offset - 50);
      void this.refresh();
    });
    this.next.addEventListener("click", () => {
      this.offset += 50;
      void this.refresh();
    });
  }
  host;
  client;
  selected = selectedBoard();
  generation = 0;
  offset = 0;
  loading = false;
  table;
  status;
  previous;
  next;
  own;
  select(board) {
    this.selected = board;
    this.offset = 0;
    this.loading = false;
    ++this.generation;
    try {
      localStorage.setItem("slopbuzz:scoreboard", board);
    } catch {
    }
    if (this.host.id === "high-scores-list") {
      const url = new URL(location.href);
      url.searchParams.set("board", board);
      history.replaceState(history.state, "", url);
    }
    this.updateTabs();
    this.table.replaceChildren();
    void this.refresh();
  }
  updateTabs() {
    for (const button of this.host.querySelectorAll('[role="tab"]')) {
      const active = button.dataset.scoreboard === this.selected;
      button.setAttribute("aria-selected", String(active));
      button.tabIndex = active ? 0 : -1;
    }
    this.host.querySelector(".scoreboard-window").textContent = scoreboards.find((b) => b.id === this.selected).window;
  }
  async refresh() {
    if (this.loading) return;
    this.loading = true;
    const generation = ++this.generation, board = this.selected;
    try {
      const page = await this.client.list(this.offset, board);
      if (generation === this.generation) this.render(page);
    } catch (error) {
      if (generation === this.generation) this.status.textContent = error.message + " Previous results, if any, may be out of date.";
    } finally {
      if (generation === this.generation) this.loading = false;
    }
  }
  render(page) {
    const expanded = new Set([...this.table.querySelectorAll("details[open]")].map((e) => e.closest("tr").dataset.entryId));
    const focused = this.table.contains(document.activeElement) ? { id: document.activeElement?.closest("tr")?.dataset.entryId, tag: document.activeElement?.tagName } : void 0;
    const own = this.client.state.personal?.standings?.[this.selected] ?? (this.selected === "all-time" ? this.client.state.personal?.entry : null);
    this.own.textContent = own ? own.rank <= 1e3 ? `Your published best: #${number(own.rank)} \xB7 ${number(own.score)} points${own.stale ? " \xB7 awaiting a fresh run update" : ""}.` : `Your published best is currently outside the top 1,000.` : "Scores are recorded anonymously until their owner chooses a public name.";
    this.status.textContent = page.total ? `${number(this.offset + 1)}\u2013${number(Math.min(this.offset + 50, page.total))} of ${number(page.total)} \xB7 Updated ${new Date(page.asOf).toLocaleTimeString()}` : "No scores filed yet. Numerical greatness awaits its first volunteer.";
    this.previous.disabled = this.offset === 0;
    this.next.disabled = this.offset + 50 >= page.total;
    this.table.replaceChildren(...page.entries.map((entry) => {
      const row = element("tr");
      row.dataset.entryId = entry.id;
      if (own?.id === entry.id) row.className = "leaderboard-my-entry";
      const rank = element("th", "#" + number(entry.rank));
      rank.scope = "row";
      const info = element("td");
      info.append(element("strong", own?.id === entry.id ? this.client.state.personal.name : entry.name));
      if (own?.id === entry.id) info.append(element("span", " \xB7 You"));
      const status = entry.stale ? "Awaiting update" : entry.status === "active" ? "Earning points" : entry.status === "completed" ? "Completed" : "Points banked";
      info.append(element("p", `${number(entry.through)} lines \xB7 ${status}`));
      const details = element("details"), summary = element("summary", "Run conditions");
      details.open = expanded.has(entry.id);
      details.append(summary);
      details.append(element("p", `Mandate: ${number(entry.mandate)} \xB7 Rules: ${entry.rules} / ${entry.identity}`));
      const link = element("a", "Scoring edition");
      link.href = new URL(`scoring/${entry.rules}/${entry.identity}/`, scope).href;
      details.append(link);
      for (const [name, value] of Object.entries(entry.conditions)) details.append(element("p", `${name}: ${value}`));
      details.append(element("p", "Score recorded " + new Date(entry.updatedAt).toLocaleString()));
      info.append(details);
      const score = element("td", number(entry.score));
      score.className = "leaderboard-points";
      row.append(rank, info, score);
      return row;
    }));
    if (focused) {
      const row = [...this.table.rows].find((r) => r.dataset.entryId === focused.id);
      row?.querySelector(focused.tag === "A" ? "a" : "summary")?.focus({ preventScroll: true });
    }
  }
};
var HighScoreDesk = class {
  client;
  dialog;
  board;
  boardView;
  form;
  name;
  status;
  score;
  rank;
  submit;
  decline;
  withdraw;
  invoker;
  mode = "board";
  widget;
  token = "";
  challengeLoading;
  requestBusy = false;
  rendering = false;
  pageView;
  interval;
  restoreFocus = true;
  trophyOfferRun;
  mayInvite = () => true;
  lastClientError = "";
  verificationPromise;
  challengeHost;
  serverClockOffset = 0;
  lastStandingAsOf = "";
  constructor() {
    let storage;
    try {
      storage = localStorage;
    } catch {
    }
    this.client = new LeaderboardClient(fetch, storage);
    this.dialog = element("dialog");
    this.dialog.id = "high-scores-dialog";
    this.dialog.className = "high-scores-dialog";
    this.dialog.setAttribute("aria-labelledby", "high-scores-title");
    this.dialog.innerHTML = `<header class="score-dialog-heading"><div><p class="eyebrow" data-registration-detail>Office of Competitive Importance</p><h2 id="high-scores-title" tabindex="-1">Top scores</h2></div><button type="button" data-high-scores-close data-registration-detail aria-label="Close top scores">\xD7</button></header>
   <div class="score-tabs" data-registration-detail><button type="button" data-high-scores-tab="board">Top 1,000</button><button type="button" data-high-scores-tab="settings">My participation</button><a href="${new URL("scoring/", scope).href}">Scoring rules \u2197</a></div>
   <section data-high-scores-board></section>
   <form class="leaderboard-enrollment" hidden><p data-high-scores-explanation></p><p class="leaderboard-live-score"><strong data-high-scores-live>0</strong> Enterprise Points <span data-high-scores-rank></span></p>
    <label for="high-scores-name">Your public name</label><input id="high-scores-name" name="name" type="text" minlength="1" maxlength="24" pattern="[A-Za-z0-9 _\\-]+" autocomplete="nickname" aria-describedby="high-scores-name-help" placeholder="Enter your name" title="1\u201324 letters, digits, spaces, hyphens or underscores" required>
    <p id="high-scores-name-help" data-registration-detail>1\u201324 letters A\u2013Z, digits, spaces, hyphens or underscores. Include at least one letter or digit. Names are public and need not be unique.</p>
    <p data-registration-detail>Scores update automatically from future runs in this browser. Heists can lower a live result. Your best banked result remains a fallback.</p><div data-turnstile></div>
    <div class="leaderboard-actions"><button class="button button-primary" type="submit">Save name</button><button class="button button-secondary" type="button" data-high-scores-decline>Continue anonymously</button><button class="button button-secondary" type="button" data-high-scores-withdraw hidden>Use Anonymous Coward</button></div>
   </form><p id="high-scores-status" role="status" aria-live="polite"></p><p class="leaderboard-audit-note" data-registration-detail>Receipts are checked for accounting consistency. Browser activity is not independently authenticated. All scoring editions compete together.</p>`;
    document.body.append(this.dialog);
    this.board = this.dialog.querySelector("[data-high-scores-board]");
    this.boardView = new RankingView(this.board, this.client);
    this.form = this.dialog.querySelector("form");
    this.name = this.form.querySelector("input");
    this.status = this.dialog.querySelector("#high-scores-status");
    this.score = this.form.querySelector("[data-high-scores-live]");
    this.rank = this.form.querySelector("[data-high-scores-rank]");
    this.submit = this.form.querySelector('[type="submit"]');
    this.decline = this.form.querySelector("[data-high-scores-decline]");
    this.withdraw = this.form.querySelector("[data-high-scores-withdraw]");
    this.dialog.querySelector("[data-high-scores-close]").addEventListener("click", () => this.close());
    this.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.close();
    });
    this.dialog.addEventListener("close", () => {
      this.trophyOfferRun = void 0;
      if (this.mode !== "board" && this.client.state.choice === "undecided") this.client.decline();
      this.removeChallenge();
      document.dispatchEvent(new Event("score-dialog-change"));
      if (this.restoreFocus) {
        const target = this.invoker?.getClientRects().length ? this.invoker : this.invoker?.closest("[data-scoreboard-strip]")?.querySelector("button:not([hidden])");
        target?.focus({ preventScroll: true });
      }
    });
    for (const tab of this.dialog.querySelectorAll("[data-high-scores-tab]")) tab.addEventListener("click", () => this.open(tab.dataset.highScoresTab, tab));
    this.decline.addEventListener("click", () => {
      this.client.decline();
      this.close();
    });
    this.withdraw.addEventListener("click", () => void this.perform(async () => {
      await this.client.withdraw();
      this.status.textContent = "Your scores are now displayed as Anonymous Coward.";
      this.name.value = "";
      this.removeChallenge();
    }));
    restrictLeaderboardName(this.name);
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      let name;
      try {
        name = leaderboardName(this.name.value);
      } catch (error) {
        this.name.setCustomValidity(error.message);
        this.name.reportValidity();
        return;
      }
      const joining = this.dialog.dataset.minimal === "true";
      void this.perform(async () => {
        await this.client.enroll(name, this.client.state.personal?.participating ? "" : await this.challenge());
        this.removeChallenge();
        if (joining) this.dialog.close();
        else this.status.textContent = "Your public name has been saved.";
      });
    });
    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest("[data-high-scores-open]") : null;
      if (target) {
        event.preventDefault();
        if (target.dataset.highScoresOpen === "settings") this.open("settings", target);
        else {
          this.trophyOfferRun = this.client.state.choice === "undecided" ? this.client.state.current?.id : void 0;
          this.open(this.qualifiesForInvitation() ? "invite" : "board", target);
        }
      }
    });
    this.client.subscribe(() => this.render());
    document.addEventListener("site-page-change", () => this.mountPage());
    document.addEventListener("site-page-leaving", () => {
      this.restoreFocus = false;
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        this.client.resume();
        this.render();
      }
    });
    document.addEventListener("score-dialog-change", () => this.render());
    document.addEventListener("close", () => this.render(), true);
    addEventListener("online", () => this.client.resume());
    window.addEventListener("storage", (event) => {
      if (event.key === "slopbuzz:high-scores:participation:v1") void this.client.refresh();
    });
    addEventListener("pagehide", () => {
      clearInterval(this.interval);
      this.client.dispose();
      this.removeChallenge();
    }, { once: true });
    this.interval = setInterval(() => {
      if (!document.hidden) {
        if (this.dialog.open && this.mode === "board") void this.boardView.refresh();
        if (document.body.dataset.sitePage === "high-scores") void this.pageView?.refresh();
      }
    }, 15e3);
    this.client.setVerification(() => this.challenge());
    this.mountPage();
    void this.client.start();
  }
  attach(scoring) {
    this.client.attach(scoring);
  }
  publicationAuthority(allow) {
    this.mayInvite = allow;
    this.client.publicationAuthority(allow);
  }
  mountPage() {
    const host = document.getElementById("high-scores-list");
    if (host && this.pageView?.host !== host) this.pageView = new RankingView(host, this.client);
    if (host?.getClientRects().length) void this.pageView.refresh();
    this.render();
  }
  qualifiesForInvitation() {
    const s = this.client.state;
    if (!this.mayInvite() || s.choice !== "undecided" || !s.enabled || s.stale || !s.current) return false;
    return Object.values(s.personal?.standings || { "all-time": s.personal?.entry }).some((e) => e?.runId === s.current.id && e.rank <= 1e3) || s.qualification?.runId === s.current.id && !!(s.qualification.qualifiesAny ?? s.qualification.qualifies);
  }
  open(mode, invoker) {
    if (mode === "board") this.boardView.select(isScoreboard(invoker?.dataset.scoreboard) ? invoker.dataset.scoreboard : selectedBoard(false));
    this.mode = mode;
    if (mode !== "board") this.trophyOfferRun = void 0;
    if (invoker && !this.dialog.contains(invoker)) this.invoker = invoker;
    this.restoreFocus = true;
    this.status.textContent = "";
    this.name.value = this.client.state.personal?.name === anonymousName ? "" : this.client.state.personal?.name || this.name.value;
    if (!this.dialog.open) this.dialog.showModal();
    this.render();
    (this.dialog.dataset.minimal === "true" ? this.name : this.dialog.querySelector("#high-scores-title")).focus({ preventScroll: true });
    document.dispatchEvent(new Event("score-dialog-change"));
    if (mode === "board") void this.boardView.refresh();
  }
  close() {
    this.trophyOfferRun = void 0;
    if (this.mode !== "board" && this.client.state.choice === "undecided") this.client.decline();
    this.dialog.close();
  }
  async perform(action) {
    if (this.requestBusy) return;
    this.requestBusy = true;
    this.render();
    try {
      await action();
    } catch (error) {
      this.status.textContent = error.message;
      if (this.widget) window.turnstile?.reset(this.widget);
      this.token = "";
    } finally {
      this.requestBusy = false;
      this.render();
    }
  }
  render() {
    if (this.rendering) return;
    this.rendering = true;
    try {
      const state = this.client.state, current = state.current, entry = state.personal?.entry;
      const qualification = state.qualification;
      if (state.personal && !state.stale && state.personal.asOf !== this.lastStandingAsOf) {
        this.lastStandingAsOf = state.personal.asOf;
        this.serverClockOffset = Date.parse(state.personal.asOf) - Date.now();
      }
      let standing = "";
      for (const host of document.querySelectorAll("[data-scoreboard-strip]")) {
        let visible = 0;
        for (const b of scoreboards) {
          const e = state.personal?.standings?.[b.id] ?? (b.id === "all-time" ? entry : null), estimate = qualification?.runId === current?.id ? qualification?.standings?.[b.id] ?? (b.id === "all-time" ? qualification : null) : null;
          const expired = !!e && b.duration > 0 && Date.parse(e.attainedAt) + b.duration <= Date.now() + this.serverClockOffset;
          const rank = e && !expired && e.rank <= 1e3 ? e.rank : !state.personal?.participating && estimate?.qualifies ? estimate.rank : null;
          let button = host.querySelector('[data-scoreboard="' + b.id + '"]');
          if (!button) {
            button = element("button");
            button.type = "button";
            button.className = "score-trophy-button scoreboard-rank";
            button.dataset.highScoresOpen = "board";
            button.dataset.scoreboard = b.id;
            button.innerHTML = scoreboardIcon(b.id) + "<span data-high-score-standing></span>";
            host.append(button);
          }
          button.hidden = !rank;
          if (!rank) continue;
          visible++;
          const text = number(rank), label = button.querySelector("[data-high-score-standing]");
          if (label.textContent !== text) label.textContent = text;
          const description = b.label + ", " + b.window + ", " + (e ? "rank " : "estimated rank ") + text + (e ? " \xB7 " + number(e.score) + " points" + (current && e.runId !== current.id ? " \xB7 earlier run" : "") : " \xB7 not yet recorded") + (state.stale || e?.stale ? " \xB7 last confirmed standing" : "");
          button.title = description;
          button.setAttribute("aria-label", "Open " + description);
          button.classList.toggle("leaderboard-stale", state.stale || !!e?.stale);
          standing += (standing ? " \xB7 " : "") + b.label + " #" + text;
        }
        host.dataset.placed = String(visible);
        const fallback = host.querySelector("[data-high-scores-open]:not([data-scoreboard])");
        if (fallback) fallback.hidden = visible > 0;
      }
      if (this.qualifiesForInvitation() && this.dialog.open && this.mode === "board" && this.trophyOfferRun === current?.id) {
        this.rendering = false;
        this.open("invite");
        return;
      }
      if (state.invitation && this.qualifiesForInvitation() && !this.dialog.open && !document.hidden && document.body.dataset.sitePage === "demo" && !document.querySelector("dialog[open]:not(#office-fullscreen)")) {
        this.rendering = false;
        this.open("invite");
        return;
      }
      if (!this.dialog.open) return;
      this.board.hidden = this.mode !== "board";
      this.form.hidden = this.mode === "board";
      const minimal = this.mode === "invite" || this.mode === "settings" && (!state.personal?.participating || state.personal.name === anonymousName);
      this.dialog.dataset.minimal = String(minimal);
      for (const detail of this.dialog.querySelectorAll("[data-registration-detail]")) detail.hidden = minimal;
      this.form.querySelector("[data-high-scores-explanation]").hidden = minimal;
      this.dialog.querySelector("#high-scores-title").textContent = minimal ? this.qualifiesForInvitation() ? "Congratulations! You made the top 1,000." : "Join the top scores" : this.mode === "settings" ? "My high-score participation" : "Top 1,000 scores";
      this.form.querySelector("[data-high-scores-explanation]").textContent = state.choice === "public" ? "Scores are recorded automatically. You can change your public name or use Anonymous Coward." : state.choice === "anonymous" ? "Your scores appear as Anonymous Coward. You can choose a name whenever you like." : `${current?.status === "active" ? "Your mandate is still running. " : ""}Would you like to add your name to your score?`;
      this.score.textContent = current ? number(String(netPoints(current))) : entry ? number(entry.score) : "0";
      this.rank.textContent = standing ? `\xB7 ${standing}${state.stale ? " \xB7 awaiting update" : ""}` : "";
      const submitLabel = "Save name";
      if (this.submit.textContent !== submitLabel) this.submit.textContent = submitLabel;
      const submitDisabled = this.requestBusy || !state.enabled;
      if (this.submit.disabled !== submitDisabled) this.submit.disabled = submitDisabled;
      this.decline.hidden = !minimal;
      this.withdraw.hidden = minimal || !state.personal?.participating || state.personal.name === anonymousName;
      this.withdraw.disabled = this.requestBusy;
      if (state.error) this.status.textContent = state.error;
      else if (!state.enabled) this.status.textContent = "Score submissions are temporarily unavailable. Your demo can continue.";
      else if (this.lastClientError && this.status.textContent === this.lastClientError) this.status.textContent = "";
      this.lastClientError = state.error;
      if (this.mode !== "board" && !this.widget && !this.requestBusy) void this.challenge();
    } finally {
      this.rendering = false;
    }
  }
  challenge() {
    if (this.verificationPromise) return this.verificationPromise;
    this.verificationPromise = (async () => {
      if (!this.client.state.sitekey) throw Error("Score verification is not configured.");
      if (!window.turnstile) {
        this.challengeLoading ??= new Promise((resolve, reject) => {
          const script = element("script");
          script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
          script.async = true;
          const timer = setTimeout(() => {
            script.remove();
            reject(Error("Score verification could not load. Your run continues."));
          }, 15e3);
          script.onload = () => {
            clearTimeout(timer);
            resolve();
          };
          script.onerror = () => {
            clearTimeout(timer);
            script.remove();
            reject(Error("Score verification could not load."));
          };
          document.head.append(script);
        });
        await this.challengeLoading;
      }
      this.challengeHost ??= element("div");
      if (!this.challengeHost.isConnected) document.body.append(this.challengeHost);
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error("Score verification timed out. Your run continues.")), 2e4);
        this.widget = window.turnstile.render(this.challengeHost, { sitekey: this.client.state.sitekey, action: "leaderboard-enroll", theme: "auto", callback: (token) => {
          clearTimeout(timer);
          resolve(token);
        }, "expired-callback": () => {
          clearTimeout(timer);
          reject(Error("Score verification expired."));
        }, "error-callback": () => {
          clearTimeout(timer);
          reject(Error("Score verification needs another attempt."));
        } });
      });
    })().finally(() => {
      this.verificationPromise = void 0;
      this.challengeLoading = void 0;
      this.removeChallenge();
    });
    return this.verificationPromise;
  }
  removeChallenge() {
    if (this.verificationPromise) return;
    if (this.widget) window.turnstile?.remove(this.widget);
    this.widget = void 0;
    this.token = "";
  }
};
function highScoreDesk() {
  return window.__slopbuzzHighScores ??= new HighScoreDesk();
}
highScoreDesk();
export {
  HighScoreDesk,
  highScoreDesk
};
