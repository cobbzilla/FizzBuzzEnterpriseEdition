// Generated from web/*.ts by scripts/build.ts. Do not edit.

// web/telemetry.ts
function trackUsage(detail) {
  window.dispatchEvent(new CustomEvent("slopbuzz:usage", { detail }));
}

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
    return new Promise((resolve2, reject) => {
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
        resolve2(reply);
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
    return new Promise((resolve2, reject) => {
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
          resolve2(new Response(reply.result.body, { status: reply.result.status, headers }));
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
var lookup = (table2, key) => ({ lookup: table2, key });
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

// web/portfolio-model.ts
var portfolioStorageKey = "slopbuzz:companion-portfolio:v1";
var pointRates = Object.freeze({ Common: 10n, Uncommon: 25n, Rare: 100n, Legendary: 400n, Mythic: 1000n });
var scoreRarities = Object.keys(pointRates);

// web/scoring-service.ts
var scoringStorageKey = "slopbuzz:enterprise-score:v2";
var cabinetStorageKey = "slopbuzz:badge-cabinet:v2";
var scoreCategories = [...new Set(meritRules.map((r) => r.category))];

// web/live-office-storage.ts
var liveLegacyKeys = [scoringStorageKey, cabinetStorageKey, portfolioStorageKey, discoveryStorageKey, "slopbuzz:custodial:v1", "slopbuzz:putting:v1"];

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
    return new Promise((resolve2, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(message.id);
        reject(Error("The shared runtime stopped responding. The outcome is unknown; inspect the audit before resubmitting."));
      }, timeout);
      this.pending.set(message.id, { resolve: resolve2, reject, timer });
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
      for (const key of liveLegacyKeys) {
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

// web/api.ts
var byId = (id) => document.getElementById(id);
var operations = byId("api-operations");
var search = byId("api-search");
var status = byId("api-status");
var sections = byId("api-sections");
var cards = [];
function element(tag, className = "", value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== void 0) node.textContent = String(value);
  return node;
}
function resolve(spec, value) {
  if (!value?.$ref) return value;
  if (!value.$ref.startsWith("#/")) return void 0;
  let node = spec;
  for (const key of value.$ref.slice(2).split("/")) node = node?.[key];
  return node;
}
function table(name, headers, rows) {
  const wrap = element("div", "api-table-wrap");
  wrap.tabIndex = 0;
  wrap.setAttribute("role", "region");
  wrap.setAttribute("aria-label", name);
  const grid = element("table", "api-table");
  const heading = element("thead");
  const headerRow = element("tr");
  headers.forEach((name2) => {
    const th = element("th", "", name2);
    th.scope = "col";
    headerRow.append(th);
  });
  heading.append(headerRow);
  grid.append(heading);
  const body = element("tbody");
  rows.forEach((row) => {
    const line = element("tr");
    row.forEach((value) => line.append(element("td", "", value)));
    body.append(line);
  });
  grid.append(body);
  wrap.append(grid);
  return wrap;
}
function schemaFields(spec, response, name) {
  const content = response.content || {};
  const media = Object.keys(content)[0];
  const schema = resolve(spec, content[media]?.schema);
  if (!schema?.properties) return void 0;
  const detail = element("details", "api-schema-detail");
  detail.append(element("summary", "", `Response fields \xB7 ${media}`));
  const required = new Set(schema.required || []);
  detail.append(table(`${name} response fields`, ["Field", "Type", "Meaning"], Object.entries(schema.properties).map(([name2, field2]) => [
    `${name2}${required.has(name2) ? " *" : ""}`,
    field2.type || (field2.$ref ? "object" : "value"),
    field2.description || (field2.enum ? field2.enum.join(" \xB7 ") : field2.const === void 0 ? "\u2014" : String(field2.const))
  ])));
  return detail;
}
function tryDesk(spec, path, method, operation2) {
  const panel = element("div", "api-try");
  panel.append(element("h4", "", "Live request desk"));
  const hasLimit = (operation2.parameters || []).some((parameter) => parameter.$ref?.endsWith("/Limit") || parameter.name === "limit" && parameter.schema?.type !== "string");
  const magnitudeFields = path.startsWith("/fizzbuzz/window") || path === "/companions/window" ? [{ name: "start", label: "Starting ordinal", value: "9007199254740990", minimum: 1 }, { name: "count", label: "Window lines", value: "15", minimum: 1, maximum: 100 }] : path === "/capacity/forecast/extended" ? [{ name: "limit", label: "Upper limit", value: "9007199254740993", minimum: 0 }] : path === "/premises/rehearsal" ? [{ name: "ordinal", label: "Prospective numerical tenant", value: "7", minimum: 1 }] : [];
  const requestedPath = hasLimit ? `${path}?limit=15` : magnitudeFields.length ? `${path}?${new URLSearchParams(magnitudeFields.map((field2) => [field2.name, field2.value]))}` : path;
  const command = method === "post" ? `curl -i -X POST '${config.mode === "server" ? new URL(config.apiBaseUrl || "/", location.origin).href.replace(/\/$/, "") : "http://localhost:18089"}${path}'` : `curl -i '${config.mode === "server" ? new URL(config.apiBaseUrl || "/", location.origin).href.replace(/\/$/, "") : "http://localhost:18089"}${requestedPath}${path === "/companions/window" ? "&strategy=factor-resonance-v1" : ""}'`;
  panel.append(element("p", "", "Server deployment example (cURL cannot call an in-browser runtime):"));
  panel.append(element("code", "", command));
  const id = `request-${method}-${path.replace(/[^a-z0-9]/gi, "-")}`;
  const controls = element("div", "api-try-controls");
  let input = null;
  if (hasLimit) {
    const label = element("label", "", "Upper limit");
    input = element("input");
    input.id = `${id}-limit`;
    input.setAttribute("aria-describedby", `${id}-status`);
    input.addEventListener("input", () => input.removeAttribute("aria-invalid"));
    input.type = "number";
    input.min = "0";
    input.max = "1000";
    input.step = "1";
    input.value = "15";
    label.append(input);
    controls.append(label);
  }
  const magnitudeInputs = magnitudeFields.map((field2) => {
    const label = element("label", "", field2.label);
    const input2 = element("input");
    input2.type = field2.maximum ? "number" : "text";
    input2.inputMode = "numeric";
    input2.value = field2.value;
    input2.id = `${id}-${field2.name}`;
    input2.setAttribute("aria-describedby", `${id}-status`);
    if (field2.maximum) {
      input2.min = String(field2.minimum);
      input2.max = String(field2.maximum);
      input2.step = "1";
    }
    input2.addEventListener("input", () => input2.removeAttribute("aria-invalid"));
    label.append(input2);
    controls.append(label);
    return { field: field2, input: input2 };
  });
  const productParameter = (operation2.parameters || []).map((parameter) => resolve(spec, parameter)).find((parameter) => parameter?.name === "product" || parameter?.name === "scenario" || parameter?.name === "strategy");
  let productSelect = null;
  if (productParameter) {
    const label = element("label", "", productParameter.name === "strategy" ? "Assignment authority" : productParameter.name === "scenario" ? path === "/premises/rehearsal" ? "Property condition" : operation2.operationId === "rehearsePriorWork" ? "Court petition" : "Personnel scenario" : "Authorized product");
    productSelect = element("select");
    productSelect.id = `${id}-product`;
    productSelect.setAttribute("aria-describedby", `${id}-status`);
    for (const product2 of productParameter.schema?.enum || []) {
      const option = element("option", "", product2);
      option.value = product2;
      productSelect.append(option);
    }
    productSelect.value = String(productParameter.schema?.default || productParameter.schema?.enum?.[0] || "");
    label.append(productSelect);
    controls.append(label);
  }
  let seedInput;
  if (path === "/companions/window") {
    const label = element("label", "", "Mandate seed (optional)");
    seedInput = element("input");
    seedInput.type = "text";
    seedInput.inputMode = "numeric";
    seedInput.id = `${id}-seed`;
    seedInput.setAttribute("aria-describedby", `${id}-status`);
    label.append(seedInput);
    controls.append(label);
  }
  const button = element("button", "", method === "post" ? "Send POST request" : "Send GET request");
  button.type = "button";
  button.setAttribute("aria-label", `${button.textContent} to ${path}`);
  button.setAttribute("aria-controls", `${id}-output`);
  controls.append(button);
  panel.append(controls);
  const report = element("p", "api-try-status", method === "post" ? "This explicit action may update process-local state or add audit entries." : "The response comes from the configured runtime.");
  report.id = `${id}-status`;
  report.setAttribute("aria-atomic", "true");
  report.setAttribute("role", "status");
  report.setAttribute("aria-live", "polite");
  panel.append(report);
  const output = element("pre", "api-try-output");
  output.id = `${id}-output`;
  output.hidden = true;
  output.tabIndex = 0;
  output.setAttribute("role", "region");
  output.setAttribute("aria-label", `${method.toUpperCase()} ${path} response`);
  panel.append(output);
  button.addEventListener("click", async () => {
    if (button.getAttribute("aria-disabled") === "true") return;
    if (input && (!/^\d+$/.test(input.value) || Number(input.value) > 1e3)) {
      report.textContent = "Enter a whole number from 0 through 1000.";
      input.setAttribute("aria-invalid", "true");
      input.focus();
      return;
    }
    for (const { field: field2, input: decimal } of magnitudeInputs) {
      const value = decimal.value.trim();
      if (!/^[0-9]+$/.test(value) || field2.minimum === 1 && /^0+$/.test(value) || path === "/premises/rehearsal" && value[0] === "0" || field2.maximum && Number(value) > field2.maximum) {
        report.textContent = path === "/premises/rehearsal" ? "Enter a positive whole ordinal without leading zeros." : field2.maximum ? "Enter a window count from 1 through 100." : field2.minimum === 1 ? "Enter a positive whole number using digits 0\u20139." : "Enter a non-negative whole number using digits 0\u20139.";
        decimal.setAttribute("aria-invalid", "true");
        decimal.focus();
        return;
      }
      decimal.removeAttribute("aria-invalid");
    }
    if (seedInput?.value && !/^[0-9]+$/.test(seedInput.value)) {
      seedInput.setAttribute("aria-invalid", "true");
      report.textContent = "Enter a non-negative whole mandate seed, or leave it empty for legacy allocation.";
      seedInput.focus();
      return;
    }
    seedInput?.removeAttribute("aria-invalid");
    input?.removeAttribute("aria-invalid");
    const url = magnitudeInputs.length ? `${path}?${new URLSearchParams([...magnitudeInputs.map(({ field: field2, input: input2 }) => [field2.name, input2.value.trim()]), ...productSelect ? [[productParameter.name, productSelect.value]] : [], ...seedInput?.value ? [["seed", seedInput.value]] : []])}` : input ? `${path}?limit=${input.value}` : productSelect ? `${path}?${productParameter.name}=${encodeURIComponent(productSelect.value)}` : path;
    button.setAttribute("aria-disabled", "true");
    report.textContent = "The desk is reviewing your request\u2026";
    const started = performance.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8e3);
    try {
      const reply = await request(url, { method: method.toUpperCase(), cache: "no-store", signal: controller.signal });
      const body = await reply.text();
      const elapsed = Math.round(performance.now() - started);
      trackUsage({ event: "slopbuzz_api_request", outcome: reply.ok ? "success" : "failure", runtime_mode: config.mode, duration_ms: elapsed, endpoint: path, method: method.toUpperCase(), status: reply.status });
      const trace = reply.headers.get("X-SlopBuzz-Trace-Id") || "unavailable";
      const span = reply.headers.get("X-SlopBuzz-Span-Id") || "unavailable";
      report.textContent = `HTTP ${reply.status} \xB7 ${elapsed} ms \xB7 ${reply.headers.get("content-type") || "unknown type"} \xB7 receipt ${trace.slice(0, 12)}`;
      const visibleBody = body.length > 16e3 ? `${body.slice(0, 16e3)}
\u2026 response shortened in this view` : body || "(empty body)";
      output.textContent = `X-SlopBuzz-Trace-Id: ${trace}
X-SlopBuzz-Span-Id: ${span}

${visibleBody}`;
      output.hidden = false;
    } catch (error) {
      trackUsage({ event: "slopbuzz_api_request", outcome: "failure", runtime_mode: config.mode, duration_ms: performance.now() - started, endpoint: path, method: method.toUpperCase() });
      report.textContent = error.name === "AbortError" ? "The desk did not answer within eight seconds." : `The request failed: ${error.message}`;
    } finally {
      clearTimeout(timer);
      button.removeAttribute("aria-disabled");
    }
  });
  return panel;
}
function renderOperation(spec, path, method, operation2, index) {
  const card = element("details", "api-card");
  card.id = `operation-${operation2.operationId || index}`;
  const header = element("summary", "api-card-header");
  header.append(element("span", `api-method ${method}`, method.toUpperCase()));
  header.append(element("code", "api-path", path));
  header.append(element("span", "api-summary", operation2.summary || path));
  card.append(header);
  const body = element("div", "api-card-body");
  body.append(element("h3", "api-operation-title", `${method.toUpperCase()} ${path}: ${operation2.summary || "Operation"}`));
  body.append(element("p", "api-description", operation2.description || "No additional guidance."));
  const parameters = (operation2.parameters || []).map((parameter) => resolve(spec, parameter)).filter((value) => !!value);
  if (parameters.length) {
    body.append(element("h4", "", "Parameters"));
    body.append(table(`${method.toUpperCase()} ${path} parameters`, ["Name", "Location", "Requirement"], parameters.map((parameter) => [
      parameter.name,
      parameter.in,
      `${parameter.required ? "Required" : "Optional"} \xB7 ${parameter.description || ""}`
    ])));
  }
  body.append(element("h4", "", "Responses"));
  const responses = element("div", "api-responses");
  Object.entries(operation2.responses || {}).forEach(([code, responseValue]) => {
    const response = resolve(spec, responseValue);
    const row = element("div", "api-response");
    row.append(element("strong", "", code));
    const description = element("p", "", response.description || "Response");
    const media = Object.keys(response.content || {})[0];
    if (media) description.append(element("small", "", media));
    row.append(description);
    responses.append(row);
    if (response.headers && Object.keys(response.headers).length) {
      const headerDetail = element("details", "api-schema-detail");
      headerDetail.append(element("summary", "", `HTTP ${code} response headers`));
      headerDetail.append(table(`${method.toUpperCase()} ${path} HTTP ${code} headers`, ["Header", "Meaning"], Object.entries(response.headers).map(([name, value]) => [
        name,
        resolve(spec, value)?.description || "See the machine-readable charter."
      ])));
      responses.append(headerDetail);
    }
    const fields = schemaFields(spec, response, `${method.toUpperCase()} ${path} HTTP ${code}`);
    if (fields) responses.append(fields);
  });
  body.append(responses);
  body.append(tryDesk(spec, path, method, operation2));
  card.append(body);
  return card;
}
function filterCards() {
  const needle = search.value.trim().toLocaleLowerCase();
  let visible = 0;
  document.querySelectorAll(".api-department").forEach((department) => {
    let groupVisible = 0;
    cards.filter((item2) => item2.department === department).forEach((item2) => {
      const match = !needle || item2.searchText.includes(needle);
      item2.card.hidden = !match;
      if (match) groupVisible++;
    });
    department.hidden = groupVisible === 0;
    sections.querySelector(`a[href="#${department.id}"]`).hidden = department.hidden;
    visible += groupVisible;
  });
  status.textContent = `${visible} of ${cards.length} operations shown${needle ? ` for \u201C${search.value.trim()}\u201D` : ""}.`;
}
function render(spec) {
  byId("api-version").textContent = spec.openapi;
  operations.replaceChildren();
  sections.replaceChildren();
  cards = [];
  const entries = Object.entries(spec.paths).flatMap(([path, methods]) => Object.entries(methods).filter(([method]) => ["get", "post", "put", "patch", "delete"].includes(method)).map(([method, operation2]) => ({ path, method, operation: operation2 })));
  (spec.tags || []).forEach((tag, tagIndex) => {
    const members = entries.filter(({ operation: operation2 }) => (operation2.tags || []).includes(tag.name));
    if (!members.length) return;
    const department = element("section", "api-department");
    department.id = `department-${tagIndex}`;
    department.append(element("h2", "", tag.name));
    department.append(element("p", "", tag.description || ""));
    const link = element("a", "", tag.name);
    link.href = `#${department.id}`;
    sections.append(link);
    members.forEach(({ path, method, operation: operation2 }, index) => {
      const card = renderOperation(spec, path, method, operation2, index);
      department.append(card);
      cards.push({
        card,
        department,
        searchText: `${tag.name} ${path} ${method} ${operation2.summary || ""} ${operation2.description || ""}`.toLocaleLowerCase()
      });
    });
    operations.append(department);
  });
  byId("api-total").textContent = `${cards.length} ratified operations \xB7 ${Object.keys(spec.paths).length} paths`;
  filterCards();
}
search.addEventListener("input", filterCards);
try {
  const reply = await request("/openapi.json", { cache: "no-cache" });
  if (!reply.ok) throw new Error(`HTTP ${reply.status}`);
  render(await reply.json());
} catch (error) {
  status.textContent = `The charter could not be loaded: ${error.message}. Open the raw JSON link or try again.`;
}
