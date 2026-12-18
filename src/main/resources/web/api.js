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
    cards.filter((item) => item.department === department).forEach((item) => {
      const match = !needle || item.searchText.includes(needle);
      item.card.hidden = !match;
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
