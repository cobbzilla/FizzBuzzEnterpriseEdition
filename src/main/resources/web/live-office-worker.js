// Generated from web/live-office-worker.ts by scripts/build.ts. Do not edit.
"use strict";
(() => {
  // web/discovery-model.ts
  var seedPolicy = "mandate-v1";
  var discoveryStorageKey = "slopbuzz:extraordinary-appointments:v1";
  var decimal = (x) => typeof x === "string" && /^(0|[1-9][0-9]*)$/.test(x);
  var text = (x) => typeof x === "string" && x.length > 0;
  function validDiscovery(x) {
    if (!x || !decimal(x.mandate) || !text(x.strategy) || !text(x.catalogVersion) || x.seedPolicy !== seedPolicy || typeof x.discoveredAt !== "string" || !Number.isFinite(Date.parse(x.discoveredAt))) return false;
    const c = x.companion, a = x.assignment, f = a?.factors;
    if (!c || !["single", "pair"].includes(c.kind) || !Array.isArray(c.components) || !c.components.every(text) || !["Common", "Uncommon", "Rare", "Legendary", "Mythic"].includes(c.rarity) || !Number.isSafeInteger(c.weight) || c.weight < 1 || c.weight > 1e9) return false;
    if (!["id", "emoji", "name", "category", "personality", "backstory", "energy", "goal"].every((key4) => text(c[key4]))) return false;
    if (!a || !decimal(a.ordinal) || a.ordinal === "0" || BigInt(a.ordinal) > BigInt(x.mandate) || !["Fizz", "Buzz", "FizzBuzz"].includes(a.flavor) || a.companionId !== c.id || !Number.isSafeInteger(a.ticket) || a.ticket < 0 || a.ticket >= 1e9) return false;
    const n = BigInt(a.ordinal), flavor = n % 15n === 0n ? "FizzBuzz" : n % 3n === 0n ? "Fizz" : n % 5n === 0n ? "Buzz" : "";
    return flavor === a.flavor && !!f && text(f.factors) && decimal(f.cofactor) && typeof f.complete === "boolean" && Number.isInteger(f.divisions) && f.divisions >= 0 && Number.isInteger(f.divisionBudget) && f.divisionBudget >= f.divisions && Number.isInteger(f.trialPrimeCeiling);
  }
  function discoveryIdentity(d) {
    return d.catalogVersion + "|" + d.companion.id;
  }
  var provenance = (d) => JSON.stringify([d.discoveredAt, d.mandate, d.assignment.ordinal, d.strategy, d.assignment.ticket]);
  function rarestDiscoveries(...collections) {
    const distinct = /* @__PURE__ */ new Map();
    for (const collection of collections) for (const d of collection) {
      if (!validDiscovery(d)) continue;
      const id = discoveryIdentity(d), previous = distinct.get(id);
      if (!previous || provenance(d) < provenance(previous)) distinct.set(id, d);
    }
    return [...distinct.values()].sort((a, b) => a.companion.weight - b.companion.weight || discoveryIdentity(a).localeCompare(discoveryIdentity(b), "en")).slice(0, 5);
  }
  function decodeDiscoveries(value) {
    try {
      const x = JSON.parse(value || "null");
      return x?.schema === "slopbuzz-discoveries/v1" && Array.isArray(x.finds) ? rarestDiscoveries(x.finds) : [];
    } catch {
      return [];
    }
  }
  var encodeDiscoveries = (finds) => JSON.stringify({ schema: "slopbuzz-discoveries/v1", finds });

  // web/live-office-discoveries.ts
  var key = "slopbuzz:live-discoveries:v1";
  var LiveDiscoveryLedger = class {
    state;
    storage;
    constructor(storage) {
      this.storage = storage;
      this.state = { settled: decodeDiscoveries(storage?.getItem(discoveryStorageKey) || null), provisional: [] };
      try {
        const prior = JSON.parse(storage?.getItem(key) || "null");
        if (prior) this.state.settled = rarestDiscoveries(this.state.settled, decodeDiscoveries(prior.settled), decodeDiscoveries(prior.provisional));
      } catch {
      }
    }
    snapshot() {
      return this.state;
    }
    save() {
      this.storage?.setItem(key, JSON.stringify({ settled: encodeDiscoveries(this.state.settled), provisional: encodeDiscoveries(this.state.provisional), run: this.state.run }));
    }
    begin(run) {
      this.state = { settled: this.state.settled, run, provisional: [] };
      this.save();
    }
    remember(finds) {
      if (!finds.length) return;
      this.state = { ...this.state, provisional: rarestDiscoveries(this.state.provisional, finds) };
      this.save();
    }
    finish(withdraw = false) {
      this.state = { settled: withdraw ? this.state.settled : rarestDiscoveries(this.state.settled, this.state.provisional), provisional: [] };
      this.save();
    }
  };

  // web/storage.ts
  async function openRepository(name) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(name, 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore("entries");
        request.result.createObjectStore("cache");
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error("Repository upgrade blocked by an older tab. Close the other tabs."));
    });
  }
  function transaction(db, store, mode, action) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(store, mode);
      const request = action(tx.objectStore(store));
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error || request.error || new Error("Repository transaction aborted"));
      tx.onerror = () => {
      };
    });
  }
  function hostCapabilities(db) {
    return async (operation2, value) => {
      switch (operation2) {
        case "random-hex": {
          const size = Number(value);
          if (size !== 8 && size !== 16) throw new Error("Unsupported entropy mandate");
          const bytes = new Uint8Array(size);
          do {
            crypto.getRandomValues(bytes);
          } while (bytes.every((byte) => byte === 0));
          return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
        }
        case "sha256": {
          const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
          return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
        }
        case "load":
          return db ? JSON.stringify(await transaction(db, "entries", "readonly", (s) => s.getAll())) : "[]";
        case "append": {
          if (!db) throw new Error("Transient proceedings cannot append to institutional memory");
          await transaction(db, "entries", "readwrite", (s) => s.add(value, Number(value.split("|")[0])));
          return "COMMITTED";
        }
        case "cache-get": {
          if (!db) return "MISS";
          const row = await transaction(db, "cache", "readonly", (s) => s.get(value));
          return row && row.expires > Date.now() ? `HIT:${row.body}` : "MISS";
        }
        case "cache-put": {
          if (!db) throw new Error("Transient proceedings cannot populate the retained cache");
          const separator = value.indexOf("|");
          const key4 = value.slice(0, separator);
          if (!/^\d{1,4}$/.test(key4) || Number(key4) > 1e3) throw new Error("Unratified cache key");
          await transaction(db, "cache", "readwrite", (s) => s.put({ expires: Date.now() + 864e5, body: value.slice(separator + 1) }, key4));
          return "STORED";
        }
        default:
          throw new Error(`Unknown host capability: ${operation2}`);
      }
    };
  }

  // web/runtime-protocol.ts
  var runtimeProtocol = 1;
  function isTransientOperation(path, method = "GET") {
    return method === "GET" && ["/premises/rehearsal", "/companions/catalog", "/companions/strategies", "/companions/window", "/operations/runtime", "/fizzbuzz/window", "/fizzbuzz/window/explained", "/capacity/forecast/extended", "/procurement/dossier", "/onboarding/rehearsal", "/precedent/rehearsal"].includes(path.split("?")[0]);
  }

  // web/runtime-owner.ts
  async function startRuntimeOwner({ config, scope, isolated, transient }, shared = false, signal) {
    if (transient && !isolated) throw new Error("Transient proceedings require their own channel");
    const namespace = `slopbuzz:${scope}${isolated ? `:rehearsal:${isolated}` : ""}`;
    const channel = new BroadcastChannel(namespace);
    const leader = (shared ? "live:" : "") + crypto.randomUUID();
    const reply = (message) => channel.postMessage(message);
    await navigator.locks.request(namespace, { signal }, async () => {
      let engine2 = "wasm";
      let fallbackReason;
      let java;
      let failure;
      try {
        const storageHost = hostCapabilities(transient ? void 0 : await openRepository(namespace));
        self.enterpriseHost = async (operation2, value) => operation2 === "runtime" ? JSON.stringify({ mode: "browser", engine: engine2, fallbackReason, storage: transient ? "Memory" : "IndexedDB", cache: transient ? "Disabled" : "IndexedDB", revision: config.revision, protocol: runtimeProtocol, narrative: 1 }) : storageHost(operation2, value);
        if (config.engine === "js") throw new Error("Fallback requested for validation");
        importScripts(new URL(`${config.assets}wasm/classes.wasm-runtime.js`, scope).href);
        java = (await self.TeaVM.wasmGC.load(new URL(`${config.assets}wasm/enterprise.wasm`, scope).href)).exports;
      } catch (error) {
        engine2 = "js";
        fallbackReason = String(error);
        console.info("WebAssembly admission declined:", fallbackReason);
        try {
          if (!self.enterpriseHost) throw error;
          importScripts(new URL(`${config.assets}js/enterprise.js`, scope).href);
          java = self;
        } catch (fallbackError) {
          failure = String(fallbackError);
        }
      }
      if (!failure) {
        try {
          await (config.validation && isolated ? java.initializeValidation(config.revision) : java.initialize(config.revision));
        } catch (error) {
          failure = `Institutional memory could not be admitted: ${error}`;
        }
      }
      let queue = Promise.resolve();
      channel.onmessage = (event) => {
        const message = event.data;
        if (!["hello", "request"].includes(message.kind)) return;
        if (message.kind === "hello") {
          reply({ kind: "ready", id: message.id, revision: config.revision, leader, engine: engine2, error: failure });
          return;
        }
        if (message.leader !== leader) return;
        queue = queue.then(async () => {
          try {
            if (message.revision !== config.revision) throw new Error("A different release owns this repository. Close older tabs and reload.");
            if (failure) throw new Error(failure);
            if (transient && !isTransientOperation(message.path || "", message.method)) throw new Error("This transient runtime cannot access retained proceedings");
            let result;
            if (isolated && message.path === "/__validation/contracts") {
              result = { status: 200, headers: {}, body: await java.validateContracts() };
            } else if (isolated && message.path?.startsWith("/__validation/output?limit=")) {
              result = { status: 200, headers: {}, body: await java.validateOutput(Number(message.path.split("=")[1])) };
            } else if (isolated && config.validation && message.path?.startsWith("/__validation/advance?millis=")) {
              java.advance(Number(message.path.split("=")[1]));
              result = { status: 200, headers: {}, body: "ADVANCED" };
            } else result = JSON.parse(await java.request(message.method, message.path, message.traceparent || ""));
            reply({ kind: "reply", id: message.id, revision: config.revision, leader, result });
          } catch (error) {
            reply({ kind: "reply", id: message.id, revision: config.revision, leader, error: String(error) });
          }
        });
      };
      await new Promise((resolve) => {
        signal?.addEventListener("abort", () => resolve(), { once: true });
      });
      channel.close();
    });
  }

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
  var stationOffsets = { desk: { x: -0.3, y: 1.1, z: -0.9 }, personnel: { x: -0.3, y: 1.1, z: -0.9 }, boundary: { x: 0, y: 1.05, z: -1.65 }, property: { x: -2.35, y: 0.9, z: -1.6 }, glyph: { x: -0.25, y: 1.15, z: -0.65 }, notary: { x: -2.35, y: 1.1, z: -1.6 }, printer: { x: -2.35, y: 0.9, z: -1.6 }, ledger: { x: -0.3, y: 1.1, z: -0.65 }, queue: { x: 2.35, y: 1, z: -1.6 }, memory: { x: -2.35, y: 1.15, z: -1.6 }, entrance: { x: 0, y: 0, z: 2.35 } };
  var width = 7.2;
  var depth = 6.8;
  var hash = (value) => {
    let n = 2166136261;
    for (const c of value) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
    return n >>> 0;
  };
  function random(seed2) {
    let n = hash(seed2);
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
  var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
  var slotPosition = (slot, rows, columns) => ({ x: rounded((slot % columns - (columns - 1) / 2) * width), y: 0, z: rounded((Math.floor(slot / columns) - (rows - 1) / 2) * depth) });
  var slotAddress = (slot, columns) => String.fromCharCode(65 + slot % columns) + (Math.floor(slot / columns) + 1);
  function generate(seed2, edition, rows, columns) {
    if (!/^[a-f0-9]{32}$/.test(seed2) || !Number.isSafeInteger(edition) || edition < 0 || edition > 1e6) throw new Error("Facilities received an unfamiliar estate charter.");
    const rng = random(seed2 + ":" + edition), slots = Array.from({ length: rows * columns }, (_, i) => i), amenitySlot = rows === 3 ? Math.floor(rng() * 9) : -1;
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
    return Object.freeze({ version: layoutVersion, seed: seed2, edition, rows, columns, placements: Object.freeze(placements), amenity, bounds: Object.freeze({ minX: -columns * width / 2, maxX: columns * width / 2, minZ: -rows * depth / 2, maxZ: rows * depth / 2 }) });
  }
  var rowEstate = { create: (s, e) => generate(s, e, 2, 4) };
  var squareEstate = { create: (s, e) => generate(s, e, 3, 3) };
  function estate(seed2, edition) {
    return (edition % 2 ? squareEstate : rowEstate).create(seed2, edition);
  }
  var foundingEstate = estate("00000000000000000000000000000000", 0);
  function nextEstate(layout) {
    if (layout.edition >= 1e6) throw new Error("One million transformations require a new company.");
    return estate(layout.seed, layout.edition + 1);
  }
  function layoutToken(layout) {
    return layout.version + "." + layout.seed + "." + layout.edition;
  }
  function parseLayoutToken(token) {
    const m = /^estate-v1\.([a-f0-9]{32})\.(0|[1-9][0-9]{0,6})$/.exec(token);
    if (!m) throw new Error("This relocation memo uses an unfamiliar estate charter.");
    return estate(m[1], Number(m[2]));
  }
  function addresses(layout) {
    const placement = (room) => {
      const p = layout.placements.find((p2) => p2.room === room);
      if (!p) throw new Error("The estate has misplaced " + room + ".");
      return p;
    };
    const local = (room, point) => {
      const p = placement(room), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
      return { x: rounded(p.position.x + point.x * c + point.z * s), y: point.y, z: rounded(p.position.z - point.x * s + point.z * c) };
    };
    return { placement, local, resolve: (a) => local(a.room, stationOffsets[a.station]), door: (room) => local(room, { x: 0, y: 0, z: 2.75 }), outside: (room) => local(room, { x: 0, y: 0, z: depth / 2 }) };
  }
  var pointKey = (p) => rounded(p.x) + "," + rounded(p.z);
  function corridorGraph(layout) {
    const points = /* @__PURE__ */ new Map(), links = /* @__PURE__ */ new Map(), book = addresses(layout);
    const add = (p) => {
      const k = pointKey(p);
      points.set(k, p);
      if (!links.has(k)) links.set(k, []);
      return k;
    };
    const connect = (a, b) => {
      const ka = add(a), kb = add(b);
      if (ka === kb) return;
      links.get(ka).push(kb);
      links.get(kb).push(ka);
    };
    const xs = Array.from({ length: layout.columns + 1 }, (_, i) => rounded(layout.bounds.minX + i * width)), zs = Array.from({ length: layout.rows + 1 }, (_, i) => rounded(layout.bounds.minZ + i * depth));
    for (const z of zs) {
      const row = [...xs.map((x) => ({ x, y: 0, z })), ...layout.placements.map((p) => book.outside(p.room)).filter((p) => Math.abs(p.z - z) < 1e-3)].sort((a, b) => a.x - b.x);
      for (let i = 1; i < row.length; i++) connect(row[i - 1], row[i]);
    }
    for (const x of xs) for (let i = 1; i < zs.length; i++) connect({ x, y: 0, z: zs[i - 1] }, { x, y: 0, z: zs[i] });
    return { points, links };
  }
  function graphRoute(graph, from, to) {
    const start = pointKey(from), end = pointKey(to), scores = /* @__PURE__ */ new Map([[start, 0]]), previous = /* @__PURE__ */ new Map(), remaining = new Set(graph.points.keys());
    while (remaining.size) {
      let current, best = Infinity;
      for (const k of remaining) {
        const d = scores.get(k) ?? Infinity;
        if (d < best) {
          best = d;
          current = k;
        }
      }
      if (!current) break;
      remaining.delete(current);
      if (current === end) {
        const path = [end];
        while (path.at(-1) !== start) path.push(previous.get(path.at(-1)));
        return path.reverse().map((k) => graph.points.get(k));
      }
      for (const k of graph.links.get(current) || []) {
        const d = best + distance(graph.points.get(current), graph.points.get(k));
        if (d < (scores.get(k) ?? Infinity)) {
          scores.set(k, d);
          previous.set(k, current);
        }
      }
    }
    throw new Error("Facilities cannot approve an unreachable department.");
  }
  var compact = (points) => points.filter((p, i) => i === 0 || distance(p, points[i - 1]) > 1e-5);
  function routes(layout) {
    const book = addresses(layout), graph = corridorGraph(layout);
    const ground = (p) => ({ ...p, y: 0 });
    const inside = (a) => {
      const offset = stationOffsets[a.station], side = offset.x < -0.9 ? -1.25 : 1.25, hub = book.local(a.room, { x: 0, y: 0, z: 1.05 });
      return a.station === "entrance" ? compact([ground(book.resolve(a)), hub]) : compact([ground(book.resolve(a)), book.local(a.room, { x: side, y: 0, z: offset.z }), book.local(a.room, { x: side, y: 0, z: 1.05 }), hub]);
    };
    const exit = (a) => compact([...inside(a), book.door(a.room), book.outside(a.room)]);
    return { route: (from, to) => {
      if (from.room === to.room) return from.station === to.station ? [ground(book.resolve(from))] : compact([...inside(from), ...inside(to).reverse()]);
      return compact([...exit(from), ...graphRoute(graph, book.outside(from.room), book.outside(to.room)), ...exit(to).reverse()]);
    } };
  }
  var routeLength = (points) => points.slice(1).reduce((sum2, p, i) => sum2 + distance(points[i], p), 0);
  function pointAlong(points, fraction) {
    if (!points.length) throw new Error("A journey requires an address.");
    if (fraction >= 1) return points.at(-1);
    if (fraction <= 0) return points[0];
    let remaining = routeLength(points) * Math.max(0, Math.min(1, fraction));
    for (let i = 1; i < points.length; i++) {
      const length2 = distance(points[i - 1], points[i]);
      if (remaining <= length2 && length2 > 0) {
        const t = remaining / length2;
        return { x: points[i - 1].x + (points[i].x - points[i - 1].x) * t, y: points[i - 1].y + (points[i].y - points[i - 1].y) * t, z: points[i - 1].z + (points[i].z - points[i - 1].z) * t };
      }
      remaining -= length2;
    }
    return points.at(-1);
  }
  function validateEstate(layout) {
    if (layout.version !== layoutVersion || !Number.isSafeInteger(layout.edition) || layout.edition < 0 || layout.edition > 1e6 || !/^[a-f0-9]{32}$/.test(layout.seed) || layout.rows !== (layout.edition % 2 ? 3 : 2) || layout.columns !== (layout.edition % 2 ? 3 : 4)) throw new Error("The estate charter has an unsupported topology or edition.");
    if (layout.placements.length !== 8 || new Set(layout.placements.map((p) => p.room)).size !== 8 || new Set(layout.placements.map((p) => p.slot)).size !== 8) throw new Error("Every department requires one unique office.");
    for (const p of layout.placements) {
      if (!rooms.some((r) => r.id === p.room) || !Number.isInteger(p.slot) || p.slot < 0 || p.slot >= layout.rows * layout.columns || p.address !== slotAddress(p.slot, layout.columns) || ![p.position.x, p.position.y, p.position.z].every(Number.isFinite) || distance(p.position, slotPosition(p.slot, layout.rows, layout.columns)) > 1e-5 || ![0, Math.PI].includes(p.yaw) || p.partition !== "classic" && !partitionStyles.some((s) => s.id === p.partition)) throw new Error("A department has an unrecognized address or partition.");
    }
    if (layout.rows === 3 !== !!layout.amenity || layout.amenity && layout.placements.some((p) => p.slot === layout.amenity.slot)) throw new Error("The amenity has occupied a department.");
    if (!Object.values(layout.bounds).every(Number.isFinite) || layout.bounds.minX !== -layout.columns * width / 2 || layout.bounds.maxX !== layout.columns * width / 2 || layout.bounds.minZ !== -layout.rows * depth / 2 || layout.bounds.maxZ !== layout.rows * depth / 2) throw new Error("The estate bounds do not match its charter.");
    if (layout.amenity) {
      const a = layout.amenity;
      if (!["atrium", "breakroom"].includes(a.kind) || !Number.isInteger(a.slot) || a.slot < 0 || a.slot >= 9 || a.address !== slotAddress(a.slot, layout.columns) || !Object.values(a.position).every(Number.isFinite) || distance(a.position, slotPosition(a.slot, layout.rows, layout.columns)) > 1e-5) throw new Error("The amenity has no valid address.");
    }
    const planner = routes(layout);
    for (const from of rooms) for (const to of rooms) {
      const path = planner.route({ room: from.id, station: "entrance" }, { room: to.id, station: "entrance" });
      if (!path.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z))) throw new Error("A department has escaped geometry.");
    }
    return layout;
  }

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
  var designItem = (category, id) => designCatalog.find((item2) => item2.category === category && item2.id === id);

  // web/office-design-model.ts
  var maxFurnishings = 8;
  var decorationSlots = ["poster", "plant", "object"];
  var emptyRoom = () => ({ finish: "", carpet: "", items: [] });
  var originalDesign = () => Object.fromEntries(rooms.map((room) => [room.id, emptyRoom()]));
  var decorationPositions = { poster: [{ x: -0.85, y: 1.25, z: -2.5 }, { x: 0.85, y: 1.25, z: -2.5 }], plant: [{ x: -2.78, y: 0, z: 0.35 }, { x: 2.78, y: 0, z: 1 }], object: [{ x: -0.12, y: 0.92, z: -0.23 }, { x: -0.12, y: 0.92, z: 0.28 }] };
  var record = (v) => {
    if (!v || typeof v !== "object" || Array.isArray(v)) throw Error("Expected an office design.");
    return v;
  };
  var catalogue = (slot, id) => {
    if (typeof id !== "string" || id !== "" && !designItem(slot, id)) throw Error("Unknown furnishing.");
    return id;
  };
  var quantize = (n) => Math.round(n * 100) / 100;
  function readDesign(value) {
    const input = record(value), out = originalDesign();
    if (Object.keys(input).length !== rooms.length) throw Error("Expected all eight departments.");
    for (const { id } of rooms) {
      const r = record(input[id]), next = out[id];
      next.finish = catalogue("finish", r.finish);
      next.carpet = catalogue("carpet", r.carpet);
      if (!("items" in r)) {
        if (Object.keys(r).length !== 6) throw Error("Unfamiliar legacy design.");
        const placements = record(r.placement);
        if (Object.keys(placements).length !== 3) throw Error("Incomplete placement.");
        for (const [index, slot] of decorationSlots.entries()) {
          const item2 = catalogue(slot, r[slot]), p = record(placements[slot]);
          if (Object.keys(p).length !== 2 || ![0, 1].includes(p.position) || ![0, 1, 2, 3].includes(p.rotation)) throw Error("Invalid legacy position.");
          if (item2) {
            const anchor = decorationPositions[slot][p.position];
            next.items.push({ id: index + 1, slot, item: item2, x: anchor.x, z: anchor.z, rotation: Number(p.rotation) * 6 });
          }
        }
      } else {
        if (Object.keys(r).length !== 3 || !Array.isArray(r.items) || r.items.length > maxFurnishings) throw Error("The room contains too many furnishings.");
        const ids = /* @__PURE__ */ new Set();
        for (const raw of r.items) {
          const i = record(raw);
          if (Object.keys(i).length !== 6 || !Number.isInteger(i.id) || Number(i.id) < 1 || Number(i.id) > 46655 || ids.has(Number(i.id)) || !decorationSlots.includes(i.slot)) throw Error("Invalid furnishing identity.");
          if (typeof i.x !== "number" || typeof i.z !== "number" || !Number.isFinite(i.x) || !Number.isFinite(i.z) || Math.abs(i.x) > 3.2 || Math.abs(i.z) > 3 || !Number.isInteger(i.rotation) || Number(i.rotation) < 0 || Number(i.rotation) > 23) throw Error("Invalid furnishing placement.");
          const item2 = catalogue(String(i.slot), i.item);
          if (!item2) throw Error("Empty furnishing.");
          ids.add(Number(i.id));
          next.items.push({ id: Number(i.id), slot: i.slot, item: item2, x: quantize(i.x), z: quantize(i.z), rotation: Number(i.rotation) });
        }
      }
    }
    return out;
  }
  function footprint(i) {
    const a = i.slot === "poster" ? 0.58 : i.slot === "plant" ? 0.35 : 0.23, b = i.slot === "poster" ? 0.18 : i.slot === "plant" ? 0.35 : 0.17, t = i.rotation * Math.PI / 12;
    return { x: Math.abs(Math.cos(t)) * a + Math.abs(Math.sin(t)) * b, z: Math.abs(Math.sin(t)) * a + Math.abs(Math.cos(t)) * b };
  }

  // web/runtime-core.ts
  var BrowserRuntimeClient = class _BrowserRuntimeClient {
    constructor(configuration, scope, isolated, transient = false, externalOwner = false) {
      this.configuration = configuration;
      this.scope = scope;
      if (!navigator.locks || !globalThis.crypto?.subtle) throw new Error("This browser requires a secure context, Web Locks, IndexedDB and Web Crypto.");
      this.channel = new BroadcastChannel(`slopbuzz:${scope}${isolated ? `:rehearsal:${isolated}` : ""}`);
      this.channel.onmessage = (event) => this.pending.get(event.data.id)?.(event.data);
      if (!externalOwner) {
        this.worker = new Worker(new URL(`${configuration.assets}runtime-worker.js`, scope));
        this.worker.postMessage({ config: configuration, scope, isolated, transient });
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
    constructor(config) {
      this.config = config;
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
    const safe = Object.fromEntries(["mode", "engine", "storage", "cache", "revision", "protocol", "narrative"].filter((key4) => info[key4] !== void 0).map((key4) => [key4, info[key4]]));
    headers.set("X-SlopBuzz-Execution-Runtime", JSON.stringify(safe).replace(/[^\x20-\x7e]/g, (char) => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0")));
    return new Response(response.body, { status: response.status, headers });
  }

  // web/office-pest-anatomy.ts
  function pestBehavior(species, age, id, threat = false) {
    const t = (age + id * 137) % 2400;
    if (species === "cricket") {
      if (t < 180) return { motion: "crouch", phase: t / 180, hop: 0, speed: 0 };
      if (t < 660) {
        const phase = (t - 180) / 480;
        return { motion: "airborne", phase, hop: Math.sin(phase * Math.PI) * 0.13, speed: 1.28 };
      }
      if (t < 820) return { motion: "land", phase: (t - 660) / 160, hop: 0, speed: 0 };
    }
    if (threat && (species === "woodlouse" || species === "millipede") && t < 620) return { motion: "curl", phase: Math.sin(Math.PI * t / 620), hop: 0, speed: 0 };
    if (species === "earwig" && t < 230) return { motion: "reverse", phase: t / 230, hop: 0, speed: -0.65 };
    const speed = species === "woodlouse" ? 0.55 : species === "millipede" ? 0.6 : species === "carpet-beetle" ? 0.7 : species === "weevil" ? 0.7 : species === "stink-bug" ? 0.8 : 1;
    return { motion: "walk", phase: 0, hop: 0, speed };
  }
  var wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // web/office-partition-model.ts
  function partitionParts(style, width2) {
    if (!Number.isFinite(width2) || width2 < 1 || width2 > 6) throw new Error("A partition requires a comprehensible width.");
    const parts = [], add = (shape, color, size, position, angle2 = 0) => parts.push({ shape, color, size, position, angle: angle2 });
    const box = (color, w, h, d, x, y, z = 0, angle2 = 0) => add("box", color, [w, h, d], [x, y, z], angle2);
    const spread = (spacing2, callback) => {
      const count = Math.max(1, Math.floor(width2 / spacing2));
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
      const length2 = Math.hypot(width2 - 0.16, 0.8), angle2 = Math.atan2(0.8, width2 - 0.16);
      for (const y of [0.65, 1.1]) for (const sign of [-1, 1]) box("red", length2, 0.075, 0.045, 0, y, sign * 0.03, sign * angle2);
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
  var deskLegSize = { width: 0.076, depth: 0.1 };
  function officeGolfSolids(room, partition, design) {
    const result = [];
    const box = (name, x, z, width2, depth2, material = "wood", yaw = 0) => result.push({ kind: "box", name, x, z, width: width2, depth: depth2, material, yaw });
    const circle = (name, x, z, radius, material = "wood") => result.push({ kind: "circle", name, x, z, radius, material });
    for (const p of deskLegPositions) box("desk leg", p.x, p.z, deskLegSize.width, deskLegSize.depth, "metal");
    circle("chair stem", 0.7 * 0.76, -0.95, 0.06, "metal");
    for (const x of [-0.25, 0.25]) for (const z of [-0.25, 0.25]) circle("chair caster", (0.7 + x) * 0.76, -0.95 + z, 0.065, "rubber");
    circle("office plant pot", 2.7, 0.25, 0.52 * 0.72 / 2);
    box("skirting", 0, 2.63, 6.2, 0.1);
    const panels = [{ x: -1.925, z: 2.75, width: 2.55, yaw: 0 }, { x: 1.925, z: 2.75, width: 2.55, yaw: 0 }, { x: -3.14, z: 0, width: 5.6, yaw: -Math.PI / 2 }, ...partition === "classic" ? [] : [{ x: 3.14, z: 0, width: 5.6, yaw: Math.PI / 2 }]];
    for (const panel of panels) {
      if (partition === "classic") {
        box("room wall", panel.x, panel.z, panel.width, 0.16, "wood", panel.yaw);
        continue;
      }
      for (const part of partitionStrategies[partition].parts(panel.width)) {
        const [w, h, d] = part.size, [x, y, z] = part.position;
        if (y - h / 2 > 0.241 || y + h / 2 < 0.091) continue;
        const c = Math.cos(panel.yaw), s = Math.sin(panel.yaw), px = panel.x + x * c + z * s, pz = panel.z - x * s + z * c;
        const material = ["steel", "brass", "black"].includes(part.color) ? "metal" : "wood";
        if (part.shape === "cylinder") circle("partition post", px, pz, w / 2, material);
        else box("partition base", px, pz, w, d, material, panel.yaw);
      }
    }
    const tableKinds = ["papers", "phone", "badge", "portrait", "cake", "frame", "stamp", "lens", "trophy", "confetti", "chart", "clock"];
    for (const [i, prop2] of rooms.find((r) => r.id === room).props.entries()) {
      const x = i % 2 === 0 ? -2.35 : 2.35, z = i < 2 ? -1.6 : 2.15, k = prop2.object;
      if (tableKinds.includes(k)) {
        for (const dx of [-0.6, 0.6]) box("display table leg", x + dx, z, 0.1, 0.8);
        continue;
      }
      if (k === "plant") circle("plant pot", x, z, 0.52 * 1.1 / 2);
      else if (k === "stairs" && prop2.id === "memory-ladder") {
        for (const dx of [-0.4, 0.4]) box("ladder rail", x + dx, z + 0.1, 0.08, 0.12);
        box("ladder rung", x, z - 0.1, 0.85, 0.09);
      } else if (k === "stairs") for (let j = 0; j < 4; j++) box("step", x, z + 0.4 - j * 0.3, 1.25, 0.3);
      else if (k === "shelves") {
        box("shelf base", x, z, 1.5, 0.6);
      } else if (k === "door") {
        box("door", x, z + 0.05, 1.1, 0.09);
        for (const dx of [-0.62, 0.62]) box("door post", x + dx, z, 0.12, 0.18);
      } else if (k === "room") box("miniature room base", x, z, 1.5, 1.2);
      else if (k === "shredder") box("filing cabinet", x, z, 1.2, 0.8, "metal");
      else if (k === "kiosk") box("ticket pedestal", x, z, 0.6, 0.6);
      else if (k === "crate") {
        box("crate", x, z, 1.1, 0.9);
        box("second crate", x + 0.55, z + 0.65, 0.65, 0.65);
      } else if (k === "forklift") {
        for (const dx of [-0.57, 0.57]) for (const dz of [-0.32, 0.32]) box("forklift wheel", x + dx, z + dz, 0.14, 0.35, "rubber");
        for (const dx of [-0.3, 0.3]) box("fork", x + dx, z - 0.75, 0.12, 0.9, "metal");
      } else if (k === "printer") box("printer cabinet", x, z, 1.55, 1.2, "metal");
      else if (k === "conveyor") for (const dx of [-0.7, 0.7]) box("conveyor leg", x + dx, z, 0.12, 0.9);
      else if (k === "chair") circle("chair support", x, z, 0.05, "metal");
    }
    for (const item2 of design?.[room].items || []) {
      if (item2.slot === "plant") circle("decorated plant pot", item2.x, item2.z, 0.24);
      if (item2.slot === "poster") {
        const yaw = item2.rotation * Math.PI / 12;
        box("poster upright", item2.x + Math.sin(yaw) * 0.06, item2.z + Math.cos(yaw) * 0.06, 0.06, 0.06, "wood", yaw);
      }
    }
    return result;
  }
  function solidLocal(s, p) {
    const yaw = s.kind === "box" ? s.yaw : 0, c = Math.cos(yaw), n = Math.sin(yaw), x = p.x - s.x, z = p.z - s.z;
    return { x: x * c - z * n, z: x * n + z * c };
  }
  function solidClear(s, p, radius) {
    const q = solidLocal(s, p);
    return s.kind === "circle" ? Math.hypot(q.x, q.z) >= radius + s.radius : Math.hypot(Math.max(0, Math.abs(q.x) - s.width / 2), Math.max(0, Math.abs(q.z) - s.depth / 2)) >= radius;
  }
  function solidCorners(s) {
    if (s.kind !== "box") return [];
    const c = Math.cos(s.yaw), n = Math.sin(s.yaw);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => ({ x: s.x + a * s.width / 2 * c + b * s.depth / 2 * n, z: s.z - a * s.width / 2 * n + b * s.depth / 2 * c }));
  }

  // web/office-custodial-model.ts
  var custodialPolicy = { driveMs: 6e4, parkingMs: 0, cooldownMs: 2e4, inputLeaseMs: 350, disconnectMs: 5e3, radius: 0.28, speed: 1.9, turn: 2.5, maxPests: 12, maxActivePests: 3, spawnCutoffMs: 5e3 };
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
  var clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  var finite = (v) => typeof v === "number" && Number.isFinite(v);
  var positive = (n) => finite(n) && n > 0 && n <= custodialPolicy.cooldownMs;
  var distance2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function floorLocal(p, room) {
    const c = Math.cos(room.yaw), s = Math.sin(room.yaw), x = p.x - room.position.x, z = p.z - room.position.z;
    return { x: x * c - z * s, z: x * s + z * c };
  }
  function floorRoom(p, layout) {
    return layout.placements.find((room) => {
      const a = floorLocal(p, room);
      return Math.abs(a.x) < 3.2 && Math.abs(a.z) < 2.8;
    })?.room;
  }
  var floorGeometry = /* @__PURE__ */ new WeakMap();
  function floorClear(p, radius, layout, design) {
    if (!finite(p.x) || !finite(p.z) || p.x < layout.bounds.minX + radius || p.x > layout.bounds.maxX - radius || p.z < layout.bounds.minZ + radius || p.z > layout.bounds.maxZ - radius) return false;
    let geometry = floorGeometry.get(layout);
    if (!geometry || geometry.design !== design) {
      geometry = { design, solids: new Map(layout.placements.map((r) => [r.room, officeGolfSolids(r.room, r.partition, design).filter((s) => s.name !== "skirting")])) };
      floorGeometry.set(layout, geometry);
    }
    for (const room of layout.placements) {
      const q = floorLocal(p, room);
      if (Math.abs(q.x) > 3.5 + radius || Math.abs(q.z) > 3 + radius) continue;
      if (geometry.solids.get(room.room).some((s) => !solidClear(s, q, radius))) return false;
    }
    const a = layout.amenity;
    if (a && Math.abs(p.x - a.position.x) < (a.kind === "atrium" ? 0.4 : 0.85) + radius && Math.abs(p.z - a.position.z) < (a.kind === "atrium" ? 0.4 : 0.85) + radius) return false;
    return true;
  }
  function sweptDistance(p, a, b) {
    const dx = b.x - a.x, dz = b.z - a.z, d = dx * dx + dz * dz, t = d ? clamp(((p.x - a.x) * dx + (p.z - a.z) * dz) / d, 0, 1) : 0;
    return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t);
  }
  var front = (pose) => ({ x: pose.x + Math.sin(pose.yaw) * 0.19, z: pose.z + Math.cos(pose.yaw) * 0.19 });
  var CustodialCoordinator = class {
    intakeInterceptor;
    /** Resolve another actor's claim before capture accounting, in the same movement slice. */
    interceptIntake(listener) {
      this.intakeInterceptor = listener;
    }
    traction;
    velocity = { x: 0, z: 0 };
    slide = { angle: 0, distance: 0 };
    polishTip = false;
    bindTraction(surface) {
      this.traction = surface;
    }
    polish(owner, id, value) {
      if (this.drive?.owner !== owner || this.drive.id !== id || typeof value !== "boolean") return false;
      this.drive.polishing = value;
      if (value && !this.polishTip) {
        this.polishTip = true;
        this.announce("Polish a path. Putts roll farther.");
      }
      this.changed();
      return true;
    }
    hardStop() {
      this.input.active = false;
      this.velocity = { x: 0, z: 0 };
      if (this.drive) {
        this.drive.moving = false;
        this.drive.sliding = false;
      }
    }
    unlocked = false;
    cooldownMs = 0;
    bankMs;
    serial = 0;
    generation = 0;
    pose;
    drive;
    candidates = /* @__PURE__ */ new Map();
    resolved = /* @__PURE__ */ new Set();
    lastNow;
    clock = 0;
    input = { forward: 0, turn: 0, active: false, at: -Infinity };
    driverLastSeen = 0;
    randomState = 1;
    notice = "Catch a stamp thief to unlock the Roomba.";
    event = 0;
    layout;
    design;
    listeners = /* @__PURE__ */ new Set();
    award;
    capture;
    constructor(saved, unlocked = false, layout = foundingEstate, award = () => {
    }, capture = () => {
    }) {
      this.award = award;
      this.capture = capture;
      this.layout = layout;
      const p = addresses(layout).local("reception", { x: 0, y: 0, z: 1.6 });
      this.pose = { x: p.x, z: p.z, yaw: 0 };
      this.unlocked = unlocked;
      if (saved && typeof saved === "object") {
        const s = saved;
        if (s.version === 1) {
          this.unlocked ||= s.unlocked === true;
          this.cooldownMs = positive(s.cooldownMs) ? s.cooldownMs : 0;
          this.bankMs = positive(s.bankMs) ? s.bankMs : void 0;
          this.serial = Number.isSafeInteger(s.serial) && s.serial >= 0 ? s.serial : 0;
          if (s.pose && finite(s.pose.yaw) && floorClear(s.pose, custodialPolicy.radius, layout)) this.pose = { ...s.pose };
        }
      }
      if (this.unlocked) this.notice = "Custodial driving privileges approved.";
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    changed() {
      for (const listener of this.listeners) listener();
    }
    announce(message) {
      this.notice = message;
      this.event++;
    }
    get snapshot() {
      return structuredClone({ unlocked: this.unlocked, cooldownMs: this.cooldownMs, bankMs: this.bankMs, serial: this.serial, pose: this.pose, drive: this.drive, notice: this.notice, event: this.event });
    }
    get active() {
      return !!this.drive || this.cooldownMs > 0;
    }
    /** Shared authority decides the first claimant. A claimed pest still occupies its spawn slot. */
    claimPest(drive, pest) {
      const d = this.drive, p = d?.pests.find((p2) => p2.id === pest);
      if (!d || d.id !== drive || p?.state !== "chasing") return false;
      p.state = "claimed";
      p.moving = false;
      return true;
    }
    releasePest(drive, pest, eaten) {
      const d = this.drive, p = d?.pests.find((p2) => p2.id === pest);
      if (!d || d.id !== drive || p?.state !== "claimed") return false;
      p.state = eaten ? "eaten" : "escaped";
      p.moving = false;
      return true;
    }
    saved() {
      return { version: 1, unlocked: this.unlocked, cooldownMs: this.drive?.nextCooldownMs ?? this.cooldownMs, bankMs: this.drive ? void 0 : this.bankMs, serial: this.serial, pose: { ...this.pose } };
    }
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      this.announce("Thief captured. Roomba driving privileges approved!");
      this.changed();
    }
    incidentStarted(kind, id) {
      const key4 = kind + ":" + id;
      if (this.candidates.has(key4) || this.resolved.has(key4)) return;
      this.candidates.set(key4, { generation: this.generation, remaining: this.cooldownMs });
      while (this.candidates.size > 16) this.candidates.delete(this.candidates.keys().next().value);
    }
    incidentFinished(kind, id, success) {
      const key4 = kind + ":" + id;
      if (this.resolved.has(key4)) return;
      this.resolved.add(key4);
      while (this.resolved.size > 128) this.resolved.delete(this.resolved.values().next().value);
      const candidate = this.candidates.get(key4);
      this.candidates.delete(key4);
      if (!success) return;
      if (kind === "heist") this.unlock();
      if (!this.unlocked || this.drive) return;
      const bank = candidate?.generation === this.generation && candidate.remaining > 0 ? candidate.remaining : void 0;
      if (bank !== void 0) this.bankMs = this.bankMs === void 0 ? bank : Math.min(bank, this.bankMs);
      this.cooldownMs = 0;
      this.announce("Roomba ready. Press Drive whenever you like.");
      this.changed();
    }
    environment(layout, design, moving = false) {
      if (layout.seed !== this.layout.seed || layout.edition !== this.layout.edition) {
        const oldRoom = floorRoom(this.pose, this.layout) || "reception", local = floorLocal(this.pose, addresses(this.layout).placement(oldRoom)), oldYaw = addresses(this.layout).placement(oldRoom).yaw, p = addresses(layout).local(oldRoom, { ...local, y: 0 });
        this.pose = { x: p.x, z: p.z, yaw: this.pose.yaw + addresses(layout).placement(oldRoom).yaw - oldYaw };
        this.input.active = false;
        if (this.drive) {
          this.drive.pose = this.pose;
          for (const pest of this.drive.pests) {
            const room = floorRoom(pest, this.layout) || oldRoom, q = floorLocal(pest, addresses(this.layout).placement(room)), next = addresses(layout).local(room, { ...q, y: 0 });
            const turn = addresses(layout).placement(room).yaw - addresses(this.layout).placement(room).yaw;
            Object.assign(pest, { x: next.x, z: next.z, yaw: pest.yaw + turn, targetYaw: (pest.targetYaw ?? pest.yaw) + turn });
          }
          for (const scrap of this.drive.scraps) {
            const room = floorRoom(scrap, this.layout) || oldRoom, q = floorLocal(scrap, addresses(this.layout).placement(room)), next = addresses(layout).local(room, { ...q, y: 0 });
            Object.assign(scrap, { x: next.x, z: next.z });
          }
        }
      }
      this.layout = layout;
      this.design = design;
      if (moving) this.input.active = false;
      if (!floorClear(this.pose, custodialPolicy.radius, layout, design)) {
        const room = floorRoom(this.pose, layout) || "reception", p = addresses(layout).local(room, { x: 0, y: 0, z: 1.6 });
        this.pose = { x: p.x, z: p.z, yaw: addresses(layout).placement(room).yaw };
        if (this.drive) this.drive.pose = this.pose;
      }
    }
    start(owner, run) {
      if (!owner || !this.unlocked || this.drive || this.cooldownMs > 0) return false;
      this.hardStop();
      this.slide = { angle: 0, distance: 0 };
      this.serial++;
      this.generation++;
      this.candidates.clear();
      this.randomState = this.serial * 2654435761 >>> 0;
      this.input = { forward: 0, turn: 0, active: false, at: this.clock };
      this.driverLastSeen = this.clock;
      const pestBudget = 1 + Math.floor(this.random() * custodialPolicy.maxPests), speciesOrder = pestCatalog.map((p) => p.id);
      for (let i = speciesOrder.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [speciesOrder[i], speciesOrder[j]] = [speciesOrder[j], speciesOrder[i]];
      }
      this.drive = { id: this.serial, owner, run, elapsed: 0, phase: "driving", pose: this.pose, moving: false, carpet: false, nextCooldownMs: this.bankMs ?? custodialPolicy.cooldownMs, pests: [], scraps: [], captures: 0, points: 0, nextSpawn: 1e3 + this.random() * 1e3, drivenMs: 0, bump: 0, pestBudget, speciesOrder };
      this.bankMs = void 0;
      for (let i = 0; i < 10; i++) {
        const yaw = this.random() * Math.PI * 2, r = 0.7 + this.random() * 2.5, p = { x: this.pose.x + Math.sin(yaw) * r, z: this.pose.z + Math.cos(yaw) * r };
        if (floorClear(p, 0.08, this.layout, this.design)) this.drive.scraps.push({ id: i, ...p, cleaned: false });
      }
      this.announce("Floor-level authority granted. WASD or arrows to drive.");
      this.changed();
      return true;
    }
    /** A newly activated robot must not materialize over a live golf ball. */
    avoidFloorBall(ball) {
      if (this.drive || distance2(this.pose, ball) > 0.4) return;
      for (const radius of [0.5, 0.8, 1.2]) for (let i = 0; i < 12; i++) {
        const yaw = i * Math.PI / 6, p = { x: this.pose.x + Math.sin(yaw) * radius, z: this.pose.z + Math.cos(yaw) * radius };
        if (distance2(p, ball) > 0.4 && floorClear(p, custodialPolicy.radius, this.layout, this.design)) {
          this.pose = { ...p, yaw: this.pose.yaw };
          return;
        }
      }
    }
    steer(owner, id, forward, turn, active) {
      const d = this.drive;
      if (!d || d.id !== id || d.owner !== owner || d.phase !== "driving" || ![forward, turn].every(finite)) return false;
      this.input = { forward: clamp(forward, -1, 1), turn: clamp(turn, -1, 1), active: active === true, at: this.clock };
      if (!active) this.hardStop();
      this.driverLastSeen = this.clock;
      return true;
    }
    presence(owner, active) {
      if (this.drive?.owner !== owner) return;
      this.driverLastSeen = this.clock;
      if (!active) this.hardStop();
    }
    end(owner, id) {
      if (this.drive?.owner !== owner || this.drive.id !== id) return false;
      this.finish(false);
      this.changed();
      return true;
    }
    stop() {
      if (!this.drive) return;
      this.finish(false);
      this.changed();
    }
    practice() {
      if (this.drive?.run) {
        this.drive.run = void 0;
        this.changed();
      }
    }
    finish(completed) {
      const d = this.drive;
      if (!d) return;
      if (completed && d.drivenMs >= 5e3) this.pay("custodialComplete", 0, 500);
      this.cooldownMs = d.nextCooldownMs;
      this.hardStop();
      this.drive = void 0;
      this.announce("Cleanliness certified. " + d.captures + " pests collected.");
    }
    pay(rule, receipt, points) {
      const d = this.drive;
      if (d.run) d.points += points;
      this.award(rule, d.id, receipt, d.run);
    }
    random() {
      let t = this.randomState += 1831565813;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    advance(now, allow = true, moving = false) {
      if (!finite(now)) return;
      let dt = this.lastNow === void 0 ? 0 : Math.max(0, now - this.lastNow);
      this.lastNow = now;
      if (!allow) {
        this.hardStop();
        return;
      }
      this.clock += dt;
      if (!this.drive) {
        if (this.cooldownMs > 0) {
          this.cooldownMs = Math.max(0, this.cooldownMs - dt);
          this.changed();
        }
        return;
      }
      dt = Math.min(dt, custodialPolicy.driveMs + custodialPolicy.cooldownMs);
      const fresh = this.clock - this.input.at <= custodialPolicy.inputLeaseMs;
      if (moving || !fresh) this.hardStop();
      if (this.clock - this.driverLastSeen > custodialPolicy.disconnectMs) {
        this.end(this.drive.owner, this.drive.id);
        return;
      }
      while (dt > 0) {
        const step = Math.min(25, dt);
        dt -= step;
        const d = this.drive;
        if (!d) {
          this.cooldownMs = Math.max(0, this.cooldownMs - step);
          continue;
        }
        d.elapsed += step;
        if (d.elapsed >= custodialPolicy.driveMs) {
          this.finish(true);
          continue;
        }
        this.step(step, moving);
      }
      this.changed();
    }
    step(ms, moving) {
      const d = this.drive, origin = { x: d.pose.x, z: d.pose.z }, before = { ...front(d.pose) }, input = this.input, seconds = ms / 1e3;
      d.moving = false;
      const slick = this.traction?.strength(d.pose) || 0, wasSliding = d.sliding;
      if (input.active && !moving) {
        const turn = input.turn * custodialPolicy.turn * seconds;
        d.pose.yaw += turn;
        const target = { x: Math.sin(d.pose.yaw) * input.forward * custodialPolicy.speed, z: Math.cos(d.pose.yaw) * input.forward * custodialPolicy.speed };
        const reversing = this.velocity.x * target.x + this.velocity.z * target.z < 0;
        const blend = slick ? 1 - Math.exp(-seconds / (input.forward && !reversing ? 0.115 : 0.045)) : 1;
        this.velocity.x += (target.x - this.velocity.x) * blend;
        this.velocity.z += (target.z - this.velocity.z) * blend;
        if (Math.hypot(this.velocity.x, this.velocity.z) < 0.015) this.velocity = { x: 0, z: 0 };
        const dx = this.velocity.x * seconds, dz = this.velocity.z * seconds;
        let blocked = false;
        const pieces = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.02));
        for (let i = 0; i < pieces; i++) {
          const x = d.pose.x + dx / pieces, z = d.pose.z + dz / pieces;
          if (floorClear({ x, z }, custodialPolicy.radius, this.layout, this.design)) {
            d.pose.x = x;
            d.pose.z = z;
          } else {
            blocked = true;
            if (floorClear({ x, z: d.pose.z }, custodialPolicy.radius, this.layout, this.design)) d.pose.x = x;
            else this.velocity.x = 0;
            if (floorClear({ x: d.pose.x, z }, custodialPolicy.radius, this.layout, this.design)) d.pose.z = z;
            else this.velocity.z = 0;
          }
        }
        const distance6 = Math.hypot(d.pose.x - origin.x, d.pose.z - origin.z);
        d.moving = !!(dx || dz) && distance6 > 1e-6;
        if (d.moving) d.drivenMs += ms;
        d.sliding = !!slick && Math.hypot(this.velocity.x - target.x, this.velocity.z - target.z) > 0.16 && d.moving;
        if (blocked) {
          if (d.elapsed - d.bump > 500) d.bump = d.elapsed;
          this.slide = { angle: 0, distance: 0 };
        } else if (slick && d.moving) {
          this.slide.angle += turn;
          this.slide.distance += Math.hypot(dx, dz);
          if (Math.abs(this.slide.angle) >= Math.PI / 2 && this.slide.distance >= 1) this.traction?.award("controlled-slide");
        } else this.slide = { angle: 0, distance: 0 };
      } else this.hardStop();
      if (d.sliding && !wasSliding) this.traction?.cue("wheel-glide", 1800);
      if (wasSliding && !d.sliding && d.moving) this.traction?.cue("wheel-grip-return", 1800);
      const room = floorRoom(d.pose, this.layout);
      d.carpet = !!room && !!this.design?.[room].carpet && this.design[room].carpet !== "marble";
      if (d.moving) {
        for (const scrap of d.scraps) if (!scrap.cleaned && sweptDistance(scrap, before, front(d.pose)) < 0.35) {
          scrap.cleaned = true;
          this.pay("custodialClean", scrap.id, 50);
        }
      }
      if (!moving) {
        for (const pest of d.pests) if (pest.state === "chasing") this.movePest(pest, ms, before);
      }
      if (!moving && d.elapsed >= d.nextSpawn && d.pests.length < d.pestBudget && d.pests.filter((p) => p.state === "chasing" || p.state === "claimed").length < custodialPolicy.maxActivePests && custodialPolicy.driveMs - d.elapsed > custodialPolicy.spawnCutoffMs) this.spawn();
    }
    spawn() {
      const d = this.drive, type = pestCatalog.find((p) => p.id === d.speciesOrder[d.pests.length]);
      for (let i = 0; i < 40; i++) {
        const yaw = d.pose.yaw + (this.random() - 0.5) * (i < 12 ? Math.PI : Math.PI * 2), r = 0.85 + this.random() * 1.25, p = { x: d.pose.x + Math.sin(yaw) * r, z: d.pose.z + Math.cos(yaw) * r };
        if (d.pests.some((other) => other.state === "chasing" && distance2(other, p) < 0.5)) continue;
        if (!floorClear(p, 0.16, this.layout, this.design)) continue;
        let clear = true;
        for (let t = 0; t <= 1; t += 0.1) if (!floorClear({ x: d.pose.x + (p.x - d.pose.x) * t, z: d.pose.z + (p.z - d.pose.z) * t }, custodialPolicy.radius, this.layout, this.design)) {
          clear = false;
          break;
        }
        if (!clear) continue;
        d.pests.push({ id: d.pests.length + 1, species: type.id, ...p, yaw, age: 0, state: "chasing", rare: this.random() < 0.05, hop: 0, moving: false, decisionAt: 0, pauseUntil: 0, escapeAt: 6500 + this.random() * 2500 });
        d.nextSpawn = d.elapsed + 1800 + this.random() * 1800;
        this.announce(type.name + "! Sweep it up" + (d.run ? " for a bonus." : "."));
        return;
      }
      d.nextSpawn = d.elapsed + 500;
    }
    movePest(p, ms, previousFront) {
      const d = this.drive, type = pestCatalog.find((v) => v.id === p.species);
      p.age += ms;
      p.targetYaw ??= p.yaw;
      if (p.age >= p.decisionAt) {
        p.decisionAt = p.age + 500 + this.random() * 600;
        p.targetYaw += (this.random() - 0.5) * (type.motion === "corners" ? 2.2 : 1.3);
        if (this.random() < 0.45) p.pauseUntil = p.age + 250 + this.random() * 450;
      }
      const behavior = pestBehavior(p.species, p.age, p.id, distance2(p, d.pose) < 1.4);
      p.motion = behavior.motion;
      p.posePhase = behavior.phase;
      p.hop = behavior.hop;
      const wave = Math.sin(p.age / 320), turn = clamp(wrapAngle(p.targetYaw - p.yaw), -ms * 7e-3, ms * 7e-3);
      p.yaw += turn;
      let speed = type.tier === "expert" ? 1.48 : type.tier === "agile" ? 1.4 : 1.28;
      if (p.age % 2e3 < 300) speed = 2.35;
      if (p.age < p.pauseUntil) speed = 0;
      if (["curves", "winding", "arcs"].includes(type.motion)) p.targetYaw += wave * ms / 900;
      if (type.motion === "stutter" && p.age % 500 < 180) speed = 0;
      speed = (behavior.motion === "airborne" ? 1.65 : speed) * behavior.speed;
      const next = { x: p.x + Math.sin(p.yaw) * speed * ms / 1e3, z: p.z + Math.cos(p.yaw) * speed * ms / 1e3 };
      p.moving = speed !== 0;
      if (floorClear(next, p.rare ? type.size : custodialPolicy.radius, this.layout, this.design)) {
        p.travel = (p.travel || 0) + Math.hypot(next.x - p.x, next.z - p.z) + (speed ? Math.abs(turn) * type.size * 0.3 : 0);
        p.x = next.x;
        p.z = next.z;
      } else {
        p.targetYaw = p.yaw + Math.PI * 0.65;
        p.pauseUntil = p.age + 180;
        p.moving = false;
      }
      if (p.hop < 0.04 && d.moving && sweptDistance(p, previousFront, front(d.pose)) < 0.35 + type.size) {
        this.intakeInterceptor?.(d.id, p, d.pose);
        if (p.state !== "chasing") return;
        p.state = "captured";
        p.moving = false;
        d.captures++;
        const rule = type.tier === "expert" ? "custodialExpert" : type.tier === "agile" ? "custodialAgile" : "custodialStandard", points = type.tier === "expert" ? 2e3 : type.tier === "agile" ? 1500 : 1e3;
        this.pay(rule, p.id, points);
        if (p.rare) this.pay("custodialEscape", p.id, 1e3);
        this.capture(d.id, p.id, p.species, d.captures, d.run);
        this.announce(type.name + " collected!" + (d.run ? " +" + (points + (p.rare ? 1e3 : 0)) + " points." : " Practice capture."));
        return;
      }
      if (p.rare && p.age > p.escapeAt && !floorClear(p, custodialPolicy.radius, this.layout, this.design)) {
        p.state = "escaped";
        p.moving = false;
        this.announce(type.name + " slipped into a narrow refuge.");
      }
    }
  };

  // web/office-putting-course.ts
  var golfHoles = [
    { room: "reception", name: "Take a Number", par: 2, hint: "The direct-service opening is accepting applications." },
    { room: "procurement", name: "Three Quotes Required", par: 3, hint: "Every bank shot is a separate obligation." },
    { room: "executive", name: "The Executive Shortcut", par: 4, hint: "The shortest reporting line passes under the table." }
  ];
  var golfRadius = 0.075;
  var golfCupRadius = 0.13;
  function golfWorld(course, p) {
    const c = Math.cos(course.yaw), s = Math.sin(course.yaw);
    return { x: course.origin.x + p.x * c + p.z * s, z: course.origin.z - p.x * s + p.z * c };
  }
  function golfLocal(course, p) {
    return floorLocal(p, { position: { ...course.origin, y: 0 }, yaw: course.yaw });
  }
  function golfInside(c, p, margin = 0) {
    const q = golfLocal(c, p), b = c.bounds;
    return q.x >= b.minX + margin && q.x <= b.maxX - margin && q.z >= b.minZ + margin && q.z <= b.maxZ - margin;
  }
  function golfClear(c, p, radius = golfRadius) {
    const q = golfLocal(c, p);
    return c.solids.every((s) => solidClear(s, q, radius));
  }
  function golfMaterialAt(c, p) {
    const q = golfLocal(c, p);
    return c.patches.find((a) => Math.abs(q.x - a.x) <= a.width / 2 && Math.abs(q.z - a.z) <= a.depth / 2)?.material || "felt";
  }
  function makeGolfCourse(hole, layout, design) {
    const spec = golfHoles[hole];
    if (!spec) return;
    for (const room of [spec.room, ...["reception", "procurement", "executive"].filter((r) => r !== spec.room)]) for (const mirror of [1, -1]) {
      const book = addresses(layout), origin = book.local(room, { x: 0, y: 0, z: 0 }), yaw = book.placement(room).yaw, pt = (x, z) => ({ x: x * mirror, z });
      const c = { key: `putting-v2:${hole}:${room}:${mirror}`, hole, room, name: spec.name, par: spec.par, variant: mirror === 1 ? "Original" : "Reflected", origin, yaw, tee: pt(-1.15, 1), cup: pt(-1.15, 2.2), bounds: { minX: -3.35, maxX: 3.35, minZ: -2.9, maxZ: 2.9 }, walls: [], patches: [], greens: [], solids: officeGolfSolids(room, book.placement(room).partition, design), obstacles: [], route: [], hint: spec.hint };
      const wall = (ax, az, bx, bz, material = "wood") => c.walls.push({ a: pt(ax, az), b: pt(bx, bz), material, thickness: 0.06 });
      const polygon = (points) => c.greens.push(points.map(([x, z]) => pt(x, z)));
      const box = (name, x, z, width2, depth2, material) => c.obstacles.push({ kind: "box", name, ...pt(x, z), width: width2, depth: depth2, yaw: 0, material });
      if (hole === 0) {
        polygon([[-1.5, 0.72], [1.5, 0.72], [1.5, 2.48], [-1.5, 2.48], [-1.5, 1.84], [0.62, 1.84], [0.62, 1.34], [-1.5, 1.34]]);
        polygon([[-1.34, 1.3], [-0.96, 1.3], [-0.96, 1.88], [-1.34, 1.88]]);
        c.arch = pt(-1.15, 1.6);
        c.obstacles.push({ kind: "circle", name: "Queue planter", ...pt(0.1, 1.58), radius: 0.23, material: "wood" });
        wall(-0.8, 1.56, -0.25, 1.56);
        wall(0.4, 1.56, 0.65, 1.56);
        wall(1.45, 0.78, 1.45, 2.42, "rubber");
        wall(-1.47, 0.78, 1.45, 0.78);
        wall(-1.47, 2.45, 1.45, 2.45);
        c.route = [c.cup];
      } else if (hole === 1) {
        c.tee = pt(-1.24, 0.92);
        c.cup = pt(1.27, 2.35);
        polygon([[-1.55, 0.65], [-0.92, 0.65], [-0.92, 1.7], [0.2, 1.7], [0.2, 2.05], [1.5, 2.05], [1.5, 2.55], [-0.4, 2.55], [-0.4, 2.18], [-1.55, 2.18]]);
        polygon([[-0.9, 0.7], [1.5, 0.7], [1.5, 2.15], [0.96, 2.15], [0.96, 1.2], [-0.9, 1.2]]);
        box("Quotation cabinet", -0.45, 1.26, 0.5, 0.7, "metal");
        box("Counteroffer cabinet", 0.62, 1.78, 0.42, 0.72, "wood");
        wall(-1.52, 0.68, 1.48, 0.68);
        wall(1.48, 0.68, 1.48, 2.5, "metal");
        wall(-0.35, 2.52, 1.48, 2.52);
        c.patches.push({ x: 0.55 * mirror, z: 0.95, width: 0.7, depth: 0.35, material: "sand" });
        c.route = [pt(-1.24, 2.35), c.cup];
      } else {
        c.tee = pt(-1.3, 1.45);
        c.cup = pt(1.25, -0.65);
        polygon([[-1.7, 1.8], [-1.7, -1.9], [1.7, -1.9], [1.7, -0.25], [1.05, -0.25], [1.05, -1.25], [-1.05, -1.25], [-1.05, 1.1], [0.25, 1.1], [0.25, 1.8]]);
        polygon([[-1.45, 1.6], [-1.65, 1.15], [1.15, -0.95], [1.55, -0.4]]);
        c.duck = pt(1.02, -0.13);
        c.obstacles.push({ kind: "circle", name: "Rubber duck", ...c.duck, radius: 0.16, material: "rubber" });
        wall(1.65, -1.8, 1.65, -0.28, "rubber");
        wall(0.95, -0.98, 1.3, -0.98, "metal");
        wall(-1.65, -1.85, 1.65, -1.85);
        c.route = [pt(-1.35, -1.5), pt(1.53, -1.5), pt(1.53, -0.65), c.cup];
      }
      c.solids.push(...c.obstacles);
      if (c.arch) for (const side of [-1, 1]) c.solids.push({ kind: "box", name: "Visitor arch post", x: c.arch.x + side * 0.19, z: c.arch.z, width: 0.035, depth: 0.035, yaw: 0, material: "metal" });
      const route = [c.tee, ...c.route];
      let valid = true;
      for (let i = 0; i < route.length; i++) {
        const a = route[Math.max(0, i - 1)], b = route[i], steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.06));
        for (let n = 0; n <= steps; n++) {
          const p = { x: a.x + (b.x - a.x) * n / steps, z: a.z + (b.z - a.z) * n / steps };
          if (!c.solids.every((s) => solidClear(s, p, golfRadius + 0.02))) valid = false;
        }
      }
      if (valid) return c;
    }
  }

  // web/office-traction-mask.ts
  function tractionMask(layout, design, mess) {
    let priorLayout, priorDesign, courses = [];
    return (p) => {
      const l = layout(), d = design();
      if (l !== priorLayout || d !== priorDesign) {
        priorLayout = l;
        priorDesign = d;
        courses = [0, 1, 2].map((h) => makeGolfCourse(h, l, d));
      }
      return mess(p) || courses.some((c) => {
        if (!c || !golfInside(c, p)) return false;
        const cup = golfWorld(c, c.cup);
        return golfMaterialAt(c, p) === "sand" || !golfClear(c, p, 0.04) || Math.hypot(p.x - cup.x, p.z - cup.z) < 0.17;
      });
    };
  }

  // web/office-traction-model.ts
  var tractionPolicy = { cell: 0.15, width: 0.45, fullMs: 12e4, fadeMs: 6e4, lifetimeMs: 18e4 };
  var polishStrength = (polishedAt, now) => Math.max(0, Math.min(1, (tractionPolicy.lifetimeMs - Math.max(0, now - polishedAt)) / tractionPolicy.fadeMs));
  var estateKey = (l) => l.seed + ":" + l.edition;
  var floorKeys = (l, d) => Object.fromEntries(l.placements.map((p) => [p.room, d?.[p.room]?.carpet || "default"]));
  var TractionCoordinator = class {
    cells = /* @__PURE__ */ new Map();
    pending = /* @__PURE__ */ new Map();
    removed = /* @__PURE__ */ new Set();
    layout;
    design;
    floors;
    lastPrune = 0;
    drive = 0;
    area = /* @__PURE__ */ new Set();
    previous;
    enabled = false;
    eventSerial = 0;
    events = [];
    cooldown = /* @__PURE__ */ new Map();
    mask = () => false;
    now;
    trophy;
    constructor(saved, layout = foundingEstate, design, now = Date.now, trophy = () => {
    }) {
      this.now = now;
      this.trophy = trophy;
      this.layout = layout;
      this.design = design;
      this.floors = floorKeys(layout, design);
      const s = saved, t = now();
      if (s?.version === 1 && Array.isArray(s.cells)) for (const row of s.cells.slice(0, 1e5)) {
        if (!Array.isArray(row) || row.length !== 2) continue;
        const [key4, at] = row;
        if (typeof key4 !== "string" || !Number.isFinite(at) || at > t || !polishStrength(at, t)) continue;
        const room = key4.split(":")[0];
        if (room === "c" ? s.estate !== estateKey(layout) : s.floors?.[room] !== this.floors[room]) continue;
        const p = this.point(key4);
        if (p && this.inBounds(p)) this.cells.set(key4, at);
      }
    }
    bindMask(mask) {
      this.mask = mask;
    }
    get active() {
      return this.cells.size > 0;
    }
    get count() {
      return this.cells.size;
    }
    get cues() {
      return this.events;
    }
    cue(cue, gap = 600) {
      const now = this.now();
      if (now - (this.cooldown.get(cue) ?? -Infinity) < gap) return;
      this.cooldown.set(cue, now);
      this.events.push({ id: ++this.eventSerial, cue });
      this.events = this.events.slice(-16);
    }
    award(id) {
      this.trophy(id);
    }
    inBounds(p) {
      const b = this.layout.bounds;
      return p.x >= b.minX && p.x <= b.maxX && p.z >= b.minZ && p.z <= b.maxZ;
    }
    address(p) {
      for (const r of this.layout.placements) {
        const q = floorLocal(p, r);
        if (Math.abs(q.x) < 3.5 && Math.abs(q.z) < 3) return { room: r.room, p: q };
      }
      return { room: "c", p };
    }
    key(p) {
      const a = this.address(p);
      return a.room + ":" + Math.floor(a.p.x / tractionPolicy.cell) + ":" + Math.floor(a.p.z / tractionPolicy.cell);
    }
    point(key4) {
      const [room, x, z, ...extra] = key4.split(":");
      if (extra.length || !/^(-?\d+)$/.test(x || "") || !/^(-?\d+)$/.test(z || "")) return;
      const p = { x: (Number(x) + 0.5) * tractionPolicy.cell, z: (Number(z) + 0.5) * tractionPolicy.cell };
      if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return;
      if (room === "c") return p;
      if (!this.layout.placements.some((r) => r.room === room)) return;
      return addresses(this.layout).local(room, { ...p, y: 0 });
    }
    strength(p) {
      const at = this.cells.get(this.key(p));
      return at === void 0 || !floorClear(p, 0.035, this.layout, this.design) || this.mask(p) ? 0 : polishStrength(at, this.now());
    }
    golfMultiplier(p, material) {
      return material === "sand" ? 1 : 1 - this.strength(p) * (material === "felt" ? 0.35 : 0.5);
    }
    environment(layout, design) {
      const floors = floorKeys(layout, design), moved = estateKey(layout) !== estateKey(this.layout);
      for (const key4 of this.cells.keys()) {
        const room = key4.split(":")[0];
        if (room === "c" ? moved : floors[room] !== this.floors[room]) this.remove(key4);
      }
      this.layout = layout;
      this.design = design;
      this.floors = floors;
      if (moved) this.previous = void 0;
    }
    remove(key4) {
      this.cells.delete(key4);
      this.pending.delete(key4);
      this.removed.add(key4);
    }
    expire() {
      const now = this.now();
      if (now - this.lastPrune < 1e3) return;
      this.lastPrune = now;
      for (const [key4, at] of this.cells) if (!polishStrength(at, now)) this.remove(key4);
    }
    /** A swept rear pad follows actual motion only. Caller performs vacuum cleanup first. */
    follow(robot, allow) {
      this.expire();
      const d = robot?.drive, on = !!d?.polishing && allow;
      if (on !== this.enabled) {
        this.cue(on ? "pad-lower" : "pad-lift", 0);
        this.enabled = on;
      }
      if (d?.id !== this.drive) {
        this.drive = d?.id || 0;
        this.area.clear();
        this.previous = void 0;
      }
      const p = d ? { x: d.pose.x - Math.sin(d.pose.yaw) * 0.24, z: d.pose.z - Math.cos(d.pose.yaw) * 0.24 } : void 0, a = this.previous;
      this.previous = p;
      if (!d || !on || !d.moving || !p || !a || Math.hypot(p.x - a.x, p.z - a.z) > 1) return;
      const length2 = Math.hypot(p.x - a.x, p.z - a.z), steps = Math.max(1, Math.ceil(length2 / 0.04)), now = this.now(), cx = Math.cos(d.pose.yaw), cz = -Math.sin(d.pose.yaw);
      for (let i = 0; i <= steps; i++) for (let side = -0.225; side <= 0.226; side += 0.045) {
        const q = { x: a.x + (p.x - a.x) * i / steps + cx * side, z: a.z + (p.z - a.z) * i / steps + cz * side };
        if (!this.inBounds(q) || !floorClear(q, 0.035, this.layout, this.design) || this.mask(q)) continue;
        const key4 = this.key(q), center = this.point(key4);
        if (!floorClear(center, 0.035, this.layout, this.design) || this.mask(center)) continue;
        this.cells.set(key4, now);
        this.pending.set(key4, now);
        this.removed.delete(key4);
        this.area.add(key4);
      }
      if (this.area.size * tractionPolicy.cell ** 2 >= 10) this.award("frictionless-leadership");
    }
    drain() {
      const d = { set: [...this.pending], removed: [...this.removed], estate: estateKey(this.layout), floors: { ...this.floors } };
      this.pending.clear();
      this.removed.clear();
      return d;
    }
    saved() {
      this.expire();
      return { version: 1, estate: estateKey(this.layout), floors: { ...this.floors }, cells: [...this.cells] };
    }
  };

  // web/onboarding-model.ts
  function parseDossier(value) {
    const data = value;
    if (!data || data.schema !== "slopbuzz-onboarding/v1" || typeof data.caseId !== "string" || !["MANDATE", "REHEARSAL"].includes(data.purpose) || !Number.isInteger(data.candidate) || !["APPROVED", "REJECTED"].includes(data.status) || !Array.isArray(data.steps) || data.steps.length !== 7 || data.steps.some((step) => !step || !["APPROVED", "REJECTED", "NOT_REACHED"].includes(step.state) || ["office", "rule", "received", "finding", "document"].some((key4) => typeof step[key4] !== "string"))) throw new Error("The personnel record has an unsupported format.");
    if (data.status === "APPROVED" && (data.candidate !== 1 || data.startingOrdinal !== 1 || data.steps.some((step) => step.state !== "APPROVED")) || data.status === "REJECTED" && (data.startingOrdinal !== null || !data.steps.some((step) => step.state === "REJECTED"))) throw new Error("The personnel verdict contradicts its recorded decisions.");
    return data;
  }

  // web/precedent-model.ts
  function parsePrecedent(value) {
    const d = value;
    if (!d || d.schema !== "slopbuzz-precedent/v1" || !["MANDATE", "REHEARSAL"].includes(d.purpose) || typeof d.caseId !== "string" || !["APPROVED", "REJECTED"].includes(d.status) || !Number.isSafeInteger(d.limit) || d.limit < 0 || d.limit > 1e3 || !Number.isSafeInteger(d.repositoryLimit) || !Number.isSafeInteger(d.bodyCharacters) || d.bodyCharacters < 0 || !Array.isArray(d.steps) || d.steps.length !== 5 || d.steps.some((s) => !s || !["APPROVED", "REJECTED", "NOT_REACHED"].includes(s.state) || ["office", "rule", "received", "finding", "document"].some((k) => typeof s[k] !== "string"))) throw new Error("The court returned an unrecognized case file.");
    const rejected = d.steps.findIndex((s) => s.state === "REJECTED");
    if (d.status === "APPROVED" ? d.certifiedLines !== d.limit || d.steps.some((s) => s.state !== "APPROVED") : d.certifiedLines !== null || rejected < 0 || d.steps.some((s, i) => s.state !== (i < rejected ? "APPROVED" : i === rejected ? "REJECTED" : "NOT_REACHED"))) throw new Error("The court returned inconsistent decisions.");
    return d;
  }

  // web/scoring-language.ts
  var integer = (value) => ({ constant: String(value) });
  var field = (variable) => ({ variable });
  var operation = (op, ...args) => ({ op, args });
  var lookup = (table, key4) => ({ lookup: table, key: key4 });
  var sum = (...args) => operation("add", ...args);
  var product = (...args) => operation("multiply", ...args);
  var clamp2 = (value, low, high) => operation("min", high, operation("max", low, value));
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
  function evaluate(e, facts, tables = {}) {
    if ("constant" in e) return BigInt(e.constant);
    if ("variable" in e) {
      if (facts[e.variable] === void 0) throw Error("Missing scoring fact: " + e.variable);
      return BigInt(facts[e.variable]);
    }
    if ("lookup" in e) {
      const value = tables[e.lookup]?.[String(facts[e.key])];
      if (value === void 0) throw Error("Unknown scoring table entry");
      return BigInt(value);
    }
    const a = e.args.map((arg) => evaluate(arg, facts, tables)), [x, y] = a, s = x.toString();
    switch (e.op) {
      case "add":
        return a.reduce((n, v) => n + v, 0n);
      case "subtract":
        return x - y;
      case "multiply":
        return a.reduce((n, v) => n * v, 1n);
      case "floorDivide":
        if (x < 0n || y <= 0n) throw Error("Invalid floor division");
        return x / y;
      case "ceilDivide":
        if (x < 0n || y <= 0n) throw Error("Invalid ceiling division");
        return (x + y - 1n) / y;
      case "min":
        return a.reduce((n, v) => v < n ? v : n);
      case "max":
        return a.reduce((n, v) => v > n ? v : n);
      case "mod":
        if (y <= 0n) throw Error("Invalid modulus");
        return x % y;
      case "equal":
        return x === y ? 1n : 0n;
      case "atLeast":
        return x >= y ? 1n : 0n;
      case "digits":
        return BigInt(s.length);
      case "digitSum":
        return [...s].reduce((n, d) => n + BigInt(d), 0n);
      case "trailingZeroes":
        return BigInt(s.length - s.replace(/0+$/, "").length);
      case "palindrome":
        return s.length > 1 && s === [...s].reverse().join("") ? 1n : 0n;
      case "identicalDigits":
        return s.length > 1 && /^(\d)\1+$/.test(s) ? 1n : 0n;
      case "powerOfTen":
        return /^10+$/.test(s) ? BigInt(s.length - 1) : 0n;
    }
  }

  // web/office-race-policy.ts
  var racePolicy = { version: "chair-grand-prix-v1", firstAppointments: 24, appointmentIntervals: [36, 42, 48, 54, 60], recentAppointments: 12, entrants: 3, assemblyMs: 3e3, startMs: 5e3, routeLockMs: 8e3, handoffLockMs: 12e3, podiumMs: 3e3, maxMs: 3e4 };
  function raceHash(value) {
    let hash3 = 2166136261;
    for (const c of value) hash3 = Math.imul(hash3 ^ c.charCodeAt(0), 16777619) >>> 0;
    return hash3;
  }
  function raceInterval(mandate, sequence) {
    return BigInt(racePolicy.appointmentIntervals[raceHash(`${racePolicy.version}|${mandate}|${sequence}`) % racePolicy.appointmentIntervals.length]);
  }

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
  var rates = (category, scope, items) => items.map(([id, title, rate, eligibility, cap]) => ({ id, title, category, scope, formula: product(integer(rate), field("quantity")), eligibility: eligibility || "Each actual completed occurrence, once per unique receipt.", ...cap === void 0 ? {} : { cap } }));
  var rarityTables = { salary: { Common: "100", Uncommon: "250", Rare: "1000", Legendary: "10000", Mythic: "100000" }, rarity: { Common: "1", Uncommon: "2", Rare: "5", Legendary: "10", Mythic: "25" }, entrance: { Common: "0", Uncommon: "0", Rare: "0", Legendary: "250000", Mythic: "2500000" } };
  var boostSchedule = [{ every: "5000", factor: 10, cycles: 1 }, { every: "1000", factor: 5, cycles: 4 }, { every: "500", factor: 3, cycles: 10 }, { every: "250", factor: 2, cycles: 20 }];
  var scoringPolicy = { recentReceipts: 100, companionIdentities: 3200, reorganizationEvery: "100", initialWarrants: "1", graceMs: 3e3, chaseMs: 15e3, fullRecoveryThroughMs: 4e3, minimumRecoveryFromMs: 14e3, heistCaptureLimit: 10, flightPersonalities: 13, partitionStyles: 12, departments: 8, loyaltyEvery: "10" };
  var financialRules = {
    firingPenalty: operation("floorDivide", field("availablePoints"), integer(2)),
    budget: operation("floorDivide", product(field("openingScore"), integer(800)), integer(1e4)),
    stolen: operation("floorDivide", product(field("budget"), clamp2(operation("subtract", field("elapsedMs"), integer(scoringPolicy.graceMs)), integer(0), integer(scoringPolicy.chaseMs - scoringPolicy.graceMs))), integer(scoringPolicy.chaseMs - scoringPolicy.graceMs)),
    recoveryBasisPoints: clamp2(operation("subtract", integer(1e4), operation("floorDivide", product(integer(9), operation("max", integer(0), operation("subtract", field("elapsedMs"), integer(scoringPolicy.fullRecoveryThroughMs)))), integer(10))), integer(1e3), integer(1e4)),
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
    let hash3 = 2166136261;
    for (const c of JSON.stringify(rulesManifest)) hash3 = Math.imul(hash3 ^ c.charCodeAt(0), 16777619) >>> 0;
    return hash3.toString(16).padStart(8, "0");
  }
  var rulesIdentity = manifestIdentity();
  var guidePath = `scoring/${scoringVersion}/${rulesIdentity}/`;

  // web/scoring-evidence.ts
  function parseStructuredWork(value) {
    try {
      const work = value;
      if (!work || work.schema !== "slopbuzz-work/v1" || typeof work.complete !== "boolean" || !work.ordinals || Object.keys(work.ordinals).length > 1002) return;
      for (const [ordinal, counts] of Object.entries(work.ordinals)) {
        if (ordinal !== "global" && !/^[1-9][0-9]*$/.test(ordinal) || !counts || Object.keys(counts).length > 128) return;
        for (const [id, count] of Object.entries(counts)) if (ruleById.get(id)?.category !== "Procedural work" || !/^\d+$/.test(count) || count.length > 12) return;
      }
      return work;
    } catch {
      return;
    }
  }
  function scoringEvidence(work, start, length2, mandate) {
    const end = String(BigInt(start) + BigInt(length2) - 1n), global = {}, closing = {}, cycles = {};
    const add = (target, id, count) => target[id] = String(BigInt(target[id] || "0") + BigInt(count));
    for (const [ordinal, counts] of Object.entries(work?.ordinals || {})) {
      if (ordinal === "global") {
        for (const [id, count] of Object.entries(counts)) {
          if (id === "complete") {
            if (end === mandate) add(closing, id, count);
          } else add(global, id, count);
        }
      } else if (BigInt(ordinal) >= BigInt(start) && BigInt(ordinal) <= BigInt(end)) cycles[ordinal] = counts;
      else if (BigInt(ordinal) === BigInt(end) + 1n) for (const [id, count] of Object.entries(counts)) add(closing, id, count);
    }
    return { start, end, global, closing, cycles, complete: work?.complete === true };
  }

  // web/execution-packet.ts
  async function readProclamation(response) {
    const runtime2 = JSON.parse(response.headers.get("X-SlopBuzz-Execution-Runtime") || "{}");
    const packet = { text: "", events: [], omitted: 0, cache: response.headers.get("X-SlopBuzz-Cache") || "UNKNOWN", runtime: runtime2, recorded: false };
    const precedent = response.headers.get("X-SlopBuzz-Precedent-Trace");
    if (precedent && precedent.length <= 8192) try {
      const data2 = parsePrecedent(JSON.parse(precedent));
      if (data2.purpose === "MANDATE") packet.precedent = data2;
    } catch {
    }
    if (!response.headers.get("Content-Type")?.includes("application/json")) {
      const raw = response.headers.get("X-SlopBuzz-Onboarding-Trace");
      if (raw && raw.length <= 8192) try {
        const personnel2 = parseDossier(JSON.parse(raw));
        if (personnel2.purpose === "MANDATE") packet.events = personnel2.steps.map((step) => ({ ordinal: "1", kind: "HR_" + step.state, office: step.office, finding: step.finding, document: step.document }));
      } catch {
      }
      return { ...packet, text: await response.text() };
    }
    const data = await response.json();
    if (data?.schema !== "slopbuzz-execution/v1" || typeof data.text !== "string" || !Array.isArray(data.trace?.events) || data.trace.events.length > 5e4 || !Number.isSafeInteger(data.trace.omitted) || data.trace.omitted < 0 || data.trace.events.some((e) => !e || e.ordinal !== null && (typeof e.ordinal !== "string" || !/^\d+$/.test(e.ordinal)) || ["kind", "office", "finding"].some((k) => typeof e[k] !== "string") || e.document !== null && typeof e.document !== "string")) throw new Error("The execution dossier could not be read. No second mandate was submitted.");
    return { ...packet, text: data.text, events: data.trace.events, omitted: data.trace.omitted, recorded: true, work: parseStructuredWork(data.trace.work) };
  }

  // web/office-flight-model.ts
  var flightPersonalities = [
    { id: "snail", glyph: "\u{1F40C}", match: ["\u{1F40C}"], name: "Runway Due Diligence Officer", brief: "Inspects every millimetre of runway before accepting a very effective tailwind.", fold: "The snail is checking whether the runway has moved since its last inspection.", cruise: "Tailwind accepted. Security has requested permission to be astonished.", land: "The snail requests a slower round of applause." },
    { id: "octopus", glyph: "\u{1F419}", match: ["\u{1F419}", "\u{1F991}"], name: "Eight Conflicting Clearances", brief: "Waves eight landing batons while the runway indicator provides the actual instruction.", fold: "Eight arms have approved eight mutually exclusive departures.", cruise: "Seven batons advise caution. The eighth has declared itself management.", land: "All eight arms claim sole credit for the landing." },
    { id: "cat", glyph: "\u{1F408}", match: ["\u{1F408}", "\u{1F431}"], name: "Unscheduled Wing Inspector", brief: "Crouches, pounces and swats the plane into a theatrical bank.", fold: "The cat has mistaken the flight plan for something that should be on the floor.", cruise: "One paw has introduced an unsolicited course correction.", land: "The cat sits on the arrival paperwork. Custody is technically established." },
    { id: "dog", glyph: "\u{1F415}", match: ["\u{1F415}", "\u{1F436}", "\u{1F9AE}", "\u{1F429}"], name: "Director of Fetch", brief: "Bounds after the plane and carries an oversized return receipt.", fold: "The dog is certain this is a fetch contract.", cruise: "The aircraft is being enthusiastically followed by its return department.", land: "Delivery complete. The dog would like to commission exactly the same flight again." },
    { id: "bee", glyph: "\u{1F41D}", match: ["\u{1F41D}"], name: "Buzz Air", brief: "Flies a little hexagonal inspection around the aircraft.", fold: "The bee has invoiced the company for use of the word Buzz.", cruise: "Six-sided due diligence confirms the plane is neither flower nor competitor.", land: "The bee files a pollen-weight baggage claim." },
    { id: "butterfly", glyph: "\u{1F98B}", match: ["\u{1F98B}"], name: "Crosswind Appreciation Society", brief: "Flutters between the wings while the plane makes a gentle slalom.", fold: "The butterfly has selected a departure based on how lovely it might be.", cruise: "The scenic route has discovered an even more scenic route.", land: "Arrival has been classified as a particularly successful flutter." },
    { id: "turtle", glyph: "\u{1F422}", match: ["\u{1F422}"], name: "Portable Control Tower", brief: "Retracts behind a tiny shield during takeoff, then peeks out to supervise.", fold: "The turtle has brought its own terminal and would prefer to remain inside it.", cruise: "A cautious head emerges to certify that outside still exists.", land: "The turtle declares the journey acceptable in retrospect." },
    { id: "penguin", glyph: "\u{1F427}", match: ["\u{1F427}"], name: "Runway Belly-Slide Specialist", brief: "Slides along the departure strip and supervises a very low approach.", fold: "The penguin requests a runway polished to executive standards.", cruise: "Takeoff has been delegated. Sliding remains an internal competency.", land: "The penguin has arrived first and is pretending this was the plan." },
    { id: "crab", glyph: "\u{1F980}", match: ["\u{1F980}", "\u{1F99E}"], name: "Lateral Movement Consultant", brief: "Side-steps the aircraft while insisting sideways is a strategic direction.", fold: "The crab has approved departure subject to a ninety-degree reinterpretation.", cruise: "Forward progress is being delivered through lateral expertise.", land: "The crab accepts the landing on a strictly sideways basis." },
    { id: "fox", glyph: "\u{1F98A}", match: ["\u{1F98A}"], name: "Shortcut Procurement Specialist", brief: "Takes a shortcut beneath the route and waits smugly at the arrival desk.", fold: "The fox has already found a more interesting route to the destination.", cruise: "The fox is cutting across the paperwork while the paperwork follows the process.", land: "The fox was here first. Its expense claim was here yesterday." },
    { id: "owl", glyph: "\u{1F989}", match: ["\u{1F989}"], name: "Night Shift Navigation Scholar", brief: "Orbits a floating compass and studies the route with excessive care.", fold: "The owl has annotated the departure clearance in three margins.", cruise: "A rotating compass has become the subject of a peer review.", land: "The owl publishes a brief twelve-volume account of this arrival." },
    { id: "bird", glyph: "\u{1F426}", match: ["\u{1F426}", "\u{1F99C}", "\u{1F986}", "\u{1F985}", "\u{1F9A2}", "\u{1F99A}", "\u{1F9A9}", "\u{1F54A}"], name: "Grounded Aviation Expert", brief: "Hops along beneath the plane: personal flight is not approved for business travel.", fold: "The bird has been informed that only the paperwork may fly.", cruise: "The bird follows on foot under the Personal Aviation Exclusion Policy.", land: "The bird declines to comment on the efficiency of this arrangement." },
    { id: "clerk", glyph: "\u{1F4CE}", match: [], name: "Acting Assistant to the Pilot", brief: "Bobs beside the aircraft and waves an excessively large boarding pass.", fold: "The pilot is checking the boarding pass of the boarding pass.", cruise: "The passenger manifest contains one document and several expectations.", land: "One complete piece of paperwork has successfully changed departments." }
  ];
  function personalityFor(emoji) {
    return flightPersonalities.find((p) => p.match.some((g) => emoji.includes(g))) || flightPersonalities.at(-1);
  }
  function personality(id) {
    return flightPersonalities.find((p) => p.id === id);
  }
  var foldMs = 1800;
  var cruiseMs = 6e3;
  var loopMs = 2e3;
  var landingMs = 2500;
  function flightEligible(ordinal) {
    return ordinal.endsWith("0") && /^[1-9][0-9]*0$/.test(ordinal);
  }
  function holdingLoops(ordinal) {
    if (!flightEligible(ordinal)) throw new Error("Only positive, zero-ending ordinals have departure clearance.");
    return Math.min(3, ordinal.length - ordinal.replace(/0+$/, "").length);
  }
  function hash2(value) {
    let n = 2166136261;
    for (const c of value) n = Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0;
    return n;
  }
  function planFlight(mandate, ordinal, text2, authority, cast, source = "encounter") {
    if (mandate.trim() !== mandate || !/^[1-9][0-9]*$/.test(mandate) || !authority || !text2 || !cast.length) throw new Error("A flight needs an exact mandate, supplied text, authority and pilot.");
    const actors = [...new Map(cast.map((a) => [a.id, a])).values()].slice(0, 3);
    if (actors.some((a) => !a.id || !a.name || !a.emoji)) throw new Error("Anonymous pilots must first report to Personnel.");
    const loops = holdingLoops(ordinal), key4 = ["paper-aviation-v1", source, mandate, ordinal, text2, authority, ...actors.map((a) => a.id)].join("|");
    const alternatives = rooms.map((r) => r.id).filter((id) => id !== "publication").sort((a, b) => hash2(key4 + a) - hash2(key4 + b) || a.localeCompare(b));
    return Object.freeze({ key: key4, ordinal, mandate, text: text2, loops, overflow: /0000$/.test(ordinal), tactic: personalityFor(actors[0].emoji).id, actors: Object.freeze(actors.map((a) => Object.freeze({ ...a }))), source, alternatives: Object.freeze(alternatives) });
  }
  function flightFinding(resolution, arrival) {
    return {
      landed: "The paperwork has landed. Its contents remain precisely as important as before.",
      redirected: arrival === "executive" ? "Executive received the document and declined to become operationally involved. A ground courier completed delivery." : "Crosswind delivered the paperwork to " + rooms.find((r) => r.id === arrival).short + ". A ground courier corrected the departmental enthusiasm.",
      expedited: "Direct delivery authorized. Several committees have been deprived of a loop.",
      skipped: "The remaining aviation ceremony was waived. The paperwork arrived by administrative shortcut.",
      cancelled: "Flight cancelled. Its illustrated copy was filed; no numerical work was repeated.",
      disabled: "Paper aviation is disabled. The document has reluctantly resumed travelling flat."
    }[resolution];
  }
  var FlightCoordinator = class {
    serial = 0;
    lease;
    last;
    allowed = false;
    listeners = /* @__PURE__ */ new Set();
    pending;
    records = [];
    gate;
    constructor(gate) {
      this.gate = gate;
      gate?.register("flight", (reason) => this.finish(reason));
    }
    get active() {
      return !!this.pending;
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    notify() {
      for (const listener of this.listeners) listener();
    }
    get snapshot() {
      const p = this.pending;
      if (!p) return;
      const landingAt = foldMs + cruiseMs + p.plan.loops * loopMs;
      const phase = p.elapsed < foldMs ? "folding" : p.elapsed < foldMs + cruiseMs ? "cruise" : p.elapsed < landingAt ? "holding" : "landing";
      const start = phase === "folding" ? 0 : phase === "cruise" ? foldMs : phase === "holding" ? foldMs + cruiseMs : landingAt, duration2 = phase === "folding" ? foldMs : phase === "cruise" ? cruiseMs : phase === "holding" ? p.plan.loops * loopMs : landingMs;
      const drift = p.applied.reduce((a, b) => a + b, 0), alternatives = p.plan.alternatives.filter((r) => r !== p.destination), arrival = p.expedited || !drift ? p.destination : alternatives[drift < 0 ? 0 : 1];
      const person = personality(p.plan.tactic), announcement = p.notice || (phase === "folding" ? person.fold : phase === "landing" ? person.land : person.cruise);
      return Object.freeze({ ...p, phase, progress: Math.min(1, (p.elapsed - start) / duration2), arrival, announcement, fans: Object.freeze([...p.fans]), applied: Object.freeze([...p.applied]) });
    }
    start(plan) {
      if (this.active) return false;
      if (this.gate) {
        this.lease = this.gate.acquire("flight");
        if (this.lease === void 0) return false;
      }
      this.pending = { id: ++this.serial, plan, elapsed: 0, flown: 0, destination: "memory", fans: [0, 0, 0], applied: [0, 0, 0], passed: 0, expedited: false, notice: "" };
      this.last = void 0;
      this.allowed = false;
      this.notify();
      return true;
    }
    advance(now, allow, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id) return;
      if (!Number.isFinite(now)) throw new Error("Air traffic requires a finite clock.");
      const delta = this.last === void 0 || !this.allowed || !allow ? 0 : Math.max(0, now - this.last);
      this.last = Math.max(this.last ?? now, now);
      this.allowed = allow;
      if (!allow || !delta) return;
      const before = this.snapshot.phase;
      p.elapsed = Math.min(foldMs + cruiseMs + p.plan.loops * loopMs + landingMs, p.elapsed + delta);
      if (!p.expedited) p.flown = p.elapsed;
      if (!p.expedited) {
        for (let i = p.passed; i < 3; i++) if (p.elapsed >= foldMs + cruiseMs * (i + 1) / 4) {
          p.applied[i] = p.fans[i];
          p.passed = i + 1;
        }
      }
      if (before !== this.snapshot.phase) p.notice = "";
      if (p.elapsed >= foldMs + cruiseMs + p.plan.loops * loopMs + landingMs) {
        const s = this.snapshot;
        this.finish(p.expedited ? "expedited" : s.arrival === s.destination ? "landed" : "redirected");
        return;
      }
      this.notify();
    }
    destination(room, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id || this.snapshot.phase === "landing" || !rooms.some((r) => r.id === room)) return false;
      p.destination = room;
      p.notice = "Runway reassigned to " + rooms.find((r) => r.id === room).short + ". The destination has been notified of its promotion.";
      this.notify();
      return true;
    }
    turn(index, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id || !Number.isInteger(index) || index < 0 || index > 2 || this.snapshot.phase === "landing") return false;
      p.fans[index] = p.fans[index] === 0 ? 1 : p.fans[index] === 1 ? -1 : 0;
      if (index < p.passed) p.applied[index] = p.fans[index];
      p.notice = "Fan " + (index + 1) + ": " + (p.fans[index] === 0 ? "straight" : p.fans[index] < 0 ? "left" : "right") + ". Wind direction is now official policy.";
      this.notify();
      return true;
    }
    land(id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id || this.snapshot.phase === "landing") return false;
      p.expedited = true;
      p.elapsed = foldMs + cruiseMs + p.plan.loops * loopMs;
      p.notice = "Direct delivery authorized. The remaining circular activity has been cancelled.";
      this.last = void 0;
      this.allowed = false;
      this.notify();
      return true;
    }
    finish(resolution = "skipped") {
      const s = this.snapshot;
      if (!s) return;
      this.records.push(Object.freeze({ id: s.id, plan: s.plan, destination: s.destination, arrival: s.arrival, resolution, finding: flightFinding(resolution, s.arrival), snapshot: s }));
      if (this.records.length > 10) this.records.shift();
      this.pending = void 0;
      this.last = void 0;
      this.allowed = false;
      if (this.lease !== void 0) this.gate?.release("flight", this.lease);
      this.lease = void 0;
      this.notify();
    }
  };

  // web/office-race-model.ts
  var racePersonalities = [
    { id: "snail", glyphs: ["\u{1F40C}"], name: "Advance-Permission Specialist", hint: "Slow rolling; preapproved handoffs. Prefer the smooth lane and a rolling exchange.", pace: 600, corner: 1100, paper: 0, mishap: 0, quip: "The snail submitted this application last Tuesday." },
    { id: "cat", glyphs: ["\u{1F408}", "\u{1F431}"], name: "Discretionary Seating Inspector", hint: "Excellent corners; the smooth detour contains a suspiciously comfortable box. Stop to stamp.", pace: 0, corner: 0, paper: 100, mishap: 900, quip: "The cat is reassessing the box as a potential headquarters." },
    { id: "dog", glyphs: ["\u{1F415}", "\u{1F436}", "\u{1F9AE}", "\u{1F429}"], name: "Director of Accelerated Fetch", hint: "Fast straights; rolling exchanges may become fetch contracts. Stop to stamp.", pace: 0, corner: 1e3, paper: 100, mishap: 1e3, quip: "The dog has retrieved the document it just handed over." },
    { id: "penguin", glyphs: ["\u{1F427}"], name: "Seated Ice-Breaker", hint: "Polished detours suit the belly-slide. A rolling exchange keeps momentum.", pace: 100, corner: 1e3, paper: 100, mishap: 0, quip: "The penguin has delegated sitting to the chair." },
    { id: "octopus", glyphs: ["\u{1F419}", "\u{1F991}"], name: "Eight-Way Steering Committee", hint: "Rapid handoffs, conflicting corners. Prefer the smooth lane and rolling exchange.", pace: 200, corner: 1e3, paper: 0, mishap: 100, quip: "Seven arms approve the turn. The eighth has filed an appeal." },
    { id: "crab", glyphs: ["\u{1F980}", "\u{1F99E}"], name: "Lateral Velocity Consultant", hint: "Narrow turns are a specialty. Forward progress requires patience.", pace: 500, corner: 0, paper: 150, mishap: 300, quip: "Sideways remains a valid strategic direction." },
    { id: "turtle", glyphs: ["\u{1F422}"], name: "Mobile Document Tray", hint: "Reliable turns; stop to keep the papers in their shell-approved order.", pace: 450, corner: 100, paper: 100, mishap: 700, quip: "The shell has retained all supporting documentation." },
    { id: "fox", glyphs: ["\u{1F98A}"], name: "Shortcut Procurement Officer", hint: "Direct routes are fast, but rolling shortcuts invite an authorization check.", pace: 100, corner: 0, paper: 200, mishap: 750, quip: "The shortcut has acquired its own authorization desk." },
    { id: "owl", glyphs: ["\u{1F989}"], name: "Peer-Reviewed Cornering Fellow", hint: "Careful corners and tidy rolling exchanges. The finish line has been cited.", pace: 300, corner: 200, paper: 0, mishap: 0, quip: "The owl requests the primary source for the finish line." },
    { id: "bee", glyphs: ["\u{1F41D}"], name: "Buzz Mobility", hint: "Quick starts and rolling exchanges; wide turns accommodate six-sided inspection.", pace: 0, corner: 850, paper: 50, mishap: 100, quip: "The racing line has passed its hexagonal inspection." },
    { id: "cautious", glyphs: [], name: "Cautious Clerk", hint: "Measured corners; stop-and-stamp preserves confidence.", pace: 400, corner: 200, paper: 150, mishap: 700, quip: "All four wheels have received written reassurance." },
    { id: "novice", glyphs: [], name: "Enthusiastic Novice", hint: "Quick starts; smooth lanes and stopped exchanges help with the enthusiasm.", pace: 0, corner: 1e3, paper: 150, mishap: 800, quip: "The novice has exceeded expectations concerning direction." },
    { id: "perfectionist", glyphs: [], name: "Procedural Perfectionist", hint: "Careful driving and faultless rolling paperwork.", pace: 350, corner: 300, paper: 0, mishap: 0, quip: "The receipt for the receipt is already prepared." }
  ];
  function racePersonality(actor) {
    return racePersonalities.find((p) => p.glyphs.some((g) => actor.emoji.includes(g))) || racePersonalities[10 + raceHash(actor.id) % 3];
  }
  function planRace(mandate, ordinal, actors) {
    if (!/^[1-9][0-9]*$/.test(mandate) || !/^[1-9][0-9]*$/.test(ordinal) || BigInt(ordinal) > BigInt(mandate) || actors.length < 2 || actors.length > 3 || new Set(actors.map((a) => a.id)).size !== actors.length || actors.some((a) => !a.id || !a.name || !a.emoji || !["Common", "Uncommon", "Rare", "Legendary", "Mythic"].includes(a.rarity))) throw Error("A heat requires two or three distinct, actually appointed companions and a disclosed ordinal.");
    const sealed = Object.freeze(actors.map((a) => Object.freeze({ ...a }))), key4 = [racePolicy.version, mandate, ordinal, ...actors.map((a) => a.id)].join("|");
    return Object.freeze({ key: key4, mandate, ordinal, actors: sealed, host: sealed[0] });
  }
  function raceDurations(plan, index, route, handoff) {
    const actor = plan.actors[index], p = racePersonality(actor), variation = raceHash(plan.key + "|" + actor.id) % 451;
    return [4100 + p.pace + variation, 350 + p.paper, route === "direct" ? 4200 + p.corner : 4700 + (p.id === "cat" ? 700 : 0), handoff === "stop" ? 600 + p.paper : 300 + p.mishap, 4100 + p.pace + variation];
  }
  function racer(plan, index, elapsed, route, handoff) {
    const actor = plan.actors[index], durations = raceDurations(plan, index, route, handoff), finishAt = racePolicy.startMs + durations.reduce((a, b) => a + b, 0);
    let remaining = elapsed - racePolicy.startMs, legs = 0, handoffs = 0, signature = false, leg = 0, progress = 0, stage = remaining < 0 ? "waiting" : "rolling";
    for (let i = 0; i < durations.length && remaining >= 0; i++) {
      if (i === 2 && remaining >= durations[i] / 2) signature = true;
      if (remaining >= durations[i]) {
        if (i % 2 === 0) legs++;
        else handoffs++;
        remaining -= durations[i];
        continue;
      }
      leg = Math.floor(i / 2);
      progress = i % 2 === 0 ? remaining / durations[i] : 1;
      stage = i % 2 === 0 ? "rolling" : "handoff";
      break;
    }
    const finished = elapsed >= finishAt;
    if (finished) {
      leg = 2;
      progress = 1;
      stage = "finished";
    }
    return { index, actor, personality: racePersonality(actor).id, leg, progress, legs, handoffs, signature, finished, finishAt, stage };
  }
  var RaceCoordinator = class {
    serial = 0;
    lease;
    last;
    allowed = false;
    listeners = /* @__PURE__ */ new Set();
    pending;
    records = [];
    gate;
    constructor(gate) {
      this.gate = gate;
      gate?.register("race", (reason) => this.finish(reason));
    }
    get active() {
      return !!this.pending;
    }
    /** Display metadata supplied by the ledger; this never creates an award. */
    recordPoints(id, points) {
      const record2 = this.records.find((r) => r.id === id);
      if (record2 && points >= 0n) record2.points = String(points);
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    notify() {
      for (const listener of this.listeners) listener();
    }
    get snapshot() {
      const p = this.pending;
      if (!p) return;
      const racers = p.plan.actors.map((_, i) => racer(p.plan, i, p.elapsed, i === p.supported ? p.route : "direct", i === p.supported ? p.handoff : "stop"));
      const endAt = Math.max(...racers.map((r) => r.finishAt)) + racePolicy.podiumMs;
      const phase = p.elapsed < racePolicy.assemblyMs ? "assembly" : p.elapsed < racePolicy.startMs ? "countdown" : p.elapsed < endAt - racePolicy.podiumMs ? "racing" : "podium";
      const order = racers.slice().sort((a, b) => a.finished && b.finished ? a.finishAt - b.finishAt || a.actor.id.localeCompare(b.actor.id) : Number(b.finished) - Number(a.finished) || b.legs + (b.stage === "rolling" ? b.progress * 0.8 : b.stage === "handoff" ? -0.05 : 0) - (a.legs + (a.stage === "rolling" ? a.progress * 0.8 : a.stage === "handoff" ? -0.05 : 0)) || a.index - b.index).map((r) => r.index);
      const actual = raceDurations(p.plan, p.supported, p.route, p.handoff), baseline = raceDurations(p.plan, p.supported, "direct", "stop");
      const routeUsed = racers[p.supported].legs >= 2 && p.route !== "direct", handoffUsed = racers[p.supported].handoffs >= 2 && p.handoff !== "stop";
      const announcement = phase === "assembly" ? "Unscheduled Seated Mobility Exercise. Choose your entrant." : phase === "countdown" ? "PROPOSED \u2192 REVIEWED \u2192 REGRETTABLY APPROVED" : phase === "podium" ? p.plan.actors[order[0]].name + " receives the Golden Caster." : racePersonality(racers[order[0]].actor).quip;
      return Object.freeze({ ...p, phase, racers, order, endAt, routeUsed, handoffUsed, clean: routeUsed && handoffUsed && actual[2] < baseline[2] && actual[3] < baseline[3], announcement });
    }
    start(plan) {
      if (this.active) return false;
      if (this.gate) {
        this.lease = this.gate.acquire("race");
        if (this.lease === void 0) return false;
      }
      this.pending = { id: ++this.serial, plan, elapsed: 0, supported: 0, route: "direct", handoff: "stop", resumed: false };
      this.last = void 0;
      this.allowed = false;
      this.notify();
      return true;
    }
    advance(now, allow, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id) return;
      if (!Number.isFinite(now)) throw Error("Race clock must be finite.");
      const delta = this.last === void 0 || !this.allowed || !allow ? 0 : Math.max(0, now - this.last);
      this.last = Math.max(this.last ?? now, now);
      this.allowed = allow;
      if (!delta) return;
      p.elapsed = Math.min(racePolicy.maxMs, p.elapsed + delta);
      const end = this.snapshot.endAt;
      if (p.elapsed >= end) {
        p.elapsed = end;
        this.finish("finished");
      } else this.notify();
    }
    support(index, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id || p.elapsed >= racePolicy.startMs || !Number.isInteger(index) || !p.plan.actors[index]) return false;
      p.supported = index;
      this.notify();
      return true;
    }
    chooseRoute(route, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id || p.elapsed >= racePolicy.routeLockMs || !["direct", "smooth"].includes(route)) return false;
      p.route = route;
      this.notify();
      return true;
    }
    chooseHandoff(handoff, id = this.pending?.id) {
      const p = this.pending;
      if (!p || p.id !== id || p.elapsed >= racePolicy.handoffLockMs || !["stop", "rolling"].includes(handoff)) return false;
      p.handoff = handoff;
      this.notify();
      return true;
    }
    relocated() {
      if (this.pending) {
        this.pending.resumed = true;
        this.last = void 0;
        this.allowed = false;
        this.notify();
      }
    }
    finish(resolution = "skipped") {
      const s = this.snapshot;
      if (!s) return;
      const finding = resolution === "finished" ? s.plan.actors[s.order[0]].name + " won. The remaining chairs have been encouraged to pursue leadership opportunities." : "The remaining ceremony was waived. Completed race work retains its credit.";
      this.records.push({ id: s.id, plan: s.plan, snapshot: s, resolution, finding });
      if (this.records.length > 10) this.records.shift();
      this.pending = void 0;
      this.last = void 0;
      this.allowed = false;
      if (this.lease !== void 0) this.gate?.release("race", this.lease);
      this.lease = void 0;
      this.notify();
    }
  };

  // web/office-race-scoring.ts
  function raceWork(s, resolution) {
    const work = [{ counts: { raceCharter: 1, raceStart: s.elapsed >= racePolicy.startMs ? 1 : 0, raceRoute: s.routeUsed ? 1 : 0, raceExchange: s.handoffUsed ? 1 : 0 } }];
    for (const r of s.racers) work.push({ actorIndex: r.index, counts: { raceEntrant: 1, raceInspection: s.elapsed >= (r.index + 1) * 700 ? 1 : 0, raceLeg: r.legs, raceHandoff: r.handoffs, raceSignature: r.signature ? 1 : 0, raceFinish: r.finished ? 1 : 0 } });
    if (resolution === "finished") work.push({ counts: { racePodium: 1, raceResults: 1, raceCompletion: 1, raceClean: s.clean ? 1 : 0, raceWinner: s.order[0] === s.supported ? 1 : 0 } });
    return work;
  }
  function raceOutcome(s) {
    return { underdog: s.order[0] === s.supported && s.plan.actors[s.supported].rarity === "Common" && s.plan.actors.some((a) => a.rarity === "Legendary" || a.rarity === "Mythic"), relocated: s.resumed };
  }

  // web/portfolio-model.ts
  var portfolioRules = "companion-portfolio/v1";
  var portfolioStorageKey = "slopbuzz:companion-portfolio:v1";
  var pointRates = Object.freeze({ Common: 10n, Uncommon: 25n, Rare: 100n, Legendary: 400n, Mythic: 1000n });
  var scoreRarities = Object.keys(pointRates);
  var scorePolicies = ["factor-resonance-v1", "ordinal-constellation-v1"];
  var decimal2 = (value) => typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value);
  var appointmentCount = (r) => scoreRarities.reduce((sum2, tier) => sum2 + BigInt(r.counts[tier]), 0n);
  function newPortfolio(id, mandate, authority, now) {
    if (!decimal2(mandate) || !scorePolicies.includes(authority)) throw Error("Invalid portfolio mandate or authority");
    return { rules: portfolioRules, id, mandate, seedPolicy, catalogVersion: "", startedAt: now, updatedAt: now, status: "active", through: "0", counts: { Common: "0", Uncommon: "0", Rare: "0", Legendary: "0", Mythic: "0" }, seen: [], disabled: "0", unscored: "0", initialAuthority: authority, lastAuthority: authority, authorityChanges: "0", authorities: {} };
  }
  function decodePortfolio(value) {
    try {
      const r = value;
      if (!r || r.rules !== portfolioRules || r.seedPolicy !== seedPolicy || typeof r.id !== "string" || !r.id || !decimal2(r.mandate) || !decimal2(r.through) || BigInt(r.through) > BigInt(r.mandate)) return;
      if (!["active", "completed", "stopped", "replaced", "interrupted", "failed"].includes(r.status) || ![r.startedAt, r.updatedAt].every((d) => typeof d === "string" && Number.isFinite(Date.parse(d)))) return;
      if (typeof r.catalogVersion !== "string" || !scoreRarities.every((tier) => decimal2(r.counts?.[tier])) || !["disabled", "unscored", "authorityChanges"].every((key4) => decimal2(r[key4]))) return;
      if (![r.initialAuthority, r.lastAuthority].every((p) => scorePolicies.includes(p))) return;
      if (!r.authorities || Object.entries(r.authorities).some(([key4, count2]) => !scorePolicies.includes(key4) || !decimal2(count2))) return;
      if (!Array.isArray(r.seen) || r.seen.length > 3200 || r.seen.some((id) => typeof id !== "string" || !id) || new Set(r.seen).size !== r.seen.length) return;
      const count = appointmentCount(r), through = BigInt(r.through), eligible = through / 3n + through / 5n - through / 15n;
      if (count + BigInt(r.disabled) + BigInt(r.unscored) !== eligible || BigInt(r.seen.length) > count || Object.values(r.authorities).reduce((n, c) => n + BigInt(c), 0n) !== count) return;
      if (count > 0n) {
        const h = r.highest;
        if (!r.catalogVersion || !h || !r.seen.includes(h.id) || typeof h.name !== "string" || !h.name || typeof h.emoji !== "string" || !h.emoji || !scoreRarities.includes(h.rarity) || !decimal2(h.ordinal) || BigInt(h.ordinal) < 1n || BigInt(h.ordinal) > through) return;
        if (scoreRarities.some((tier) => BigInt(r.counts[tier]) > 0n && pointRates[tier] > pointRates[h.rarity])) return;
      } else if (r.highest || r.seen.length) return;
      return structuredClone(r);
    } catch {
      return;
    }
  }
  var PortfolioRun = class {
    receipt;
    constructor(receipt) {
      this.receipt = structuredClone(receipt);
    }
    snapshot() {
      return structuredClone(this.receipt);
    }
    close(status, now) {
      this.receipt.status = status;
      this.receipt.updatedAt = now;
    }
    disclose(start, lines, authority, finds, now, unavailable = false) {
      const old = this.receipt, first = BigInt(start), end = first + BigInt(lines.length) - 1n;
      if (!lines.length || end <= BigInt(old.through)) return false;
      if (first !== BigInt(old.through) + 1n || end > BigInt(old.mandate)) throw Error("Portfolio disclosure is not the next authorized range");
      if (authority && !scorePolicies.includes(authority)) throw Error("Unknown portfolio authority");
      const expected = /* @__PURE__ */ new Map();
      for (const [i, line] of lines.entries()) {
        const n = first + BigInt(i), flavor = n % 15n === 0n ? "FizzBuzz" : n % 3n === 0n ? "Fizz" : n % 5n === 0n ? "Buzz" : String(n);
        if (line !== flavor) throw Error("Portfolio disclosure is not certified FizzBuzz");
        if (flavor !== String(n)) expected.set(String(n), flavor);
      }
      const next = structuredClone(old);
      if (authority) {
        if (authority !== next.lastAuthority) next.authorityChanges = String(BigInt(next.authorityChanges) + 1n);
        next.lastAuthority = authority;
      }
      if (!authority || unavailable) {
        const key4 = authority ? "unscored" : "disabled";
        next[key4] = String(BigInt(next[key4]) + BigInt(expected.size));
      } else {
        const seen = new Set(next.seen), ordinals = /* @__PURE__ */ new Set();
        if (finds.length !== expected.size) throw Error("Incomplete companion scoring evidence");
        for (const d of finds) {
          if (!validDiscovery(d) || d.mandate !== old.mandate || d.strategy !== authority || expected.get(d.assignment.ordinal) !== d.assignment.flavor || ordinals.has(d.assignment.ordinal) || next.catalogVersion && next.catalogVersion !== d.catalogVersion) throw Error("Companion scoring evidence belongs to a different appointment");
          next.catalogVersion = d.catalogVersion;
          ordinals.add(d.assignment.ordinal);
          seen.add(d.companion.id);
          const c = d.companion;
          next.counts[c.rarity] = String(BigInt(next.counts[c.rarity]) + 1n);
          if (!next.highest || pointRates[c.rarity] > pointRates[next.highest.rarity]) next.highest = { id: c.id, name: c.name, emoji: c.emoji, rarity: c.rarity, ordinal: d.assignment.ordinal };
        }
        if (seen.size > 3200) throw Error("Companion scoring exceeded the catalog");
        next.seen = [...seen];
        next.authorities[authority] = String(BigInt(next.authorities[authority] || "0") + BigInt(finds.length));
      }
      next.through = String(end);
      next.updatedAt = now;
      this.receipt = next;
      return true;
    }
  };

  // web/scoring-feedback.ts
  function meritPoints(id, facts = {}, factor = 1) {
    const rule = ruleById.get(id);
    if (!rule) return 0n;
    const quantity = BigInt(facts.quantity ?? 1);
    if (quantity < 0n) throw Error("Negative award quantity");
    return evaluate(rule.formula, { quantity, ...facts }, rarityTables) * BigInt(rule.scope === "flat" ? 1 : factor);
  }
  var workByKind = {
    ASSEMBLY: { context: "3", visitor: "1" },
    CONTINUATION: { ballot: "2", continuation: "1" },
    CLASSIFICATION: { classification: "3", witness: "1" },
    EXTENDED_CLASSIFICATION: { classification: "2" },
    VISITOR: { printer: "1" },
    PREMISES_CERTIFICATE: { vacancyCertificate: "1" },
    PREMISES_RELEASE: { release: "1" },
    TRANSACTION_BEGIN: { transaction: "1" },
    REQUISITION: { requisition: "1" },
    DELIVERY: { delivery: "1" },
    GLYPH_ACCEPTED: { acceptedGlyph: "1" },
    GLYPH_ASSEMBLED: { assembly: "1" },
    FRAGMENT: { fragment: "1" },
    NOTARY: { notary: "1" },
    EXTENDED_NOTARY: { notary: "1" },
    PUBLICATION: { payload: "1" },
    AUDIT_APPEND: { audit: "1" },
    QUEUE_ENQUEUED: { enqueue: "1" },
    QUEUE_ACK: { acknowledge: "1" },
    TRANSACTION_COMMIT: { commit: "1" },
    TRANSACTION_CLEANUP: { cleanup: "1" },
    SUCCESSION: { successionPetition: "1", successor: "1" },
    HR_REJECTED: { rejection: "1" }
  };
  var premises = {
    "Premises Allocation Office": "premises",
    "Character-by-Character Vacancy Inspector": "vacancy",
    "Hidden Occupant Eviction Authority": "evictionDecision",
    "Vacancy Reinspection Office": "reinspection",
    "Single-Use Occupancy Lease Authority": "lease",
    "Independent Premises Auditor": "premisesAudit"
  };
  var personnel = { "Headcount Planning": "hrPlanning", "Recruitment": "hrRecruitment", "Identity Office": "hrIdentity", "Offer Authority": "hrOffer", "Induction": "hrInduction", "Probation Review": "hrProbation", "Independent Audit": "hrAudit" };
  function observedWork(event) {
    if (event.kind === "NUMERAL") return { numeral: "1", digit: String(event.ordinal?.length || 0) };
    if (event.kind === "HR_APPROVED" && personnel[event.office]) return { [personnel[event.office]]: "1" };
    if (event.kind.startsWith("PREMISES_") && premises[event.office]) return { [event.kind === "PREMISES_REJECTED" ? "rejection" : premises[event.office]]: "1" };
    return workByKind[event.kind] || {};
  }
  var PendingWorkPoints = class {
    receipts = {};
    cycles = /* @__PURE__ */ new Map();
    get total() {
      let total = 0n;
      for (const cycle of this.cycles.values()) total += cycle.points;
      return total;
    }
    receive(receipts) {
      this.clear();
      this.receipts = receipts;
    }
    observe(event, id, factor) {
      const ordinal = event.ordinal;
      if (!ordinal) return 0n;
      const receipt = this.receipts[ordinal];
      if (!receipt) return 0n;
      const cycle = this.cycles.get(ordinal) || { seen: /* @__PURE__ */ new Set(), used: {}, points: 0n };
      if (cycle.seen.has(id)) return 0n;
      cycle.seen.add(id);
      this.cycles.set(ordinal, cycle);
      let points = 0n;
      for (const [rule, requested] of Object.entries(observedWork(event))) {
        const remaining = BigInt(receipt[rule] || "0") - (cycle.used[rule] || 0n), quantity = BigInt(requested) < remaining ? BigInt(requested) : remaining;
        if (quantity <= 0n) continue;
        cycle.used[rule] = (cycle.used[rule] || 0n) + quantity;
        points += meritPoints(rule, { quantity }, factor);
      }
      cycle.points += points;
      return points;
    }
    settle(ordinal) {
      this.cycles.delete(ordinal);
    }
    clear() {
      this.cycles.clear();
      this.receipts = {};
    }
  };

  // web/scoring-service.ts
  var scoringStorageKey = "slopbuzz:enterprise-score:v2";
  var cabinetStorageKey = "slopbuzz:badge-cabinet:v2";
  var heistDebitIntervalMs = 500;
  var emptyFines = () => ({ pending: "0", assessed: "0", rounds: [], recent: [] });
  var increment = (object, key4, amount) => object[key4] = String(BigInt(object[key4] || "0") + amount);
  var netPoints = (r) => BigInt(r.gross) - BigInt(r.stolen) + BigInt(r.recovered) + BigInt(r.dividend) - BigInt(r.equipmentDebits || "0") - BigInt(r.firingDebits || "0");
  function cycleAuthority(cycle) {
    const value = BigInt(cycle);
    if (value <= 1n) return { factor: 1, remaining: 0, milestone: "0" };
    const interval = BigInt(boostSchedule.at(-1).every), latest = (value - 1n) / interval * interval;
    if (latest > 0n) {
      const policy = boostSchedule.find((p) => latest % BigInt(p.every) === 0n);
      const offset = value - latest;
      if (offset <= BigInt(policy.cycles)) return { factor: policy.factor, remaining: policy.cycles - Number(offset) + 1, milestone: String(latest) };
    }
    return { factor: 1, remaining: 0, milestone: "0" };
  }
  function heistFinancials(opening, elapsed, successful = false) {
    const time = Math.max(0, Math.floor(elapsed)), budget = evaluate(financialRules.budget, { openingScore: opening }), stolen = evaluate(financialRules.stolen, { budget, elapsedMs: time });
    const recoveryBasisPoints = time >= scoringPolicy.chaseMs ? 0n : evaluate(financialRules.recoveryBasisPoints, { elapsedMs: time });
    const recovery = successful ? evaluate(financialRules.recovery, { stolen, recoveryBasisPoints }) : 0n;
    return { budget, stolen, recoveryBasisPoints, recovery };
  }
  var decimal3 = (s) => typeof s === "string" && /^(0|[1-9][0-9]*)$/.test(s);
  function decodeScoringRun(value) {
    try {
      const r = value;
      if (!r || r.rules !== scoringVersion || !/^[a-f0-9]{8}$/.test(r.identity) || !r.id || !decodePortfolio(r.verification) || r.verification.id !== r.id || r.verification.status !== r.status || ![r.startedAt, r.updatedAt].every((d) => Number.isFinite(Date.parse(d)))) return;
      if (r.firingDebits !== void 0 && !decimal3(r.firingDebits)) return;
      if (r.equipmentDebits !== void 0 && !decimal3(r.equipmentDebits)) return;
      if (r.equipmentBeforeDividend !== void 0 && (!decimal3(r.equipmentBeforeDividend) || BigInt(r.equipmentBeforeDividend) > BigInt(r.equipmentDebits || "0"))) return;
      if (!["gross", "stolen", "recovered", "dividend", "warrants", "pendingResume"].every((k) => decimal3(r[k])) || BigInt(r.recovered) > BigInt(r.stolen) || netPoints(r) < 0n) return;
      const fired = r.status === "failed", available = netPoints(r) + BigInt(r.firingDebits || "0");
      if (BigInt(r.firingDebits || "0") !== (fired ? available / 2n : 0n) || fired && (r.counters?.firings !== "1" || r.badges?.fired !== "1" || r.dividend !== "0")) return;
      if (!Array.isArray(r.recent) || r.recent.length > scoringPolicy.recentReceipts || !Array.isArray(r.inspections) || r.inspections.length > 1e4 || Object.keys(r.identities).length > scoringPolicy.companionIdentities) return;
      for (const map of [r.counters, r.badges, r.identities, r.categories]) if (!map || Object.values(map).some((v) => !decimal3(v))) return;
      if (!r.buckets || Object.keys(r.buckets).length > 2e3 || Object.entries(r.buckets).some(([id, b]) => !/^\w+\|[1-9][0-9]*$/.test(id) || ![b.points, b.quantity, b.awards].every(decimal3))) return;
      const total = BigInt(r.gross) + BigInt(r.dividend);
      if (Object.values(r.buckets).reduce((sum2, b) => sum2 + BigInt(b.points), 0n) !== total || Object.values(r.categories).reduce((sum2, p) => sum2 + BigInt(p), 0n) !== total) return;
      if (r.recent.some((x) => !/^\w+$/.test(x.rule) || ![x.points, x.quantity, x.factor].every(decimal3))) return;
      if (![r.rarities, r.pilots, r.partitions, r.departments, r.bingo].every((a) => Array.isArray(a) && a.length <= 3200 && a.every((v) => typeof v === "string"))) return;
      if (r.incident && (![r.incident.opening, r.incident.budget, r.incident.stolen, r.incident.recovered].every(decimal3) || !Number.isFinite(r.incident.elapsed) || r.incident.elapsed < 0 || BigInt(r.incident.budget) > BigInt(r.incident.opening) || BigInt(r.incident.stolen) > BigInt(r.incident.budget) || BigInt(r.incident.recovered) > BigInt(r.incident.stolen))) return;
      return structuredClone(r);
    } catch {
      return;
    }
  }
  var EnterpriseScoringService = class {
    presenting = false;
    presentedPending = 0n;
    forwardInspection;
    /** A view displays authoritative receipts and never finalizes them on navigation. */
    presenter(forward) {
      this.presenting = true;
      this.forwardInspection = forward;
      this.active = void 0;
    }
    present(state, points = [], pending = 0n) {
      if (!this.presenting) throw Error("Only a presenter may accept session receipts.");
      this.current = structuredClone(state.current);
      this.saved = structuredClone(state.saved);
      this.legacy = structuredClone(state.legacy);
      this.cabinet = structuredClone(state.cabinet);
      this.equipment = structuredClone(state.equipment || emptyFines());
      this.persistent = state.persistent;
      this.presentedPending = pending;
      for (const event of points) for (const listener of this.pointListeners) listener(event);
      for (const listener of this.listeners) listener();
    }
    current;
    saved;
    legacy;
    active;
    verification;
    adjudicating;
    evidence;
    evidenceThrough = "0";
    lastEvidenceStart = "0";
    cabinet = {};
    persistent;
    listeners = /* @__PURE__ */ new Set();
    storage;
    clock;
    id;
    publicationStates = /* @__PURE__ */ new Map();
    pendingWork = new PendingWorkPoints();
    pointListeners = /* @__PURE__ */ new Set();
    pointActor;
    pointSequence = 0;
    pointQueue = [];
    custodial;
    equipment = emptyFines();
    felineClaims = /* @__PURE__ */ new Set();
    constructor(storage, clock = () => (/* @__PURE__ */ new Date()).toISOString(), id = () => crypto.randomUUID(), recover = true) {
      this.storage = storage;
      this.clock = clock;
      this.id = id;
      this.persistent = !!storage;
      try {
        const data = JSON.parse(storage?.getItem(scoringStorageKey) || "null");
        this.current = decodeScoringRun(data?.current);
        this.saved = decodeScoringRun(data?.saved);
        const fines = data?.equipment;
        if (fines && decimal3(fines.pending) && decimal3(fines.assessed) && BigInt(fines.pending) <= BigInt(fines.assessed) && Array.isArray(fines.rounds) && fines.rounds.length <= 256 && fines.rounds.every((id2) => typeof id2 === "string" && id2.length <= 100) && Array.isArray(fines.recent) && fines.recent.length <= 24 && fines.recent.every((r) => r && typeof r.round === "string" && decimal3(r.points) && Number.isFinite(Date.parse(r.at)))) this.equipment = structuredClone(fines);
        const old = JSON.parse(storage?.getItem(portfolioStorageKey) || "null");
        this.legacy = decodePortfolio(old?.current) || decodePortfolio(old?.saved);
        this.mergeCabinet(JSON.parse(storage?.getItem(cabinetStorageKey) || "{}"), false);
        if (recover && this.current?.status === "active") {
          if (this.current.publicationProtocol === 1) this.current.publicationInterrupted = { revision: this.current.revision, updatedAt: this.current.updatedAt, incident: structuredClone(this.current.incident), closedHeists: structuredClone(this.current.closedHeists) };
          this.current.status = "interrupted";
          this.current.verification.status = "interrupted";
          if (this.current.incident?.kind === "heist") (this.current.closedHeists ??= []).push(structuredClone(this.current.incident));
          this.current.incident = void 0;
          this.current.updatedAt = this.clock();
          if (this.current.publicationProtocol === 1) this.current.revision = (this.current.revision || 0) + 1;
        }
      } catch {
        this.persistent = false;
      }
      for (const run of [this.current, this.saved]) if (run?.publicationProtocol === 1) this.publicationStates.set(run.id, JSON.stringify({ ...run, revision: void 0 }));
    }
    snapshot() {
      return structuredClone({ current: this.current, saved: this.saved, legacy: this.legacy, cabinet: this.cabinet, persistent: this.persistent, equipment: this.equipment });
    }
    /** Persist a recovered owner receipt once; presenters never call this. */
    checkpoint() {
      if (!this.presenting) this.publish();
    }
    get runId() {
      return (this.presenting && this.current?.status === "active" ? this.current : this.active)?.id;
    }
    get through() {
      return (this.presenting ? this.current : this.active)?.verification.through || "0";
    }
    get partial() {
      return (this.presenting ? this.current : this.active)?.partial ?? true;
    }
    get incident() {
      const r = this.presenting ? this.current : this.active;
      return r?.incident ? structuredClone(r.incident) : void 0;
    }
    /** Positive account movements only: theft must not hide a simultaneous award. */
    get positivePoints() {
      const r = this.current;
      return r ? { runId: r.id, total: BigInt(r.gross) + BigInt(r.dividend) + BigInt(r.recovered) } : void 0;
    }
    get pendingPoints() {
      return this.presenting ? this.presentedPending : this.pendingWork.total;
    }
    get creditedPoints() {
      return this.current ? netPoints(this.current) : 0n;
    }
    subscribePoints(listener) {
      this.pointListeners.add(listener);
      return () => this.pointListeners.delete(listener);
    }
    /** Observation can preview proven work, but cannot credit it or publish a receipt. */
    observeWork(event, id, runId = this.runId) {
      const r = this.active, ordinal = event.ordinal;
      if (!r || r.id !== runId || !ordinal || BigInt(ordinal) <= BigInt(r.verification.through)) return;
      const points = this.pendingWork.observe(event, id, cycleAuthority(ordinal).factor);
      if (points > 0n) this.emitPoints({ runId: r.id, kind: "pending", points });
    }
    emitPoints(event) {
      if (event.runId !== this.current?.id) return;
      const value = { ...event, id: ++this.pointSequence };
      for (const listener of this.pointListeners) listener(value);
    }
    queuePoints(kind, points, runId) {
      if (points <= 0n) return;
      const previous = this.pointQueue.find((e) => e.kind === kind && e.runId === runId && e.actorIndex === this.pointActor);
      if (previous) previous.points += points;
      else this.pointQueue.push({ runId, kind, points, ...this.pointActor === void 0 ? {} : { actorIndex: this.pointActor } });
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    mergeCabinet(value, publish = true) {
      if (value && typeof value === "object") for (const badge of badgeRules) {
        const candidate = value[badge.id];
        if (!candidate || !decimal3(candidate.tier) || !Number.isFinite(Date.parse(candidate.firstEarned))) continue;
        const old = this.cabinet[badge.id];
        this.cabinet[badge.id] = { tier: old && BigInt(old.tier) > BigInt(candidate.tier) ? old.tier : candidate.tier, firstEarned: old && old.firstEarned < candidate.firstEarned ? old.firstEarned : candidate.firstEarned };
      }
      if (publish) {
        try {
          if (this.storage) {
            this.mergeCabinet(JSON.parse(this.storage.getItem(cabinetStorageKey) || "{}"), false);
            this.storage.setItem(cabinetStorageKey, JSON.stringify(this.cabinet));
          }
        } catch {
          this.persistent = false;
        }
        for (const listener of this.listeners) listener();
      }
    }
    publish() {
      this.collectEquipmentFine();
      if (this.active) this.active.updatedAt = this.clock();
      for (const run of [this.current, this.saved]) if (run?.publicationProtocol === 1) {
        const serialized = JSON.stringify({ ...run, revision: void 0 });
        if (this.publicationStates.get(run.id) !== serialized) {
          run.revision = (run.revision || 0) + 1;
          this.publicationStates.set(run.id, serialized);
        }
      }
      for (const id of this.publicationStates.keys()) if (id !== this.current?.id && id !== this.saved?.id) this.publicationStates.delete(id);
      try {
        if (!this.storage) throw Error("Storage unavailable");
        this.mergeCabinet(JSON.parse(this.storage.getItem(cabinetStorageKey) || "{}"), false);
        this.storage.setItem(scoringStorageKey, JSON.stringify({ current: this.current, saved: this.saved, equipment: this.equipment }));
        this.storage.setItem(cabinetStorageKey, JSON.stringify(this.cabinet));
        this.persistent = true;
      } catch {
        this.persistent = false;
      }
      const points = this.pointQueue;
      this.pointQueue = [];
      for (const event of points) this.emitPoints(event);
      for (const listener of this.listeners) listener();
    }
    begin(mandate, authority, conditions = {}) {
      this.finish("replaced");
      this.saved = this.current || this.saved;
      const now = this.clock(), verification = newPortfolio(this.id(), mandate, authority, now);
      this.verification = new PortfolioRun(verification);
      this.current = this.active = { publicationProtocol: 1, revision: 0, closedHeists: [], rules: scoringVersion, identity: rulesIdentity, id: verification.id, status: "active", startedAt: now, updatedAt: now, verification, conditions, gross: "0", stolen: "0", recovered: "0", dividend: "0", categories: {}, buckets: {}, recent: [], counters: {}, badges: {}, identities: {}, rarities: [], pilots: [], partitions: [], departments: [], inspections: [], bingo: [], warrants: scoringPolicy.initialWarrants, pendingResume: "0", lastIncidents: {}, partial: false };
      this.evidence = void 0;
      this.evidenceThrough = "0";
      this.lastEvidenceStart = "0";
      this.felineClaims.clear();
      this.pendingWork.clear();
      this.emitPoints({ runId: this.current.id, kind: "reset", points: 0n });
      this.award("mandate");
      this.award("bounds");
      this.award("boundDigit", { quantity: mandate.length });
      this.publish();
    }
    /** A loss receipt is idempotent; the cabinet can be earned outside a numerical run. */
    equipmentLoss(round, fine = 500) {
      if (this.presenting || !round || round.length > 100 || this.equipment.rounds.includes(round)) return false;
      this.equipment.rounds.push(round);
      this.equipment.rounds = this.equipment.rounds.slice(-256);
      this.equipment.pending = String(BigInt(this.equipment.pending) + BigInt(fine));
      this.equipment.assessed = String(BigInt(this.equipment.assessed) + BigInt(fine));
      this.equipment.recent.push({ round, points: String(fine), at: this.clock(), run: this.active?.id });
      this.equipment.recent = this.equipment.recent.slice(-24);
      const fresh = !this.cabinet.holeInNone;
      this.cabinet.holeInNone ??= { firstEarned: this.clock(), tier: "1" };
      if (this.active) {
        this.active.badges.holeInNone = "1";
        increment(this.active.counters, "golfBallsCollected", 1n);
      }
      this.publish();
      return fresh;
    }
    collectEquipmentFine() {
      const r = this.active;
      if (!r || r.status !== "active" || BigInt(this.equipment.pending) === 0n) return;
      const i = r.incident, reserved = i?.kind === "heist" && !i.settled ? BigInt(i.budget) - BigInt(i.stolen) : 0n, available = netPoints(r) - reserved;
      if (available <= 0n) return;
      const amount = available < BigInt(this.equipment.pending) ? available : BigInt(this.equipment.pending);
      r.equipmentDebits = String(BigInt(r.equipmentDebits || "0") + amount);
      this.equipment.pending = String(BigInt(this.equipment.pending) - amount);
      this.queuePoints("penalty", amount, r.id);
    }
    golfHole(receipt, hole, strokes, runId) {
      const r = this.active;
      if (!r || r.id !== runId || ![receipt, hole, strokes].every(Number.isSafeInteger) || receipt <= Number(r.lastIncidents.golf || 0) || hole < 0 || hole > 2 || strokes < 0 || strokes > 7) return 0;
      r.lastIncidents.golf = String(receipt);
      this.count("golfHoles");
      const under = Math.max(0, hole + 2 - strokes);
      if (under) {
        this.count("golfStrokesUnderPar", BigInt(under));
        this.award("golfUnderPar", { quantity: under, hole: hole + 1, strokes, par: hole + 2 });
      }
      this.publish();
      return under * 1e4;
    }
    markPartial() {
      if (this.active) {
        this.active.partial = true;
        this.publish();
      }
    }
    /** Receipts are request-local, uncapped by the narrative trace, and released with their output. */
    receive(evidence, runId = this.runId) {
      const r = this.active;
      if (!r || runId !== r.id || BigInt(evidence.end) < BigInt(evidence.start) - 1n || BigInt(evidence.start) <= BigInt(this.evidenceThrough) || evidence.start === this.lastEvidenceStart) return;
      this.evidence = evidence;
      this.evidenceThrough = evidence.end;
      this.lastEvidenceStart = evidence.start;
      this.pendingWork.receive(evidence.cycles);
      if (!evidence.complete) r.partial = true;
      this.work(evidence.global, 1);
      if (evidence.end === "0") this.work(evidence.closing, 1);
      this.publish();
    }
    work(receipt, factor) {
      const run = this.adjudicating || this.active;
      for (const [id, quantity] of Object.entries(receipt)) {
        const rule = ruleById.get(id);
        if (!rule || rule.category !== "Procedural work" || !decimal3(quantity)) {
          run.partial = true;
          continue;
        }
        if (["runtime", "ownership"].includes(id) && run.buckets[id + "|1"]) continue;
        this.award(id, { quantity }, factor);
      }
    }
    /** Capture ownership before asynchronous companion evidence; old work never enters a newer run. */
    async disclose(start, lines, authority, load) {
      const run = this.active, verification = this.verification, packet = this.evidence;
      if (!run || !verification) return;
      let finds = [];
      let unavailable = false;
      try {
        finds = authority ? await load() : [];
      } catch {
        unavailable = true;
      }
      if (run !== this.active || run.status !== "active") return;
      try {
        if (!verification.disclose(start, lines, authority, finds, this.clock(), unavailable)) return;
      } catch {
        unavailable = true;
        finds = [];
        if (!verification.disclose(start, lines, authority, [], this.clock(), true)) return;
      }
      const byOrdinal = new Map(finds.map((d) => [d.assignment.ordinal, d]));
      this.adjudicating = run;
      try {
        for (const [index, text2] of lines.entries()) {
          const ordinal = BigInt(start) + BigInt(index), factor = cycleAuthority(ordinal).factor;
          const facts = packet?.cycles[String(ordinal)];
          if (facts) this.work(facts, factor);
          else if (packet?.complete !== true) run.partial = true;
          this.award("line", {}, factor);
          this.award("character", { quantity: text2.length }, factor);
          this.award("separator", {}, factor);
          const flavor = ["Fizz", "Buzz", "FizzBuzz"].includes(text2) ? text2.toLowerCase() : "numeral";
          if (flavor !== "numeral") this.award(flavor, {}, factor);
          for (const id of ["digitSum", "zeroes", "palindrome", "identical", "powerTen"]) this.award(id, { ordinal }, factor);
          if (!run.bingo.includes(flavor)) run.bingo.push(flavor);
          if (run.bingo.length === 4) {
            run.bingo = [];
            this.count("bingo");
          }
          const discovery = byOrdinal.get(String(ordinal));
          if (discovery && !unavailable) {
            const c = discovery.companion, count = BigInt(run.identities[c.id] || "0") + 1n;
            run.identities[c.id] = String(count);
            this.award("appointment", { rarity: c.rarity, paired: c.kind === "pair" ? 1 : 0, loyalty: count % BigInt(scoringPolicy.loyaltyEvery) === 0n ? 1 : 0, first: count === 1n ? 1 : 0 }, factor);
            this.award("entrance", { rarity: c.rarity });
            this.count("appointments");
            if (!run.rarities.includes(c.rarity)) {
              run.rarities.push(c.rarity);
              this.count("rarities");
            }
            if (c.rarity === "Legendary") this.count("legendary");
            if (c.rarity === "Mythic") this.count("mythic");
          }
          this.count("lines");
          if (factor > 1) this.count("boosted");
          if (ordinal % BigInt(scoringPolicy.reorganizationEvery) === 0n) run.warrants = String(BigInt(run.warrants) + 1n);
          if (/^10+$/.test(String(ordinal))) {
            this.award("magnitude", { threshold: ordinal });
            this.count("magnitude");
          }
          if (BigInt(run.pendingResume) > 0n) {
            this.award("moveResume", { quantity: run.pendingResume });
            run.pendingResume = "0";
          }
          if (packet && String(ordinal) === packet.end) this.work(packet.closing, 1);
          if (run === this.active) this.pendingWork.settle(String(ordinal));
        }
        run.verification = verification.snapshot();
        run.updatedAt = this.clock();
        if (unavailable) run.partial = true;
      } finally {
        this.adjudicating = void 0;
      }
      this.publish();
    }
    award(id, facts = {}, factor = 1) {
      const r = this.adjudicating || this.active, rule = ruleById.get(id);
      if (!r || !rule) return;
      const quantity = BigInt(facts.quantity ?? 1);
      if (quantity < 0n) throw Error("Negative award quantity");
      const multiplier = rule.scope === "flat" ? 1 : factor, points = meritPoints(id, facts, factor);
      if (points <= 0n) return;
      this.queuePoints(this.adjudicating || rule.category === "Completion dividend" || id === "raceCompletion" ? "banked" : "earned", points, r.id);
      if (rule.category === "Completion dividend") r.dividend = String(BigInt(r.dividend) + points);
      else r.gross = String(BigInt(r.gross) + points);
      increment(r.categories, rule.category, points);
      const key4 = id + "|" + multiplier, bucket = r.buckets[key4] ??= { quantity: "0", points: "0", awards: "0" };
      increment(bucket, "quantity", quantity);
      increment(bucket, "points", points);
      increment(bucket, "awards", 1n);
      r.recent.push({ rule: id, quantity: String(quantity), factor: String(multiplier), points: String(points), at: this.clock(), detail: Object.entries(facts).filter(([key5]) => key5 !== "quantity").map(([key5, value]) => key5 + "=" + value).join("; ") });
      if (r.recent.length > scoringPolicy.recentReceipts) r.recent.splice(0, r.recent.length - scoringPolicy.recentReceipts);
    }
    count(counter, amount = 1n) {
      const r = this.adjudicating || this.active;
      increment(r.counters, counter, amount);
      for (const badge of badgeRules.filter((b) => b.counter === counter)) {
        const progress = BigInt(r.counters[counter]), tier = badge.repeat ? progress / BigInt(badge.target) : progress >= BigInt(badge.target) ? 1n : 0n, previous = BigInt(r.badges[badge.id] || "0");
        if (tier <= previous) continue;
        r.badges[badge.id] = String(tier);
        if (badge.award) this.award(badge.award, { quantity: tier - previous });
        const old = this.cabinet[badge.id];
        this.cabinet[badge.id] = { firstEarned: old?.firstEarned || this.clock(), tier: old && BigInt(old.tier) > tier ? old.tier : String(tier) };
      }
    }
    tractionTrophy(id) {
      if (this.presenting || !["frictionless-leadership", "controlled-slide", "streamlined-procedure"].includes(id)) return false;
      let fresh = false;
      if (!this.cabinet[id]) {
        this.cabinet[id] = { firstEarned: this.clock(), tier: "1" };
        fresh = true;
      }
      if (this.active && !this.active.badges[id]) {
        this.active.badges[id] = "1";
        this.active.counters[id] = "1";
        fresh = true;
      }
      if (fresh) this.publish();
      return fresh;
    }
    startCustodial(id, runId = this.runId) {
      const r = this.active;
      if (!r || r.id !== runId || !Number.isSafeInteger(id) || id <= Number(r.lastIncidents.custodial || 0)) return false;
      r.lastIncidents.custodial = String(id);
      this.custodial = { id, run: r.id, receipts: /* @__PURE__ */ new Set(), pests: /* @__PURE__ */ new Set(), counts: {} };
      this.count("custodialDrives");
      this.publish();
      return true;
    }
    /** Physical identities are consumed by the world before this accounting callback. */
    felineAward(kind, id, runId) {
      if (this.presenting || !id || id.length > 150) return false;
      const badge = { cleanup: "felineCleanup", cleanupTen: "felineCleanupTen", dismissal: "felineDismissal", chauffeur: "felineChauffeur", caddie: "felineCaddie" }[kind];
      if (!badge) return false;
      const r = this.active, key4 = (r?.id || "practice") + ":" + kind + ":" + id;
      if (this.felineClaims.has(key4)) return false;
      if (r && r.id === runId) {
        this.felineClaims.add(key4);
        if (kind === "cleanup") {
          this.count("felineCleanups");
          this.award("felineClean");
        }
        if (kind === "chauffeur") {
          this.count("felineDeliveries");
          this.award("felineDelivery");
        }
        r.badges[badge] = "1";
        r.counters[badge] = "1";
      }
      if (!this.cabinet[badge]) this.cabinet[badge] = { firstEarned: this.clock(), tier: "1" };
      this.publish();
      return true;
    }
    /** Only the authoritative intake calls this. Cabinet-only practice is intentional. */
    custodialCapture(drive, pest, species, captures, runId) {
      if (this.presenting || !Number.isSafeInteger(drive) || drive < 1 || !Number.isInteger(pest) || pest < 1 || pest > 12 || !Number.isInteger(captures) || captures < 1 || captures > 12 || !pestCatalog.some((p) => p.id === species)) return false;
      const ids = [pestBadgeId(species), ...captures >= 10 ? ["pestTen"] : []];
      let fresh = false;
      for (const id of ids) {
        if (!this.cabinet[id]) {
          this.cabinet[id] = { firstEarned: this.clock(), tier: "1" };
          fresh = true;
        }
        const r = this.active;
        if (r && r.id === runId) {
          r.badges[id] = "1";
          r.counters[id === "pestTen" ? id : "pest:" + species] = "1";
        }
      }
      this.publish();
      return fresh;
    }
    custodialAward(rule, drive, receipt, runId) {
      const r = this.active, c = this.custodial;
      if (!r || r.id !== runId || !c || c.id !== drive || c.run !== r.id || !Number.isSafeInteger(receipt) || receipt < 0 || receipt > 12) return false;
      const key4 = rule + ":" + receipt;
      if (c.receipts.has(key4) || (c.counts[rule] || 0) >= (ruleById.get(rule)?.cap || 0)) return false;
      const capture = ["custodialStandard", "custodialAgile", "custodialExpert"].includes(rule);
      if (capture && (c.pests.has(receipt) || c.pests.size >= 12) || rule === "custodialEscape" && !c.pests.has(receipt)) return false;
      c.receipts.add(key4);
      c.counts[rule] = (c.counts[rule] || 0) + 1;
      if (capture) c.pests.add(receipt);
      this.award(rule);
      this.publish();
      return true;
    }
    startIncident(kind, id, ordinal, rarity, runId = this.runId) {
      const r = this.active;
      if (!r || runId !== r.id || r.incident || BigInt(ordinal) > BigInt(r.verification.through) || !rarityTables.rarity[rarity] || BigInt(id) <= BigInt(r.lastIncidents[kind] || "0")) return false;
      if (kind === "heist" && BigInt(r.counters.heists || "0") >= BigInt(scoringPolicy.heistCaptureLimit)) return false;
      r.lastIncidents[kind] = id;
      const opening = netPoints(r);
      r.incident = { kind, id, ordinal, rarity, boost: cycleAuthority(ordinal).factor, counts: {}, opening: String(opening), budget: String(kind === "heist" ? heistFinancials(opening, 0).budget : 0), stolen: "0", recovered: "0", elapsed: 0, settled: false, recoveryBasisPoints: "10000", resumed: false };
      this.publish();
      return true;
    }
    incidentWork(id, work, runId = this.runId, actorIndex) {
      const r = this.active, i = r?.incident;
      if (!r || !i || i.id !== id || r.id !== runId) return;
      if (actorIndex !== void 0 && (i.kind !== "race" || !Number.isInteger(actorIndex) || actorIndex < 0 || actorIndex > 2)) return;
      let changed = false;
      for (const [ruleId, quantity] of Object.entries(work)) {
        const rule = ruleById.get(ruleId);
        if (!rule || !ruleId.startsWith(i.kind) || !Number.isSafeInteger(quantity) || quantity < 0) continue;
        const key4 = actorIndex === void 0 ? ruleId : ruleId + "_" + actorIndex, total = BigInt(i.counts[ruleId] || "0"), before = BigInt(i.counts[key4] || "0"), count = BigInt(Math.min(quantity, rule.cap ?? 1)), remaining = BigInt(rule.cap ?? 1) - total, delta = count - before < remaining ? count - before : remaining;
        if (delta > 0n) {
          i.counts[key4] = String(before + delta);
          i.counts[ruleId] = String(total + delta);
          this.pointActor = actorIndex;
          try {
            this.award(ruleId, { quantity: delta }, i.boost * Number(rarityTables.rarity[i.rarity]));
          } finally {
            this.pointActor = void 0;
          }
          changed = true;
        }
      }
      if (changed) this.publish();
    }
    advanceHeist(id, elapsed, resolution, runId = this.runId) {
      const r = this.active, i = r?.incident;
      if (!r || !i || i.kind !== "heist" || i.id !== id || r.id !== runId || i.settled) return;
      if (!Number.isFinite(elapsed) || elapsed < i.elapsed) return;
      const f = heistFinancials(BigInt(i.opening), elapsed, resolution === "player"), delta = f.stolen - BigInt(i.stolen);
      i.elapsed = elapsed;
      i.stolen = String(f.stolen);
      i.recoveryBasisPoints = String(f.recoveryBasisPoints);
      r.stolen = String(BigInt(r.stolen) + delta);
      this.queuePoints("stolen", delta, r.id);
      if (resolution === "player" && elapsed < scoringPolicy.chaseMs) this.queuePoints("recovered", f.recovery, r.id);
      if (resolution) {
        i.settled = true;
        if (resolution === "player" && elapsed < scoringPolicy.chaseMs) {
          i.recovered = String(f.recovery);
          r.recovered = String(BigInt(r.recovered) + f.recovery);
          this.incidentWork(id, { heistCatch: 1 }, runId);
          if (f.budget > 0n && f.stolen === 0n) this.count("untouched");
          if (f.recovery > 0n) this.count("reappropriation");
          this.count("heists");
        }
      }
      this.publish();
    }
    finishIncident(id, successful, personality2, runId = this.runId, race) {
      const r = this.active, i = r?.incident;
      if (!r || !i || i.id !== id || r.id !== runId) return;
      if (i.kind === "heist") (r.closedHeists ??= []).push(structuredClone(i));
      if (i.kind === "race" && successful) {
        this.count("races");
        if (race?.underdog) this.count("raceUnderdogs");
        if (race?.relocated) this.count("raceMoves");
      }
      if (i.kind === "flight" && successful) {
        if (personality2 && !r.pilots.includes(personality2)) {
          r.pilots.push(personality2);
          this.incidentWork(id, { flightFirstPilot: 1 }, runId);
          this.count("pilots");
        }
        this.count("flights");
      }
      const earned = Object.entries(i.counts).reduce((sum2, [rule, quantity]) => sum2 + (ruleById.has(rule) ? meritPoints(rule, { quantity }, i.boost * Number(rarityTables.rarity[i.rarity])) : 0n), 0n);
      r.incident = void 0;
      this.publish();
      return earned;
    }
    reorganized(partitions, amenity, interrupted, runId = this.runId) {
      const r = this.active;
      if (!r || r.id !== runId || BigInt(r.warrants) < 1n) return false;
      r.warrants = String(BigInt(r.warrants) - 1n);
      for (const [id, quantity] of Object.entries({ moveCharter: 1, movePack: 8, moveRoom: 8, moveUnpack: 8, moveAddress: 8, movePartition: 8, moveRoute: 56, moveAmenity: amenity ? 1 : 0, moveMinutes: 1 })) this.award(id, { quantity });
      for (const style of partitions) if (!r.partitions.includes(style)) {
        r.partitions.push(style);
        this.count("partitions");
      }
      if (interrupted) r.pendingResume = String(BigInt(r.pendingResume) + 1n);
      if (r.incident) r.incident.resumed = true;
      this.publish();
      return true;
    }
    resumedIncident(id, runId = this.runId) {
      const r = this.active, i = r?.incident;
      if (!r || !i || i.id !== id || r.id !== runId || !i.resumed) return;
      i.resumed = false;
      this.incidentWork(id, { [i.kind + "Resume"]: 1 }, runId);
      if (BigInt(r.pendingResume) > 0n) {
        this.award("moveResume", { quantity: r.pendingResume });
        r.pendingResume = "0";
      }
      this.publish();
    }
    inspect(kind, identity) {
      if (this.presenting) {
        this.forwardInspection?.(kind, identity);
        return;
      }
      const r = this.active;
      if (!r || !identity || identity.length > 200 || kind === "biography" && !r.identities[identity]) return;
      const key4 = kind + "|" + identity;
      if (r.inspections.includes(key4) || r.inspections.length >= 1e4) return;
      r.inspections.push(key4);
      this.award(kind);
      if (kind === "department" && !r.departments.includes(identity)) {
        r.departments.push(identity);
        this.count("departments");
      }
      this.publish();
    }
    fire() {
      const r = this.active;
      if (this.presenting || !r || r.status !== "active") return false;
      this.collectEquipmentFine();
      const debit = evaluate(financialRules.firingPenalty, { availablePoints: netPoints(r) });
      r.firingDebits = String(debit);
      r.counters.firings = "1";
      r.badges.fired = "1";
      this.cabinet.fired ??= { firstEarned: this.clock(), tier: "1" };
      this.queuePoints("penalty", debit, r.id);
      this.finish("failed");
      return true;
    }
    finish(status) {
      if (this.presenting) return;
      const r = this.active;
      if (!r) return;
      if (status === "completed" && (r.incident || r.verification.through !== r.verification.mandate)) throw Error("Cannot bank unfinished proceedings");
      if (r.incident?.kind === "heist") (r.closedHeists ??= []).push(structuredClone(r.incident));
      this.collectEquipmentFine();
      if (status === "completed" && BigInt(r.verification.through) > 0n) {
        r.equipmentBeforeDividend = r.equipmentDebits || "0";
        this.award("dividend", { completed: r.verification.through, netScore: netPoints(r) });
        this.count("completed");
      }
      r.incident = void 0;
      this.collectEquipmentFine();
      r.status = status;
      r.updatedAt = this.clock();
      this.verification?.close(status, this.clock());
      r.verification = this.verification.snapshot();
      r.incident = void 0;
      this.active = void 0;
      this.verification = void 0;
      this.evidence = void 0;
      this.publish();
      this.pendingWork.clear();
      this.emitPoints({ runId: r.id, kind: "pending", points: 0n });
    }
  };
  var scoreCategories = [...new Set(meritRules.map((r) => r.category))];

  // web/scoring-office-core.ts
  var OfficeScoringCore = class {
    busy = false;
    seenFlight = 0;
    seenHeist = 0;
    lastHeistTick = "";
    priorElapsed = 0;
    moveRun;
    moveHadWork = false;
    flightOwner;
    heistOwner;
    raceOwner;
    seenRace = 0;
    raceElapsed = 0;
    scoring;
    officeFlight;
    officeHeist;
    officeRace;
    officeEstate;
    constructor(scoring, officeFlight, officeHeist, officeRace, officeEstate) {
      this.scoring = scoring;
      this.officeFlight = officeFlight;
      this.officeHeist = officeHeist;
      this.officeRace = officeRace;
      this.officeEstate = officeEstate;
      this.officeFlight.subscribe(() => this.sync());
      this.officeHeist.subscribe(() => this.sync());
      this.officeRace.subscribe(() => this.sync());
      scoring.subscribe(() => this.sync());
      this.officeEstate.subscribe((event) => {
        if (event.kind === "staged") {
          this.moveRun = scoring.runId;
          this.moveHadWork = !!scoring.runId && (BigInt(scoring.through) > 0n || this.officeFlight.active || this.officeHeist.active);
        }
        if (event.kind === "committed") {
          scoring.reorganized(event.relocation.to.placements.map((p) => p.partition).filter((p) => p !== "classic"), !!event.relocation.to.amenity, this.moveHadWork, this.moveRun);
          this.moveRun = void 0;
        }
        if (event.kind === "cancelled") this.moveRun = void 0;
      });
    }
    sync() {
      if (this.busy) return;
      this.busy = true;
      try {
        const race = this.officeRace.snapshot;
        if (race && this.raceOwner?.id !== race.id) this.raceOwner = { id: race.id, run: this.scoring.runId };
        if (race) this.race(race);
        else {
          const ended = this.officeRace.records.at(-1);
          if (ended && ended.id > this.seenRace) this.race(ended.snapshot, ended.resolution);
        }
        const flight = this.officeFlight.snapshot, heist = this.officeHeist.snapshot;
        if (flight && this.flightOwner?.id !== flight.id) this.flightOwner = { id: flight.id, run: this.scoring.runId };
        if (heist && this.heistOwner?.id !== heist.id) this.heistOwner = { id: heist.id, run: this.scoring.runId };
        if (flight) this.flight(flight);
        else {
          const ended = this.officeFlight.records.at(-1);
          if (ended && ended.id > this.seenFlight) this.flight(ended.snapshot, ended.resolution);
        }
        if (heist) this.heist(heist);
        else {
          const ended = this.officeHeist.records.at(-1);
          if (ended && ended.id > this.seenHeist) this.heist(ended.snapshot, ended.resolution);
        }
      } finally {
        this.busy = false;
      }
    }
    race(s, resolution) {
      const run = this.scoring.runId, id = String(s.id);
      if (!run || this.raceOwner?.run !== run) {
        if (resolution) this.seenRace = s.id;
        return;
      }
      if (BigInt(s.plan.ordinal) > BigInt(this.scoring.through)) return;
      if (!this.scoring.incident) this.scoring.startIncident("race", id, s.plan.ordinal, s.plan.host.rarity, run);
      const finished = resolution === "finished";
      for (const work of raceWork(s, resolution)) this.scoring.incidentWork(id, work.counts, run, work.actorIndex);
      if (s.elapsed > this.raceElapsed) this.scoring.resumedIncident(id, run);
      this.raceElapsed = s.elapsed;
      if (resolution) {
        this.seenRace = s.id;
        const points = this.scoring.finishIncident(id, finished, void 0, run, raceOutcome(s));
        if (points !== void 0) this.officeRace.recordPoints(s.id, points);
        this.raceElapsed = 0;
      }
    }
    flight(s, resolution) {
      if (s.plan.source !== "encounter") {
        if (resolution) this.seenFlight = s.id;
        return;
      }
      const id = String(s.id), run = this.scoring.runId;
      if (!run || this.flightOwner?.run !== run) {
        if (resolution) this.seenFlight = s.id;
        return;
      }
      if (BigInt(s.plan.ordinal) > BigInt(this.scoring.through)) return;
      const rarity = s.plan.actors[0].rarity;
      if (!rarity) {
        this.scoring.markPartial();
        this.seenFlight = s.id;
        return;
      }
      if (!this.scoring.incident) this.scoring.startIncident("flight", id, s.plan.ordinal, rarity, run);
      const delivered = !!resolution && ["landed", "redirected", "expedited", "skipped"].includes(resolution), successful = delivered && resolution !== "skipped";
      const loops = Math.min(s.plan.loops, Math.max(0, Math.floor((s.flown - foldMs - cruiseMs) / loopMs)));
      this.scoring.incidentWork(id, { flightManifest: 1, flightCrew: s.plan.actors.length, flightFold: s.flown >= foldMs ? 1 : 0, flightDeparture: s.flown >= foldMs ? 1 : 0, flightCheckpoint: s.passed, flightLoop: loops, flightPersonality: s.flown >= foldMs ? 1 : 0, flightApproach: s.phase === "landing" ? 1 : 0, flightLanding: successful ? 1 : 0, flightFinding: delivered ? 1 : 0, flightDelivery: delivered ? 1 : 0, flightFan: delivered ? s.applied.filter((f) => f !== 0).length : 0, flightDestination: delivered && s.destination !== "memory" && s.arrival === s.destination ? 1 : 0 }, run);
      if (s.elapsed > this.priorElapsed) this.scoring.resumedIncident(id, run);
      this.priorElapsed = s.elapsed;
      if (resolution) {
        this.seenFlight = s.id;
        this.scoring.finishIncident(id, successful, s.plan.tactic, run);
        this.priorElapsed = 0;
      }
    }
    heist(s, resolution) {
      if (s.plan.source !== "encounter") {
        if (resolution) this.seenHeist = s.id;
        return;
      }
      const id = String(s.id), run = this.scoring.runId;
      if (!run || this.heistOwner?.run !== run) {
        if (resolution) this.seenHeist = s.id;
        return;
      }
      if (BigInt(s.plan.ordinal) > BigInt(this.scoring.through)) return;
      const rarity = s.plan.actors[0].rarity;
      if (!rarity) {
        this.scoring.markPartial();
        this.seenHeist = s.id;
        return;
      }
      if (!this.scoring.incident) this.scoring.startIncident("heist", id, s.plan.ordinal, rarity, run);
      this.scoring.incidentWork(id, { heistCase: 1, heistSuspect: s.plan.actors.length, heistTactic: 1, heistFootprints: s.footprints ? 1 : 0, heistAlibi: s.alibis.length }, run);
      const outcome = s.resolution || resolution, player = outcome === "intercepted" || outcome === "biscuit";
      const tick = run + "|" + id + "|" + Math.floor(s.chaseElapsed / heistDebitIntervalMs) + "|" + outcome;
      if (tick !== this.lastHeistTick) {
        this.lastHeistTick = tick;
        this.scoring.advanceHeist(id, s.chaseElapsed, player ? "player" : outcome === "automatic" ? "automatic" : resolution ? "cancelled" : void 0, run);
      }
      if (s.elapsed > this.priorElapsed) this.scoring.resumedIncident(id, run);
      this.priorElapsed = s.elapsed;
      if (resolution) {
        const closed = player || resolution === "automatic";
        this.scoring.incidentWork(id, { heistReturn: closed ? 1 : 0, heistReport: closed ? 1 : 0 }, run);
        this.seenHeist = s.id;
        this.scoring.finishIncident(id, closed, void 0, run);
        this.priorElapsed = 0;
      }
    }
  };

  // web/office-incident-model.ts
  function flightInterval(mandate, sequence) {
    let hash3 = 2166136261;
    for (const c of `paper-airways-v2|${mandate}|${sequence}`) hash3 = Math.imul(hash3 ^ c.charCodeAt(0), 16777619) >>> 0;
    return BigInt(60 + 10 * (hash3 % 5));
  }
  var OfficeIncidentCoordinator = class {
    designEditing = false;
    serial = 0;
    owner;
    listeners = /* @__PURE__ */ new Set();
    endings = /* @__PURE__ */ new Map();
    heistCaptures = 0;
    capturedLease;
    flights = 0n;
    last = 0n;
    mandate = "15";
    nextFlight = 30n;
    flightsAvailable = false;
    raceWaiting = false;
    raceYielded = false;
    requestRace() {
      this.raceWaiting = true;
    }
    cancelRace() {
      this.raceWaiting = false;
      this.raceYielded = false;
    }
    get active() {
      return !!this.owner;
    }
    get kind() {
      return this.owner?.kind;
    }
    get heistsRetired() {
      return this.heistCaptures >= scoringPolicy.heistCaptureLimit;
    }
    captureHeist(lease) {
      if (this.owner?.kind !== "heist" || this.owner.id !== lease || this.capturedLease === lease) return false;
      this.capturedLease = lease;
      this.heistCaptures++;
      return true;
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    notify() {
      for (const listener of this.listeners) listener();
    }
    register(kind, end) {
      this.endings.set(kind, end);
    }
    acquire(kind) {
      if (this.owner || this.designEditing) return;
      const id = ++this.serial;
      this.owner = { kind, id };
      this.notify();
      return id;
    }
    release(kind, id) {
      if (this.owner?.id !== id || this.owner.kind !== kind) return false;
      this.owner = void 0;
      this.notify();
      return true;
    }
    finish(reason = "cancelled") {
      if (this.owner) this.endings.get(this.owner.kind)?.(reason);
    }
    begin(mandate = "15") {
      this.finish();
      this.cancelRace();
      this.heistCaptures = 0;
      this.capturedLease = void 0;
      this.flights = 0n;
      this.last = 0n;
      this.mandate = mandate;
      this.nextFlight = 30n;
      this.flightsAvailable = false;
    }
    admits(kind, ordinal) {
      if (ordinal.trim() !== ordinal || !/^[1-9][0-9]*$/.test(ordinal) || this.active || this.designEditing) return false;
      const n = BigInt(ordinal);
      if (n - this.last < 30n) return false;
      if (kind === "race") return this.raceWaiting && (this.raceYielded || !this.flightsAvailable || n < this.nextFlight);
      if (this.raceWaiting && this.raceYielded) return false;
      return kind === "flight" ? ordinal.endsWith("0") && n >= this.nextFlight : !this.heistsRetired && (!this.flightsAvailable || n < this.nextFlight);
    }
    record(kind, ordinal) {
      this.last = BigInt(ordinal);
      if (kind === "race") this.cancelRace();
      else {
        if (this.raceWaiting) this.raceYielded = true;
        if (kind === "flight") {
          this.flights++;
          this.nextFlight = this.last + flightInterval(this.mandate, this.flights);
        }
      }
    }
  };

  // web/office-race-config.ts
  var raceStyle = { chairColors: ["#bd3654", "#216d8a", "#78603c"], gold: "#efbc42", seatHeight: 0.55, actorHeight: 1.7, actorSize: 1.75, laneOffset: 1.45, bob: 0.045, lean: 0.11, cameraRadius: 9, cameraBeta: 0.74, cameraAlpha: -Math.PI / 2.6 };

  // web/office-actor-paths.ts
  var cache = /* @__PURE__ */ new Map();
  function paths(key4, build) {
    let value = cache.get(key4);
    if (!value) {
      value = build();
      cache.set(key4, value);
      while (cache.size > 12) cache.delete(cache.keys().next().value);
    }
    return value;
  }
  function heistGround(s, layout) {
    const book = addresses(layout), key4 = layoutToken(layout) + "|heist|" + s.plan.key;
    const path = paths(key4, () => {
      const planner = routes(layout);
      return s.plan.rooms.slice(0, 3).map((room, i) => planner.route({ room, station: "desk" }, { room: s.plan.rooms[i + 1], station: "desk" }));
    })[s.leg];
    const actor = s.plan.actors[s.holder], t = actor.tactic === "snail" ? s.legProgress ** 3 : s.legProgress;
    const start = book.resolve({ room: s.plan.rooms[s.leg], station: "desk" }), end = book.resolve({ room: s.plan.rooms[s.leg + 1], station: "desk" });
    const carrier = actor.tactic === "ghost" ? { x: start.x + (end.x - start.x) * t, y: 0, z: start.z + (end.z - start.z) * t } : pointAlong(path, t);
    return { carrier, path, progress: t, positions: s.plan.actors.map((_, i) => i === s.holder ? carrier : book.local(s.plan.rooms[Math.min(3, s.leg + 1)], { x: i === 0 ? -1.5 : 1.5, y: 0, z: -1.6 })) };
  }
  function raceGround(s, layout) {
    const key4 = layoutToken(layout) + "|race|" + s.route + "|" + s.supported;
    const all = paths(key4, () => {
      const planner = routes(layout), rooms2 = ["personnel", "procurement", "notary", "publication"];
      return Array.from({ length: 3 }, (_, i) => rooms2.slice(1).map((to, leg) => leg === 1 && i === s.supported && s.route === "smooth" ? [...planner.route({ room: rooms2[leg], station: "entrance" }, { room: "premises", station: "entrance" }), ...planner.route({ room: "premises", station: "entrance" }, { room: to, station: "entrance" })] : planner.route({ room: rooms2[leg], station: "entrance" }, { room: to, station: "entrance" }))).flat();
    });
    return s.racers.map((r, i) => {
      const path = all[i * 3 + r.leg], p = pointAlong(path, r.progress), ahead = pointAlong(path, Math.min(1, r.progress + 0.01)), offset = (i - (s.racers.length - 1) / 2) * raceStyle.laneOffset;
      return { x: p.x + offset * 0.82, z: p.z + offset * 0.57, y: 0, yaw: Math.atan2(ahead.x - p.x, ahead.z - p.z) + (r.personality === "crab" ? Math.PI / 2 : 0) };
    });
  }
  function incidentGroundActors(layout, heist, race) {
    const result = [];
    if (heist && !heist.returning) {
      const g = heistGround(heist, layout);
      result.push({ key: `heist:${heist.id}:${heist.leg}:${heist.holder}`, x: g.carrier.x, z: g.carrier.z, radius: 0.23, kind: "shoe", name: heist.plan.actors[heist.holder].name });
    }
    if (race) {
      const g = raceGround(race, layout);
      for (const [i, r] of race.racers.entries()) if (r.stage === "rolling" && !r.finished) result.push({ key: `race:${race.id}:${i}:${r.leg}`, x: g[i].x, z: g[i].z, radius: 0.4, kind: "chair", name: r.actor.name });
    }
    return result;
  }

  // web/office-heist-model.ts
  var heistChaseMs = scoringPolicy.chaseMs;
  var heistReturnMs = 3e3;
  var destinations = ["reception", "personnel", "procurement", "premises", "memory", "publication", "executive"];
  function heistEligible(ordinal) {
    return /^[1-9][0-9]+$/.test(ordinal) && ordinal === Array.from(ordinal).reverse().join("");
  }
  function heistTactic(emoji) {
    return emoji.includes("\u{1F40C}") ? "snail" : emoji.includes("\u{1F47B}") ? "ghost" : emoji.includes("\u{1F419}") ? "octopus" : "runner";
  }
  function seed(text2) {
    let value = 2166136261;
    for (const character of text2) value = Math.imul(value ^ character.charCodeAt(0), 16777619) >>> 0;
    return value;
  }
  function planHeist(mandate, ordinal, authority, companions, source = "encounter") {
    if (!/^[1-9][0-9]*$/.test(mandate) || !heistEligible(ordinal) || !authority || companions.length < 1) throw new Error("The heist requires a positive mandate, a multi-digit palindrome and a named accomplice.");
    const unique = [...new Map(companions.map((c) => [c.id, c])).values()].slice(0, 3);
    if (unique.some((c) => !c.id || !c.name || !c.emoji)) throw new Error("Anonymous suspects must first report to Personnel.");
    const actors = Object.freeze(unique.map((c) => Object.freeze({ ...c, tactic: heistTactic(c.emoji) })));
    const key4 = ["stamp-heist-v1", source, mandate, ordinal, authority, ...actors.map((a) => a.id)].join("|");
    let random2 = seed(key4);
    const pool = [...destinations];
    for (let i = pool.length - 1; i > 0; i--) {
      random2 = Math.imul(random2, 1664525) + 1013904223 >>> 0;
      const j = random2 % (i + 1);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return Object.freeze({ key: key4, ordinal, mandate, source, actors, rooms: Object.freeze(["notary", ...pool.slice(0, 3)]) });
  }
  function heistFinding(resolution) {
    return {
      intercepted: "Stamp recovered. The suspect claims this was a cross-departmental delivery.",
      biscuit: "Amnesty accepted. One biscuit has outperformed the entire security budget.",
      automatic: "The accomplices returned the stamp after discovering that stolen approval still requires approval.",
      skipped: "The chase was waived. The stamp returned through an undisclosed administrative shortcut.",
      cancelled: "The chase was adjourned and the stamp returned. No numerical work was repeated.",
      disabled: "Companion mischief is disabled. The stamp has reluctantly resumed its ordinary employment."
    }[resolution];
  }
  function heistAntic(actor) {
    return {
      snail: "An extremely slow getaway. Security has requested a slower pursuit.",
      ghost: "The ghost uses the wall. Its pursuing paperwork must use the door.",
      octopus: "Eight apparent stamps. Seven are unauthorized impressions of confidence.",
      runner: "The suspect is carrying approval without permission to carry approval."
    }[actor.tactic];
  }
  var HeistCoordinator = class {
    traction;
    layout;
    motionDebt = 0;
    stumbleMs = 0;
    stumbles = 0;
    heading;
    bindTraction(surface, layout) {
      this.traction = surface;
      this.layout = layout;
    }
    lease;
    gate;
    constructor(gate) {
      this.gate = gate;
      gate?.register("heist", (reason) => this.finish(reason));
    }
    serial = 0;
    pending;
    last;
    allowed = false;
    listeners = /* @__PURE__ */ new Set();
    records = [];
    get active() {
      return !!this.pending;
    }
    get snapshot() {
      const p = this.pending;
      if (!p) return;
      const elapsed = p.returnFrom ?? Math.min(p.elapsed, heistChaseMs), chase = Math.max(0, elapsed - this.motionDebt), leg = Math.min(2, Math.floor(chase / 5e3));
      return Object.freeze({ ...p, chaseElapsed: elapsed, alibis: Object.freeze([...p.alibis]), leg, holder: leg % p.plan.actors.length, legProgress: Math.min(1, (chase - leg * 5e3) / 5e3), returning: p.elapsed >= heistChaseMs, returnProgress: Math.max(0, (p.elapsed - heistChaseMs) / heistReturnMs) });
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    notify() {
      for (const listener of this.listeners) listener();
    }
    start(plan) {
      if (this.active || plan.source === "encounter" && this.gate?.heistsRetired) return false;
      if (this.gate) {
        this.lease = this.gate.acquire("heist");
        if (this.lease === void 0) return false;
      }
      this.motionDebt = 0;
      this.stumbleMs = 0;
      this.stumbles = 0;
      this.heading = void 0;
      this.pending = { id: ++this.serial, plan, elapsed: 0, footprints: false, alibis: [], announcement: plan.actors[0].name + " has stolen the approval stamp." };
      this.last = void 0;
      this.allowed = false;
      this.notify();
      return true;
    }
    advance(now, allow, id = this.pending?.id) {
      const p = this.pending;
      if (!p || id !== p.id) return;
      if (!Number.isFinite(now)) throw new Error("A pursuit requires a finite clock.");
      const delta = this.last === void 0 || !this.allowed || !allow ? 0 : Math.max(0, now - this.last);
      this.last = Math.max(this.last ?? now, now);
      this.allowed = allow;
      if (!allow) return;
      const before = this.snapshot;
      if (delta && !before.returning && this.traction && this.layout) {
        const ground = heistGround(before, this.layout()), ahead = heistGround({ ...before, legProgress: Math.min(1, before.legProgress + 0.01) }, this.layout()).carrier;
        if (Math.hypot(ahead.x - ground.carrier.x, ahead.z - ground.carrier.z) > 1e-4) {
          const heading = Math.atan2(ahead.x - ground.carrier.x, ahead.z - ground.carrier.z), turn = this.heading === void 0 ? 0 : Math.abs(Math.atan2(Math.sin(heading - this.heading), Math.cos(heading - this.heading)));
          this.heading = heading;
          if (turn > 0.45 && this.stumbles < 2 && this.traction.strength(ground.carrier) > 0.15 && before.plan.actors[before.holder].tactic !== "ghost") {
            this.stumbles++;
            this.stumbleMs = 400;
            this.traction.cue("shoe-skid", 800);
          }
        }
        const held = Math.min(delta, this.stumbleMs);
        this.motionDebt += held;
        this.stumbleMs -= held;
      }
      p.elapsed = Math.min(heistChaseMs + heistReturnMs, p.elapsed + delta);
      if (p.elapsed >= heistChaseMs && !p.resolution) {
        p.resolution = "automatic";
        p.returnFrom = heistChaseMs;
        p.announcement = heistFinding("automatic");
      } else if (!this.snapshot.returning && before.holder !== this.snapshot.holder) p.announcement = p.plan.actors[this.snapshot.holder].name + " now holds the stamp. " + heistAntic(p.plan.actors[this.snapshot.holder]);
      if (p.elapsed >= heistChaseMs + heistReturnMs) {
        this.finish(p.resolution || "automatic");
        return;
      }
      if (delta) this.notify();
    }
    intercept(index, id = this.pending?.id) {
      const s = this.snapshot;
      if (!s || s.id !== id || s.returning || !Number.isInteger(index) || !s.plan.actors[index]) return false;
      if (index !== s.holder) {
        if (!this.pending.alibis.includes(index)) this.pending.alibis.push(index);
        this.pending.announcement = s.plan.actors[index].name + " objects: \u201CI was attending a meeting about my whereabouts.\u201D";
        this.notify();
        return false;
      }
      this.recover("intercepted");
      return true;
    }
    follow() {
      const s = this.snapshot;
      if (!s || s.returning) return;
      this.pending.footprints = true;
      this.pending.announcement = "Footprints lead from " + s.plan.rooms[s.leg] + " toward " + s.plan.rooms[s.leg + 1] + ". The trail has not applied for confidentiality.";
      this.notify();
    }
    recover(resolution) {
      const p = this.pending;
      if (!p || p.resolution) return;
      p.resolution = resolution;
      p.returnFrom = p.elapsed;
      p.elapsed = heistChaseMs;
      p.announcement = heistFinding(resolution);
      if (p.plan.source === "encounter" && this.lease !== void 0 && this.gate?.captureHeist(this.lease) && this.gate.heistsRetired) p.announcement += " Cease and De-stamp: ten captures. No more stamp heists this run.";
      this.last = void 0;
      this.allowed = false;
      this.notify();
    }
    finish(resolution = "skipped") {
      const p = this.pending;
      if (!p) return;
      this.records.push(Object.freeze({ id: p.id, plan: p.plan, resolution, finding: heistFinding(resolution), snapshot: this.snapshot }));
      if (this.records.length > 10) this.records.shift();
      this.pending = void 0;
      this.last = void 0;
      this.allowed = false;
      if (this.lease !== void 0) this.gate?.release("heist", this.lease);
      this.lease = void 0;
      this.notify();
    }
  };

  // web/office-relocation-model.ts
  var relocationDuration = 12500;
  var relocationPhase = (p) => p < 0.15 ? "packing" : p < 0.72 ? "moving" : p < 0.86 ? "unpacking" : "returning";
  function sealEstate(layout) {
    validateEstate(layout);
    const frozen = Object.isFrozen(layout) && Object.isFrozen(layout.bounds) && Object.isFrozen(layout.placements) && layout.placements.every((p) => Object.isFrozen(p) && Object.isFrozen(p.position)) && (!layout.amenity || Object.isFrozen(layout.amenity) && Object.isFrozen(layout.amenity.position));
    if (frozen) return layout;
    return Object.freeze({ ...layout, bounds: Object.freeze({ ...layout.bounds }), placements: Object.freeze(layout.placements.map((p) => Object.freeze({ ...p, position: Object.freeze({ ...p.position }) }))), amenity: layout.amenity ? Object.freeze({ ...layout.amenity, position: Object.freeze({ ...layout.amenity.position }) }) : void 0 });
  }
  var RelocationCoordinator = class {
    value;
    authority;
    listeners = /* @__PURE__ */ new Set();
    pending;
    serial = 0;
    last;
    allowed = false;
    constructor(initial = foundingEstate, authority = nextEstate) {
      this.value = sealEstate(initial);
      this.authority = authority;
    }
    get current() {
      return this.value;
    }
    /** Restore a validated shared-session charter before production starts. */
    restore(layout) {
      if (this.pending) throw Error("A moving estate cannot be replaced.");
      this.value = sealEstate(layout);
    }
    get moving() {
      return !!this.pending;
    }
    get relocation() {
      const p = this.pending;
      if (!p) return;
      const progress = p.elapsed / relocationDuration;
      return Object.freeze({ id: p.id, from: p.from, to: p.to, progress, phase: relocationPhase(progress) });
    }
    get displayed() {
      const p = this.relocation;
      return p && p.progress >= 0.72 ? p.to : this.value;
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    notify(kind, relocation) {
      for (const listener of this.listeners) listener({ kind, relocation });
    }
    request() {
      if (this.pending) return this.pending.to;
      const candidate = sealEstate(this.authority(this.value));
      if (candidate.edition !== this.value.edition + 1 || candidate.rows === this.value.rows || candidate.seed !== this.value.seed) throw new Error("Facilities must alternate estates and advance exactly one edition.");
      for (const room of this.value.placements) {
        const moved = candidate.placements.find((p) => p.room === room.room);
        if (distance(room.position, moved.position) < 0.5) throw new Error("Every department must experience an actual relocation.");
      }
      this.pending = { id: ++this.serial, from: this.value, to: candidate, elapsed: 0 };
      this.last = void 0;
      this.allowed = false;
      this.notify("staged", this.relocation);
      return candidate;
    }
    advance(now, allow, id = this.pending?.id) {
      if (!this.pending || id !== this.pending.id) return;
      if (!Number.isFinite(now)) throw new Error("A relocation requires a finite clock.");
      const delta = this.last === void 0 || !this.allowed ? 0 : Math.max(0, now - this.last);
      this.last = now;
      this.allowed = allow;
      if (!allow) return;
      this.pending.elapsed = Math.min(relocationDuration, this.pending.elapsed + delta);
      if (this.pending.elapsed >= relocationDuration) {
        this.finish();
        return;
      }
      if (delta) this.notify("progress", this.relocation);
    }
    finish() {
      const p = this.relocation;
      if (!p) return false;
      this.value = p.to;
      this.pending = void 0;
      this.last = void 0;
      this.allowed = false;
      this.notify("committed", Object.freeze({ ...p, progress: 1, phase: "returning" }));
      return true;
    }
    cancel() {
      const p = this.relocation;
      if (!p) return false;
      this.pending = void 0;
      this.last = void 0;
      this.allowed = false;
      this.notify("cancelled", p);
      return true;
    }
    /** Immediate application is useful to read a saved or reduced-motion charter. */
    reorganize() {
      const target = this.request();
      this.finish();
      return target;
    }
  };

  // web/office-supervision-model.ts
  function observationEnvelope(packet, start, count) {
    const first = BigInt(start), last = first + BigInt(Math.max(0, count)) - 1n;
    const result = { prefix: [], groups: /* @__PURE__ */ new Map(), suffix: [], omitted: packet.omitted, cache: packet.cache, recorded: packet.recorded };
    let entered = false;
    for (const event of packet.events) {
      if (packet.cache === "HIT" && !["REQUEST", "COMPLETE", "FAILED"].includes(event.kind) && !event.kind.startsWith("CACHE_") && !event.kind.startsWith("PRECEDENT_")) continue;
      const ordinal = event.ordinal === null ? void 0 : BigInt(event.ordinal);
      if (count > 0 && ordinal !== void 0 && ordinal >= first && ordinal <= last) {
        entered = true;
        const group = result.groups.get(event.ordinal) || [];
        group.push(event);
        result.groups.set(event.ordinal, group);
      } else if (!entered) result.prefix.push(event);
      else result.suffix.push(event);
    }
    if (packet.precedent && !packet.events.some((e) => e.kind.startsWith("PRECEDENT_"))) {
      result.prefix.push(...packet.precedent.steps.map((e) => ({ ordinal: null, kind: "PRECEDENT_" + e.state, office: e.office, finding: e.finding, document: e.document })));
    }
    return result;
  }
  var personnelOffices = ["Headcount Planning", "Recruitment", "Identity Office", "Offer Authority", "Induction", "Probation Review", "Independent Audit"];
  function identifyAction(event, previous) {
    const kind = event.kind, office = event.office;
    if (kind.startsWith("HR_")) return { action: "recruit", room: "personnel", anchor: "personnel" };
    if (kind.startsWith("CACHE_") || kind.startsWith("PRECEDENT_")) return { action: "memory", room: "memory", anchor: "memory" };
    if (kind === "CONTINUATION" || kind === "EXTENDED_CONTINUATION") return { action: "boundary", room: "reception", anchor: "boundary" };
    if (kind.startsWith("PREMISES_")) {
      const action = kind === "PREMISES_RELEASE" ? "release" : kind === "PREMISES_DISCOVERY" ? "survey" : kind === "PREMISES_CERTIFICATE" ? "lease" : office.includes("Allocation") ? "allocate" : office.includes("Eviction") ? "evict" : office.includes("Lease") || office.includes("Auditor") ? "lease" : "survey";
      return { action, room: "premises", anchor: "property" };
    }
    const procurement = { REQUISITION: "requisition", DELIVERY: "deliver", GLYPH_ACCEPTED: "glyph", GLYPH_ASSEMBLED: "assemble" };
    if (procurement[kind]) return { action: procurement[kind], room: "procurement", anchor: "glyph" };
    if (kind === "NOTARY" || kind === "EXTENDED_NOTARY") return { action: "notarize", room: "notary", anchor: "notary" };
    if (kind === "PUBLICATION") return { action: "print", room: "publication", anchor: "printer" };
    if (kind === "DISCLOSE_OBSERVED") return event.office.startsWith("Retained") ? { action: "memory", room: "memory", anchor: "memory" } : { action: "paper", room: "publication", anchor: "ledger" };
    if (kind === "AUDIT_APPEND") return { action: "audit", room: "publication", anchor: "ledger" };
    if (kind === "QUEUE_ENQUEUED") return { action: "queue", room: "publication", anchor: "queue" };
    if (kind === "TRANSACTION_COMMIT") return { action: "commit", room: "publication", anchor: "ledger" };
    if (kind === "TRANSACTION_CLEANUP") return { action: "cleanup", room: previous?.shot.room || "reception", anchor: previous?.shot.anchor || "desk" };
    if (kind.includes("SUCCESSION")) return { action: "succession", room: "reception", anchor: "boundary" };
    if (kind === "CLASSIFICATION" || kind === "EXTENDED_CLASSIFICATION") return { action: "classify", room: "reception", anchor: "desk" };
    if (kind === "ASSEMBLY") return { action: "wire", room: "reception", anchor: "desk" };
    if (kind === "FRAGMENT" || kind === "VISITOR") return { action: kind === "FRAGMENT" ? "fragment" : "classify", room: previous?.shot.room === "procurement" ? "procurement" : "reception", anchor: previous?.shot.room === "procurement" ? "glyph" : "desk" };
    return { action: kind === "NUMERAL" ? "fragment" : "paper", room: "reception", anchor: "desk" };
  }
  function shotFor(room, anchor, hrIndex = -1, layout = foundingEstate) {
    const book = addresses(layout), placement = book.placement(room), target = book.resolve({ room, station: anchor });
    const historicNorth = layout.edition === 0 && placement.position.z > 0;
    const alpha = (historicNorth ? Math.PI / 2 : -Math.PI / 2 + placement.yaw) + (anchor === "glyph" ? 0.22 : anchor === "notary" ? -0.22 : anchor === "queue" ? -0.14 : anchor === "personnel" ? hrIndex % 2 === 0 ? -0.12 : 0.12 : 0.1);
    return { room, anchor, target, alpha, beta: layout.edition > 0 || historicNorth ? 0.7 : anchor === "property" ? 0.85 : 0.93, radius: anchor === "glyph" ? 3.8 : anchor === "printer" ? 3.7 : anchor === "ledger" ? 3.9 : anchor === "boundary" ? 5.5 : 4.6 };
  }
  var substantial = /* @__PURE__ */ new Set(["recruit", "survey", "evict", "lease", "glyph", "assemble", "notarize", "print", "audit", "queue", "commit", "memory"]);
  function duration(action, kind) {
    if (kind === "PREMISES_DISCOVERY") return [1400, 800];
    if (action === "print") return [1250, 850];
    if (action === "notarize") return [1e3, 650];
    if (action === "glyph") return [800, 550];
    if (action === "recruit") return [850, 600];
    return substantial.has(action) ? [750, 550] : [420, 360];
  }
  function planOfficeSteps(events, context, ensureDisclosure = false) {
    const result = [], glyphs = [], hrStates = Array(7).fill(void 0);
    let previous = context.previous, tenantCode;
    for (const [index, event] of events.entries()) {
      const match = event.kind === "GLYPH_ACCEPTED" ? event.finding.match(/Accepted (FizzBuzz|Fizz|Buzz) position (\d+): character (\S), SKU ([^,]+)/) : null;
      if (match && glyphs.length < 8) glyphs.push({ product: match[1], position: Number(match[2]), character: match[3], sku: match[4] });
      const { action, room, anchor } = identifyAction(event, previous), hrIndex = personnelOffices.indexOf(event.office), shot = shotFor(room, anchor, hrIndex);
      const status = event.kind.slice(3);
      if (event.kind.startsWith("HR_") && hrIndex >= 0 && ["APPROVED", "REJECTED", "NOT_REACHED"].includes(status)) hrStates[hrIndex] = status;
      if (event.kind === "PREMISES_DISCOVERY") tenantCode = event.finding.match(/U\+[A-Fa-f0-9]{4,6}/)?.[0];
      const same = previous?.shot.room === room && previous.shot.anchor === anchor && (action !== "recruit" || previous.hrIndex === hrIndex);
      const distance6 = previous ? Math.hypot(previous.shot.target.x - shot.target.x, previous.shot.target.z - shot.target.z) : 0;
      const arriveMs = same ? 0 : previous?.shot.room === room ? 620 : 1350 + Math.round(distance6 * 15);
      const [workMs, holdMs] = duration(action, event.kind);
      const step = { id: context.id + ":" + index, event, source: context.source || "recorded", ordinal: context.ordinal || event.ordinal || "", text: context.text || "", action, shot, hasFile: context.hasFile ?? !!context.ordinal, publication: event.kind === "PUBLICATION" || event.kind === "DISCLOSE_OBSERVED", arriveMs, workMs, holdMs, glyphs: [...glyphs], hrIndex, hrStates: [...hrStates], tenantCode };
      if (previous) step.origin = { room: previous.shot.room, station: previous.shot.anchor, hrIndex: previous.hrIndex };
      result.push(step);
      previous = step;
    }
    if (ensureDisclosure && !result.some((s) => s.publication)) {
      const event = { ordinal: context.ordinal || null, kind: "DISCLOSE_OBSERVED", office: "Observed Output Disclosure", finding: "Disclose the supplied text. No individual publication record accompanied this response; fresh production decisions are not inferred.", document: context.text || "" };
      result.push(...planOfficeSteps([event], { ...context, id: context.id + ":disclosure", source: "disclosure", previous }));
    }
    return result;
  }
  function planFolio(folio, id, previous) {
    const context = { id, ordinal: folio.ordinal, text: folio.text, previous, hasFile: true };
    if (folio.cache === "HIT") return planOfficeSteps([
      { ordinal: folio.ordinal, kind: "CACHE_RECEIPT", office: "Institutional Memory", finding: "The response reported a cache hit. This retained line requires no fresh hiring, glyph procurement or numerical audit transaction.", document: folio.text },
      { ordinal: folio.ordinal, kind: "DISCLOSE_OBSERVED", office: "Retained Output Disclosure", finding: "Display the retained answer. This is a new UI disclosure of an already completed result.", document: folio.text }
    ], { ...context, source: "disclosure" });
    return planOfficeSteps(folio.events, context, true);
  }
  var stepDuration = (step) => step.arriveMs + step.workMs + step.holdMs;
  var smooth = (value) => {
    const t = Math.max(0, Math.min(1, value));
    return t * t * (3 - 2 * t);
  };
  function cueAt(step, elapsed) {
    const travel = step.arriveMs ? Math.min(1, elapsed / step.arriveMs) : 1;
    const work = Math.max(0, Math.min(1, (elapsed - step.arriveMs) / step.workMs));
    const hold = Math.max(0, Math.min(1, (elapsed - step.arriveMs - step.workMs) / step.holdMs));
    return { step, travel: smooth(travel), work: smooth(work), hold, phase: travel < 1 ? "arrival" : work < 1 ? "work" : "hold", complete: elapsed >= stepDuration(step) };
  }

  // web/office-cadence.ts
  function officeCadenceRate(value) {
    return value === "1800" ? 0.5 : value === "225" ? 2 : value === "0" ? Infinity : 1;
  }

  // web/live-office-evidence.ts
  var LiveCompanionEvidence = class {
    catalog;
    windows = /* @__PURE__ */ new Map();
    runtime;
    constructor(runtime2) {
      this.runtime = runtime2;
    }
    async load(start, lines, mandate, strategy2) {
      if (!lines.some((line) => /^(Fizz|Buzz|FizzBuzz)$/.test(line))) return [];
      this.catalog ??= this.runtime.request("/companions/catalog").then(async (r) => {
        if (!r.ok) throw Error("Companion catalog unavailable.");
        const c = await r.json();
        if (c.schema !== "slopbuzz-companions/v1" || c.tickets !== 1e9 || !Array.isArray(c.entries) || c.entries.length < 200) throw Error("Unfamiliar companion catalog.");
        return c;
      }).catch((error) => {
        this.catalog = void 0;
        throw error;
      });
      const catalog = await this.catalog, entries = new Map(catalog.entries.map((c) => [c.id, c]));
      const visible = new Map(lines.map((line, i) => [String(BigInt(start) + BigInt(i)), line]));
      const starts = new Set([...visible].filter(([, line]) => /^(Fizz|Buzz|FizzBuzz)$/.test(line)).map(([n]) => String((BigInt(n) - 1n) / 100n * 100n + 1n)));
      const result = [];
      for (const offset of starts) {
        const key4 = [mandate, strategy2, offset].join("|");
        if (!this.windows.has(key4)) this.windows.set(key4, this.runtime.request(`/companions/window?start=${offset}&count=100&strategy=${encodeURIComponent(strategy2)}&seed=${mandate}`).then(async (r) => {
          if (!r.ok) throw Error("Companion appointments unavailable.");
          const d = await r.json();
          if (d.schema !== "slopbuzz-companion-window/v2" || d.seedPolicy !== seedPolicy || d.mandateSeed !== mandate || d.catalogVersion !== catalog.version || d.strategy !== strategy2 || d.start !== offset || d.count !== 100 || !Array.isArray(d.assignments)) throw Error("Companion evidence belongs to a different charter.");
          return d.assignments;
        }).catch((error) => {
          this.windows.delete(key4);
          throw error;
        }));
        for (const assignment of await this.windows.get(key4)) {
          const companion = entries.get(assignment.companionId);
          if (companion && visible.get(assignment.ordinal) === assignment.flavor) result.push({ companion, assignment, mandate, strategy: strategy2, catalogVersion: catalog.version, seedPolicy, discoveredAt: (/* @__PURE__ */ new Date()).toISOString() });
        }
        while (this.windows.size > 12) this.windows.delete(this.windows.keys().next().value);
      }
      return result;
    }
  };

  // web/office-putting-model.ts
  var stepMs = 1e3 / 120;
  var stopSpeed = 0.035;
  var maxSpeed = 4.2;
  var finite2 = (v) => typeof v === "number" && Number.isFinite(v);
  var length = (p) => Math.hypot(p.x, p.z);
  var sub = (a, b) => ({ x: a.x - b.x, z: a.z - b.z });
  var dot = (a, b) => a.x * b.x + a.z * b.z;
  var lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t });
  var safeInteger = (n) => Number.isSafeInteger(n) && Number(n) >= 0;
  function circleTime(p, v, center, radius, maxTime) {
    const d = sub(p, center), a = dot(v, v), b = dot(d, v), c = dot(d, d) - radius * radius;
    if (c <= 0) return b < -1e-6 ? 0 : void 0;
    if (a < 1e-12 || b >= 0) return;
    const discriminant = b * b - a * c;
    if (discriminant < 0) return;
    const t = (-b - Math.sqrt(discriminant)) / a;
    return t >= 0 && t <= maxTime ? t : void 0;
  }
  function wallHit(p, v, a, b, maxTime, radius = golfRadius) {
    const edge = sub(b, a), size = length(edge), u = { x: edge.x / size, z: edge.z / size }, normal = { x: -u.z, z: u.x }, dist = dot(sub(p, a), normal), speed = dot(v, normal);
    let best;
    if (Math.abs(speed) > 1e-10) for (const side of [-1, 1]) {
      const t = (side * radius - dist) / speed;
      if (t < 0 || t > maxTime || speed * side >= 0) continue;
      const q = { x: p.x + v.x * t, z: p.z + v.z * t }, along = dot(sub(q, a), u);
      if (along >= 0 && along <= size) best = { t, normal: { x: normal.x * side, z: normal.z * side } };
    }
    for (const point of [a, b]) {
      const t = circleTime(p, v, point, radius, maxTime);
      if (t === void 0 || best && t >= best.t) continue;
      const n = sub({ x: p.x + v.x * t, z: p.z + v.z * t }, point), d = length(n) || 1;
      best = { t, normal: { x: n.x / d, z: n.z / d } };
    }
    return best;
  }
  function golfContact(course, p, v, maxTime) {
    let best;
    const accept = (hit, material) => {
      if (hit && (!best || hit.t < best.t)) best = { ...hit, material };
    };
    for (const wall of course.walls) accept(wallHit(p, v, golfWorld(course, wall.a), golfWorld(course, wall.b), maxTime, golfRadius + (wall.thickness || 0.045) / 2), wall.material);
    for (const solid of course.solids) {
      if (solid.kind === "circle") {
        const center = golfWorld(course, solid), t = circleTime(p, v, center, golfRadius + solid.radius, maxTime);
        if (t !== void 0) {
          const n = sub({ x: p.x + v.x * t, z: p.z + v.z * t }, center), size = length(n) || 1;
          accept({ t, normal: { x: n.x / size, z: n.z / size } }, solid.material);
        }
      } else {
        const corners = solidCorners(solid).map((q) => golfWorld(course, q));
        for (let i = 0; i < 4; i++) accept(wallHit(p, v, corners[i], corners[(i + 1) % 4], maxTime), solid.material);
      }
    }
    return best;
  }
  var restitution = (material) => material === "rubber" ? 0.82 : material === "metal" ? 0.7 : 0.55;
  function golfMotions(before, after, oldRobot, newRobot) {
    const previous = new Map(before.map((a2) => [a2.key, a2]));
    const result = [];
    for (const actor of after) {
      const from = previous.get(actor.key);
      if (from && length(sub(actor, from)) < 6) result.push({ key: actor.key, from, to: actor, radius: actor.radius, kind: actor.kind, name: actor.name });
    }
    const a = oldRobot?.drive, b = newRobot?.drive;
    if (a && b && a.id === b.id && length(sub(b.pose, a.pose)) < 1) result.push({ key: "roomba:" + b.id, from: a.pose, to: b.pose, radius: 0.28, kind: "roomba", name: "Custodial Services", yaw: b.pose.yaw, ingest: b.phase === "driving" && b.moving && length(sub(b.pose, a.pose)) > 1e-5 });
    return result;
  }
  function geometryIdentity(layout, design) {
    return layoutToken(layout) + "|" + JSON.stringify(layout.placements.map((p) => [p.room, p.partition, (design?.[p.room].items || []).filter((i) => i.slot !== "object").map((i) => [i.id, i.x, i.z, i.rotation, footprint(i)])]));
  }
  var PuttingCoordinator = class {
    traction;
    bindTraction(surface) {
      this.traction = surface;
    }
    scoring;
    round;
    serial = 0;
    events = [];
    notice = "Three holes. Nine strokes of recommended bureaucracy.";
    bests = {};
    history = [];
    layout;
    design;
    geometry = "";
    remainder = 0;
    touching = /* @__PURE__ */ new Set();
    pendingMotions = [];
    persistent = true;
    id;
    clock;
    constructor(saved, layout = foundingEstate, design, id = () => crypto.randomUUID(), clock = () => (/* @__PURE__ */ new Date()).toISOString()) {
      this.layout = layout;
      this.design = design;
      this.id = id;
      this.clock = clock;
      this.geometry = geometryIdentity(layout, design);
      try {
        const s = saved;
        if (s?.version !== 1) return;
        if (safeInteger(s.serial)) this.serial = s.serial;
        if (s.bests && typeof s.bests === "object") this.bests = Object.fromEntries(Object.entries(s.bests).filter(([k, v]) => k.length < 500 && safeInteger(v)).slice(-60));
        if (Array.isArray(s.history)) this.history = s.history.filter((h) => h && typeof h.id === "string" && Array.isArray(h.results) && h.results.length <= 3).slice(-12);
        const r = s.round;
        if (!r || typeof r.id !== "string" || r.id.length > 100 || !safeInteger(r.hole) || r.hole > 2 || !safeInteger(r.strokes) || !Array.isArray(r.results) || r.results.length > 3 || !r.results.every((v) => safeInteger(v.hole) && v.hole < 3 && safeInteger(v.strokes)) || !["active", "suspended", "completed", "lost", "abandoned"].includes(r.status) || ![r.ball?.x, r.ball?.z, r.ball?.vx, r.ball?.vz, r.safe?.x, r.safe?.z].every(finite2)) return;
        const course = makeGolfCourse(r.hole, layout, design);
        if (!course) return;
        this.round = structuredClone(r);
        this.round.owner = void 0;
        this.round.course = course;
        this.round.scoreRun = void 0;
        if (["active", "suspended"].includes(r.status)) {
          this.round.status = "suspended";
          this.round.notice = "Saved round. Resume putting when ready.";
          if (!golfInside(course, r.ball) || !golfClear(course, r.ball)) {
            this.resetHole(true);
            this.round.status = "suspended";
          }
        }
        if (r.course.key !== course.key && r.ball.state !== "holed" && ["active", "suspended"].includes(r.status)) {
          this.resetHole(true);
          this.round.status = "suspended";
        }
        this.round.ball.revision++;
        this.round.ball.motionMs = finite2(r.ball.motionMs) ? r.ball.motionMs : 0;
        if (this.round.ball.state === "holed" && this.round.status === "suspended") this.round.transitionMs = finite2(r.transitionMs) ? Math.max(0, Math.min(1e3, r.transitionMs)) : 1e3;
      } catch {
        this.round = void 0;
      }
    }
    get snapshot() {
      return structuredClone({ version: 1, round: this.round, serial: this.serial, events: this.events, notice: this.notice, bests: this.bests, history: this.history, persistent: this.persistent });
    }
    get active() {
      return this.round?.status === "active";
    }
    get revision() {
      return this.serial + ":" + this.round?.ball.revision + ":" + this.round?.status;
    }
    saved() {
      return this.snapshot;
    }
    bindScoring(port) {
      this.scoring = port;
    }
    cancelCharge() {
      if (this.round) this.round.ball.revision++;
    }
    storageAvailable(value) {
      this.persistent = value;
    }
    trophy() {
      this.emit("hole-in-none", "Trophy earned: Hole in None. Completed the course cleanup before completing the course.");
    }
    emit(cue, message) {
      this.events.push({ id: ++this.serial, cue, message });
      this.events = this.events.slice(-24);
      if (this.round) this.round.notice = message;
      this.notice = message;
    }
    archive() {
      const r = this.round;
      this.history = this.history.filter((h) => h.id !== r.id);
      this.history.push({ id: r.id, status: r.status, results: structuredClone(r.results), unfinished: r.results.some((h) => h.hole === r.hole) ? void 0 : { hole: r.hole, strokes: r.strokes }, practice: r.practice, at: this.clock() });
      this.history = this.history.slice(-12);
    }
    resetHole(changed = false) {
      const r = this.round, course = makeGolfCourse(r.hole, this.layout, this.design);
      if (!course) {
        r.status = "suspended";
        r.owner = void 0;
        r.notice = "Clear some departmental floor space to resume this hole.";
        return false;
      }
      r.course = course;
      const p = golfWorld(course, course.tee);
      r.ball = { ...p, vx: 0, vz: 0, state: "resting", revision: (r.ball?.revision || 0) + 1, motionMs: 0, external: false };
      r.safe = { ...p };
      r.strokes = 0;
      r.scoreRun = r.practice ? void 0 : this.scoring?.runId();
      r.assisted = false;
      r.prepared = false;
      r.polishedTravel = 0;
      r.catAssisted = false;
      r.lastShot = void 0;
      r.stamp = false;
      r.transitionMs = void 0;
      if (changed) {
        r.practice = true;
        r.notice = "The floor plan changed. This hole restarts without penalty; earlier holes remain recorded.";
      } else r.notice = course.hint;
      this.touching.clear();
      this.remainder = 0;
      return true;
    }
    environment(layout, design) {
      const identity = geometryIdentity(layout, design);
      if (identity === this.geometry) return;
      const old = this.layout, r = this.round, moved = layoutToken(layout) !== layoutToken(old);
      this.layout = layout;
      this.design = design;
      this.geometry = identity;
      if (!r || !["active", "suspended"].includes(r.status)) return;
      if (moved) {
        const room = r.course.room, previous = addresses(old).placement(room), next = addresses(layout).placement(room), carry = (p) => addresses(layout).local(room, { ...floorLocal(p, previous), y: 0 }), ball = carry(r.ball), safe = carry(r.safe), delta = next.yaw - previous.yaw, c = Math.cos(delta), s = Math.sin(delta), vx = r.ball.vx, vz = r.ball.vz;
        Object.assign(r.ball, ball, { vx: vx * c + vz * s, vz: -vx * s + vz * c, revision: r.ball.revision + 1 });
        r.safe = safe;
        r.course = { ...r.course, origin: { x: next.position.x, z: next.position.z }, yaw: next.yaw };
        if (r.lastShot) r.lastShot.point = carry(r.lastShot.point);
        this.touching.clear();
      }
      const candidate = makeGolfCourse(r.hole, layout, design);
      if (!candidate || candidate.key !== r.course.key || !golfClear(candidate, r.ball)) this.resetHole(true);
      else r.course = candidate;
    }
    command(action, owner) {
      if (!owner) return false;
      if (action.method === "start") {
        if (this.round && ["active", "suspended"].includes(this.round.status)) return false;
        const hole = action.practiceHole ?? 0;
        if (!Number.isInteger(hole) || hole < 0 || hole > 2) return false;
        const course = makeGolfCourse(hole, this.layout, this.design);
        if (!course) {
          this.notice = "The course needs clear floor space. Open Decorate to make room.";
          return false;
        }
        this.round = { id: this.id(), owner, status: "active", hole, strokes: 0, assisted: false, practice: action.practiceHole !== void 0, course, ball: {}, safe: { x: 0, z: 0 }, results: [], notice: "", stamp: false, startedAt: this.clock() };
        this.resetHole();
        return true;
      }
      const r = this.round;
      if (!r || action.round !== r.id) return false;
      if (action.method === "resume") {
        if (!["active", "suspended"].includes(r.status) || r.owner && r.owner !== owner) return false;
        if (!makeGolfCourse(r.hole, this.layout, this.design)) {
          r.notice = "Clear floor space before resuming.";
          return false;
        }
        r.owner = owner;
        r.status = "active";
        r.ball.revision++;
        return true;
      }
      if (action.method === "away") {
        if (r.owner !== owner) return false;
        r.owner = void 0;
        r.ball.revision++;
        return true;
      }
      if (r.owner !== owner || r.status !== "active") return false;
      switch (action.method) {
        case "putt": {
          if (r.ball.state !== "resting" || action.revision !== r.ball.revision || ![action.angle, action.power].every(finite2) || action.power <= 0 || action.power > 1 || r.strokes >= 7) return false;
          if (r.strokes === 0) r.scoreRun = r.practice ? void 0 : this.scoring?.runId();
          r.lastShot = { point: { x: r.ball.x, z: r.ball.z }, strokes: r.strokes };
          r.safe = { ...r.lastShot.point };
          r.strokes++;
          const speed = action.power * 3.7;
          Object.assign(r.ball, { vx: Math.sin(action.angle) * speed, vz: Math.cos(action.angle) * speed, state: "rolling", revision: r.ball.revision + 1, motionMs: 0, external: false });
          this.emit(action.power < 0.5 ? "putt-soft" : "putt-firm", "Stroke " + r.strokes + ". Proceedings are rolling.");
          return true;
        }
        case "retry":
          if (!r.lastShot || r.ball.state === "rolling") return false;
          r.practice = true;
          r.results = r.results.filter((h) => h.hole !== r.hole);
          r.strokes = r.lastShot.strokes;
          r.transitionMs = void 0;
          Object.assign(r.ball, r.lastShot.point, { vx: 0, vz: 0, state: "resting", revision: r.ball.revision + 1, motionMs: 0, external: false });
          r.safe = { ...r.lastShot.point };
          this.emit("ball-return", "Practice retry. The original stroke remains outside personal-best eligibility.");
          return true;
        case "pickup":
          return false;
        case "next":
          return false;
        case "abandon":
          r.status = "abandoned";
          r.owner = void 0;
          this.archive();
          return true;
      }
    }
    away(owner) {
      if (this.round?.owner && (!owner || this.round.owner === owner)) {
        this.round.owner = void 0;
        this.round.ball.revision++;
      }
    }
    suspend() {
      if (this.round?.status === "active") {
        this.away();
        this.round.status = "suspended";
        this.round.notice = "Round saved. Resume putting to continue.";
      }
    }
    nextHole() {
      const r = this.round;
      r.transitionMs = void 0;
      if (r.hole < 2) {
        r.hole++;
        this.resetHole();
        return;
      }
      r.status = "completed";
      r.owner = void 0;
      const key4 = r.results.map((h) => h.course).join("|") + "|" + (r.results.some((h) => h.assisted) ? "assisted" : "clean") + (r.results.some((h) => h.prepared) ? ":prepared" : ""), total = r.results.reduce((sum2, h) => sum2 + h.strokes, 0);
      if (!r.practice && r.results.length === 3) {
        this.bests[key4] = Math.min(this.bests[key4] ?? Infinity, total);
        this.bests = Object.fromEntries(Object.entries(this.bests).slice(-60));
      }
      this.archive();
      this.emit("golf-applause", "Round complete. " + total + " strokes.");
    }
    finishHole(pickedUp = false) {
      const r = this.round;
      if (r.results.some((h) => h.hole === r.hole)) return;
      if (r.catAssisted && r.strokes === 0) {
        this.resetHole();
        r.catAssisted = false;
        r.notice = "The cat holed an untouched ball. Free tee reset; your first stroke is still yours.";
        return;
      }
      r.strokes = Math.min(7, r.strokes);
      Object.assign(r.ball, { vx: 0, vz: 0, state: "holed", revision: r.ball.revision + 1 });
      r.transitionMs = 1e3;
      r.results.push({ hole: r.hole, strokes: r.strokes, par: r.course.par, assisted: r.assisted, prepared: r.prepared, pickedUp, course: r.course.key });
      this.emit(pickedUp ? "ball-return" : "cup-drop", pickedUp ? "7 \xB7 Consultation complete." : r.assisted ? "Holed with office assistance!" : r.strokes === 1 ? "Hole in one!" : "Holed in " + r.strokes + ".");
      const points = !r.practice && r.scoreRun ? this.scoring?.award(this.serial, r.hole, r.strokes, r.scoreRun) || 0 : 0;
      r.results.at(-1).points = points;
      if (points) r.notice += " +" + points.toLocaleString("en-US") + " Enterprise Points.";
      if (!pickedUp && r.strokes < r.course.par && (r.polishedTravel || 0) >= 0.56) this.traction?.award("streamlined-procedure");
      if (r.catAssisted && r.strokes > 0) this.scoring?.catHole?.(r.id + ":" + r.hole, r.practice ? void 0 : r.scoreRun);
      r.catAssisted = false;
    }
    swallow() {
      const r = this.round;
      r.ball.state = "swallowed";
      r.ball.vx = r.ball.vz = 0;
      r.ball.revision++;
      r.status = "lost";
      r.owner = void 0;
      r.loss = { id: r.id, fine: 500 };
      this.archive();
      this.emit("roomba-ball-ingestion", "Ball collected by Custodial Services. Round terminated. Roomba equipment-loss fine: 500 points.");
    }
    drop(technical = false) {
      const r = this.round, b = r.ball;
      if (!technical && !b.external) r.strokes = Math.min(7, r.strokes + 1);
      Object.assign(b, r.safe, { vx: 0, vz: 0, state: "resting", revision: b.revision + 1, motionMs: 0 });
      this.emit("ball-return", technical ? "Technical reset. No penalty." : b.external ? "External interference. Free safe drop." : "Out of bounds. One penalty stroke.");
      b.external = false;
      this.touching.clear();
      if (r.strokes >= 7) this.finishHole(true);
    }
    /** Call with matching before/after actor poses for this interval. No renderer acknowledgement. */
    advance(ms, motions = [], allow = true) {
      if (!finite2(ms) || ms < 0) return;
      if (!allow || !this.active) {
        this.remainder = 0;
        this.pendingMotions = [];
        return;
      }
      const duration2 = Math.min(ms, 6e4), count = Math.max(1, Math.ceil(duration2 / stepMs));
      for (let i = 0; i < count && this.active; i++) {
        const r = this.round, dt = duration2 / count;
        if (r.ball.state === "swallowed") break;
        if (r.ball.state === "holed") {
          r.transitionMs = (r.transitionMs ?? 1e3) - dt;
          if (r.transitionMs <= 0) this.nextHole();
          continue;
        }
        if (r.strokes >= 7 && r.ball.state === "resting") {
          this.finishHole(true);
          continue;
        }
        this.step(dt / 1e3, motions, i / count, (i + 1) / count, duration2 / 1e3);
      }
    }
    step(dt, motions, fromFraction, toFraction, totalSeconds) {
      if (dt <= 0) return;
      const r = this.round, b = r.ball, c = r.course;
      if (![b.x, b.z, b.vx, b.vz].every(finite2)) {
        this.drop(true);
        return;
      }
      const material = golfMaterialAt(c, b), multiplier = this.traction?.golfMultiplier(b, material) ?? 1, friction = (material === "sand" ? 2.5 : material === "wood" ? 0.36 : 0.72) * multiplier;
      let remaining = dt, spent = 0;
      for (let iteration = 0; iteration < 8 && remaining > 1e-7; iteration++) {
        let hit;
        const v = { x: b.vx, z: b.vz }, cup = golfWorld(c, c.cup), cupTime = length(v) <= 1.15 ? circleTime(b, v, cup, golfCupRadius, remaining) : void 0;
        if (cupTime !== void 0) hit = { t: cupTime, kind: "cup" };
        const contact = golfContact(c, b, v, remaining);
        if (contact && (!hit || contact.t < hit.t - 1e-8)) hit = { ...contact, kind: "wall" };
        for (const actor of motions) {
          const velocity = totalSeconds > 0 ? { x: (actor.to.x - actor.from.x) / totalSeconds, z: (actor.to.z - actor.from.z) / totalSeconds } : { x: 0, z: 0 }, center = lerp(actor.from, actor.to, fromFraction + (toFraction - fromFraction) * (spent / dt)), relative2 = sub(v, velocity), offset = sub(b, center);
          const intake = actor.ingest && Math.abs(offset.x * Math.cos(actor.yaw || 0) - offset.z * Math.sin(actor.yaw || 0)) < 0.18;
          const radius = (intake ? 0.18 : actor.radius) + golfRadius, t2 = circleTime(b, relative2, center, radius, remaining);
          if (t2 === void 0 || hit && t2 >= hit.t - 1e-8) continue;
          const normal = { x: offset.x + relative2.x * t2, z: offset.z + relative2.z * t2 }, size = length(normal) || 1;
          hit = { t: t2, kind: intake ? "ingest" : "actor", actor, velocity, normal: { x: normal.x / size, z: normal.z / size } };
        }
        const t = hit?.t ?? remaining;
        if (multiplier < 0.999 && b.state === "rolling" && r.strokes > 0 && Math.hypot(b.vx, b.vz) * t > 0) {
          r.prepared = true;
          r.polishedTravel = (r.polishedTravel || 0) + Math.hypot(b.vx, b.vz) * t;
          this.traction?.cue("golf-slick-roll", 2e3);
        }
        b.x += b.vx * t;
        b.z += b.vz * t;
        remaining -= t;
        spent += t;
        if (!hit) break;
        if (hit.kind === "cup") {
          Object.assign(b, cup);
          this.finishHole();
          return;
        }
        if (hit.kind === "ingest") {
          this.swallow();
          return;
        }
        const n = hit.normal, other = hit.velocity || { x: 0, z: 0 }, relative = sub({ x: b.vx, z: b.vz }, other), toward = dot(relative, n), bounce = restitution(hit.material);
        if (toward < 0) {
          b.vx -= (1 + bounce) * toward * n.x;
          b.vz -= (1 + bounce) * toward * n.z;
          const speed2 = Math.hypot(b.vx, b.vz);
          if (speed2 > maxSpeed) {
            b.vx *= maxSpeed / speed2;
            b.vz *= maxSpeed / speed2;
          }
        }
        b.x += n.x * 5e-4;
        b.z += n.z * 5e-4;
        if (hit.actor) {
          const a = hit.actor;
          if (!this.touching.has(a.key)) {
            b.revision++;
            b.external = true;
            r.assisted = true;
            if (a.kind === "cat") r.catAssisted = true;
            b.motionMs = 0;
            this.emit(a.kind === "chair" ? "impact-chair-caster" : a.kind === "shoe" ? "impact-shoe" : "impact-rubber", "Nudged by " + a.name + ". Office-assisted.");
          }
          this.touching.add(a.key);
        } else if (Math.abs(toward) > 0.15) this.emit(hit.material === "rubber" ? "impact-rubber" : hit.material === "metal" ? "impact-metal" : "impact-wood", hit.material === "wood" ? "Separate bank-shot obligation acknowledged." : "Material contact recorded.");
        b.state = "rolling";
        if (t < 1e-8) {
          remaining = Math.max(0, remaining - 1e-5);
          spent += 1e-5;
        }
      }
      for (const key4 of this.touching) {
        const a = motions.find((m) => m.key === key4);
        if (!a || length(sub(b, lerp(a.from, a.to, toFraction))) > a.radius + golfRadius + 0.04) this.touching.delete(key4);
      }
      if (!golfInside(c, b)) {
        this.drop();
        return;
      }
      if (!golfClear(c, b, golfRadius - 2e-3)) {
        this.drop(true);
        return;
      }
      if (c.arch && !r.stamp && length(sub(b, golfWorld(c, c.arch))) < 0.23) {
        r.stamp = true;
        this.emit("approval-stamp", "VISITOR. The ball has been processed.");
      }
      if (material !== "sand" && golfMaterialAt(c, b) === "sand") this.emit("sand-settle", "Pending Review. The ball is under active consideration.");
      const speed = Math.hypot(b.vx, b.vz), next = Math.max(0, speed - friction * dt);
      if (speed > 0) {
        b.vx *= next / speed;
        b.vz *= next / speed;
      }
      if (b.state === "rolling") {
        b.motionMs += dt * 1e3;
        if (next < stopSpeed || b.motionMs > 15e3) {
          b.vx = b.vz = 0;
          b.state = "resting";
          b.revision++;
          b.motionMs = 0;
          r.safe = { x: b.x, z: b.z };
          if (r.strokes >= 7) this.finishHole(true);
        }
      }
    }
  };

  // web/office-custodial-rewards.ts
  function earnedCustodialUnlock(score) {
    return [score.current, score.saved].some((r) => !!r && BigInt(r.counters.heists || "0") > 0n) || !!score.cabinet.affairs || !!score.cabinet.untouched || !!score.cabinet.reappropriation;
  }
  function bindCustodialRewards(robot, heist, flight) {
    const syncHeist = () => {
      const s = heist.snapshot;
      if (s?.plan.source === "encounter") {
        robot.incidentStarted("heist", s.id);
        if (s.resolution) robot.incidentFinished("heist", s.id, ["intercepted", "biscuit"].includes(s.resolution));
      }
      const last = heist.records.at(-1);
      if (last?.plan.source === "encounter") robot.incidentFinished("heist", last.id, ["intercepted", "biscuit"].includes(last.resolution));
    };
    const syncFlight = () => {
      const s = flight.snapshot;
      if (s?.plan.source === "encounter") robot.incidentStarted("flight", s.id);
      const last = flight.records.at(-1);
      if (last?.plan.source === "encounter") robot.incidentFinished("flight", last.id, ["landed", "redirected", "expedited"].includes(last.resolution));
    };
    const a = heist.subscribe(syncHeist), b = flight.subscribe(syncFlight);
    return () => {
      a();
      b();
    };
  }

  // web/office-tablet-vomit.ts
  function tabletVomit(origin, landing) {
    return { origin: { ...origin }, landing: { ...landing }, yaw: Math.atan2(origin.x - landing.x, origin.z - landing.z) };
  }

  // web/office-mess-address.ts
  var isHallway = (value) => typeof value === "string" && /^hallway-[0-9]$/.test(value);
  var frames = /* @__PURE__ */ new WeakMap();
  function messHallways(layout) {
    const cached = frames.get(layout);
    if (cached) return cached;
    const b = layout.bounds, w = (b.maxX - b.minX) / layout.columns, d = (b.maxZ - b.minZ) / layout.rows, vertical = [], horizontal = [];
    for (let col = 1; col < layout.columns; col++) for (let row = 0; row < layout.rows; row++) vertical.push({ x: b.minX + col * w, z: b.minZ + (row + 0.5) * d, yaw: 0 });
    for (let row = 1; row < layout.rows; row++) for (let col = 0; col < layout.columns; col++) horizontal.push({ x: b.minX + (col + 0.5) * w, z: b.minZ + row * d, yaw: Math.PI / 2 });
    const seed2 = Number.parseInt(layout.seed.slice(-6), 16), shift = (list, n) => list.slice(n % list.length).concat(list.slice(0, n % list.length));
    const mapped = [...shift(vertical, seed2 + layout.edition), ...shift(horizontal, seed2 + layout.edition * 3).slice(0, 4)].map((p, i) => ({ ...p, id: `hallway-${i}` }));
    frames.set(layout, mapped);
    return mapped;
  }
  function messWorld(address, layout) {
    if (!isHallway(address.room)) {
      const p = addresses(layout).local(address.room, { x: address.x, y: 0, z: address.z });
      return { x: p.x, z: p.z };
    }
    const h = messHallways(layout).find((h2) => h2.id === address.room), c = Math.cos(h.yaw), s = Math.sin(h.yaw);
    return { x: h.x + address.x * c + address.z * s, z: h.z - address.x * s + address.z * c };
  }

  // web/office-entrances.ts
  function officeEntrances(layout) {
    const b = layout.bounds, x = b.minX + (b.maxX - b.minX) / layout.columns, z = b.minZ + (b.maxZ - b.minZ) / layout.rows;
    return [["west", b.minX, z, Math.PI / 2], ["east", b.maxX, z, -Math.PI / 2], ["north", x, b.minZ, 0], ["south", x, b.maxZ, Math.PI]].map(([id, x2, z2, yaw]) => ({ id, x: x2, z: z2, yaw, inside: { x: x2 + Math.sin(yaw) * 0.24, z: z2 + Math.cos(yaw) * 0.24 }, outside: { x: x2 - Math.sin(yaw) * 0.8, z: z2 - Math.cos(yaw) * 0.8 } }));
  }

  // web/office-mess-navigation.ts
  var spacing = 0.16;
  var distance3 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  var key2 = (x, z) => x + ":" + z;
  var MessNavigation = class {
    nodes = /* @__PURE__ */ new Map();
    layout;
    design;
    radius;
    constructor(layout, design, radius) {
      this.layout = layout;
      this.design = design;
      this.radius = radius;
      const b = layout.bounds;
      for (let x = Math.ceil(b.minX / spacing); x <= Math.floor(b.maxX / spacing); x++) for (let z = Math.ceil(b.minZ / spacing); z <= Math.floor(b.maxZ / spacing); z++) {
        const p = { x: x * spacing, z: z * spacing };
        if (floorClear(p, radius, layout, design)) this.nodes.set(key2(x, z), p);
      }
    }
    staticClear(a, b) {
      const n = Math.max(1, Math.ceil(distance3(a, b) / 0.08));
      for (let i = 0; i <= n; i++) if (!floorClear({ x: a.x + (b.x - a.x) * i / n, z: a.z + (b.z - a.z) * i / n }, this.radius, this.layout, this.design)) return false;
      return true;
    }
    path(from, to, clear, legacy = []) {
      if (distance3(from, to) < 1e-7) return clear(from, to) ? [{ ...from }] : [];
      if (clear(from, to) && this.staticClear(from, to)) return [{ ...from }, { ...to }];
      const nodes = new Map(this.nodes), extra = /* @__PURE__ */ new Map();
      const connect = (a, b) => {
        extra.set(a, [...extra.get(a) || [], b]);
        extra.set(b, [...extra.get(b) || [], a]);
      };
      const attach = (id, p) => {
        nodes.set(id, p);
        const x = Math.round(p.x / spacing), z = Math.round(p.z / spacing);
        for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
          const k = key2(x + dx, z + dz), q = this.nodes.get(k);
          if (q && this.staticClear(p, q)) connect(id, k);
        }
      };
      attach("start", from);
      attach("end", to);
      if (legacy.length) {
        let previous = "start", serial = 0;
        for (let i = 1; i < legacy.length; i++) {
          const a = legacy[i - 1], b = legacy[i], n = Math.max(1, Math.ceil(distance3(a, b) / spacing));
          for (let j = 1; j <= n; j++) {
            const p = { x: a.x + (b.x - a.x) * j / n, z: a.z + (b.z - a.z) * j / n }, id = "route" + serial++;
            attach(id, p);
            connect(previous, id);
            previous = id;
          }
        }
        connect(previous, "end");
      }
      const heap = [], cost = /* @__PURE__ */ new Map([["start", 0]]), parents = /* @__PURE__ */ new Map();
      const push = (item2) => {
        heap.push(item2);
        let i = heap.length - 1;
        while (i) {
          const p = i - 1 >> 1;
          if (heap[p].rank <= item2.rank) break;
          heap[i] = heap[p];
          i = p;
        }
        heap[i] = item2;
      };
      const pop = () => {
        const first = heap[0], last = heap.pop();
        if (heap.length) {
          let i = 0;
          while (i * 2 + 1 < heap.length) {
            let child = i * 2 + 1;
            if (child + 1 < heap.length && heap[child + 1].rank < heap[child].rank) child++;
            if (heap[child].rank >= last.rank) break;
            heap[i] = heap[child];
            i = child;
          }
          heap[i] = last;
        }
        return first;
      };
      push({ id: "start", cost: 0, rank: distance3(from, to) });
      while (heap.length) {
        const current = pop();
        if (current.cost !== cost.get(current.id)) continue;
        if (current.id === "end") {
          const result = [];
          for (let id = "end"; id; id = parents.get(id)) result.push(nodes.get(id));
          result.reverse();
          const compact2 = [];
          for (const p2 of result) {
            while (compact2.length >= 2) {
              const a = compact2.at(-2), b = compact2.at(-1);
              if (Math.abs((b.x - a.x) * (p2.z - b.z) - (b.z - a.z) * (p2.x - b.x)) > 1e-8) break;
              compact2.pop();
            }
            compact2.push(p2);
          }
          return compact2;
        }
        const p = nodes.get(current.id), neighbors = [...extra.get(current.id) || []];
        if (this.nodes.has(current.id)) {
          const [x, z] = current.id.split(":").map(Number);
          for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (dx || dz) {
            const id = key2(x + dx, z + dz), q = this.nodes.get(id);
            if (q && this.staticClear(p, q)) neighbors.push(id);
          }
        }
        for (const id of neighbors) {
          const q = nodes.get(id);
          if (!clear(p, q)) continue;
          const next = current.cost + distance3(p, q);
          if (next >= (cost.get(id) ?? Infinity)) continue;
          cost.set(id, next);
          parents.set(id, current.id);
          push({ id, cost: next, rank: next + distance3(q, to) });
        }
      }
      return [];
    }
  };

  // web/office-feline-floor.ts
  var messRadius = 0.16;
  var cellSize = 0.6;
  var cell = (v) => Math.floor(v / cellSize);
  var distance4 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  var key3 = (x, z) => x + ":" + z;
  var FelineFloor = class {
    records = /* @__PURE__ */ new Map();
    worlds = /* @__PURE__ */ new Map();
    cells = /* @__PURE__ */ new Map();
    layout;
    design;
    geometry = "";
    nodes = /* @__PURE__ */ new Map();
    reachable;
    navigation = /* @__PURE__ */ new Map();
    changes = { revision: 0, added: [], removed: [] };
    revision = 0;
    constructor(saved = void 0, layout = foundingEstate, design) {
      this.layout = layout;
      this.design = design;
      if (Array.isArray(saved)) for (const v of saved) {
        if (!v || !Number.isSafeInteger(v.id) || v.id < 1 || !Number.isSafeInteger(v.visit) || !["defecation", "hairball", "vomit"].includes(v.kind) || ![v.x, v.z].every(Number.isFinite) || Math.abs(v.x) > 50 || Math.abs(v.z) > 50 || !(isHallway(v.room) ? Math.abs(v.x) <= 0.06 && Math.abs(v.z) <= 2.2 : layout.placements.some((p) => p.room === v.room)) || this.records.has(v.id)) continue;
        const record2 = { id: v.id, visit: v.visit, kind: v.kind, room: v.room, x: v.x, z: v.z };
        this.records.set(record2.id, Object.freeze(record2));
      }
      this.environment(layout, design, true);
    }
    get estate() {
      return this.layout;
    }
    get size() {
      return this.records.size;
    }
    has(id) {
      return this.records.has(id);
    }
    values() {
      return this.records.values();
    }
    all() {
      return [...this.records.values()];
    }
    worldValues() {
      return this.worlds.values();
    }
    get(id) {
      return this.worlds.get(id);
    }
    index(record2) {
      const world = messWorld(record2, this.layout), entry = { ...record2, world: { x: world.x, z: world.z } };
      this.worlds.set(record2.id, entry);
      const k = key3(cell(world.x), cell(world.z));
      let set = this.cells.get(k);
      if (!set) this.cells.set(k, set = /* @__PURE__ */ new Set());
      set.add(record2.id);
    }
    environment(layout, design, force = false) {
      const identity = layoutToken(layout);
      if (force || identity !== this.geometry) {
        this.layout = layout;
        this.worlds.clear();
        this.cells.clear();
        for (const r of this.records.values()) this.index(r);
        this.revision++;
      }
      if (force || identity !== this.geometry || this.design !== design) {
        if (this.design !== design && identity === this.geometry && !force) this.revision++;
        this.reachable = void 0;
        this.nodes.clear();
        this.navigation.clear();
      }
      this.geometry = identity;
      this.design = design;
    }
    query(a, b = a, radius = messRadius) {
      const result = [];
      for (let x = cell(Math.min(a.x, b.x) - radius); x <= cell(Math.max(a.x, b.x) + radius); x++) for (let z = cell(Math.min(a.z, b.z) - radius); z <= cell(Math.max(a.z, b.z) + radius); z++) for (const id of this.cells.get(key3(x, z)) || []) {
        const m = this.worlds.get(id);
        if (sweptDistance(m.world, a, b) <= radius) result.push(m);
      }
      return result;
    }
    add(record2) {
      if (this.records.has(record2.id) || isHallway(record2.room) && (Math.abs(record2.x) > 0.06 || Math.abs(record2.z) > 2.2)) return false;
      const world = messWorld(record2, this.layout);
      if (this.query(world, world, messRadius * 2 + 0.02).length) return false;
      const r = Object.freeze({ ...record2 });
      this.records.set(r.id, r);
      this.index(r);
      this.changes.added.push(r);
      this.revision++;
      return true;
    }
    remove(id) {
      const entry = this.worlds.get(id);
      if (!entry) return false;
      this.records.delete(id);
      this.worlds.delete(id);
      const k = key3(cell(entry.world.x), cell(entry.world.z)), set = this.cells.get(k);
      set?.delete(id);
      if (!set?.size) this.cells.delete(k);
      this.changes.removed.push(id);
      this.revision++;
      return true;
    }
    drain() {
      const delta = { ...this.changes, revision: this.revision };
      this.changes = { revision: this.revision, added: [], removed: [] };
      return delta;
    }
    /** Flood-fill once per floor plan. Every candidate admits the whole Roomba, including its approach. */
    navigable() {
      if (this.reachable) return this.reachable;
      const spacing2 = 0.32, { bounds } = this.layout, valid = /* @__PURE__ */ new Map();
      for (let ix = Math.ceil(bounds.minX / spacing2); ix <= Math.floor(bounds.maxX / spacing2); ix++) for (let iz = Math.ceil(bounds.minZ / spacing2); iz <= Math.floor(bounds.maxZ / spacing2); iz++) {
        const p = { x: ix * spacing2, z: iz * spacing2 };
        if (floorClear(p, custodialPolicy.radius, this.layout, this.design)) valid.set(key3(ix, iz), p);
      }
      const start = addresses(this.layout).local("reception", { x: 0, y: 0, z: 1.6 }), nearest = [...valid.entries()].sort((a, b) => distance4(a[1], start) - distance4(b[1], start))[0];
      const queue = nearest ? [nearest[0]] : [], seen = new Set(queue);
      for (let i = 0; i < queue.length; i++) {
        const k = queue[i], p = valid.get(k), [x, z] = k.split(":").map(Number);
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const n = key3(x + dx, z + dz), next = valid.get(n);
          if (!next || seen.has(n) || !floorClear({ x: (p.x + next.x) / 2, z: (p.z + next.z) / 2 }, custodialPolicy.radius, this.layout, this.design)) continue;
          seen.add(n);
          queue.push(n);
        }
      }
      this.nodes = new Map(queue.map((k) => [k, valid.get(k)]));
      this.reachable = [...this.nodes.values()];
      return this.reachable;
    }
    nearestOpen(preferred, avoid) {
      const options = this.navigable().slice().sort((a, b) => distance4(a, preferred) - distance4(b, preferred));
      for (const p of options) {
        const room = floorRoom(p, this.layout);
        if (room && (!avoid || distance4(p, avoid) > 0.43) && !this.query(p, p, messRadius * 2 + 0.02).length) return { room, ...floorLocal(p, addresses(this.layout).placement(room)), world: p };
      }
      return void 0;
    }
    preferred(room, choice) {
      const sites = [{ x: 2.2, z: 0.25 }, { x: -2.6, z: 2.05 }, { x: 2.6, z: 2.05 }, { x: 0, z: 0 }, { x: 0.53, z: -0.95 }, { x: -2.35, z: -1.6 }, { x: 2.35, z: -1.6 }, { x: 0, z: 1.35 }], plants = (this.design?.[room].items || []).filter((i) => i.slot === "plant").map((p2) => ({ x: p2.x - 0.55, z: p2.z }));
      const options = [...sites, ...plants], p = options[Math.floor(choice * options.length) % options.length];
      return addresses(this.layout).local(room, { ...p, y: 0 });
    }
    /** The probability map uses actual furnishing positions; existing messes attract new deposits most strongly. */
    placementWeight(room, p) {
      const placement = addresses(this.layout).placement(room), local = floorLocal(p, placement);
      let weight = 5e-3;
      if (Math.abs(local.x) < 1.05 && Math.abs(local.z) < 0.65) weight = 8;
      const corner = Math.min(...[-2.65, 2.65].flatMap((x) => [-2.2, 2.2].map((z) => Math.hypot(local.x - x, local.z - z))));
      weight += 4 * Math.exp(-corner * corner / 0.3);
      for (const solid of officeGolfSolids(room, placement.partition, this.design)) {
        if (/wall|partition|skirting/.test(solid.name)) continue;
        if (!solidClear(solid, local, 0.7)) weight = Math.max(weight, /plant/.test(solid.name) ? 12 : 8);
      }
      for (const mess of this.query(p, p, 1.1)) if (mess.room === room) {
        const d = distance4(p, mess.world);
        weight = Math.max(weight, 80 * Math.exp(-Math.pow((d - 0.42) / 0.45, 2)));
      }
      return weight;
    }
    depositSite(room, choice) {
      if (isHallway(room)) {
        const options2 = [];
        for (let i = 0; i < 25; i++) {
          const p = { room, x: 0, z: -1.92 + i * 0.16 }, world = messWorld(p, this.layout);
          if (floorClear(world, custodialPolicy.radius, this.layout, this.design) && !this.query(world, world, messRadius * 2 + 0.02).length) options2.push({ ...p, world });
        }
        return options2[Math.min(options2.length - 1, Math.floor(Math.max(0, choice) * options2.length))];
      }
      const options = this.navigable().filter((p) => floorRoom(p, this.layout) === room && !this.query(p, p, messRadius * 2 + 0.02).length);
      const weights = options.map((p) => this.placementWeight(room, p));
      let ticket = Math.max(0, Math.min(0.999999999, choice)) * weights.reduce((a, b) => a + b, 0);
      for (let i = 0; i < options.length; i++) {
        ticket -= weights[i];
        if (ticket <= 0) {
          const p = options[i];
          return { room, ...floorLocal(p, addresses(this.layout).placement(room)), world: p };
        }
      }
    }
    clear(a, b = a, radius = 0.18) {
      return !this.query(a, b, messRadius + radius + 0.015).length;
    }
    /** New paths and every movement segment treat piles as solid obstacles. */
    path(from, to, radius = custodialPolicy.radius, legacy = []) {
      let navigation = this.navigation.get(radius);
      if (!navigation) {
        navigation = new MessNavigation(this.layout, this.design, radius);
        this.navigation.set(radius, navigation);
      }
      return navigation.path(from, to, (a, b) => this.clear(a, b, radius), legacy);
    }
  };
  var TabletMessTravel = class {
    elapsed = 0;
    blocked = false;
    position;
    version = -1;
    planned = [];
    cursor = 1;
    distance = 0;
    floor;
    path;
    arrival;
    duration;
    layout;
    constructor(floor, path, arrival, duration2) {
      this.floor = floor;
      this.layout = floor.estate;
      this.path = path;
      this.arrival = arrival;
      this.duration = duration2;
      this.position = { ...path[0] || { x: 0, z: 0 } };
      this.measure();
    }
    measure() {
      this.distance = this.path.reduce((n, p, i) => n + (i ? distance4(this.path[i - 1], p) : 0), 0);
    }
    route(path, arrival = this.arrival, duration2 = this.duration) {
      if (path !== this.path) {
        if (this.layout !== this.floor.estate) {
          const room = floorRoom(this.position, this.layout);
          if (room) {
            const local = floorLocal(this.position, addresses(this.layout).placement(room)), p = addresses(this.floor.estate).local(room, { ...local, y: 0 });
            this.position = { x: p.x, z: p.z };
          } else if (path[0] && this.path[0]) this.position = { x: this.position.x + path[0].x - this.path[0].x, z: this.position.z + path[0].z - this.path[0].z };
          this.layout = this.floor.estate;
        }
        this.path = path;
        this.version = -1;
        this.measure();
      }
      this.arrival = arrival;
      this.duration = duration2;
    }
    refresh() {
      if (this.version === this.floor.revision) return;
      this.version = this.floor.revision;
      const target = this.path.at(-1) || this.position;
      let nearest = 0, best = Infinity;
      for (let i = 1; i < this.path.length; i++) {
        const d = sweptDistance(this.position, this.path[i - 1], this.path[i]);
        if (d < best) {
          best = d;
          nearest = i - 1;
        }
      }
      const remaining = [this.position, ...this.path.slice(nearest + 1)];
      this.planned = remaining.every((p, i) => this.floor.clear(i ? remaining[i - 1] : p, p, 0.2)) ? remaining.map((p) => ({ ...p })) : this.floor.path(this.position, target, 0.2, remaining);
      this.cursor = 1;
      this.blocked = this.planned.length === 0;
    }
    advance(ms, rate) {
      if (rate <= 0 || ms <= 0) return this.elapsed;
      if (!Number.isFinite(rate)) rate = 12;
      if (this.elapsed >= this.arrival || !this.distance || !this.arrival) {
        this.elapsed = Math.min(this.duration, this.elapsed + ms * rate);
        return this.elapsed;
      }
      this.refresh();
      if (this.blocked) return this.elapsed;
      const speed = this.distance / this.arrival;
      const frameStart = { ...this.position };
      let budget = ms * rate, move = budget * speed;
      while (move > 0 && this.cursor < this.planned.length) {
        const next = this.planned[this.cursor], d = distance4(this.position, next);
        if (d < 1e-8) {
          this.cursor++;
          continue;
        }
        const used = Math.min(move, d);
        const proposed = { x: this.position.x + (next.x - this.position.x) * used / d, z: this.position.z + (next.z - this.position.z) * used / d };
        if (!this.floor.clear(frameStart, proposed, 0.2)) break;
        this.position = proposed;
        move -= used;
        budget -= used / speed;
        if (used >= d - 1e-8) this.cursor++;
      }
      this.elapsed = this.cursor === this.planned.length ? Math.min(this.duration, this.arrival + Math.max(0, budget)) : Math.min(this.arrival - 1e-3, this.elapsed + ms * rate);
      return this.elapsed;
    }
  };

  // web/office-feline-model.ts
  var felinePolicy = { firstVisitMinMs: 3e4, firstVisitMaxMs: 6e4, visitMinMs: 45e3, visitMaxMs: 9e4, gapMinMs: 18e4, gapMaxMs: 3e5, messChance: 0.6, defecationChance: 0.66, hallwayChance: 0.2, warningMs: 3e3, boardingMs: 1e3, boardingRemainingMs: 2e4 };
  var distance5 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  var finite3 = (n) => typeof n === "number" && Number.isFinite(n);
  var integer2 = (n) => Number.isSafeInteger(n) && Number(n) >= 0;
  var front2 = (p) => ({ x: p.x + Math.sin(p.yaw) * 0.19, z: p.z + Math.cos(p.yaw) * 0.19 });
  var pathLength = (path) => path.reduce((n, p, i) => i ? n + distance5(path[i - 1], p) : 0, 0);
  var FelineCoordinator = class {
    traction;
    slip = { x: 0, z: 0, ms: 0 };
    lastSlip = -1e4;
    protectedBall;
    bindTraction(surface) {
      this.traction = surface;
    }
    robot;
    bindCustodial(robot) {
      this.robot = robot;
      robot.interceptIntake((drive, pest, pose) => {
        const c = this.cat, ride = c?.ride;
        if (!c || !ride || ride.drive !== drive || !this.enabled || c.passage || c.elapsed >= c.duration || !robot.claimPest(drive, pest.id)) return;
        const dx = pest.x - pose.x, dz = pest.z - pose.z, prior = ride.grab;
        if (prior && prior.elapsed >= 300) {
          this.finishGrab(robot);
          ride.grab = void 0;
        }
        ride.grab = { elapsed: 0, pests: [...ride.grab?.pests || [], pest.id], target: { x: dx * Math.cos(pose.yaw) - dz * Math.sin(pose.yaw), z: dx * Math.sin(pose.yaw) + dz * Math.cos(pose.yaw) } };
        this.sound("pest-play", "The passenger stole " + pest.species + " from the intake. No Roomba credit.", pose);
      });
    }
    finishGrab(robot) {
      const ride = this.cat?.ride;
      if (!ride?.grab) return;
      let eaten = false;
      for (const id of ride.grab.pests) eaten = robot.releasePest(ride.drive, id, true) || eaten;
      if (eaten) this.sound("pest-eat", "Executive snack acquired. No Roomba credit.");
    }
    floor;
    layout;
    design;
    enabled = true;
    cat;
    serial = 0;
    messSerial = 0;
    eventSerial = 0;
    events = [];
    randomState = 4453137;
    variants = {};
    nextVisitMs = 45e3;
    protectedRound;
    golfEpisodes = /* @__PURE__ */ new Set();
    cleaned = 0;
    notice = "Chief Feline Officer: attendance optional.";
    persistent = true;
    targetMode = "pest";
    contact = /* @__PURE__ */ new Set();
    previousRobot;
    pathRevision = -1;
    reward;
    randomOverride;
    constructor(saved, messes, layout = foundingEstate, design, reward = () => {
    }, randomOverride) {
      this.reward = reward;
      this.randomOverride = randomOverride;
      this.layout = layout;
      this.design = design;
      this.floor = new FelineFloor(messes, layout, design);
      this.nextVisitMs = this.range(3e4, 6e4);
      const s = saved;
      if (s?.version === 1) {
        this.enabled = s.enabled !== false;
        for (const field2 of ["serial", "messSerial", "eventSerial", "cleaned", "randomState"]) if (integer2(s[field2])) this[field2] = s[field2];
        if (finite3(s.nextVisitMs)) this.nextVisitMs = Math.max(0, Math.min(3e5, s.nextVisitMs));
        if (typeof s.protectedRound === "string" && s.protectedRound.length <= 100) this.protectedRound = s.protectedRound;
        if (Array.isArray(s.golfEpisodes)) this.golfEpisodes = new Set(s.golfEpisodes.filter((v) => typeof v === "string" && v.length < 120).slice(-3));
        if (s.variants && typeof s.variants === "object") this.variants = { ...s.variants };
        if (["pest", "mess", "passenger"].includes(s.targetMode)) this.targetMode = s.targetMode;
        const c = s.cat;
        if (c && integer2(c.visit) && [c.x, c.z, c.yaw, c.elapsed, c.duration, c.meowAt, c.decisionAt, c.messAt].every(finite3) && c.duration <= 9e4 && c.elapsed <= c.duration && c.elapsed >= 0) {
          this.cat = structuredClone(c);
          this.cat.path = [];
          this.cat.claim = void 0;
          this.cat.ride = void 0;
          this.cat.offer = void 0;
          this.cat.warning = void 0;
          this.cat.paw = void 0;
          const passage = c.passage;
          this.cat.passage = passage && ["enter", "exit"].includes(passage.kind) && officeEntrances(layout).some((e) => e.id === passage.entrance) ? { kind: passage.kind, entrance: passage.entrance, crossing: passage.crossing === true, urgent: passage.urgent === true } : void 0;
          this.cat.mode = this.cat.passage ? this.cat.passage.kind === "enter" ? "enter" : this.cat.passage.urgent ? "flee" : "leave" : c.mode === "flee" ? "flee" : "walk";
          this.cat.modeMs = 0;
          this.cat.target = void 0;
          this.cat.deposit = void 0;
        }
      }
      for (const m of this.floor.values()) this.messSerial = Math.max(this.messSerial, m.id);
    }
    random() {
      if (this.randomOverride) return Math.max(0, Math.min(0.999999999, this.randomOverride()));
      let t = this.randomState = this.randomState + 1831565813 >>> 0;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
    range(min, max) {
      return min + (max - min) * this.random();
    }
    get snapshot() {
      return { version: 1, enabled: this.enabled, cat: this.cat ? structuredClone(this.cat) : void 0, serial: this.serial, eventSerial: this.eventSerial, events: this.events, nextVisitMs: this.nextVisitMs, messRevision: this.floor.revision, messCount: this.floor.size, protectedRound: this.protectedRound, notice: this.notice, cleaned: this.cleaned, targetMode: this.targetMode, persistent: this.persistent };
    }
    saved() {
      return { version: 1, enabled: this.enabled, cat: this.cat ? structuredClone(this.cat) : void 0, serial: this.serial, messSerial: this.messSerial, eventSerial: this.eventSerial, nextVisitMs: this.nextVisitMs, protectedRound: this.protectedRound, golfEpisodes: [...this.golfEpisodes], cleaned: this.cleaned, randomState: this.randomState, variants: { ...this.variants }, targetMode: this.targetMode };
    }
    get active() {
      return !!this.cat;
    }
    storageAvailable(value) {
      this.persistent = value;
    }
    configure(enabled, robot) {
      this.enabled = enabled;
      if (!enabled) this.beginExit(robot);
    }
    cycleTarget() {
      const modes = ["pest", ...this.floor.size ? ["mess"] : [], ...this.cat?.ride ? ["passenger"] : []];
      this.targetMode = modes[(modes.indexOf(this.targetMode) + 1) % modes.length];
    }
    sound(sound, message, p = this.cat || { x: 0, z: 0 }) {
      const count = sound === "gentle" ? 4 : sound === "aggressive" ? 5 : sound === "defecate" || sound === "hairball" ? 4 : 1, previous = this.variants[sound];
      let variant = 1 + Math.floor(this.random() * (previous && count > 1 ? count - 1 : count));
      if (previous && count > 1 && variant >= previous) variant++;
      this.variants[sound] = variant;
      this.notice = message;
      this.events = [...this.events, { id: ++this.eventSerial, sound, variant, x: p.x, z: p.z, message }].slice(-24);
    }
    environment(layout, design) {
      if (layoutToken(layout) !== layoutToken(this.layout) && this.cat) {
        const c = this.cat;
        if (c.passage?.crossing) {
          const old = officeEntrances(this.layout).find((e) => e.id === c.passage.entrance), next = officeEntrances(layout).find((e) => e.id === c.passage.entrance);
          c.x += next.x - old.x;
          c.z += next.z - old.z;
        } else {
          const room = floorRoom(c, this.layout);
          if (room) {
            const old = addresses(this.layout).placement(room), next = addresses(layout).placement(room), p = addresses(layout).local(room, { ...floorLocal(c, old), y: 0 });
            c.x = p.x;
            c.z = p.z;
            c.yaw += next.yaw - old.yaw;
          } else {
            c.x = Math.max(layout.bounds.minX + 0.24, Math.min(layout.bounds.maxX - 0.24, c.x));
            c.z = Math.max(layout.bounds.minZ + 0.24, Math.min(layout.bounds.maxZ - 0.24, c.z));
          }
        }
        this.pathRevision = -1;
        c.path = [];
        c.target = void 0;
        c.deposit = void 0;
        c.offer = void 0;
        if (c.ride) {
          if (this.robot) this.finishGrab(this.robot);
          c.ride = void 0;
          c.mode = "walk";
        }
        c.warning = void 0;
        c.paw = void 0;
      }
      this.layout = layout;
      this.design = design;
      this.floor.environment(layout, design);
    }
    go(target, mode = "walk") {
      const c = this.cat;
      c.path = this.floor.path(c, target, 0.18);
      this.pathRevision = this.floor.revision;
      c.target = target;
      c.mode = mode;
    }
    arrive() {
      const mess = this.random() < felinePolicy.messChance ? this.random() < felinePolicy.defecationChance ? "defecation" : "hairball" : void 0;
      const gates = officeEntrances(this.layout).filter((e) => floorClear(e.inside, 0.18, this.layout, this.design) && this.floor.clear(e.outside, e.inside));
      if (!gates.length) {
        this.nextVisitMs = 1e3;
        return;
      }
      const gate = gates[Math.floor(this.random() * gates.length)];
      this.cat = { passage: { kind: "enter", entrance: gate.id, crossing: true }, x: gate.outside.x, z: gate.outside.z, yaw: gate.yaw, visit: ++this.serial, elapsed: 0, duration: this.range(45e3, 9e4), mode: "enter", modeMs: 0, path: [], mess, messDone: !mess, messAt: this.range(9e3, 18e3), meowAt: this.range(15e3, 3e4), decisionAt: 0, delivered: false, boardingOffered: false };
      this.replan();
      this.sound("gentle", "The Chief Feline Officer is entering through the " + gate.id + " entrance.");
    }
    depart(robot) {
      const c = this.cat;
      if (c?.claim) robot?.releasePest(c.claim.drive, c.claim.pest, false);
      this.notice = "The Chief Feline Officer has left through the " + c?.passage?.entrance + " exit.";
      this.cat = void 0;
      this.nextVisitMs = this.range(18e4, 3e5);
      this.contact.clear();
      if (this.targetMode === "passenger") this.targetMode = "pest";
    }
    spray(round, owner, putting, run) {
      const c = this.cat, r = putting.snapshot.round;
      if (!c || !r || r.id !== round || r.owner !== owner || r.status !== "active" || this.protectedRound === round || !c.warning && c.mode !== "paw") return false;
      this.protectedRound = round;
      c.warning = void 0;
      c.paw = void 0;
      this.beginExit(void 0, true);
      putting.cancelCharge();
      this.sound("spray-trigger", "Motion to dismiss: approved.");
      this.sound("spray-water", "This golf round is protected from feline interference.");
      this.sound("aggressive", "The Chief Feline Officer objects.");
      this.sound("scamper", "Feline management has left the meeting.");
      this.reward("dismissal", r.id, run);
      return true;
    }
    gate() {
      return officeEntrances(this.layout).find((e) => e.id === this.cat.passage.entrance);
    }
    crossingPath(gate, enter) {
      const c = this.cat, target = enter ? gate.inside : gate.outside;
      return this.floor.clear(c, target) ? [{ x: c.x, z: c.z }, target] : [];
    }
    replan() {
      const c = this.cat;
      this.pathRevision = this.floor.revision;
      if (c.passage?.crossing) {
        c.target = c.passage.kind === "enter" ? this.gate().inside : this.gate().outside;
        c.path = this.crossingPath(this.gate(), c.passage.kind === "enter");
        return;
      }
      if (c.passage?.kind === "exit") {
        const gates = officeEntrances(this.layout), preferred = this.gate(), others = gates.filter((e) => e.id !== preferred.id), offset = Math.floor(this.random() * others.length);
        for (const gate of [preferred, ...others.slice(offset), ...others.slice(0, offset)]) {
          if (!this.floor.clear(gate.inside, gate.outside)) continue;
          const path = this.floor.path(c, gate.inside, 0.18);
          if (path.length) {
            c.passage.entrance = gate.id;
            c.target = gate.inside;
            c.path = path;
            return;
          }
        }
        c.path = [];
        c.target = preferred.inside;
        this.notice = "The Chief Feline Officer is waiting for a clear exit.";
        return;
      }
      if (c.target) c.path = this.floor.path(c, c.target, 0.18);
    }
    beginExit(robot, urgent = false) {
      const c = this.cat;
      if (!c || c.passage?.kind === "exit") return;
      if (c.claim) robot?.releasePest(c.claim.drive, c.claim.pest, false);
      if (robot) this.finishGrab(robot);
      if (c.ride) {
        const landing = this.floor.nearestOpen({ x: c.x + Math.cos(c.yaw) * 0.65, z: c.z - Math.sin(c.yaw) * 0.65 });
        if (landing) {
          c.x = landing.world.x;
          c.z = landing.world.z;
        }
      }
      const crossing = c.passage?.kind === "enter" && c.passage.crossing, gates = officeEntrances(this.layout), gate = crossing ? this.gate() : gates[Math.floor(this.random() * gates.length)];
      c.claim = void 0;
      c.ride = void 0;
      c.offer = void 0;
      c.warning = void 0;
      c.paw = void 0;
      c.deposit = void 0;
      c.path = [];
      c.mode = urgent ? "flee" : "leave";
      c.modeMs = 0;
      c.passage = { kind: "exit", entrance: gate.id, crossing: !!crossing, urgent };
      this.slip.ms = 0;
      if (this.targetMode === "passenger") this.targetMode = "pest";
      this.notice = "The Chief Feline Officer is heading for an exit.";
      this.replan();
    }
    advancePassage(ms, robot) {
      const c = this.cat, p = c.passage;
      if (this.pathRevision !== this.floor.revision) this.replan();
      this.move(ms, p.urgent ? 2.4 : 1.15);
      if (c.path.length || !c.target || distance5(c, c.target) > 1e-3) return;
      if (p.kind === "enter") {
        c.passage = void 0;
        c.mode = "walk";
        c.target = void 0;
        c.decisionAt = c.elapsed;
        this.notice = "The Chief Feline Officer has entered the office.";
      } else if (p.crossing) this.depart(robot);
      else {
        p.crossing = true;
        this.replan();
      }
    }
    move(ms, speed = 1.15) {
      const c = this.cat, before = { x: c.x, z: c.z }, yaw = c.yaw;
      if (this.pathRevision !== this.floor.revision) this.replan();
      let remaining = ms / 1e3 * speed;
      while (remaining > 0 && c.path.length) {
        const target = c.path[0], d = distance5(c, target);
        if (d < 1e-3) {
          c.path.shift();
          continue;
        }
        c.yaw = Math.atan2(target.x - c.x, target.z - c.z);
        const amount = Math.min(remaining, d), next = { x: c.x + (target.x - c.x) / d * amount, z: c.z + (target.z - c.z) / d * amount };
        if (!this.floor.clear(c, next)) {
          c.path = [];
          break;
        }
        if (!this.floor.clear(before, next)) break;
        c.x += (target.x - c.x) / d * amount;
        c.z += (target.z - c.z) / d * amount;
        remaining -= amount;
        if (amount >= d - 1e-5) c.path.shift();
      }
      if (c.mode === "walk" && !c.offer && !c.claim) {
        const strength = this.traction?.strength(before) || 0, turn = Math.abs(Math.atan2(Math.sin(c.yaw - yaw), Math.cos(c.yaw - yaw)));
        if (strength && turn > 0.5 && c.elapsed - this.lastSlip > 3e3 && distance5(c, before) > 1e-4) {
          this.lastSlip = c.elapsed;
          this.slip = { x: Math.sin(yaw) * 0.6 * strength, z: Math.cos(yaw) * 0.6 * strength, ms: 250 };
          this.traction?.cue("cat-paw-scrabble", 2500);
        }
        if (this.slip.ms > 0) {
          const dt = Math.min(ms, this.slip.ms) / 1e3, next = { x: c.x + this.slip.x * dt, z: c.z + this.slip.z * dt };
          this.slip.ms -= ms;
          if (floorClear(next, 0.18, this.layout, this.design) && this.floor.clear(c, next) && (!this.protectedBall || sweptDistance(this.protectedBall, before, next) > 0.4)) {
            c.x = next.x;
            c.z = next.z;
          } else this.slip.ms = 0;
        }
      } else this.slip.ms = 0;
      return !c.path.length;
    }
    tabletVomit(point) {
      const spot = this.floor.nearestOpen({ x: point.x, z: point.z + 0.5 }, point);
      if (!spot) return;
      const added = this.floor.add({ id: ++this.messSerial, visit: 0, kind: "vomit", room: spot.room, x: spot.x, z: spot.z });
      if (added) {
        this.sound("hairball", "The tabulator has rejected its working conditions.", point);
        return tabletVomit(point, spot.world);
      }
    }
    bump(key4, touching, message) {
      if (touching) {
        if (!this.contact.has(key4)) this.sound("aggressive", message);
        this.contact.add(key4);
      } else this.contact.delete(key4);
    }
    /** Return body/paw motion for the same physical slice used by golf. */
    advance(ms, context) {
      if (!finite3(ms) || ms < 0) return [];
      const dt = Math.min(250, ms), robot = context.robot.snapshot, r = context.putting.snapshot.round;
      const passenger = this.cat;
      if (passenger?.ride && robot.drive?.id !== passenger.ride.drive) {
        const landing = this.floor.nearestOpen({ x: passenger.x + Math.cos(passenger.yaw) * 0.65, z: passenger.z - Math.sin(passenger.yaw) * 0.65 });
        if (landing) {
          passenger.x = landing.world.x;
          passenger.z = landing.world.z;
        }
        passenger.ride = void 0;
        passenger.mode = "sit";
        passenger.path = [];
        passenger.target = void 0;
        this.targetMode = "pest";
      }
      if (passenger?.claim && robot.drive?.id !== passenger.claim.drive) {
        passenger.claim = void 0;
        passenger.mode = "groom";
      }
      if (passenger?.offer && robot.drive?.id !== passenger.offer.drive) {
        passenger.offer = void 0;
        passenger.mode = "sit";
      }
      if (this.protectedRound && (!r || r.id !== this.protectedRound || !["active", "suspended"].includes(r.status))) this.protectedRound = void 0;
      this.protectedBall = r && r.id === this.protectedRound ? r.ball : void 0;
      if (!context.allow) {
        this.previousRobot = robot;
        return [];
      }
      const a = this.previousRobot?.drive, b = robot.drive;
      this.previousRobot = robot;
      if (a && b && a.id === b.id && b.moving) {
        for (const m of this.floor.query(front2(a.pose), front2(b.pose), 0.35 + messRadius)) {
          if (this.floor.remove(m.id)) {
            this.cleaned++;
            this.sound(m.kind === "defecation" ? "defecation-clean" : "hairball-clean", "Mess removed. " + (context.run ? "+5,000 points." : "Practice cleanup."), m.world);
            this.reward("cleanup", String(m.id), context.run);
            if (this.cleaned === 10) this.reward("cleanupTen", "10", context.run);
          }
        }
      }
      if (!context.active) return [];
      if (!this.cat) {
        if (!this.enabled) return [];
        this.nextVisitMs -= dt;
        if (this.nextVisitMs <= 0) this.arrive();
        return [];
      }
      const c = this.cat, before = { x: c.x, z: c.z };
      c.elapsed = Math.min(c.duration, c.elapsed + dt);
      c.modeMs += dt;
      if (c.mode !== "walk" || c.offer || c.claim) this.slip.ms = 0;
      if ((c.elapsed >= c.duration || !this.enabled || c.mode === "flee") && c.passage?.kind !== "exit") this.beginExit(context.robot, c.mode === "flee");
      if (c.passage) {
        const sprayed = c.passage.urgent;
        this.advancePassage(dt, context.robot);
        return sprayed ? [] : [{ key: "cat-body", kind: "cat", name: "the Chief Feline Officer", radius: 0.18, from: before, to: { x: c.x, z: c.z } }];
      }
      if (c.ride) {
        if (!b || b.id !== c.ride.drive) {
          c.ride = void 0;
          c.mode = "walk";
          c.path = [];
          this.targetMode = "pest";
        } else {
          c.x = b.pose.x - Math.sin(b.pose.yaw) * 0.09;
          c.z = b.pose.z - Math.cos(b.pose.yaw) * 0.09;
          c.yaw = b.pose.yaw;
          if (c.elapsed >= c.meowAt) {
            this.sound("gentle", "Your executive passenger has a comment.");
            c.meowAt = c.elapsed + this.range(4e3, 7e3);
          }
          if (c.ride.grab) {
            c.ride.grab.elapsed += dt;
            if (c.ride.grab.elapsed >= 300) this.finishGrab(context.robot);
            if (c.ride.grab.elapsed >= 900) c.ride.grab = void 0;
          }
          if (distance5(c, c.ride.destination) < 0.6) {
            this.finishGrab(context.robot);
            c.delivered = true;
            c.ride = void 0;
            const landing = this.floor.nearestOpen({ x: c.x + Math.cos(c.yaw) * 0.65, z: c.z - Math.sin(c.yaw) * 0.65 });
            if (landing) {
              c.x = landing.world.x;
              c.z = landing.world.z;
            }
            c.mode = "sit";
            c.modeMs = 0;
            this.sound("hop", "Executive passenger delivered. " + (context.run ? "+2,500 points." : "Practice delivery."));
            this.reward("chauffeur", String(c.visit), context.run);
            this.targetMode = "pest";
          }
          return [];
        }
      }
      if (b && !c.offer) {
        const touch = b.moving && distance5(c, b.pose) < 0.46;
        this.bump("roomba", touch, "The Chief Feline Officer objects to being rear-ended.");
        if (touch) {
          c.path = [];
          const next = { x: c.x + Math.sin(b.pose.yaw) * 0.06, z: c.z + Math.cos(b.pose.yaw) * 0.06 };
          if (this.floor.clear(c, next) && floorClear(next, 0.18, this.layout, this.design)) Object.assign(c, next);
        }
      }
      if (r && c.mode !== "paw") this.bump("ball", r.ball.state === "rolling" && distance5(c, r.ball) < 0.26, "The Chief Feline Officer objects to golf-ball contact.");
      if (r && distance5(c, golfWorld(r.course, r.course.cup)) < 0.4 && r.ball.state === "rolling" && distance5(c, r.ball) < 1) {
        const point = this.floor.nearestOpen({ x: c.x + 0.8, z: c.z });
        if (point) {
          c.x = point.world.x;
          c.z = point.world.z;
          c.path = [];
          c.target = void 0;
          c.mode = "walk";
          this.sound("hop", "The cup has been vacated.");
          return [];
        }
      }
      if (c.claim) {
        const p = b?.id === c.claim.drive ? b.pests.find((p2) => p2.id === c.claim.pest) : void 0;
        if (!p || p.state !== "claimed") {
          c.claim = void 0;
          c.mode = "walk";
        } else {
          c.claim.remaining -= dt;
          c.mode = "play";
          c.yaw = Math.atan2(p.x - c.x, p.z - c.z);
          if (c.claim.remaining <= 0) {
            const eat = c.claim.eat;
            context.robot.releasePest(c.claim.drive, c.claim.pest, eat);
            this.sound(eat ? "pest-eat" : "pest-play", eat ? "Feline catering collected a pest. No Roomba credit." : "The pest escaped the meeting. No Roomba credit.");
            c.claim = void 0;
            c.mode = "groom";
            c.modeMs = 0;
            c.decisionAt = c.elapsed + 2500;
          }
          return [];
        }
      }
      if (c.offer) {
        if (!b || b.id !== c.offer.drive || custodialPolicy.driveMs - b.elapsed < 2e4) {
          c.offer = void 0;
          c.mode = "walk";
        } else {
          c.offer.still = !b.moving && distance5(c, b.pose) < 0.85 ? c.offer.still + dt : 0;
          c.mode = "board";
          if (c.offer.still >= 1e3) {
            c.ride = { drive: b.id, destination: c.offer.destination };
            c.offer = void 0;
            c.mode = "ride";
            c.modeMs = 0;
            c.meowAt = c.elapsed + this.range(4e3, 7e3);
            this.targetMode = "passenger";
            this.sound("hop", "Executive passenger aboard. Follow the sun.");
            this.sound("gentle", "Your executive passenger is aboard.");
            return [];
          }
        }
      }
      if (c.elapsed >= c.meowAt) {
        this.sound("gentle", "A routine feline status report.");
        c.meowAt = c.elapsed + this.range(15e3, 3e4);
      }
      if (c.paw) {
        const p = c.paw, start = p.elapsed;
        p.elapsed += dt;
        const at = (t) => ({ x: p.from.x + (p.to.x - p.from.x) * Math.min(1, t / 250), z: p.from.z + (p.to.z - p.from.z) * Math.min(1, t / 250) }), motion = { key: "cat-paw:" + c.visit, kind: "cat", name: "the Chief Feline Officer", radius: 0.08, from: at(start), to: at(p.elapsed) };
        if (p.elapsed >= 250) {
          if (p.taps > 1) {
            p.elapsed = 0;
            p.taps--;
            this.sound("paw-ball", "Supplemental feline golf advice.");
          } else {
            c.paw = void 0;
            c.warning = void 0;
            c.mode = "groom";
            c.modeMs = 0;
            c.decisionAt = c.elapsed + 3e3;
          }
        }
        return [motion];
      }
      if (c.warning) {
        if (!r || r.id !== c.warning.round || r.hole !== c.warning.hole || r.ball.state !== "resting" || this.protectedRound === r.id) {
          c.warning = void 0;
          c.path = [];
          c.mode = "walk";
        } else {
          c.warning.remaining -= dt;
          c.mode = "crouch";
          if (distance5(c, r.ball) > 0.48) {
            if (!c.path.length) this.go(r.ball, "crouch");
            this.move(dt, 0.9);
          }
          if (c.warning.remaining <= 0 && distance5(c, r.ball) < 0.5) {
            const angle2 = Math.atan2(r.ball.x - c.x, r.ball.z - c.z);
            c.yaw = angle2;
            c.paw = { from: { x: r.ball.x - Math.sin(angle2) * 0.16, z: r.ball.z - Math.cos(angle2) * 0.16 }, to: { x: r.ball.x + Math.sin(angle2) * 0.16, z: r.ball.z + Math.cos(angle2) * 0.16 }, elapsed: 0, taps: this.random() < 0.5 ? 1 : 2 };
            c.mode = "paw";
            this.sound("aggressive", "The Chief Feline Officer attacks the ball.");
            this.sound("paw-ball", "Unauthorized caddie intervention.");
          }
          return [];
        }
      }
      if (c.mode === "mess") {
        if (c.modeMs >= 1800 && c.deposit) {
          const spot = c.deposit;
          if (distance5(spot.world, c) < 0.6 && this.floor.add({ id: ++this.messSerial, visit: c.visit, kind: c.mess, room: spot.room, x: spot.x, z: spot.z })) {
            c.messDone = true;
            c.deposit = void 0;
            c.target = void 0;
            c.mode = "groom";
            c.modeMs = 0;
            c.decisionAt = c.elapsed + 2e3;
          } else {
            c.mode = "walk";
            c.path = [];
            c.target = void 0;
            c.deposit = void 0;
          }
        }
        return [];
      }
      if (!c.messDone && c.elapsed >= c.messAt) {
        if (!c.deposit) {
          if (!c.messRoom) c.messRoom = this.random() < felinePolicy.hallwayChance ? messHallways(this.layout)[Math.floor(this.random() * 10)].id : this.layout.placements[Math.floor(this.random() * this.layout.placements.length)].room;
          const spot = this.floor.depositSite(c.messRoom, this.random());
          if (spot) {
            const approaches = Array.from({ length: 12 }, (_, i) => ({ x: spot.world.x + Math.sin(i * Math.PI / 6) * 0.43, z: spot.world.z + Math.cos(i * Math.PI / 6) * 0.43 })).filter((p) => floorClear(p, 0.18, this.layout, this.design) && this.floor.clear(p)).sort((a2, b2) => distance5(a2, c) - distance5(b2, c));
            for (const approach of approaches) {
              const path = this.floor.path(c, approach, 0.18);
              if (path.length) {
                c.deposit = spot;
                c.path = path;
                c.target = approach;
                c.mode = "walk";
                this.pathRevision = this.floor.revision;
                break;
              }
            }
          }
          if (!c.deposit) {
            c.messAt = c.elapsed + 1e3;
            return [];
          }
        }
        if (this.move(dt) && c.target && distance5(c, c.target) < 0.05) {
          c.yaw = Math.atan2(c.deposit.world.x - c.x, c.deposit.world.z - c.z) + (c.mess === "defecation" ? Math.PI : 0);
          c.mode = "mess";
          c.modeMs = 0;
          this.sound(c.mess === "defecation" ? "defecate" : "hairball", isHallway(c.deposit.room) ? "A statement of authority is being deposited in the hallway." : c.mess === "defecation" ? "An unscheduled deposit is being processed." : "A hairball has failed its exit interview.");
        }
        if (!c.path.length && c.mode === "walk" && c.target && distance5(c, c.target) >= 0.05) {
          c.deposit = void 0;
          c.target = void 0;
          c.messAt = c.elapsed + 1e3;
        }
        return [{ key: "cat-body", kind: "cat", name: "the Chief Feline Officer", radius: 0.18, from: before, to: c }];
      }
      const episode = r ? r.id + ":" + r.hole : "";
      if (r && r.status === "active" && r.ball.state === "resting" && this.protectedRound !== r.id && !this.golfEpisodes.has(episode) && c.elapsed > 5e3 && distance5(c, r.ball) < 4) {
        this.golfEpisodes = new Set([...this.golfEpisodes].filter((k) => k.startsWith(r.id + ":")));
        this.golfEpisodes.add(episode);
        c.warning = { round: r.id, hole: r.hole, remaining: 3e3 };
        this.go(r.ball, "crouch");
        this.notice = "Feline golf inspection approaching. Spray to protect this round.";
        return [];
      }
      if (b && c.elapsed >= c.decisionAt && !c.offer) {
        const pest = b.pests.filter((p) => p.state === "chasing").sort((a2, b2) => distance5(a2, c) - distance5(b2, c))[0];
        if (pest && distance5(pest, c) < 1.5) {
          if (distance5(pest, c) < 0.42 && context.robot.claimPest(b.id, pest.id)) {
            c.claim = { drive: b.id, pest: pest.id, remaining: this.range(1500, 3500), eat: this.random() < 0.7 };
            c.mode = "play";
            this.sound("pest-play", "Feline management has claimed " + pest.species + ".");
            return [];
          }
          this.go(pest);
          c.decisionAt = c.elapsed + 500;
        }
        if (!c.boardingOffered && !c.delivered && custodialPolicy.driveMs - b.elapsed >= 2e4 && distance5(c, b.pose) < 1.3 && this.random() < 0.02) {
          c.boardingOffered = true;
          const room = floorRoom(c, this.layout) || "reception", spot = this.floor.nearestOpen(addresses(this.layout).local(room, { x: 2.3, y: 0, z: 1.4 }));
          if (spot) {
            const path = this.floor.path(b.pose, spot.world);
            if (path.length && pathLength(path) / custodialPolicy.speed * 1e3 + 7e3 < custodialPolicy.driveMs - b.elapsed) {
              c.offer = { drive: b.id, destination: spot.world, still: 0 };
              c.mode = "board";
              c.path = [];
              this.notice = "Executive passenger request. Stop beside the cat to accept.";
            }
          }
        }
      }
      if (context.actors?.some((a2) => distance5(a2, c) < 0.8) || context.plane && c.mode !== "board") {
        if (c.elapsed >= c.decisionAt) {
          const away = this.floor.nearestOpen({ x: c.x + 1, z: c.z + 1 });
          if (away) this.go(away.world);
          c.decisionAt = c.elapsed + 1500;
        }
      }
      if (!c.offer && c.elapsed >= c.decisionAt && !c.path.length) {
        const room = this.layout.placements[Math.floor(this.random() * this.layout.placements.length)].room, target = this.floor.nearestOpen(this.floor.preferred(room, this.random()));
        if (target) this.go(target.world);
        c.decisionAt = c.elapsed + this.range(3e3, 7e3);
      }
      if (c.path.length && !c.offer) {
        this.move(dt);
        if (!c.path.length) {
          c.mode = this.random() < 0.5 ? "sniff" : "sit";
          c.modeMs = 0;
        }
      }
      return [{ key: "cat-body", kind: "cat", name: "the Chief Feline Officer", radius: 0.18, from: before, to: { x: c.x, z: c.z } }];
    }
  };

  // web/office-direction.ts
  var lerp2 = (a, b, t) => a + (b - a) * t;
  var angle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  var OfficeShotDirector = class {
    key = "";
    path = [];
    route(step, layout) {
      const key4 = layoutToken(layout) + "|" + step.origin?.room + "|" + step.origin?.station + "|" + step.shot.room + "|" + step.shot.anchor;
      if (key4 !== this.key) {
        this.key = key4;
        this.path = step.origin ? routes(layout).route(step.origin, { room: step.shot.room, station: step.shot.anchor }) : [addresses(layout).resolve({ room: step.shot.room, station: step.shot.anchor })];
      }
      return this.path;
    }
    duration(step, layout) {
      if (!step.origin) return step.arriveMs;
      const same = step.origin.room === step.shot.room;
      if (same && step.origin.station === step.shot.anchor) return step.origin.hrIndex === step.hrIndex ? 0 : 620;
      return Math.round((same ? 650 : 1150) + routeLength(this.route(step, layout)) / 6 * 1e3);
    }
    minimumFrames(step, layout) {
      if (!step.arriveMs) return 0;
      const to = shotFor(step.shot.room, step.shot.anchor, step.hrIndex, layout), from = step.origin ? shotFor(step.origin.room, step.origin.station, step.origin.hrIndex, layout) : { alpha: -Math.PI / 2.6, beta: 0.88, radius: 33 };
      const rotation = Math.abs(Math.atan2(Math.sin(to.alpha - from.alpha), Math.cos(to.alpha - from.alpha)));
      return Math.ceil(Math.max(18, routeLength(this.route(step, layout)) / 0.4, rotation / 0.045, Math.abs(to.beta - from.beta) / 0.025, Math.abs(to.radius - from.radius) / 0.65));
    }
    pose(cue, layout) {
      const step = cue.step, to = shotFor(step.shot.room, step.shot.anchor, step.hrIndex, layout), t = cue.travel;
      const from = step.origin ? shotFor(step.origin.room, step.origin.station, step.origin.hrIndex, layout) : { ...to, target: { x: 0, y: 0.2, z: 0 }, alpha: -Math.PI / 2.6, beta: 0.88, radius: 33 };
      const p = cue.file ? { ...cue.file, y: 0 } : pointAlong(this.route(step, layout), t), cross = !!step.origin && step.origin.room !== step.shot.room;
      const target = cue.file ? { x: p.x, y: to.target.y, z: p.z } : step.origin ? { x: p.x, y: lerp2(from.target.y, to.target.y, t) + Math.sin(t * Math.PI) * 0.3, z: p.z } : { x: lerp2(0, to.target.x, t), y: lerp2(0.2, to.target.y, t), z: lerp2(0, to.target.z, t) };
      return { target, file: { x: p.x, y: 0, z: p.z }, alpha: angle(from.alpha, to.alpha, t), beta: lerp2(from.beta, to.beta, t) - (cross ? Math.sin(t * Math.PI) * 0.12 : 0), radius: lerp2(from.radius, to.radius, t) + (cross ? Math.sin(t * Math.PI) * 5 : 0) };
    }
  };

  // web/live-office-engine.ts
  var defaultLivePolicy = { cadence: "800", companions: true, authority: "factor-resonance-v1", roll: false, hovering: true, heists: true, flights: true, races: true, cat: true, runtime: "browser", engine: "auto" };
  function readLivePolicy(value) {
    const policy = { ...defaultLivePolicy };
    if (!value || typeof value !== "object") return policy;
    const saved = value;
    for (const key4 of ["companions", "roll", "hovering", "heists", "flights", "races", "cat", "pointsAnimations"]) if (typeof saved[key4] === "boolean") policy[key4] = saved[key4];
    if (typeof saved.cadence === "string" && ["1800", "800", "225", "0"].includes(saved.cadence)) policy.cadence = saved.cadence;
    if (typeof saved.authority === "string" && /^[a-z][a-z0-9-]{0,99}$/.test(saved.authority)) policy.authority = saved.authority;
    if (saved.runtime === "browser" || saved.runtime === "server") policy.runtime = saved.runtime;
    if (saved.engine === "auto" || saved.engine === "js") policy.engine = saved.engine;
    return policy;
  }
  var LiveOfficeEngine = class {
    incidents = new OfficeIncidentCoordinator();
    heist = new HeistCoordinator(this.incidents);
    flight = new FlightCoordinator(this.incidents);
    race = new RaceCoordinator(this.incidents);
    estate;
    traction;
    tractionPublishedAt = 0;
    custodial;
    putting;
    feline;
    director = new OfficeShotDirector();
    simulationRemainder = 0;
    fired;
    evidence;
    sequence = 0;
    generation = 0;
    status = "idle";
    paused = false;
    stepCredit = false;
    policy = { ...defaultLivePolicy };
    mandate = "15";
    cue;
    previous;
    stepIndex = 0;
    stepCount = 0;
    observed = 0;
    error;
    design;
    packet;
    headers = {};
    folios = [];
    finds = [];
    points = [];
    recent = [];
    appointments = 0n;
    nextRace = BigInt(racePolicy.firstAppointments);
    raceSequence = 0n;
    pendingRace;
    waiters = /* @__PURE__ */ new Set();
    now = 0;
    lastNow;
    advanceMs = 0;
    commands = /* @__PURE__ */ new Map();
    listeners = /* @__PURE__ */ new Set();
    runId;
    through = "0";
    session;
    runtime;
    scoring;
    discoveries;
    constructor(session, runtime2, scoring, layout = foundingEstate, discoveries = new LiveDiscoveryLedger(), design, policy, custodialSaved, puttingSaved, savedRun, felineSaved, felineMesses, tractionSaved, wallClock = Date.now) {
      this.discoveries = discoveries;
      this.session = session;
      this.runtime = runtime2;
      this.scoring = scoring;
      const initial = scoring.snapshot();
      this.runId = initial.current?.id;
      this.through = initial.current?.verification.through || "0";
      this.mandate = initial.current?.verification.mandate || "15";
      this.design = design;
      this.policy = readLivePolicy(policy);
      if (initial.current) {
        const status = initial.current.status;
        if (status === "failed") this.fired = { acknowledged: false };
        this.status = status === "active" ? "interrupted" : status === "replaced" ? "stopped" : status;
        if (this.status === "interrupted") this.error = "The browser ended the live session. Saved evidence is retained; no numerical operation was resubmitted.";
      }
      const saved = savedRun;
      if (saved && typeof saved.run === "string" && saved.run.length <= 100 && typeof saved.mandate === "string" && typeof saved.through === "string" && /^(0|[1-9][0-9]*)$/.test(saved.mandate) && /^(0|[1-9][0-9]*)$/.test(saved.through) && saved.mandate.length <= 1e4 && saved.through.length <= 1e4 && BigInt(saved.through) <= BigInt(saved.mandate)) {
        this.runId = saved.run;
        this.mandate = saved.mandate;
        this.through = saved.through;
        this.policy = readLivePolicy(saved.policy);
        if (saved.status === "failed") {
          this.fired = { acknowledged: saved.fired?.acknowledged === true };
          if (saved.cue?.fired) this.cue = structuredClone(saved.cue);
        }
        this.status = ["completed", "stopped", "interrupted", "failed"].includes(saved.status) ? saved.status : "interrupted";
        if (this.status === "interrupted") this.error = "The browser ended the live session. Saved progress is retained; no numerical operation was resubmitted.";
      }
      this.estate = new RelocationCoordinator(layout);
      this.evidence = new LiveCompanionEvidence(runtime2);
      this.custodial = new CustodialCoordinator(custodialSaved, earnedCustodialUnlock(initial), layout, (rule, drive, receipt, run) => scoring.custodialAward(rule, drive, receipt, run), (...args) => scoring.custodialCapture(...args));
      this.putting = new PuttingCoordinator(puttingSaved, layout, design);
      this.feline = new FelineCoordinator(felineSaved, felineMesses, layout, design, (...args) => scoring.felineAward(...args));
      this.traction = new TractionCoordinator(tractionSaved, layout, design, wallClock, (id) => scoring.tractionTrophy(id));
      this.custodial.bindTraction(this.traction);
      this.putting.bindTraction(this.traction);
      this.feline.bindTraction(this.traction);
      this.feline.bindCustodial(this.custodial);
      this.heist.bindTraction(this.traction, () => this.estate.current);
      this.traction.bindMask(tractionMask(() => this.estate.current, () => this.design, (p) => !!this.feline.floor.query(p).length));
      if (felineSaved?.version === 1) this.policy.cat = this.feline.snapshot.enabled;
      else if (this.policy.cat === false) this.feline.configure(false, this.custodial);
      this.putting.bindScoring({ catHole: (id, run) => scoring.felineAward("caddie", id, run), runId: () => this.policy.hovering ? scoring.runId : void 0, award: (...args) => scoring.golfHole(...args) });
      const loss = this.putting.snapshot.round?.loss;
      if (loss) scoring.equipmentLoss(loss.id, loss.fine);
      bindCustodialRewards(this.custodial, this.heist, this.flight);
      this.estate.subscribe((event) => {
        if (event.kind === "committed") this.race.relocated();
      });
      new OfficeScoringCore(scoring, this.flight, this.heist, this.race, this.estate);
      const publishScore = () => {
        const points = this.points;
        this.points = [];
        const state = scoring.snapshot();
        this.emit({ kind: "score", state, points, pending: String(scoring.pendingPoints) });
      };
      scoring.subscribePoints((event) => {
        this.points.push(event);
        if (event.kind === "pending") queueMicrotask(() => {
          if (this.points.length) publishScore();
        });
      });
      scoring.subscribe(publishScore);
    }
    subscribe(listener) {
      this.listeners.add(listener);
      return () => this.listeners.delete(listener);
    }
    releaseView(view) {
      this.custodial.presence(view, false);
      this.putting.away(view);
      this.publish();
    }
    emit(event) {
      for (const listener of this.listeners) listener(event);
    }
    usage(detail) {
      try {
        this.emit({ kind: "usage", detail });
      } catch {
      }
    }
    snapshot() {
      return { fired: this.fired, tractionEvents: this.traction.cues, protocol: 1, session: this.session, sequence: this.sequence, run: this.runId, mandate: this.mandate, through: this.through, status: this.status, paused: this.paused, policy: this.policy, cue: this.cue, stepIndex: this.stepIndex, stepCount: this.stepCount, observed: this.observed, error: this.error, heist: this.heist.snapshot, flight: this.flight.snapshot, race: this.race.snapshot, custodial: this.custodial.snapshot, putting: this.putting.snapshot, feline: this.feline.snapshot, heistRecords: this.heist.records, flightRecords: this.flight.records, raceRecords: this.race.records, layout: this.estate.current, relocation: this.estate.relocation, design: this.design };
    }
    joined() {
      return { kind: "joined", traction: this.traction.saved(), messes: this.feline.floor.all(), snapshot: this.snapshot(), score: this.scoring.snapshot(), pending: String(this.scoring.pendingPoints), discoveries: this.discoveries.snapshot(), folios: this.folios, finds: this.finds, packet: this.packet, headers: this.headers };
    }
    publish() {
      if (this.now - this.tractionPublishedAt >= 250) {
        this.tractionPublishedAt = this.now;
        const delta2 = this.traction.drain();
        if (delta2.set.length || delta2.removed.length) this.emit({ kind: "traction", delta: delta2 });
      }
      const delta = this.feline.floor.drain();
      if (delta.added.length || delta.removed.length) this.emit({ kind: "feline-messes", delta });
      this.sequence++;
      this.emit({ kind: "snapshot", snapshot: this.snapshot() });
    }
    /** A late callback reconciles the same active incident once, without synthesizing old scenes. */
    tick(now) {
      this.advanceMs = this.lastNow === void 0 ? 0 : Math.max(0, now - this.lastNow);
      this.lastNow = now;
      this.now = now;
      this.traction.expire();
      const tractionWasActive = this.traction.active;
      const allow = !this.paused;
      const custodialWasActive = this.custodial.active;
      const puttingWasActive = this.putting.active;
      const catWasActive = this.feline.active;
      const catActive = this.policy.hovering && ["running", "requesting"].includes(this.status) || !!this.custodial.snapshot.drive || this.putting.active;
      this.simulationRemainder += Math.min(this.advanceMs, 65e3);
      const slices = Math.floor(this.simulationRemainder / 25);
      this.simulationRemainder -= slices * 25;
      for (let i = 0; i < Math.max(1, slices); i++) {
        const at = slices ? now - this.simulationRemainder - (slices - 1 - i) * 25 : now - this.simulationRemainder;
        const before = incidentGroundActors(this.estate.current, this.heist.snapshot, this.race.snapshot), robot = this.custodial.snapshot, oldLayout = layoutToken(this.estate.current), moving = this.estate.moving;
        this.estate.advance(at, allow);
        this.traction.environment(this.estate.current, this.design);
        this.custodial.environment(this.estate.current, this.design, this.estate.moving);
        this.custodial.advance(at, allow && !this.incidents.designEditing, this.estate.moving);
        this.heist.advance(at, allow && !this.estate.moving);
        this.flight.advance(at, allow && !this.estate.moving);
        this.race.advance(at, allow && !this.estate.moving);
        this.putting.environment(this.estate.current, this.design);
        const sameFloor = oldLayout === layoutToken(this.estate.current) && !moving && !this.estate.moving;
        this.feline.environment(this.estate.current, this.design);
        const catMotions = this.feline.advance(slices ? 25 : 0, { active: catActive, allow: allow && sameFloor && !this.incidents.designEditing, unlocked: this.custodial.snapshot.unlocked, run: this.policy.hovering ? this.scoring.runId : void 0, robot: this.custodial, putting: this.putting, actors: before, plane: !!this.flight.snapshot });
        this.traction.follow(this.custodial.snapshot, allow && sameFloor && !this.incidents.designEditing);
        this.putting.advance(slices ? 25 : 0, sameFloor ? [...golfMotions(before, incidentGroundActors(this.estate.current, this.heist.snapshot, this.race.snapshot), robot, this.custodial.snapshot), ...catMotions] : [], allow && sameFloor && !this.incidents.designEditing);
      }
      const loss = this.putting.snapshot.round?.loss;
      if (loss && this.scoring.equipmentLoss(loss.id, loss.fine)) this.putting.trophy();
      for (const resolve of this.waiters) resolve();
      this.waiters.clear();
      if (tractionWasActive || this.now - this.tractionPublishedAt >= 1e3 || this.status === "running" || this.status === "requesting" || this.incidents.active || this.estate.moving || this.custodial.active || custodialWasActive || this.putting.active || puttingWasActive || catWasActive || this.feline.active) this.publish();
    }
    wait() {
      return new Promise((resolve) => this.waiters.add(resolve));
    }
    current(generation) {
      return generation === this.generation;
    }
    async unheld(generation, manual = false) {
      while (this.current(generation) && (this.incidents.active || this.estate.moving || this.paused && !this.stepCredit && !manual)) await this.wait();
      return this.current(generation);
    }
    command(command, view = "local") {
      if (command.session !== this.session) return this.reject(command, "This command belongs to another office session.");
      const prior = this.commands.get(command.id);
      if (prior !== void 0) return prior === "accepted";
      const run = this.runId;
      if (command.run !== run) return this.reject(command, "The run changed before this action arrived.");
      const action = command.action;
      if (this.status === "failed" && action.kind !== "acknowledge-fired" && action.kind !== "inspect" && !(this.fired?.acknowledged && action.kind === "start")) return this.reject(command, "You\u2019ve been fired. This run is over.");
      this.commands.set(command.id, "accepted");
      while (this.commands.size > 2048) this.commands.delete(this.commands.keys().next().value);
      try {
        switch (action.kind) {
          case "acknowledge-fired":
            if (this.status !== "failed" || !this.fired) throw Error("No dismissal is awaiting acknowledgment.");
            this.fired.acknowledged = true;
            break;
          case "feline-spray":
            if (this.paused || !this.feline.spray(action.round, view, this.putting, this.policy.hovering ? this.scoring.runId : void 0)) throw Error("No feline golf approach is available to dismiss.");
            break;
          case "feline-target":
            if (this.custodial.snapshot.drive?.owner !== view) throw Error("Only the driver may choose the guide target.");
            this.feline.cycleTarget();
            break;
          case "putting":
            if (action.action.method !== "away" && (this.paused || this.incidents.designEditing || this.estate.moving || this.custodial.snapshot.drive)) throw Error("Finish driving or editing, or resume the office before putting.");
            if (!this.putting.command(action.action, view)) throw Error(this.putting.snapshot.notice || "That golf turn is no longer available.");
            break;
          case "custodial-start":
            {
              const ball = this.putting.snapshot.round?.ball;
              if (ball && ["resting", "rolling"].includes(ball.state)) this.custodial.avoidFloorBall(ball);
            }
            if (this.paused || this.incidents.designEditing || this.estate.moving || !this.custodial.start(view, this.scoring.runId)) throw Error("Roomba driving is not ready.");
            this.putting.away();
            this.scoring.startCustodial(this.custodial.snapshot.serial);
            break;
          case "custodial-polish":
            if (this.paused || this.incidents.designEditing || this.estate.moving || !this.custodial.polish(view, action.drive, action.value)) throw Error("This view does not own an active drive.");
            break;
          case "custodial-input":
            if (!this.custodial.steer(view, action.drive, action.forward, action.turn, action.active)) throw Error("This view does not own that drive.");
            break;
          case "custodial-end":
            if (!this.custodial.end(view, action.drive)) throw Error("This view does not own that drive.");
            break;
          case "start":
            if (!/^(0|[1-9][0-9]*)$/.test(action.mandate) || action.mandate.length > 1e4) throw Error("A mandate must be a non-negative decimal integer.");
            this.estate.finish();
            if (!this.runId) this.estate.restore(action.layout);
            this.start(action.mandate, action.policy, readDesign(action.design));
            break;
          case "pause":
            this.tick(this.now);
            this.paused = action.value;
            if (this.paused) this.custodial.hardStop();
            this.heist.advance(this.now, false);
            this.flight.advance(this.now, false);
            this.race.advance(this.now, false);
            this.estate.advance(this.now, false);
            break;
          case "stop":
            this.stop("stopped");
            break;
          case "reveal":
            throw Error("Reveal and waive-disclosure controls have been retired. Use the playback speed or Stop.");
          case "step":
            if (this.paused && !this.incidents.active && !this.estate.moving) this.stepCredit = true;
            break;
          case "policy":
            if (action.policy.hovering !== void 0 && action.policy.hovering !== this.policy.hovering) throw Error("Choose 3D or text-only on Authorize for the next run. This run\u2019s mode is fixed.");
            this.policy = { ...this.policy, ...action.policy };
            if (action.policy.cat !== void 0) this.feline.configure(action.policy.cat, this.custodial);
            if (!this.policy.flights) this.flight.finish("disabled");
            if (!this.policy.heists) this.heist.finish("disabled");
            if (!this.policy.races) this.race.finish("disabled");
            break;
          case "heist-rehearsal": {
            if (!["running", "requesting"].includes(this.status)) throw Error("The run ended before the security rehearsal arrived.");
            if (this.incidents.active || this.estate.moving) throw Error("Finish the current incident or room move before rehearsing.");
            const actors = action.actors;
            if (!Array.isArray(actors) || actors.length !== 3 || new Set(actors.map((a) => a?.emoji)).size !== 3 || new Set(actors.map((a) => a?.id)).size !== 3 || actors.some((a) => !a || !["\u{1F40C}", "\u{1F47B}", "\u{1F419}"].includes(a.emoji) || typeof a.id !== "string" || !a.id || a.id.length > 100 || typeof a.name !== "string" || !a.name || a.name.length > 200)) throw Error("The security rehearsal requires its three named stand-ins.");
            const plan = planHeist("111", "33", "security-rehearsal-v1", actors.map(({ id, name, emoji }) => ({ id, name, emoji })), "rehearsal");
            if (!this.heist.start(plan)) throw Error("The office cannot begin a security rehearsal while decorating.");
            this.putting.away(view);
            break;
          }
          case "incident": {
            const model = this[action.model];
            if (model.snapshot?.id !== action.incident) throw Error("That incident has already ended.");
            const allowed = { heist: ["intercept", "follow", "recover", "finish"], flight: ["turn", "destination", "land", "finish"], race: ["support", "chooseRoute", "chooseHandoff", "finish"] };
            if (!allowed[action.model].includes(action.method) || this.estate.moving) throw Error("This incident action is unavailable.");
            this.putting.away(view);
            const method = model[action.method], accepted = method.apply(model, action.args);
            if (action.model === "flight" && action.method === "land" && accepted && this.paused) this.flight.finish("expedited");
            break;
          }
          case "estate":
            this.estate[action.method]();
            break;
          case "design":
            this.design = readDesign(action.design);
            this.incidents.designEditing = action.editing;
            if (action.editing) this.putting.away(view);
            this.putting.environment(this.estate.current, this.design);
            break;
          case "inspect":
            if (this.policy.hovering) this.scoring.inspect(action.category, action.identity);
            break;
        }
        this.publish();
        return true;
      } catch (error) {
        return this.reject(command, error.message);
      }
    }
    reject(command, reason) {
      this.commands.set(command.id, reason);
      while (this.commands.size > 2048) this.commands.delete(this.commands.keys().next().value);
      this.emit({ kind: "rejected", id: command.id, reason });
      return false;
    }
    stop(status) {
      if (status !== "replaced") this.putting.suspend();
      ++this.generation;
      this.custodial.stop();
      this.incidents.finish("cancelled");
      this.estate.finish();
      this.scoring.finish(status);
      this.status = status === "replaced" ? "stopped" : status;
      this.paused = false;
      this.discoveries.finish(status === "replaced");
      this.emit({ kind: "discoveries", state: this.discoveries.snapshot() });
      for (const resolve of this.waiters) resolve();
      this.waiters.clear();
      this.publish();
    }
    fire() {
      if (this.status === "failed") return;
      ++this.generation;
      this.putting.suspend();
      this.custodial.stop();
      this.incidents.finish("cancelled");
      this.estate.finish();
      this.scoring.fire();
      this.status = "failed";
      this.fired = { acknowledged: false };
      if (this.cue) this.cue = { ...this.cue, fired: true, vomiting: false, vomitPhase: 1 };
      this.paused = false;
      this.discoveries.finish();
      this.emit({ kind: "discoveries", state: this.discoveries.snapshot() });
      this.publish();
    }
    start(mandate, policy, design) {
      this.stop("replaced");
      this.fired = void 0;
      const generation = ++this.generation;
      this.mandate = mandate;
      this.policy = { ...policy };
      if (this.feline.snapshot.enabled !== (policy.cat !== false)) this.feline.configure(policy.cat !== false, this.custodial);
      this.design = design;
      this.paused = false;
      this.stepCredit = false;
      this.cue = void 0;
      this.previous = void 0;
      this.error = void 0;
      this.packet = void 0;
      this.folios = [];
      this.finds = [];
      this.recent = [];
      this.observed = 0;
      this.appointments = 0n;
      this.nextRace = BigInt(racePolicy.firstAppointments);
      this.pendingRace = void 0;
      this.raceSequence = 0n;
      this.incidents.begin(mandate);
      this.through = "0";
      if (policy.hovering) {
        this.scoring.begin(mandate, policy.authority, { runtime: policy.runtime, engine: policy.engine, companions: String(policy.companions), flights: String(policy.flights), heists: String(policy.heists), races: String(policy.races) });
        this.runId = this.scoring.runId;
      } else this.runId = crypto.randomUUID();
      this.discoveries.begin(this.runId);
      this.status = "requesting";
      this.publish();
      void this.produce(generation).catch((error) => {
        if (!this.current(generation)) return;
        this.error = error.message;
        this.stop("interrupted");
      });
    }
    async produce(generation) {
      let start = 1n;
      const limit = BigInt(this.mandate), stream = limit > 1000n;
      do {
        if (!await this.unheld(generation)) return;
        const count = stream ? Number(limit - start + 1n < 100n ? limit - start + 1n : 100n) : Number(limit), began = performance.now();
        const runtime_mode = this.policy.runtime === "server" ? "server" : "browser";
        let answer, packet, lines;
        try {
          answer = await this.runtime.proclamation(stream ? `/fizzbuzz/window?start=${start}&count=${count}` : `/fizzbuzz?limit=${limit}`);
          packet = await readProclamation(answer);
          if (!answer.ok) throw Error(`Proclamation desk returned ${answer.status}. No second request was submitted.`);
          lines = packet.text ? packet.text.trimEnd().split(/\r?\n/) : [];
          if (lines.length !== count) throw Error("The response did not contain the authorized number of lines.");
        } catch (error) {
          if (start === 1n) this.usage({ event: "slopbuzz_demo_run", outcome: "failure", runtime_mode, duration_ms: performance.now() - began });
          throw error;
        }
        if (start === 1n) this.usage({ event: "slopbuzz_demo_run", outcome: "success", runtime_mode, duration_ms: performance.now() - began, cache_outcome: stream ? "BYPASS" : packet.cache });
        if (!this.current(generation)) return;
        if (!await this.unheld(generation)) return;
        this.packet = packet;
        this.headers = Object.fromEntries(answer.headers);
        this.status = "running";
        if (this.policy.hovering) this.scoring.receive(scoringEvidence(packet.work, String(start), lines.length, this.mandate));
        this.emit({ kind: "packet", run: this.runId, packet, headers: this.headers, latency: performance.now() - began });
        this.publish();
        const packetContext = { start: String(start), count: lines.length }, envelope = observationEnvelope(packet, packetContext.start, packetContext.count);
        if (!await this.play(planOfficeSteps(envelope.prefix, { id: `${this.runId}:${start}:prefix`, previous: this.previous }), generation)) return;
        const fast = !this.policy.hovering && Number(this.policy.cadence) === 0;
        if (fast && lines.length) {
          const folios = lines.map((text2, i) => ({ ordinal: String(start + BigInt(i)), text: text2, events: envelope.groups.get(String(start + BigInt(i))) || [], cache: packet.cache, runtime: packet.runtime, recorded: packet.recorded, packet, packetContext }));
          const finds = await this.commitDisclosures(String(start), lines, generation);
          if (!finds) return;
          this.folios = [...this.folios, ...folios].slice(-1e3);
          this.finds = [...this.finds, ...finds].slice(-100);
          this.discoveries.remember(finds);
          this.emit({ kind: "discoveries", state: this.discoveries.snapshot() });
          this.emitFolios(folios, finds);
          this.publish();
        }
        for (let i = 0; !fast && i < lines.length; i++) {
          if (!await this.unheld(generation)) return;
          const ordinal = String(start + BigInt(i)), folio = { ordinal, text: lines[i], events: envelope.groups.get(ordinal) || [], cache: packet.cache, runtime: packet.runtime, recorded: packet.recorded, packet, packetContext };
          let disclosed = false;
          const disclose = async (manual = false) => {
            if (disclosed || !this.current(generation)) return;
            disclosed = true;
            await this.discloseFolio(folio, generation, manual);
          };
          if (!await this.play(planFolio(folio, this.runId + ":" + ordinal, this.previous), generation, disclose)) return;
          await disclose();
          if (!this.current(generation)) return;
          if (i + 1 < lines.length) {
            if (!await this.unheld(generation)) return;
          } else {
            while (this.current(generation) && (this.incidents.active || this.estate.moving)) await this.wait();
            if (!this.current(generation)) return;
          }
          if (i + 1 < lines.length && !this.policy.hovering && Number(this.policy.cadence) > 0) {
            let elapsed = 0;
            while (elapsed < Number(this.policy.cadence)) {
              await this.wait();
              if (!this.current(generation)) return;
              if (!this.paused) elapsed += this.advanceMs;
            }
          }
        }
        if (!await this.play(planOfficeSteps(envelope.suffix, { id: `${this.runId}:${start}:suffix`, previous: this.previous }), generation)) return;
        start += BigInt(lines.length);
        if (fast && stream && start <= limit) {
          await this.wait();
          if (!this.current(generation)) return;
        }
      } while (stream && start <= limit && this.current(generation));
      while (this.current(generation) && (this.incidents.active || this.estate.moving)) await this.wait();
      if (!this.current(generation)) return;
      this.status = "completed";
      this.scoring.finish("completed");
      this.custodial.practice();
      this.discoveries.finish();
      this.emit({ kind: "discoveries", state: this.discoveries.snapshot() });
      this.publish();
    }
    emitFolios(folios, finds) {
      this.emit({ kind: "disclosed", run: this.runId, folios: folios.map(({ packet, ...folio }) => folio), finds });
    }
    async commitDisclosures(start, lines, generation, manual = false) {
      const authority = this.policy.companions ? this.policy.authority : void 0;
      let finds = [];
      let unavailable = false;
      if (authority) try {
        finds = await this.evidence.load(start, lines, this.mandate, authority);
      } catch {
        unavailable = true;
      }
      if (!await this.unheld(generation, manual)) return;
      if (this.paused && !manual) this.stepCredit = false;
      if (this.policy.hovering) await this.scoring.disclose(start, lines, authority, async () => {
        if (unavailable) throw Error("Companion evidence unavailable.");
        return finds;
      });
      if (this.current(generation)) this.through = String(BigInt(start) + BigInt(lines.length) - 1n);
      return this.current(generation) ? finds : void 0;
    }
    async discloseFolio(folio, generation, manual = false) {
      const finds = await this.commitDisclosures(folio.ordinal, [folio.text], generation, manual);
      if (!finds) return;
      this.folios.push(folio);
      if (this.folios.length > 1e3) this.folios.shift();
      this.finds.push(...finds);
      this.finds = this.finds.slice(-100);
      this.discoveries.remember(finds);
      this.emit({ kind: "discoveries", state: this.discoveries.snapshot() });
      this.emitFolios([folio], finds);
      for (const d of finds) this.appoint(d);
      this.raceBoundary(folio.ordinal);
      this.publish();
    }
    async play(steps, generation, disclose) {
      if (!this.policy.hovering) return this.current(generation);
      this.stepCount = steps.length;
      for (const [index, step] of steps.entries()) {
        if (!this.current(generation)) return false;
        if (!await this.unheld(generation)) return false;
        this.stepIndex = index;
        let elapsed = 0, manual = false, blockedMs = 0, vomited = false;
        let vomit;
        const travel = new TabletMessTravel(this.feline.floor, this.director.route(step, this.estate.current), step.arriveMs, stepDuration(step));
        this.cue = cueAt(step, 0);
        this.publish();
        while (elapsed < stepDuration(step)) {
          await this.wait();
          if (!this.current(generation)) return false;
          if (this.incidents.active || this.estate.moving || this.paused && !this.stepCredit) continue;
          const rate = officeCadenceRate(this.policy.cadence);
          manual ||= this.stepCredit;
          travel.route(this.director.route(step, this.estate.current));
          elapsed = travel.advance(this.advanceMs, this.stepCredit ? 1e6 : rate === Infinity ? 12 : rate);
          if (travel.blocked) {
            blockedMs += this.advanceMs;
            if (!vomited) {
              vomit = this.feline.tabletVomit(travel.position);
              vomited = true;
            }
            this.cue = { ...cueAt(step, elapsed), file: { ...travel.position }, blocked: true, vomit, vomiting: blockedMs < 1800, vomitPhase: Math.min(1, blockedMs / 1800) };
            if (blockedMs >= 1800 && !this.custodial.snapshot.unlocked) {
              this.fire();
              return false;
            }
          } else {
            blockedMs = 0;
            vomited = false;
            vomit = void 0;
            this.cue = { ...cueAt(step, elapsed), file: { ...travel.position } };
          }
        }
        this.stepCredit = false;
        this.cue = cueAt(step, stepDuration(step));
        this.previous = step;
        if (step.source === "recorded") this.scoring.observeWork(step.event, step.id);
        if (step.publication) await disclose?.(manual);
        if (!this.current(generation)) return false;
        this.observed++;
        this.publish();
      }
      return this.current(generation);
    }
    appoint(d) {
      this.recent.push(d);
      this.recent = this.recent.slice(-100);
      this.appointments++;
      if (!this.policy.hovering) return;
      const ordinal = d.assignment.ordinal, cast = [d, ...this.recent.slice().reverse()].filter((p, i, all) => p.strategy === d.strategy && all.findIndex((a) => a.companion.id === p.companion.id) === i).slice(0, 3).map((p) => p.companion);
      this.incidents.flightsAvailable = this.policy.flights;
      if (this.policy.heists && heistEligible(ordinal) && this.incidents.admits("heist", ordinal) && this.heist.start(planHeist(this.mandate, ordinal, d.strategy, cast))) this.incidents.record("heist", ordinal);
      if (this.policy.flights && flightEligible(ordinal) && this.incidents.admits("flight", ordinal) && this.flight.start(planFlight(this.mandate, ordinal, d.assignment.flavor, d.strategy, cast))) this.incidents.record("flight", ordinal);
      if (this.policy.races && !this.pendingRace && this.appointments >= this.nextRace && cast.length >= 2) {
        this.pendingRace = cast;
        this.incidents.requestRace();
      }
    }
    raceBoundary(ordinal) {
      if (!this.pendingRace || !this.policy.races || !this.policy.hovering || !this.incidents.admits("race", ordinal)) return;
      if (this.race.start(planRace(this.mandate, ordinal, this.pendingRace))) {
        this.incidents.record("race", ordinal);
        this.pendingRace = void 0;
        this.nextRace = this.appointments + raceInterval(this.mandate, ++this.raceSequence);
      }
    }
  };

  // web/live-office-storage.ts
  var liveLegacyKeys = ["slopbuzz:traction:v1", scoringStorageKey, cabinetStorageKey, portfolioStorageKey, discoveryStorageKey, "slopbuzz:custodial:v1", "slopbuzz:putting:v1", "slopbuzz:feline:v1"];
  var LiveOfficeStorage = class _LiveOfficeStorage {
    values = /* @__PURE__ */ new Map();
    dirty = false;
    changedKeys = /* @__PURE__ */ new Set();
    flushing;
    pending = false;
    db;
    constructor(db) {
      this.db = db;
    }
    static async open(name, legacy) {
      let db;
      try {
        db = await new Promise((resolve, reject) => {
          const r = indexedDB.open(name, 1);
          r.onupgradeneeded = () => r.result.createObjectStore("state");
          r.onsuccess = () => resolve(r.result);
          r.onerror = () => reject(r.error);
        });
      } catch {
      }
      const store = new _LiveOfficeStorage(db);
      if (db) try {
        await new Promise((resolve, reject) => {
          const tx = db.transaction("state", "readonly"), r = tx.objectStore("state").getAllKeys();
          r.onsuccess = () => {
            for (const key4 of r.result) {
              const read = tx.objectStore("state").get(key4);
              read.onsuccess = () => {
                if (typeof read.result === "string") store.values.set(String(key4), read.result);
              };
            }
          };
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch {
        store.db = void 0;
      }
      for (const key4 of liveLegacyKeys) if (!store.values.has(key4) && typeof legacy[key4] === "string") {
        store.values.set(key4, legacy[key4]);
        store.mark(key4);
      }
      if (!store.getItem("feline-imported")) {
        for (const [key4, value] of Object.entries(legacy)) if (/^slopbuzz:feline:v1:mess:[1-9][0-9]*$/.test(key4)) store.setItem("feline-mess:" + key4.split(":").at(-1), value);
        store.setItem("feline-imported", "true");
      }
      return store;
    }
    getItem(key4) {
      return this.values.get(key4) || null;
    }
    entries(prefix) {
      return [...this.values].filter(([key4]) => key4.startsWith(prefix));
    }
    setItem(key4, value) {
      if (this.values.get(key4) === value) return;
      this.values.set(key4, value);
      this.mark(key4);
    }
    removeItem(key4) {
      if (this.values.delete(key4)) this.mark(key4);
    }
    mark(key4) {
      this.changedKeys.add(key4);
      this.dirty = true;
      if (!this.pending) {
        this.pending = true;
        queueMicrotask(() => {
          this.pending = false;
          void this.flush();
        });
      }
    }
    async flush() {
      if (this.flushing) return this.flushing;
      if (!this.dirty || !this.db) return;
      this.flushing = (async () => {
        while (this.dirty && this.db) {
          this.dirty = false;
          const values = [...this.changedKeys].map((key4) => [key4, this.values.get(key4)]), db = this.db;
          this.changedKeys.clear();
          try {
            await new Promise((resolve, reject) => {
              const tx = db.transaction("state", "readwrite");
              for (const [key4, value] of values) if (value === void 0) tx.objectStore("state").delete(key4);
              else tx.objectStore("state").put(value, key4);
              tx.oncomplete = () => resolve();
              tx.onerror = () => reject(tx.error);
              tx.onabort = () => reject(tx.error);
            });
          } catch {
            this.db = void 0;
          }
        }
      })().finally(() => {
        this.flushing = void 0;
        if (this.dirty && this.db) void this.flush();
      });
      return this.flushing;
    }
    get persistent() {
      return !!this.db;
    }
  };

  // web/live-office-delivery.ts
  var LiveOfficeDelivery = class {
    visible = false;
    awaiting = false;
    sequence;
    run;
    dirty = false;
    pending;
    sentAt = 0;
    send;
    joined;
    now;
    constructor(send, joined, now = Date.now) {
      this.send = send;
      this.joined = joined;
      this.now = now;
    }
    post(message) {
      if ((message.kind === "traction" || message.kind === "feline-messes") && (!this.visible || this.dirty || this.awaiting && this.now() - this.sentAt > 250)) {
        this.dirty = true;
        return;
      }
      if (message.kind === "score" || message.kind === "packet" || message.kind === "disclosed" || message.kind === "discoveries") {
        const run = message.kind === "score" ? message.state.current?.id : message.kind === "discoveries" ? message.state.run ?? this.run : message.run;
        if (this.dirty || run !== this.run || !this.visible || this.awaiting && this.now() - this.sentAt > 250) {
          this.dirty = true;
          return;
        }
      }
      if (message.kind === "snapshot") {
        if (this.dirty && !this.awaiting && this.visible) {
          this.synchronize();
          return;
        }
        if (this.awaiting || !this.visible && this.now() - this.sentAt < 1e3) {
          this.pending = message;
          return;
        }
      }
      if (message.kind === "snapshot" || message.kind === "joined") {
        this.awaiting = true;
        this.sequence = message.snapshot.sequence;
        this.run = message.snapshot.run;
        this.sentAt = this.now();
        this.pending = void 0;
      }
      this.send(message);
    }
    synchronize() {
      this.dirty = false;
      this.post(this.joined());
    }
    acknowledge(sequence) {
      if (sequence !== this.sequence) return;
      this.awaiting = false;
      this.flush();
    }
    flush() {
      if (this.awaiting) return;
      if (this.dirty && this.visible) this.synchronize();
      else if (this.pending) this.post(this.pending);
    }
  };

  // web/live-office-protocol.ts
  var liveOfficeProtocol = 1;

  // web/live-office-worker.ts
  var clients = /* @__PURE__ */ new Set();
  var engine;
  var runtime;
  var initializing;
  var revision = "";
  var audio;
  var publisher;
  var instance = crypto.randomUUID();
  var checkpoint = () => {
  };
  function post(client, message) {
    client.delivery.post(message);
  }
  function election() {
    const previousAudio = audio, previousPublisher = publisher;
    const eligible = [...clients].filter((c) => c.ready && c.visible && c.eligible);
    audio = eligible.find((c) => c.focused) || eligible.find((c) => c === audio) || eligible[0];
    const presenters = [...clients].filter((c) => c.ready && c.presenting);
    publisher = presenters.find((c) => c === publisher && c.visible) || presenters.find((c) => c.visible) || presenters.find((c) => c === publisher) || presenters[0];
    if (audio !== previousAudio || publisher !== previousPublisher) for (const c of clients) post(c, { kind: "presenter", audio: c === audio, publisher: c === publisher });
  }
  self.onconnect = (event) => {
    const port = event.ports[0];
    const delivery = new LiveOfficeDelivery((message) => {
      try {
        port.postMessage(message);
      } catch {
        clients.delete(client);
      }
    }, () => engine.joined());
    const client = { id: crypto.randomUUID(), port, delivery, visible: false, eligible: false, focused: false, last: Date.now(), ready: false };
    clients.add(client);
    client.port.start();
    client.port.onmessage = async (event2) => {
      const message = event2.data;
      client.last = Date.now();
      try {
        if (message.kind === "connect") {
          if (message.protocol !== liveOfficeProtocol) throw Error("This tour uses a different office protocol. Open it from the running demo.");
          initializing ??= (async () => {
            revision = message.config.revision;
            const ownership = new AbortController();
            if (message.config.mode === "browser") void startRuntimeOwner({ config: message.config, scope: message.scope }, true, ownership.signal).catch((error) => {
              if (!ownership.signal.aborted) console.error("Shared runtime ownership failed", error);
            });
            runtime = message.config.mode === "server" ? new ServerRuntimeClient(message.config) : new BrowserRuntimeClient(message.config, message.scope, void 0, false, true);
            if (message.config.mode === "browser") {
              const owner = await runtime.ownerIdentity();
              if (!owner.leader.startsWith("live:") || owner.revision !== message.config.revision) {
                ownership.abort();
                runtime.close();
                throw Error("An older page owns the audit runtime. This tab can use ordinary playback; close the older pages and reload to enable shared tours.");
              }
            }
            const storage = await LiveOfficeStorage.open("slopbuzz:live-office:" + message.scope, message.legacy);
            const scoreStorage = { getItem: (key4) => storage.getItem(key4), setItem: (key4, value) => {
              storage.setItem(key4, value);
              if (!storage.persistent) throw Error("Persistent score storage is unavailable.");
            } };
            const scoring = new EnterpriseScoringService(scoreStorage);
            scoring.checkpoint();
            let layout = foundingEstate, design, policy, puttingSaved, savedRun;
            try {
              puttingSaved = JSON.parse(storage.getItem("slopbuzz:putting:v1") || "null");
            } catch {
            }
            try {
              const saved = JSON.parse(storage.getItem("session") || "null");
              if (saved) {
                savedRun = saved;
                layout = parseLayoutToken(layoutToken(saved.layout));
                if (saved.design) design = readDesign(saved.design);
                if (saved.run === scoring.snapshot().current?.id) policy = saved.policy;
                puttingSaved = saved.putting ?? puttingSaved;
              }
            } catch {
            }
            let custodialSaved;
            try {
              custodialSaved = JSON.parse(storage.getItem("custodial") || storage.getItem("slopbuzz:custodial:v1") || "null");
            } catch {
            }
            let felineSaved;
            try {
              felineSaved = JSON.parse(storage.getItem("feline") || storage.getItem("slopbuzz:feline:v1") || "null");
            } catch {
            }
            const felineMesses = storage.entries("feline-mess:").flatMap(([, value]) => {
              try {
                return [JSON.parse(value)];
              } catch {
                return [];
              }
            });
            let tractionSaved;
            try {
              tractionSaved = JSON.parse(storage.getItem("slopbuzz:traction:v1") || "null");
            } catch {
            }
            engine = new LiveOfficeEngine(crypto.randomUUID(), runtime, scoring, layout, new LiveDiscoveryLedger(storage), design, policy, custodialSaved, puttingSaved, savedRun, felineSaved, felineMesses, tractionSaved);
            checkpoint = () => {
              storage.setItem("slopbuzz:traction:v1", JSON.stringify(engine.traction.saved()));
              engine.feline.storageAvailable(storage.persistent);
              storage.setItem("feline", JSON.stringify(engine.feline.saved()));
              storage.setItem("session", JSON.stringify(engine.snapshot()));
              storage.setItem("custodial", JSON.stringify(engine.custodial.saved()));
            };
            let persistedAt = 0, lastGolf = "";
            engine.subscribe((event3) => {
              if (event3.kind === "feline-messes") {
                for (const m of event3.delta.added) storage.setItem("feline-mess:" + m.id, JSON.stringify(m));
                for (const id of event3.delta.removed) storage.removeItem("feline-mess:" + id);
                checkpoint();
              }
              if (event3.kind === "usage") {
                if (publisher?.ready) post(publisher, event3);
                return;
              }
              for (const c of clients) if (c.ready) post(c, event3);
              const golf = engine.putting.revision;
              if (event3.kind === "score" || event3.kind === "snapshot" && (Date.now() - persistedAt > 1e3 || golf !== lastGolf)) {
                persistedAt = Date.now();
                lastGolf = golf;
                engine.putting.storageAvailable(storage.persistent);
                checkpoint();
              }
            });
            setInterval(() => {
              engine.tick(performance.now());
              for (const c of clients) {
                if (Date.now() - c.last > 45e3) {
                  clients.delete(c);
                  engine.releaseView(c.id);
                } else c.delivery.flush();
              }
              engine.incidents.designEditing = [...clients].some((c) => c.editing);
              election();
            }, 50);
          })();
          await initializing;
          if (message.config.revision !== revision) throw Error("This live office belongs to another release. Keep its existing tabs open and open the tour from that demo.");
          const notice = message.session && message.session !== engine.session ? "That live session has ended. Its saved score remains in this browser. This view is connected to the current office; no old mandate was restarted." : void 0;
          client.ready = true;
          post(client, { kind: "ready", id: message.id, session: engine.session, view: client.id, notice });
          post(client, engine.joined());
          election();
          return;
        }
        if (!client.ready || !engine) throw Error("The live office is not connected.");
        if (message.kind === "request") {
          const response = await (message.proclamation ? runtime.proclamation(message.path) : runtime.request(message.path, { method: message.method, headers: message.headers }));
          post(client, { kind: "reply", id: message.id, result: { status: response.status, headers: Object.fromEntries(response.headers), body: await response.text() } });
        } else if (message.kind === "command") {
          if (message.command.action.kind === "design") {
            client.editing = message.command.action.editing;
            message.command.action.editing = [...clients].some((c) => c.editing);
          }
          if (engine.command(message.command, client.id) && message.command.action.kind !== "custodial-input") checkpoint();
        } else if (message.kind === "ack") {
          delivery.acknowledge(message.sequence);
        } else if (message.kind === "presence") {
          if (!clients.has(client)) {
            clients.add(client);
            delivery.synchronize();
          }
          Object.assign(client, { visible: message.visible, eligible: message.eligible, focused: message.focused, presenting: message.presenting });
          engine.custodial.presence(client.id, message.visible && message.focused && message.eligible);
          delivery.visible = message.visible;
          delivery.flush();
          election();
        } else if (message.kind === "detach") {
          clients.delete(client);
          engine.releaseView(client.id);
          checkpoint();
          client.port.close();
          engine.incidents.designEditing = [...clients].some((c) => c.editing);
          election();
        }
      } catch (error) {
        if ("id" in message) post(client, { kind: "reply", id: message.id, error: error.message });
        else post(client, { kind: "rejected", id: "", reason: error.message });
      }
    };
    post(client, { kind: "hello", instance });
  };
})();
