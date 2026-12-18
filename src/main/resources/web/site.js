// Generated from web/*.ts by scripts/build.ts. Do not edit.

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
    ["custodialClean", "Paper scrap swept up", 50, "One actual scrap, at most ten per earned drive.", 10],
    ["custodialComplete", "Cleanliness certificate", 500, "Once after an earned drive with at least five seconds of actual movement.", 1],
    ["custodialStandard", "Small pest captured", 1e3, "One physically captured standard pest; at most three pests of all tiers per drive.", 3],
    ["custodialAgile", "Agile pest captured", 1500, "One physically captured agile pest; at most three pests of all tiers per drive.", 3],
    ["custodialExpert", "Expert pest captured", 2e3, "One physically captured expert pest; at most three pests of all tiers per drive.", 3],
    ["custodialEscape", "Rare escape intercepted", 1e3, "An additional award for a captured pest with an escape opportunity.", 3],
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
  { id: "holeInNone", title: "Hole in None", counter: "golfBallsCollected", target: "1", repeat: false, description: "Drive the Roomba over a golf ball. Complete the course cleanup before completing the course. Recognition only; equipment-loss fine: 500 points." },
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
var rulesManifest = { version: scoringVersion, tables: rarityTables, boosts: boostSchedule, policy: scoringPolicy, racing: racePolicy, equipment: { golfBallLoss: "500", collection: "Available active-run points excluding reserved heist funds; unpaid fines carry forward without changing finalized accounts." }, financial: financialRules, rules: meritRules, badges: badgeRules };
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
  let hash = 2166136261;
  for (const c of JSON.stringify(rulesManifest)) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619) >>> 0;
  return hash.toString(16).padStart(8, "0");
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

// web/dom.ts
var byId = (id) => {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element ${id}`);
  return node;
};
function setText(id, value) {
  byId(id).textContent = String(value);
}

// web/site.ts
var refreshButton = byId("refresh-button");
var canaryButton = byId("canary-button");
var recoveryButton = byId("recovery-button");
function showCanary(verdict, disposition = "STATUS") {
  const label = verdict.state === "PASSED" ? "APPROVED" : verdict.state === "FAILED" ? "REJECTED" : "NOT YET CONVENED";
  setCard("canary-value", label, verdict.state === "PASSED");
  if (verdict.state !== "NOT_RUN") {
    const leaseNote = disposition === "REUSED" ? " Prior ruling reused during the fifteen-second lease." : disposition === "EXECUTED" ? " New rehearsal completed." : "";
    setText("canary-status", `Rehearsal ${verdict.sequence}: ${verdict.finding.replaceAll("_", " ").toLowerCase()}; ${verdict.observedLines} lines observed in ${Math.round(verdict.durationMicros / 1e3)} milliseconds. Audit chain ${verdict.auditChainValid ? "valid" : "invalid"}.${leaseNote}`);
  }
}
async function runCanary() {
  if (canaryButton.getAttribute("aria-disabled") === "true") return;
  canaryButton.setAttribute("aria-disabled", "true");
  byId("canary-value").setAttribute("aria-busy", "true");
  setText("canary-status", "The assurance bureau is rehearsing the fifteen-number charter\u2026");
  try {
    const reply = await request("/operations/canary", { method: "POST" });
    const verdict = await reply.json();
    await refreshOperations();
    showCanary(verdict, reply.headers.get("X-SlopBuzz-Rehearsal") || "STATUS");
  } catch (error) {
    setText("canary-status", `The rehearsal could not be completed: ${error.message}`);
  } finally {
    canaryButton.removeAttribute("aria-disabled");
    byId("canary-value").removeAttribute("aria-busy");
  }
}
function showRecovery(verdict) {
  const label = verdict.state === "PASSED" ? "COPY MATCHED" : verdict.state === "FAILED" ? "REVIEW REQUIRED" : "NOT YET CONVENED";
  setCard("recovery-value", label, verdict.state === "PASSED");
  if (verdict.state !== "NOT_RUN") {
    const medium = verdict.durable ? "durable repository" : "process-local store";
    setText("recovery-status", `Drill ${verdict.sequence}: ${verdict.finding.replaceAll("_", " ").toLowerCase()}; ${verdict.storedEntries} entries in the ${medium}, reviewed in ${Math.round(verdict.durationMicros / 1e3)} milliseconds.`);
  }
}
async function runRecovery() {
  if (recoveryButton.getAttribute("aria-disabled") === "true") return;
  recoveryButton.setAttribute("aria-disabled", "true");
  byId("recovery-value").setAttribute("aria-busy", "true");
  setText("recovery-status", "The bureau is reopening and comparing institutional memory\u2026");
  try {
    const reply = await request("/operations/recovery", { method: "POST" });
    showRecovery(await reply.json());
  } catch (error) {
    setText("recovery-status", `The recovery rehearsal could not be completed: ${error.message}`);
  } finally {
    recoveryButton.removeAttribute("aria-disabled");
    byId("recovery-value").removeAttribute("aria-busy");
  }
}
function parseLines(body) {
  return Object.fromEntries(body.trim().split(/\r?\n/).map((line) => {
    const split = line.indexOf("=");
    return [line.slice(0, split), line.slice(split + 1)];
  }));
}
function setCard(id, text, healthy) {
  const element = byId(id);
  element.textContent = text;
  element.classList.remove("status-good", "status-warn");
  element.classList.add(healthy ? "status-good" : "status-warn");
}
async function refreshOperations() {
  if (refreshButton.getAttribute("aria-disabled") === "true") return;
  refreshButton.setAttribute("aria-disabled", "true");
  setText("operations-status", "Refreshing the current institutional record\u2026");
  const paths = ["/healthz", "/readyz", "/cache/status", "/operations/scorecard", "/audit/status", "/operations/canary", "/operations/release", "/operations/recovery"];
  const results = await Promise.allSettled(paths.map((path) => request(path)));
  let available = 0;
  try {
    const health = results[0].status === "fulfilled" ? results[0].value : null;
    if (health?.ok) {
      setCard("operations-health-value", "LIVE", true);
      available++;
    } else setCard("operations-health-value", "UNAVAILABLE", false);
    const readiness = results[1].status === "fulfilled" ? results[1].value : null;
    if (readiness) {
      const ballot = parseLines(await readiness.text());
      setCard("readiness-value", ballot.ready === "true" ? "APPROVED" : "VETOED", ballot.ready === "true");
      available++;
    } else setCard("readiness-value", "UNAVAILABLE", false);
    const cache = results[2].status === "fulfilled" ? results[2].value : null;
    if (cache?.ok) {
      const report = await cache.json();
      const cacheSummary = report.enabled ? `${report.hits} hits \xB7 ${report.misses} misses${report.errors ? ` \xB7 ${report.errors} errors` : ""}` : "NOT CONFIGURED";
      setCard("cache-value", cacheSummary, report.enabled && report.errors === 0);
      available++;
    } else setCard("cache-value", "UNAVAILABLE", false);
    const scorecard = results[3].status === "fulfilled" ? results[3].value : null;
    if (scorecard?.ok) {
      const report = await scorecard.json();
      setCard("scorecard-value", `${report.successful} served \xB7 ${report.rejected} rejected`, true);
      available++;
    } else setCard("scorecard-value", "UNAVAILABLE", false);
    const audit = results[4].status === "fulfilled" ? results[4].value : null;
    if (audit?.ok) {
      const report = parseLines(await audit.text());
      setText("audit-committed", report.committed ?? "\u2014");
      setText("audit-pending", report.pending ?? "\u2014");
      setText("audit-dead", report.deadLetters ?? "\u2014");
      setText("audit-chain", report.chainValid === "true" ? "YES" : "NO");
      available++;
    }
    const canary = results[5].status === "fulfilled" ? results[5].value : null;
    if (canary) {
      showCanary(await canary.json());
      available++;
    } else setCard("canary-value", "UNAVAILABLE", false);
    const release = results[6].status === "fulfilled" ? results[6].value : null;
    if (release?.ok) {
      const report = await release.json();
      setCard("release-value", report.revision === "unknown" ? "UNIDENTIFIED" : report.revision.slice(0, 12), report.revision !== "unknown");
      available++;
    } else setCard("release-value", "UNAVAILABLE", false);
    const recovery = results[7].status === "fulfilled" ? results[7].value : null;
    if (recovery) {
      showRecovery(await recovery.json());
      available++;
    } else setCard("recovery-value", "UNAVAILABLE", false);
    let evidence = null;
    try {
      evidence = await request("/audit/evidence");
    } catch (_) {
    }
    if (evidence?.ok) {
      const report = await evidence.json();
      setText("control-aud", report.controls["AUD-001"]);
      setText("control-msg", report.controls["MSG-001"]);
      setText("control-iso", report.controls["ISO-9000"]);
      setText("control-soc", report.controls["SOC-2"]);
      setText("evidence-json", JSON.stringify(report, null, 2));
      available++;
    } else setText("evidence-json", "Evidence is temporarily unavailable.");
    setText("operations-status", `${available} of 9 institutional desks reported. Last checked ${(/* @__PURE__ */ new Date()).toLocaleTimeString()}.`);
  } catch (error) {
    setText("operations-status", `The operations review was interrupted: ${error.message}`);
  } finally {
    refreshButton.removeAttribute("aria-disabled");
  }
}
refreshButton.addEventListener("click", refreshOperations);
canaryButton.addEventListener("click", runCanary);
recoveryButton.addEventListener("click", runRecovery);
for (const button of [refreshButton, canaryButton, recoveryButton]) button.disabled = false;
void refreshOperations();
var procurementForm = byId("procurement-form");
var procurementButton = byId("procurement-button");
procurementForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (procurementButton.getAttribute("aria-disabled") === "true") return;
  procurementButton.setAttribute("aria-disabled", "true");
  byId("procurement-results").setAttribute("aria-busy", "true");
  byId("procurement-results").hidden = true;
  setText("procurement-status", "Receiving is reconciling each individual commercial obligation\u2026");
  try {
    const product2 = byId("procurement-product").value;
    const response = await request(`/procurement/dossier?product=${encodeURIComponent(product2)}`);
    if (!response.ok) throw new Error(`The purchasing authority returned HTTP ${response.status}.`);
    const dossier = await response.json();
    setText("procurement-summary", `${dossier.text} \xB7 ${dossier.assembly} \xB7 ${dossier.lineItems.length} individually received allocations`);
    const items = dossier.lineItems.map((item) => {
      const li = document.createElement("li");
      const glyph = document.createElement("strong");
      glyph.textContent = item.character;
      const receipt = document.createElement("span");
      receipt.textContent = `${item.sku} \xB7 quantity ${item.quantity} \xB7 ${item.inspection}`;
      li.append(glyph, receipt);
      return li;
    });
    byId("procurement-items").replaceChildren(...items);
    setText("procurement-json", JSON.stringify(dossier, null, 2));
    byId("procurement-results").hidden = false;
    setText("procurement-status", `${dossier.product} certified. ${dossier.lineItems.length} separate line items accepted; no audit transaction committed.`);
  } catch (error) {
    setText("procurement-status", `Procurement inspection could not be completed. ${error.message} You may request another inspection.`);
  } finally {
    procurementButton.removeAttribute("aria-disabled");
    byId("procurement-results").removeAttribute("aria-busy");
  }
});
procurementButton.disabled = false;
