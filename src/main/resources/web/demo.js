// Generated from web/*.ts by scripts/build.ts. Do not edit.

// web/office-live-state.ts
var liveTraction = { saved: void 0, revision: 0 };
var liveFelineMesses = /* @__PURE__ */ new Map();
var liveOffice = { listeners: /* @__PURE__ */ new Set(), synchronizing: false };
var cancelLocalIncidents = /* @__PURE__ */ new Set();
var liveRunning = () => !!liveOffice.snapshot && ["requesting", "running"].includes(liveOffice.snapshot.status);
function observeLiveOffice(listener) {
  liveOffice.listeners.add(listener);
  return () => liveOffice.listeners.delete(listener);
}
function attachLiveOffice(connection) {
  liveOffice.connection = connection;
  connection.subscribe((event) => {
    if (event.kind === "joined") {
      liveTraction.saved = event.traction;
      liveTraction.revision++;
    }
    if (event.kind === "traction" && liveTraction.saved) {
      const cells = new Map(liveTraction.saved.cells);
      for (const [key5, at] of event.delta.set) cells.set(key5, at);
      for (const key5 of event.delta.removed) cells.delete(key5);
      liveTraction.saved = { ...liveTraction.saved, cells: [...cells], estate: event.delta.estate ?? liveTraction.saved.estate, floors: event.delta.floors ?? liveTraction.saved.floors };
      liveTraction.revision++;
    }
  });
  connection.subscribe((event) => {
    if (event.kind === "joined") {
      liveFelineMesses.clear();
      for (const m of event.messes || []) liveFelineMesses.set(m.id, m);
    }
    if (event.kind === "feline-messes") {
      for (const m of event.delta.added) liveFelineMesses.set(m.id, m);
      for (const id of event.delta.removed) liveFelineMesses.delete(id);
    }
  });
  connection.subscribe((event) => {
    if (event.kind !== "snapshot" && event.kind !== "joined") return;
    liveOffice.synchronizing = event.kind === "joined";
    try {
      if (event.snapshot.run !== liveOffice.snapshot?.run) for (const cancel of cancelLocalIncidents) cancel();
      liveOffice.snapshot = event.snapshot;
      for (const listener of liveOffice.listeners) listener();
    } finally {
      liveOffice.synchronizing = false;
    }
  });
}
function liveIncident(model2, local5) {
  cancelLocalIncidents.add(() => {
    const value = local5;
    if (value.active) value.finish("cancelled");
  });
  const methods = { heist: ["intercept", "follow", "recover", "finish"], flight: ["turn", "destination", "land", "finish"], race: ["support", "chooseRoute", "chooseHandoff", "finish"] };
  return new Proxy(local5, { get(target, key5) {
    const state = liveOffice.snapshot, remote2 = !!state?.run && liveRunning();
    if (key5 === "subscribe") return (listener) => {
      const off = target.subscribe(listener), remoteOff = observeLiveOffice(listener);
      return () => {
        off();
        remoteOff();
      };
    };
    if (remote2) {
      if (key5 === "snapshot") return state[model2];
      if (key5 === "active") return !!state[model2];
      if (key5 === "records") return state[`${model2}Records`];
      if (typeof key5 === "string" && methods[model2].includes(key5)) return (...args) => {
        const incident = state[model2];
        if (incident) liveOffice.connection?.command({ kind: "incident", model: model2, incident: incident.id, method: key5, args });
      };
      if (["start", "advance", "recordPoints", "relocated"].includes(String(key5))) return () => false;
    }
    if (key5 === "records" && state?.run) return [...state[`${model2}Records`], ...Reflect.get(target, key5, target)];
    const value = Reflect.get(target, key5, target);
    if (typeof value === "function" && typeof key5 === "string" && methods[model2].includes(key5) && key5 !== "finish") return (...args) => {
      document.dispatchEvent(new Event("putting-yield"));
      return value.apply(target, args);
    };
    return typeof value === "function" ? value.bind(target) : value;
  } });
}
function liveIncidentGate(local5) {
  return new Proxy(local5, { get(target, key5) {
    if (liveRunning()) {
      const s = liveOffice.snapshot;
      if (key5 === "active") return !!(s.heist || s.flight || s.race);
      if (key5 === "kind") return s.heist ? "heist" : s.flight ? "flight" : s.race ? "race" : void 0;
      if (["begin", "finish", "acquire", "release", "record", "admits", "captureHeist", "requestRace", "cancelRace"].includes(String(key5))) return () => false;
    }
    if (key5 === "subscribe") return (listener) => {
      const off = target.subscribe(listener), remoteOff = observeLiveOffice(listener);
      return () => {
        off();
        remoteOff();
      };
    };
    const value = Reflect.get(target, key5, target);
    return typeof value === "function" ? value.bind(target) : value;
  } });
}
function liveEstate(local5) {
  let previous;
  const listeners4 = /* @__PURE__ */ new Set();
  observeLiveOffice(() => {
    const s = liveOffice.snapshot, prior = previous;
    const before = prior?.relocation, after = s.relocation;
    previous = s;
    if (!s.run) return;
    const changed = prior?.run && (prior.layout.seed !== s.layout.seed || prior.layout.edition !== s.layout.edition);
    const event = after ? { kind: before?.id === after.id ? "progress" : "staged", relocation: after } : before ? { kind: s.layout.edition === before.to.edition ? "committed" : "cancelled", relocation: { ...before, progress: 1 } } : changed ? { kind: "committed", relocation: { id: s.layout.edition, from: prior.layout, to: s.layout, progress: 1, phase: "returning" } } : void 0;
    if (event) for (const listener of listeners4) listener(event);
  });
  return new Proxy(local5, { get(target, key5) {
    if (key5 === "subscribe") return (listener) => {
      listeners4.add(listener);
      const off = target.subscribe(listener);
      return () => {
        listeners4.delete(listener);
        off();
      };
    };
    const s = liveOffice.snapshot;
    if (s?.run) {
      if (key5 === "current") return s.layout;
      if (key5 === "relocation") return s.relocation;
      if (key5 === "moving") return !!s.relocation;
      if (key5 === "displayed") return s.relocation && s.relocation.progress >= 0.72 ? s.relocation.to : s.layout;
      if (key5 === "advance") return () => {
      };
      if (["request", "reorganize"].includes(String(key5))) return () => {
        liveOffice.connection?.command({ kind: "estate", method: key5 });
        return s.layout;
      };
      if (["finish", "cancel"].includes(String(key5))) return () => false;
    }
    const value = Reflect.get(target, key5, target);
    return typeof value === "function" ? value.bind(target) : value;
  } });
}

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

// web/office-content.ts
var prop = (id, name, object, story, a, aa, b, bb) => ({ id, name, object, story, actions: [{ label: a, answer: aa }, { label: b, answer: bb }] });
var officeVersion = "office-v1";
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
var roomById = (id) => rooms.find((r) => r.id === id);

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
function generate(seed2, edition2, rows, columns) {
  if (!/^[a-f0-9]{32}$/.test(seed2) || !Number.isSafeInteger(edition2) || edition2 < 0 || edition2 > 1e6) throw new Error("Facilities received an unfamiliar estate charter.");
  const rng = random(seed2 + ":" + edition2), slots = Array.from({ length: rows * columns }, (_, i) => i), amenitySlot = rows === 3 ? Math.floor(rng() * 9) : -1;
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
  return Object.freeze({ version: layoutVersion, seed: seed2, edition: edition2, rows, columns, placements: Object.freeze(placements), amenity, bounds: Object.freeze({ minX: -columns * width / 2, maxX: columns * width / 2, minZ: -rows * depth / 2, maxZ: rows * depth / 2 }) });
}
var rowEstate = { create: (s, e) => generate(s, e, 2, 4) };
var squareEstate = { create: (s, e) => generate(s, e, 3, 3) };
function estate(seed2, edition2) {
  return (edition2 % 2 ? squareEstate : rowEstate).create(seed2, edition2);
}
var foundingEstate = estate("00000000000000000000000000000000", 0);
function nextEstate(layout2) {
  if (layout2.edition >= 1e6) throw new Error("One million transformations require a new company.");
  return estate(layout2.seed, layout2.edition + 1);
}
function layoutToken(layout2) {
  return layout2.version + "." + layout2.seed + "." + layout2.edition;
}
function parseLayoutToken(token) {
  const m = /^estate-v1\.([a-f0-9]{32})\.(0|[1-9][0-9]{0,6})$/.exec(token);
  if (!m) throw new Error("This relocation memo uses an unfamiliar estate charter.");
  return estate(m[1], Number(m[2]));
}
function addresses(layout2) {
  const placement = (room) => {
    const p = layout2.placements.find((p2) => p2.room === room);
    if (!p) throw new Error("The estate has misplaced " + room + ".");
    return p;
  };
  const local5 = (room, point) => {
    const p = placement(room), c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    return { x: rounded(p.position.x + point.x * c + point.z * s), y: point.y, z: rounded(p.position.z - point.x * s + point.z * c) };
  };
  return { placement, local: local5, resolve: (a) => local5(a.room, stationOffsets[a.station]), door: (room) => local5(room, { x: 0, y: 0, z: 2.75 }), outside: (room) => local5(room, { x: 0, y: 0, z: depth / 2 }) };
}
var pointKey = (p) => rounded(p.x) + "," + rounded(p.z);
function corridorGraph(layout2) {
  const points = /* @__PURE__ */ new Map(), links = /* @__PURE__ */ new Map(), book = addresses(layout2);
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
  const xs = Array.from({ length: layout2.columns + 1 }, (_, i) => rounded(layout2.bounds.minX + i * width)), zs = Array.from({ length: layout2.rows + 1 }, (_, i) => rounded(layout2.bounds.minZ + i * depth));
  for (const z of zs) {
    const row = [...xs.map((x) => ({ x, y: 0, z })), ...layout2.placements.map((p) => book.outside(p.room)).filter((p) => Math.abs(p.z - z) < 1e-3)].sort((a, b) => a.x - b.x);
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
function routes(layout2) {
  const book = addresses(layout2), graph = corridorGraph(layout2);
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
function validateEstate(layout2) {
  if (layout2.version !== layoutVersion || !Number.isSafeInteger(layout2.edition) || layout2.edition < 0 || layout2.edition > 1e6 || !/^[a-f0-9]{32}$/.test(layout2.seed) || layout2.rows !== (layout2.edition % 2 ? 3 : 2) || layout2.columns !== (layout2.edition % 2 ? 3 : 4)) throw new Error("The estate charter has an unsupported topology or edition.");
  if (layout2.placements.length !== 8 || new Set(layout2.placements.map((p) => p.room)).size !== 8 || new Set(layout2.placements.map((p) => p.slot)).size !== 8) throw new Error("Every department requires one unique office.");
  for (const p of layout2.placements) {
    if (!rooms.some((r) => r.id === p.room) || !Number.isInteger(p.slot) || p.slot < 0 || p.slot >= layout2.rows * layout2.columns || p.address !== slotAddress(p.slot, layout2.columns) || ![p.position.x, p.position.y, p.position.z].every(Number.isFinite) || distance(p.position, slotPosition(p.slot, layout2.rows, layout2.columns)) > 1e-5 || ![0, Math.PI].includes(p.yaw) || p.partition !== "classic" && !partitionStyles.some((s) => s.id === p.partition)) throw new Error("A department has an unrecognized address or partition.");
  }
  if (layout2.rows === 3 !== !!layout2.amenity || layout2.amenity && layout2.placements.some((p) => p.slot === layout2.amenity.slot)) throw new Error("The amenity has occupied a department.");
  if (!Object.values(layout2.bounds).every(Number.isFinite) || layout2.bounds.minX !== -layout2.columns * width / 2 || layout2.bounds.maxX !== layout2.columns * width / 2 || layout2.bounds.minZ !== -layout2.rows * depth / 2 || layout2.bounds.maxZ !== layout2.rows * depth / 2) throw new Error("The estate bounds do not match its charter.");
  if (layout2.amenity) {
    const a = layout2.amenity;
    if (!["atrium", "breakroom"].includes(a.kind) || !Number.isInteger(a.slot) || a.slot < 0 || a.slot >= 9 || a.address !== slotAddress(a.slot, layout2.columns) || !Object.values(a.position).every(Number.isFinite) || distance(a.position, slotPosition(a.slot, layout2.rows, layout2.columns)) > 1e-5) throw new Error("The amenity has no valid address.");
  }
  const planner = routes(layout2);
  for (const from of rooms) for (const to of rooms) {
    const path = planner.route({ room: from.id, station: "entrance" }, { room: to.id, station: "entrance" });
    if (!path.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z))) throw new Error("A department has escaped geometry.");
  }
  return layout2;
}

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
function floorRoom(p, layout2) {
  return layout2.placements.find((room) => {
    const a = floorLocal(p, room);
    return Math.abs(a.x) < 3.2 && Math.abs(a.z) < 2.8;
  })?.room;
}
var floorGeometry = /* @__PURE__ */ new WeakMap();
function floorClear(p, radius, layout2, design) {
  if (!finite(p.x) || !finite(p.z) || p.x < layout2.bounds.minX + radius || p.x > layout2.bounds.maxX - radius || p.z < layout2.bounds.minZ + radius || p.z > layout2.bounds.maxZ - radius) return false;
  let geometry = floorGeometry.get(layout2);
  if (!geometry || geometry.design !== design) {
    geometry = { design, solids: new Map(layout2.placements.map((r) => [r.room, officeGolfSolids(r.room, r.partition, design).filter((s) => s.name !== "skirting")])) };
    floorGeometry.set(layout2, geometry);
  }
  for (const room of layout2.placements) {
    const q = floorLocal(p, room);
    if (Math.abs(q.x) > 3.5 + radius || Math.abs(q.z) > 3 + radius) continue;
    if (geometry.solids.get(room.room).some((s) => !solidClear(s, q, radius))) return false;
  }
  const a = layout2.amenity;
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
  constructor(saved, unlocked = false, layout2 = foundingEstate, award = () => {
  }, capture = () => {
  }) {
    this.award = award;
    this.capture = capture;
    this.layout = layout2;
    const p = addresses(layout2).local("reception", { x: 0, y: 0, z: 1.6 });
    this.pose = { x: p.x, z: p.z, yaw: 0 };
    this.unlocked = unlocked;
    if (saved && typeof saved === "object") {
      const s = saved;
      if (s.version === 1) {
        this.unlocked ||= s.unlocked === true;
        this.cooldownMs = positive(s.cooldownMs) ? s.cooldownMs : 0;
        this.bankMs = positive(s.bankMs) ? s.bankMs : void 0;
        this.serial = Number.isSafeInteger(s.serial) && s.serial >= 0 ? s.serial : 0;
        if (s.pose && finite(s.pose.yaw) && floorClear(s.pose, custodialPolicy.radius, layout2)) this.pose = { ...s.pose };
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
    const key5 = kind + ":" + id;
    if (this.candidates.has(key5) || this.resolved.has(key5)) return;
    this.candidates.set(key5, { generation: this.generation, remaining: this.cooldownMs });
    while (this.candidates.size > 16) this.candidates.delete(this.candidates.keys().next().value);
  }
  incidentFinished(kind, id, success) {
    const key5 = kind + ":" + id;
    if (this.resolved.has(key5)) return;
    this.resolved.add(key5);
    while (this.resolved.size > 128) this.resolved.delete(this.resolved.values().next().value);
    const candidate = this.candidates.get(key5);
    this.candidates.delete(key5);
    if (!success) return;
    if (kind === "heist") this.unlock();
    if (!this.unlocked || this.drive) return;
    const bank = candidate?.generation === this.generation && candidate.remaining > 0 ? candidate.remaining : void 0;
    if (bank !== void 0) this.bankMs = this.bankMs === void 0 ? bank : Math.min(bank, this.bankMs);
    this.cooldownMs = 0;
    this.announce("Roomba ready. Press Drive whenever you like.");
    this.changed();
  }
  environment(layout2, design, moving = false) {
    if (layout2.seed !== this.layout.seed || layout2.edition !== this.layout.edition) {
      const oldRoom = floorRoom(this.pose, this.layout) || "reception", local5 = floorLocal(this.pose, addresses(this.layout).placement(oldRoom)), oldYaw = addresses(this.layout).placement(oldRoom).yaw, p = addresses(layout2).local(oldRoom, { ...local5, y: 0 });
      this.pose = { x: p.x, z: p.z, yaw: this.pose.yaw + addresses(layout2).placement(oldRoom).yaw - oldYaw };
      this.input.active = false;
      if (this.drive) {
        this.drive.pose = this.pose;
        for (const pest of this.drive.pests) {
          const room = floorRoom(pest, this.layout) || oldRoom, q = floorLocal(pest, addresses(this.layout).placement(room)), next = addresses(layout2).local(room, { ...q, y: 0 });
          const turn = addresses(layout2).placement(room).yaw - addresses(this.layout).placement(room).yaw;
          Object.assign(pest, { x: next.x, z: next.z, yaw: pest.yaw + turn, targetYaw: (pest.targetYaw ?? pest.yaw) + turn });
        }
        for (const scrap of this.drive.scraps) {
          const room = floorRoom(scrap, this.layout) || oldRoom, q = floorLocal(scrap, addresses(this.layout).placement(room)), next = addresses(layout2).local(room, { ...q, y: 0 });
          Object.assign(scrap, { x: next.x, z: next.z });
        }
      }
    }
    this.layout = layout2;
    this.design = design;
    if (moving) this.input.active = false;
    if (!floorClear(this.pose, custodialPolicy.radius, layout2, design)) {
      const room = floorRoom(this.pose, layout2) || "reception", p = addresses(layout2).local(room, { x: 0, y: 0, z: 1.6 });
      this.pose = { x: p.x, z: p.z, yaw: addresses(layout2).placement(room).yaw };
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
      const distance7 = Math.hypot(d.pose.x - origin.x, d.pose.z - origin.z);
      d.moving = !!(dx || dz) && distance7 > 1e-6;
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
var soundEffects = soundDefinitions.map(([id, group, description, recipe, duration2]) => ({
  id,
  group,
  description,
  recipe,
  duration: duration2,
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

// web/sound-policy.ts
var soundPreferenceKey = "slopbuzz:sound:v1";
function readSoundPreference(raw) {
  try {
    const value = JSON.parse(raw || "null");
    if (value && typeof value.enabled === "boolean" && typeof value.volume === "number" && Number.isFinite(value.volume) && value.volume >= 0 && value.volume <= 1) return { enabled: value.enabled, volume: value.volume };
  } catch {
  }
  return { enabled: true, volume: audioPolicy.defaultVolume };
}
var SoundAdmission = class {
  seen = /* @__PURE__ */ new Set();
  reset() {
    this.seen.clear();
  }
  admit(effect, now, key5, eligible = true) {
    if (key5) {
      if (this.seen.has(key5)) return false;
      this.seen.add(key5);
      while (this.seen.size > 1024) this.seen.delete(this.seen.values().next().value);
    }
    return eligible && Number.isFinite(now);
  }
  get retainedIdentities() {
    return this.seen.size;
  }
};

// web/release-assets.ts
var scope = new URL("../", import.meta.url).href;
var releaseFile = (path) => new URL(
  (typeof RELEASE_ASSET_DIRECTORY === "string" ? RELEASE_ASSET_DIRECTORY : "") + path,
  scope
);
var releaseAsset = (path) => new URL((typeof RELEASE_ASSET_DIRECTORY === "string" ? RELEASE_ASSET_DIRECTORY : "assets/") + path, scope);

// web/sound.ts
var audioSymbol = /* @__PURE__ */ Symbol.for("slopbuzz.audio.v1");
function soundCue(id, key5, scope2 = "demo") {
  if (typeof window !== "undefined") void window[audioSymbol]?.play(id, key5, scope2);
}
function soundLoop(id, scope2) {
  if (typeof window !== "undefined") window[audioSymbol]?.loop(id, scope2);
}
function stopSoundScope(scope2) {
  if (typeof window !== "undefined") window[audioSymbol]?.stopScope(scope2);
}
function finishSoundScope(scope2) {
  if (typeof window !== "undefined") window[audioSymbol]?.finishScope(scope2);
}
function demoSound() {
  return window[audioSymbol];
}
var DemoSound = class {
  preference;
  context;
  master;
  mix;
  admission = new SoundAdmission();
  voices = /* @__PURE__ */ new Set();
  buffers = /* @__PURE__ */ new Map();
  pending = /* @__PURE__ */ new Map();
  loaders = 0;
  waiting = [];
  bytes = 0;
  epoch = 0;
  scopes = /* @__PURE__ */ new Map();
  paused = false;
  disposed = false;
  unavailable = false;
  // Count repeated cues instead of allocating a node or closure for each queued award.
  queued = /* @__PURE__ */ new Map();
  lastStart = /* @__PURE__ */ new Map();
  drainTimer;
  downloads = /* @__PURE__ */ new Set();
  downloadGeneration = 0;
  leaving = false;
  loops = /* @__PURE__ */ new Map();
  loopStarting = /* @__PURE__ */ new Set();
  listeners = [];
  scopeMix = /* @__PURE__ */ new Map();
  run;
  runScopes = /* @__PURE__ */ new Set(["production", "output", "companions", "recognition", "ui", "flight", "heist", "race", "office-completion"]);
  constructor() {
    let stored = null;
    try {
      stored = localStorage.getItem(soundPreferenceKey);
    } catch {
    }
    this.preference = readSoundPreference(stored);
    const listen = (target, name, fn) => {
      target.addEventListener(name, fn);
      this.listeners.push(() => target.removeEventListener(name, fn));
    };
    const activate = (event) => {
      if (event.isTrusted && this.visible() && this.preference.enabled) void this.unlock();
    };
    listen(document, "pointerdown", activate);
    listen(document, "keydown", activate);
    const activity = (event) => {
      const away = !this.eligible();
      if (away || event && ["site-page-change", "demo-desk-change", "score-dialog-change"].includes(event.type)) {
        this.epoch++;
        this.stopAll();
      }
      if (away) void this.context?.suspend().catch(() => {
      });
      else if (this.context?.state === "suspended") void this.context.resume().then(() => {
        this.drain();
        this.refreshLoops();
      }).catch(() => {
      });
      else this.refreshLoops();
      this.sync();
    };
    for (const name of ["visibilitychange", "site-page-change", "demo-desk-change", "score-dialog-change", "live-audio-change"]) listen(document, name, activity);
    for (const name of ["blur", "focus"]) listen(window, name, activity);
    listen(window, "pageshow", () => {
      this.leaving = false;
      activity();
    });
    listen(window, "beforeunload", () => {
      this.leaving = true;
      this.cancelDownloads();
      this.epoch++;
      this.stopAll();
    });
    listen(window, "storage", (event) => {
      if (event.key === soundPreferenceKey) {
        this.preference = readSoundPreference(event.newValue);
        this.applyPreference(false);
      }
    });
    listen(window, "pagehide", (event) => {
      this.cancelDownloads();
      if (event.persisted) {
        this.epoch++;
        this.stopAll();
        void this.context?.suspend().catch(() => {
        });
      } else this.dispose();
    });
    this.controls();
    this.sync();
  }
  visible() {
    return !document.hidden && document.hasFocus() && document.body.dataset.sitePage === "demo";
  }
  eligible() {
    return document.body.dataset.liveAudio !== "false" && !this.disposed && !this.leaving && this.visible() && this.preference.enabled && this.preference.volume > 0;
  }
  sceneEligible(scope2) {
    if (scope2 === "firing") return !!document.querySelector("#tablet-fired[open]");
    if (this.runScopes.has(scope2) && this.run && (!this.run.scored || !this.run.active)) return false;
    if (scope2 === "run-completion") return !!this.run?.scored && ["observe", "facilities"].includes(document.body.dataset.desk || "") && !document.querySelector("dialog[open]:not(#office-fullscreen):not(#office-modal)");
    if (scope2 === "ui") return true;
    if (scope2.startsWith("feline") && !["observe", "facilities"].includes(document.body.dataset.desk || "")) return false;
    if (scope2.startsWith("putting") && !["observe", "facilities"].includes(document.body.dataset.desk || "")) return false;
    if (scope2.startsWith("custodial") && !["observe", "facilities"].includes(document.body.dataset.desk || "")) return false;
    if ([...document.querySelectorAll("dialog[open]")].some((dialog) => !["office-fullscreen", "office-modal"].includes(dialog.id))) return false;
    if (["production", "output", "companions"].includes(scope2) && document.body.dataset.desk !== "observe" && !(document.body.dataset.desk === "facilities" && document.querySelector('#office-experience[data-tour-mode="live"]:not([hidden])'))) return false;
    if (scope2 === "office-completion" && !["observe", "facilities"].includes(document.body.dataset.desk || "")) return false;
    if (["flight", "heist", "race"].includes(scope2)) return [...document.querySelectorAll("." + (scope2 === "flight" ? "flight" : scope2 === "heist" ? "heist" : "race") + "-panel")].some((panel) => !panel.hidden && panel.getClientRects().length > 0);
    return true;
  }
  async unlock() {
    if (!this.eligible()) return;
    try {
      if (!this.context) {
        this.context = new AudioContext({ latencyHint: "interactive" });
        this.master = this.context.createGain();
        this.mix = this.context.createDynamicsCompressor();
        this.mix.threshold.value = -12;
        this.mix.knee.value = 12;
        this.mix.ratio.value = 8;
        this.mix.attack.value = 3e-3;
        this.mix.release.value = 0.12;
        this.master.gain.value = this.preference.volume;
        this.mix.connect(this.master);
        this.master.connect(this.context.destination);
      }
      this.preload(["mandate-authorized", "mandate-paused", "mandate-resumed", "mandate-stopped", "mandate-completed", "output-number", "output-fizz", "output-buzz", "output-fizzbuzz"]);
      this.preloadGroup("recognition");
      await this.context.resume();
      this.unavailable = false;
      this.sync();
      this.drain();
      this.refreshLoops();
    } catch {
      this.unavailable = true;
      this.sync();
    }
  }
  async buffer(id, priority = false) {
    const cached = this.buffers.get(id);
    if (cached) {
      this.buffers.delete(id);
      this.buffers.set(id, cached);
      return cached;
    }
    if (this.pending.has(id)) {
      if (priority) {
        const index = this.waiting.findIndex((item2) => item2.id === id);
        if (index > 0) this.waiting.unshift(this.waiting.splice(index, 1)[0]);
      }
      return this.pending.get(id);
    }
    if (!this.context || this.disposed) return;
    const generation = this.downloadGeneration;
    const task = (async () => {
      if (this.loaders >= 3) await new Promise((resume) => {
        const item2 = { id, resume };
        if (priority) this.waiting.unshift(item2);
        else this.waiting.push(item2);
      });
      this.loaders++;
      const controller = new AbortController();
      let timeout;
      try {
        if (this.disposed || this.leaving || generation !== this.downloadGeneration) return;
        this.downloads.add(controller);
        timeout = setTimeout(() => controller.abort(), 3e4);
        const response = await fetch(releaseAsset("sounds/" + soundById.get(id).file), { signal: controller.signal });
        if (!response.ok) return;
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength > (id === "tablet-fired-loop" ? 1024 : 512) * 1024) return;
        const buffer = await this.context.decodeAudioData(bytes);
        if (this.disposed || generation !== this.downloadGeneration) return;
        const size = buffer.length * buffer.numberOfChannels * 4;
        while (this.bytes + size > audioPolicy.maxBufferBytes && this.buffers.size) {
          const oldest = this.buffers.keys().next().value;
          const old = this.buffers.get(oldest);
          this.bytes -= old.length * old.numberOfChannels * 4;
          this.buffers.delete(oldest);
        }
        if (size <= audioPolicy.maxBufferBytes) {
          this.buffers.set(id, buffer);
          this.bytes += size;
        }
        return buffer;
      } catch {
        if (!controller.signal.aborted && generation === this.downloadGeneration) this.cancelDownloads();
        return void 0;
      } finally {
        clearTimeout(timeout);
        this.downloads.delete(controller);
        this.loaders--;
        this.waiting.shift()?.resume();
      }
    })();
    this.pending.set(id, task);
    try {
      return await task;
    } finally {
      this.pending.delete(id);
    }
  }
  cancelDownloads() {
    this.downloadGeneration++;
    for (const controller of this.downloads) controller.abort();
  }
  preload(ids) {
    if (!this.eligible() || !this.context) return;
    for (const id of ids) void this.buffer(id);
  }
  preloadGroup(group) {
    this.preload(soundEffects.filter((s) => s.group === group).map((s) => s.id));
  }
  async play(id, key5, scope2 = "demo", loop = false) {
    const effect = soundById.get(id);
    const at = performance.now(), epoch = this.epoch, generation = this.scopes.get(scope2) || 0;
    const eligible = this.eligible() && this.sceneEligible(scope2) && this.context?.state === "running" && (!this.paused || scope2 === "ui");
    if (!this.admission.admit(effect, at, key5, !!eligible)) return;
    if (!loop) {
      const queueKey = scope2 + "\0" + id, queued = this.queued.get(queueKey);
      if (queued) {
        queued.count++;
        this.drain();
        return;
      }
      const cue = { id, scope: scope2, count: 1 };
      this.queued.set(queueKey, cue);
      this.syncDiagnostics();
      const buffer2 = await this.buffer(id, true);
      if (this.queued.get(queueKey) !== cue) return;
      if (!buffer2) {
        this.queued.delete(queueKey);
        this.syncDiagnostics();
        return;
      }
      cue.buffer = buffer2;
      this.drain();
      return;
    }
    const buffer = await this.buffer(id, true);
    if (!buffer || epoch !== this.epoch || generation !== (this.scopes.get(scope2) || 0) || !this.eligible() || !this.sceneEligible(scope2) || this.paused || this.context?.state !== "running" || this.loops.get(scope2) !== id) return;
    for (const voice of [...this.voices]) if (voice.loop && voice.scope === scope2) this.stopVoice(voice);
    const loops = [...this.voices].filter((v) => v.loop);
    if (loops.length >= audioPolicy.maxLoops) this.stopVoice(loops[0]);
    this.startVoice(id, scope2, buffer, true, this.context.currentTime);
  }
  drain() {
    clearTimeout(this.drainTimer);
    this.drainTimer = void 0;
    if (!this.eligible() || this.context?.state !== "running") return;
    const now = this.context.currentTime;
    let next = Infinity;
    for (const [key5, cue] of [...this.queued]) {
      if (!this.sceneEligible(cue.scope)) {
        this.queued.delete(key5);
        continue;
      }
      if ([...this.voices].filter((voice) => !voice.loop).length >= audioPolicy.maxVoices - audioPolicy.maxLoops) break;
      if (!cue.buffer || this.paused && cue.scope !== "ui") continue;
      const when = Math.max(now, (this.lastStart.get(cue.id) ?? -Infinity) + audioPolicy.retriggerGapMs / 1e3);
      if (when > now + 0.02) {
        next = Math.min(next, when);
        continue;
      }
      this.queued.delete(key5);
      if (--cue.count) this.queued.set(key5, cue);
      this.lastStart.set(cue.id, when);
      this.startVoice(cue.id, cue.scope, cue.buffer, false, when);
      if (cue.count) next = Math.min(next, when + audioPolicy.retriggerGapMs / 1e3);
    }
    if (Number.isFinite(next) && [...this.voices].filter((voice) => !voice.loop).length < audioPolicy.maxVoices - audioPolicy.maxLoops) this.drainTimer = setTimeout(() => this.drain(), Math.max(1, (next - now - 0.02) * 1e3));
    this.syncDiagnostics();
  }
  startVoice(id, scope2, buffer, loop, when) {
    const effect = soundById.get(id);
    let started;
    try {
      const source = this.context.createBufferSource(), gain = this.context.createGain(), mix = this.scopeMix.get(scope2), panner = this.context.createStereoPanner?.();
      source.buffer = buffer;
      source.loop = loop;
      gain.gain.value = effect.gain * (mix?.level ?? 1);
      source.connect(gain);
      if (panner) {
        panner.pan.value = mix?.pan ?? 0;
        gain.connect(panner);
        panner.connect(this.mix);
      } else gain.connect(this.mix);
      const voice = { source, gain, panner, loop, id, scope: scope2 };
      started = voice;
      this.voices.add(voice);
      source.onended = () => {
        source.disconnect();
        gain.disconnect();
        panner?.disconnect();
        this.voices.delete(voice);
        document.dispatchEvent(new CustomEvent("sound-ended", { detail: { id, scope: scope2, loop, interrupted: false } }));
        this.drain();
        this.syncDiagnostics();
      };
      source.start(when);
      this.syncDiagnostics();
      document.dispatchEvent(new CustomEvent("sound-played", { detail: { id, scope: scope2, loop, when } }));
    } catch {
      if (started) this.stopVoice(started);
    }
  }
  loop(id, scope2) {
    if (this.loops.get(scope2) === id) return;
    for (const voice of [...this.voices]) if (voice.loop && voice.scope === scope2) this.stopVoice(voice);
    if (id) this.loops.set(scope2, id);
    else this.loops.delete(scope2);
    this.refreshLoops();
  }
  refreshLoops() {
    if (!this.eligible() || this.paused || this.context?.state !== "running") return;
    for (const [scope2, id] of [...this.loops].filter(([scope3]) => this.sceneEligible(scope3)).slice(-audioPolicy.maxLoops)) {
      if (this.loopStarting.has(scope2) || [...this.voices].some((v) => v.loop && v.id === id && v.scope === scope2)) continue;
      const epoch = this.epoch;
      this.loopStarting.add(scope2);
      void this.play(id, void 0, scope2, true).finally(() => {
        this.loopStarting.delete(scope2);
        if (epoch !== this.epoch || this.loops.get(scope2) !== id) this.refreshLoops();
      });
    }
  }
  mixScope(scope2, level, pan = 0) {
    const mix = { level: Math.max(0, Math.min(1, level)), pan: Math.max(-1, Math.min(1, pan)) };
    this.scopeMix.set(scope2, mix);
    for (const v of this.voices) if (v.scope === scope2) {
      v.gain.gain.setValueAtTime(soundById.get(v.id).gain * mix.level, this.context.currentTime);
      v.panner?.pan.setValueAtTime(mix.pan, this.context.currentTime);
    }
  }
  finishScope(scope2) {
    this.loop(void 0, scope2);
  }
  stopScope(scope2) {
    this.scopes.set(scope2, (this.scopes.get(scope2) || 0) + 1);
    this.loops.delete(scope2);
    for (const [key5, cue] of this.queued) if (cue.scope === scope2) this.queued.delete(key5);
    for (const voice of [...this.voices]) if (voice.scope === scope2) this.stopVoice(voice);
    this.drain();
  }
  stopVoice(voice) {
    voice.source.onended = null;
    try {
      voice.source.stop();
    } catch {
    }
    voice.source.disconnect();
    voice.gain.disconnect();
    voice.panner?.disconnect();
    this.voices.delete(voice);
    document.dispatchEvent(new CustomEvent("sound-ended", { detail: { id: voice.id, scope: voice.scope, loop: voice.loop, interrupted: true } }));
    this.syncDiagnostics();
  }
  stopAll() {
    clearTimeout(this.drainTimer);
    this.drainTimer = void 0;
    this.queued.clear();
    this.lastStart.clear();
    for (const voice of [...this.voices]) this.stopVoice(voice);
    this.syncDiagnostics();
  }
  setPaused(value) {
    if (this.paused === value) return;
    this.paused = value;
    this.epoch++;
    this.stopAll();
    if (!value) this.refreshLoops();
  }
  stop() {
    this.epoch++;
    this.stopAll();
    this.loops.clear();
  }
  /** A terminated run cannot be revived by a late snapshot or decoded sound. */
  setRun(id, scored, active) {
    if (this.run?.id !== id) {
      this.stopRun();
      this.run = { id, scored, active: scored && active };
      return;
    }
    const ending = this.run.active && (!scored || !active);
    this.run.scored = scored;
    if (ending) this.stopRun();
  }
  stopRun() {
    if (this.run) this.run.active = false;
    for (const scope2 of this.runScopes) this.stopScope(scope2);
    this.stopScope("run-completion");
  }
  begin() {
    this.stop();
    this.scopes.clear();
    this.admission.reset();
    this.paused = false;
  }
  setEnabled(enabled) {
    this.preference.enabled = enabled;
    this.applyPreference();
    if (enabled) void this.unlock();
  }
  applyPreference(save3 = true) {
    if (save3) try {
      localStorage.setItem(soundPreferenceKey, JSON.stringify(this.preference));
    } catch {
    }
    if (this.master && this.context) this.master.gain.setValueAtTime(this.preference.volume, this.context.currentTime);
    if (!this.preference.enabled || !this.preference.volume) {
      this.epoch++;
      this.stopAll();
      void this.context?.suspend().catch(() => {
      });
    } else if (this.context && this.eligible()) void this.context.resume().then(() => {
      this.drain();
      this.refreshLoops();
    }).catch(() => {
    });
    this.sync();
  }
  controls() {
    const createButton = (host) => {
      const button2 = document.createElement("button");
      button2.type = "button";
      button2.className = "sound-toggle";
      button2.dataset.soundToggle = "";
      button2.addEventListener("click", () => this.setEnabled(!this.preference.enabled));
      host.append(button2);
    };
    const nav = document.querySelector(".demo-departments") || document.querySelector('[aria-label="Demo departments"]') || document.querySelector(".demo-workspace");
    if (nav) createButton(nav);
    for (const host of [document.querySelector(".watch-transport"), document.querySelector(".office-toolbar")]) if (host) {
      const group = document.createElement("span");
      group.className = "demo-activity-controls";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", "Sound and office activities");
      host.append(group);
      createButton(group);
    }
    const settings = document.getElementById("watch-settings");
    if (settings) {
      const label = document.createElement("label");
      label.className = "sound-volume";
      label.textContent = "Sound volume ";
      const input = document.createElement("input");
      input.type = "range";
      input.min = "0";
      input.max = "100";
      input.value = String(this.preference.volume * 100);
      input.dataset.soundVolume = "";
      input.addEventListener("input", () => {
        this.preference.volume = Number(input.value) / 100;
        this.applyPreference();
      });
      label.append(input);
      settings.append(label);
    }
    const old = document.getElementById("office-sound");
    if (old) old.addEventListener("change", () => this.setEnabled(old.checked));
  }
  sync() {
    for (const button2 of document.querySelectorAll("[data-sound-toggle]")) {
      if (button2.dataset.enabled !== String(this.preference.enabled)) {
        button2.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4 6 8H3v8h3l5 4V4Z"/>' + (this.preference.enabled ? '<path d="M15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>' : '<path d="m16 9 6 6m0-6-6 6"/>') + "</svg>";
      }
      button2.setAttribute("aria-label", this.preference.enabled ? "Mute sound" : "Unmute sound");
      button2.title = this.preference.enabled ? this.unavailable ? "Sound unavailable in this browser. Mute sound." : this.context?.state === "running" ? "Mute sound" : "Sound on \xB7 starts with your next interaction" : "Unmute sound";
      button2.dataset.enabled = String(this.preference.enabled);
    }
    const old = document.getElementById("office-sound");
    if (old) old.checked = this.preference.enabled;
    for (const input of document.querySelectorAll("[data-sound-volume]")) input.value = String(this.preference.volume * 100);
    this.syncDiagnostics();
  }
  syncDiagnostics() {
    document.documentElement.dataset.soundState = this.disposed ? "closed" : !this.preference.enabled ? "muted" : this.unavailable ? "unavailable" : this.context?.state === "running" ? "running" : "waiting";
    document.documentElement.dataset.soundVoices = String(this.voices.size);
    document.documentElement.dataset.soundQueued = String([...this.queued.values()].reduce((count, cue) => count + cue.count, 0));
  }
  dispose() {
    this.disposed = true;
    this.cancelDownloads();
    this.epoch++;
    this.stopAll();
    this.loops.clear();
    this.buffers.clear();
    this.bytes = 0;
    for (const remove of this.listeners) remove();
    this.listeners = [];
    void this.context?.close().catch(() => {
    });
    this.sync();
  }
};
function initializeSound() {
  const host = window;
  return host[audioSymbol] ??= new DemoSound();
}

// web/companion-story.ts
function node(tag, text2) {
  const n = document.createElement(tag);
  if (text2) n.textContent = text2;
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

// web/playback-controls.ts
var paths = {
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  camera: "M3 7h4l2-3h6l2 3h4v13H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  pause: "M9 5v14M15 5v14",
  play: "M8 5l11 7-11 7V5Z",
  stop: "M6 6h12v12H6Z",
  next: "M5 5l10 7-10 7V5ZM19 5v14",
  options: "M3 7h3m6 0h9M3 17h9m6 0h3M12 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM18 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  evidence: "M14 3H5v18h8M14 3l5 5h-5V3ZM8 8h3M8 12h3M8 16h3M20 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM20 20l2 2",
  waive: "M3 5l8 7-8 7V5ZM12 5l8 7-8 7V5ZM22 5v14",
  fullscreen: "M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5",
  restore: "M3 8h5V3m8 0v5h5M8 21v-5H3m18 0h-5v5",
  tour: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15",
  external: "M14 3h7v7m0-7L10 14M10 3H3v18h18v-7",
  roomba: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM8 7h8M5 16a8 8 0 0 0 14 0",
  "roomba-ready": "M18 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM12.5 13a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM6 9h8M4 17a7 7 0 0 0 12 0M19 2l1.2 2.8L23 6l-2.8 1.2L19 10l-1.2-2.8L15 6l2.8-1.2L19 2Z",
  putting: "M13 3v13m0-13 7 3-7 3M13 14c-8 0-8 6 0 6s8-6 0-6M6 20a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"
};
function playbackIcon(button2, icon, label) {
  button2.setAttribute("aria-label", label);
  button2.title = label;
  button2.classList.add("playback-icon");
  if (button2.dataset.icon === icon) return;
  const svg2 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg2.setAttribute("viewBox", "0 0 24 24");
  svg2.setAttribute("aria-hidden", "true");
  svg2.setAttribute("focusable", "false");
  svg2.setAttribute("fill", "none");
  svg2.setAttribute("stroke", "currentColor");
  svg2.setAttribute("stroke-width", "2");
  svg2.setAttribute("stroke-linecap", "round");
  svg2.setAttribute("stroke-linejoin", "round");
  const path = document.createElementNS(svg2.namespaceURI, "path");
  path.setAttribute("d", paths[icon]);
  svg2.append(path);
  button2.dataset.icon = icon;
  button2.replaceChildren(svg2);
}

// web/office-fired-view.ts
var FiredDesk = class {
  dialog = document.createElement("dialog");
  button = node("button", "You\u2019ve been FIRED!");
  mute = node("button");
  run;
  acknowledged = false;
  local = false;
  status = node("p");
  restore;
  finalScore;
  constructor(finalScore) {
    this.finalScore = finalScore;
    this.dialog.id = "tablet-fired";
    this.dialog.className = "tablet-fired";
    this.dialog.setAttribute("aria-labelledby", "tablet-fired-title");
    const title2 = node("h2", "GAME OVER");
    title2.id = "tablet-fired-title";
    const message = node("p", "The office is impassable. Management has blamed the tablet.");
    this.button.id = "tablet-fired-confirm";
    this.button.type = this.mute.type = "button";
    this.mute.dataset.soundToggle = "";
    this.mute.className = "sound-toggle";
    playbackIcon(this.mute, "options", "Mute sound");
    this.dialog.append(title2, message, this.button, node("p", "50% of this run\u2019s net points lost \xB7 Involuntary Separation earned"), this.mute);
    document.body.append(this.dialog);
    this.status.id = "tablet-obstruction-status";
    this.status.hidden = true;
    document.querySelector("#supervision-pane")?.append(this.status);
    this.dialog.addEventListener("cancel", (event) => event.preventDefault());
    this.mute.addEventListener("click", () => demoSound().setEnabled(!demoSound().preference.enabled));
    this.button.addEventListener("click", () => {
      stopSoundScope("firing");
      if (this.local) this.dismiss();
      else {
        this.button.disabled = true;
        liveOffice.connection?.command({ kind: "acknowledge-fired" });
      }
    });
    observeLiveOffice(() => this.refresh());
    this.refresh();
    addEventListener("pagehide", () => stopSoundScope("firing"));
  }
  failLocal(run) {
    this.local = true;
    this.open(run);
  }
  open(run) {
    if (this.run !== run) {
      this.run = run;
      this.acknowledged = false;
      this.button.disabled = false;
    }
    if (this.acknowledged) return;
    if (!this.dialog.open) {
      this.restore = document.activeElement instanceof HTMLElement ? document.activeElement : void 0;
      this.dialog.showModal();
      this.button.focus();
      demoSound().setEnabled(demoSound().preference.enabled);
    }
    soundLoop("tablet-fired-loop", "firing");
  }
  dismiss() {
    if (this.acknowledged) return;
    this.acknowledged = true;
    stopSoundScope("firing");
    this.dialog.close();
    this.finalScore(this.restore || document.getElementById("portfolio-open"));
  }
  refresh() {
    const s = liveOffice.snapshot;
    if (!s) return;
    this.status.hidden = !s.cue?.blocked || s.status === "failed";
    this.status.textContent = s.cue?.blocked ? s.custodial?.cooldownMs ? "Route blocked. Roomba cooling down\u2026" : "Route blocked. Drive the Roomba to clear a path." : "";
    if (s.status === "failed" && s.run) {
      this.local = false;
      if (!s.fired?.acknowledged) this.open(s.run);
      else if (this.run === s.run) this.dismiss();
    } else {
      stopSoundScope("firing");
      if (this.dialog.open) this.dialog.close();
      this.run = void 0;
    }
  }
};

// web/office-camera-follow-model.ts
var cameraSubjectLabels = { tabulator: "Follow tablet", free: "Follow nothing", cat: "Cat", flight: "Paper airplane", race: "Chair race" };
function cameraSubjects(source) {
  const result = [{ kind: "tabulator" }, { kind: "free" }];
  for (const kind of ["cat", "flight", "race"]) if (source[kind] !== void 0) result.push({ kind, instance: (source.session || "local") + ":" + source[kind] });
  return result;
}
var sameCameraSubject = (a, b) => a.kind === b.kind && a.instance === b.instance;
var CameraFollowModel = class {
  selected = { kind: "free" };
  options = cameraSubjects({});
  lock;
  update(source, lock, allowAutomatic = true) {
    const options = cameraSubjects(source), arrivals = options.filter((s) => s.instance !== void 0 && !this.options.some((old) => sameCameraSubject(old, s)));
    this.options = options;
    this.lock = lock;
    if (!this.options.some((s) => sameCameraSubject(s, this.selected))) this.selected = { kind: "tabulator" };
    const arrival = arrivals.at(-1);
    if (arrival && !lock && allowAutomatic && this.selected.kind !== "free") {
      this.selected = { ...arrival };
      return true;
    }
    return false;
  }
  get enabled() {
    return true;
  }
  choose(subject) {
    if (!this.options.some((s) => sameCameraSubject(s, subject))) return false;
    this.selected = { ...subject };
    return true;
  }
};

// web/office-camera-controls.ts
var initialOfficeOverview = { alpha: -Math.PI / 2 + Math.PI / 10, beta: Math.PI / 6 };
var clamp2 = (n, min, max) => Math.max(min, Math.min(max, n));
var OfficeCameraOrbit = class {
  yaw = 0;
  tilt = 0;
  scale = 1;
  maximum = 60;
  standardDistance = 5.2;
  subject = "tabulator";
  followDistance = 5.2;
  scales = /* @__PURE__ */ new Map();
  freeCenter;
  freeHome;
  freeBounds;
  freeDistance = 5.2;
  freeFov = 0.8;
  extent(estateRadius) {
    if (Number.isFinite(estateRadius)) this.maximum = clamp2(estateRadius * 1.8, 30, 150);
  }
  rotate(x, y) {
    if (!Number.isFinite(x + y)) return;
    this.yaw = Math.atan2(Math.sin(this.yaw - x), Math.cos(this.yaw - x));
    this.tilt = clamp2(this.tilt - y, -1, 1);
  }
  zoom(factor) {
    if (Number.isFinite(factor) && factor > 0) this.scale = clamp2(this.scale * factor, 3.2 / this.followDistance, this.maximum / this.followDistance);
  }
  reset() {
    this.yaw = 0;
    this.tilt = 0;
    this.scale = 1;
    if (this.subject === "free" && this.freeHome) this.freeCenter = { ...this.freeHome };
  }
  apply(base, tracking = true) {
    return { alpha: base.alpha + this.yaw, beta: clamp2(base.beta + this.tilt, 0.28, 1.3), radius: clamp2((tracking ? this.standardDistance : base.radius) * this.scale, 3.2, this.maximum) };
  }
  follow(kind, distance7 = 5.2) {
    if (this.subject !== kind) {
      this.scales.set(this.subject, this.scale);
      this.scale = this.scales.get(kind) ?? 1;
      this.subject = kind;
    }
    this.followDistance = distance7;
    return this.apply({ alpha: -Math.PI / 2.6, beta: 0.88, radius: distance7 }, false);
  }
  beginFree() {
    this.freeCenter = void 0;
  }
  freeView(base, bounds) {
    if (!this.freeCenter) {
      if (this.subject !== "free") this.scales.set(this.subject, this.scale);
      this.subject = "free";
      this.scale = 1;
      this.freeDistance = base.radius;
      this.freeFov = base.fov ?? 0.8;
      this.freeCenter = { x: base.target.x, y: base.target.y, z: base.target.z };
      this.freeHome = { ...this.freeCenter };
      this.yaw = base.alpha + Math.PI / 2.6;
      this.tilt = base.beta - 0.88;
    }
    this.freeBounds = bounds;
    this.clampFree();
    return { ...this.follow("free", this.freeDistance), target: { ...this.freeCenter } };
  }
  clampFree() {
    if (this.freeCenter && this.freeBounds) {
      this.freeCenter.x = clamp2(this.freeCenter.x, this.freeBounds.minX, this.freeBounds.maxX);
      this.freeCenter.z = clamp2(this.freeCenter.z, this.freeBounds.minZ, this.freeBounds.maxZ);
    }
  }
  panPixels(x, y, height) {
    if (!this.freeCenter || this.subject !== "free" || !Number.isFinite(x + y + height) || height <= 0) return;
    const { alpha, beta, radius } = this.follow("free", this.freeDistance), unit = 2 * radius * Math.tan(this.freeFov / 2) / height, depth2 = y / Math.max(0.2, Math.cos(beta));
    this.freeCenter.x += (Math.sin(alpha) * x - Math.cos(alpha) * depth2) * unit;
    this.freeCenter.z += (-Math.cos(alpha) * x - Math.sin(alpha) * depth2) * unit;
    this.clampFree();
  }
};

// web/office-tablet-vomit.ts
function tabletVomit(origin, landing) {
  return { origin: { ...origin }, landing: { ...landing }, yaw: Math.atan2(origin.x - landing.x, origin.z - landing.z) };
}

// web/office-mess-address.ts
var isHallway = (value) => typeof value === "string" && /^hallway-[0-9]$/.test(value);
var frames = /* @__PURE__ */ new WeakMap();
function messHallways(layout2) {
  const cached = frames.get(layout2);
  if (cached) return cached;
  const b = layout2.bounds, w = (b.maxX - b.minX) / layout2.columns, d = (b.maxZ - b.minZ) / layout2.rows, vertical = [], horizontal = [];
  for (let col = 1; col < layout2.columns; col++) for (let row = 0; row < layout2.rows; row++) vertical.push({ x: b.minX + col * w, z: b.minZ + (row + 0.5) * d, yaw: 0 });
  for (let row = 1; row < layout2.rows; row++) for (let col = 0; col < layout2.columns; col++) horizontal.push({ x: b.minX + (col + 0.5) * w, z: b.minZ + row * d, yaw: Math.PI / 2 });
  const seed2 = Number.parseInt(layout2.seed.slice(-6), 16), shift = (list, n) => list.slice(n % list.length).concat(list.slice(0, n % list.length));
  const mapped = [...shift(vertical, seed2 + layout2.edition), ...shift(horizontal, seed2 + layout2.edition * 3).slice(0, 4)].map((p, i) => ({ ...p, id: `hallway-${i}` }));
  frames.set(layout2, mapped);
  return mapped;
}
function messFrameYaw(place, layout2) {
  return isHallway(place) ? messHallways(layout2).find((h) => h.id === place).yaw : addresses(layout2).placement(place).yaw;
}
function messWorld(address, layout2) {
  if (!isHallway(address.room)) {
    const p = addresses(layout2).local(address.room, { x: address.x, y: 0, z: address.z });
    return { x: p.x, z: p.z };
  }
  const h = messHallways(layout2).find((h2) => h2.id === address.room), c = Math.cos(h.yaw), s = Math.sin(h.yaw);
  return { x: h.x + address.x * c + address.z * s, z: h.z - address.x * s + address.z * c };
}

// web/office-entrances.ts
function officeEntrances(layout2) {
  const b = layout2.bounds, x = b.minX + (b.maxX - b.minX) / layout2.columns, z = b.minZ + (b.maxZ - b.minZ) / layout2.rows;
  return [["west", b.minX, z, Math.PI / 2], ["east", b.maxX, z, -Math.PI / 2], ["north", x, b.minZ, 0], ["south", x, b.maxZ, Math.PI]].map(([id, x2, z2, yaw]) => ({ id, x: x2, z: z2, yaw, inside: { x: x2 + Math.sin(yaw) * 0.24, z: z2 + Math.cos(yaw) * 0.24 }, outside: { x: x2 - Math.sin(yaw) * 0.8, z: z2 - Math.cos(yaw) * 0.8 } }));
}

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
function makeGolfCourse(hole, layout2, design) {
  const spec = golfHoles[hole];
  if (!spec) return;
  for (const room of [spec.room, ...["reception", "procurement", "executive"].filter((r) => r !== spec.room)]) for (const mirror of [1, -1]) {
    const book = addresses(layout2), origin = book.local(room, { x: 0, y: 0, z: 0 }), yaw = book.placement(room).yaw, pt = (x, z) => ({ x: x * mirror, z });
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

// web/office-mess-navigation.ts
var spacing = 0.16;
var distance3 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
var key = (x, z) => x + ":" + z;
var MessNavigation = class {
  nodes = /* @__PURE__ */ new Map();
  layout;
  design;
  radius;
  constructor(layout2, design, radius) {
    this.layout = layout2;
    this.design = design;
    this.radius = radius;
    const b = layout2.bounds;
    for (let x = Math.ceil(b.minX / spacing); x <= Math.floor(b.maxX / spacing); x++) for (let z = Math.ceil(b.minZ / spacing); z <= Math.floor(b.maxZ / spacing); z++) {
      const p = { x: x * spacing, z: z * spacing };
      if (floorClear(p, radius, layout2, design)) this.nodes.set(key(x, z), p);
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
        const k = key(x + dx, z + dz), q = this.nodes.get(k);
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
          const id = key(x + dx, z + dz), q = this.nodes.get(id);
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
var key2 = (x, z) => x + ":" + z;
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
  constructor(saved = void 0, layout2 = foundingEstate, design) {
    this.layout = layout2;
    this.design = design;
    if (Array.isArray(saved)) for (const v of saved) {
      if (!v || !Number.isSafeInteger(v.id) || v.id < 1 || !Number.isSafeInteger(v.visit) || !["defecation", "hairball", "vomit"].includes(v.kind) || ![v.x, v.z].every(Number.isFinite) || Math.abs(v.x) > 50 || Math.abs(v.z) > 50 || !(isHallway(v.room) ? Math.abs(v.x) <= 0.06 && Math.abs(v.z) <= 2.2 : layout2.placements.some((p) => p.room === v.room)) || this.records.has(v.id)) continue;
      const record2 = { id: v.id, visit: v.visit, kind: v.kind, room: v.room, x: v.x, z: v.z };
      this.records.set(record2.id, Object.freeze(record2));
    }
    this.environment(layout2, design, true);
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
    const k = key2(cell(world.x), cell(world.z));
    let set = this.cells.get(k);
    if (!set) this.cells.set(k, set = /* @__PURE__ */ new Set());
    set.add(record2.id);
  }
  environment(layout2, design, force = false) {
    const identity = layoutToken(layout2);
    if (force || identity !== this.geometry) {
      this.layout = layout2;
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
    for (let x = cell(Math.min(a.x, b.x) - radius); x <= cell(Math.max(a.x, b.x) + radius); x++) for (let z = cell(Math.min(a.z, b.z) - radius); z <= cell(Math.max(a.z, b.z) + radius); z++) for (const id of this.cells.get(key2(x, z)) || []) {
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
    const k = key2(cell(entry.world.x), cell(entry.world.z)), set = this.cells.get(k);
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
      if (floorClear(p, custodialPolicy.radius, this.layout, this.design)) valid.set(key2(ix, iz), p);
    }
    const start = addresses(this.layout).local("reception", { x: 0, y: 0, z: 1.6 }), nearest = [...valid.entries()].sort((a, b) => distance4(a[1], start) - distance4(b[1], start))[0];
    const queue = nearest ? [nearest[0]] : [], seen = new Set(queue);
    for (let i = 0; i < queue.length; i++) {
      const k = queue[i], p = valid.get(k), [x, z] = k.split(":").map(Number);
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const n = key2(x + dx, z + dz), next = valid.get(n);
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
    const placement = addresses(this.layout).placement(room), local5 = floorLocal(p, placement);
    let weight = 5e-3;
    if (Math.abs(local5.x) < 1.05 && Math.abs(local5.z) < 0.65) weight = 8;
    const corner = Math.min(...[-2.65, 2.65].flatMap((x) => [-2.2, 2.2].map((z) => Math.hypot(local5.x - x, local5.z - z))));
    weight += 4 * Math.exp(-corner * corner / 0.3);
    for (const solid of officeGolfSolids(room, placement.partition, this.design)) {
      if (/wall|partition|skirting/.test(solid.name)) continue;
      if (!solidClear(solid, local5, 0.7)) weight = Math.max(weight, /plant/.test(solid.name) ? 12 : 8);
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
  constructor(floor2, path, arrival, duration2) {
    this.floor = floor2;
    this.layout = floor2.estate;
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
          const local5 = floorLocal(this.position, addresses(this.layout).placement(room)), p = addresses(this.floor.estate).local(room, { ...local5, y: 0 });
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
var finite2 = (n) => typeof n === "number" && Number.isFinite(n);
var integer = (n) => Number.isSafeInteger(n) && Number(n) >= 0;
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
  constructor(saved, messes, layout2 = foundingEstate, design, reward = () => {
  }, randomOverride) {
    this.reward = reward;
    this.randomOverride = randomOverride;
    this.layout = layout2;
    this.design = design;
    this.floor = new FelineFloor(messes, layout2, design);
    this.nextVisitMs = this.range(3e4, 6e4);
    const s = saved;
    if (s?.version === 1) {
      this.enabled = s.enabled !== false;
      for (const field2 of ["serial", "messSerial", "eventSerial", "cleaned", "randomState"]) if (integer(s[field2])) this[field2] = s[field2];
      if (finite2(s.nextVisitMs)) this.nextVisitMs = Math.max(0, Math.min(3e5, s.nextVisitMs));
      if (typeof s.protectedRound === "string" && s.protectedRound.length <= 100) this.protectedRound = s.protectedRound;
      if (Array.isArray(s.golfEpisodes)) this.golfEpisodes = new Set(s.golfEpisodes.filter((v) => typeof v === "string" && v.length < 120).slice(-3));
      if (s.variants && typeof s.variants === "object") this.variants = { ...s.variants };
      if (["pest", "mess", "passenger"].includes(s.targetMode)) this.targetMode = s.targetMode;
      const c = s.cat;
      if (c && integer(c.visit) && [c.x, c.z, c.yaw, c.elapsed, c.duration, c.meowAt, c.decisionAt, c.messAt].every(finite2) && c.duration <= 9e4 && c.elapsed <= c.duration && c.elapsed >= 0) {
        this.cat = structuredClone(c);
        this.cat.path = [];
        this.cat.claim = void 0;
        this.cat.ride = void 0;
        this.cat.offer = void 0;
        this.cat.warning = void 0;
        this.cat.paw = void 0;
        const passage = c.passage;
        this.cat.passage = passage && ["enter", "exit"].includes(passage.kind) && officeEntrances(layout2).some((e) => e.id === passage.entrance) ? { kind: passage.kind, entrance: passage.entrance, crossing: passage.crossing === true, urgent: passage.urgent === true } : void 0;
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
  environment(layout2, design) {
    if (layoutToken(layout2) !== layoutToken(this.layout) && this.cat) {
      const c = this.cat;
      if (c.passage?.crossing) {
        const old = officeEntrances(this.layout).find((e) => e.id === c.passage.entrance), next = officeEntrances(layout2).find((e) => e.id === c.passage.entrance);
        c.x += next.x - old.x;
        c.z += next.z - old.z;
      } else {
        const room = floorRoom(c, this.layout);
        if (room) {
          const old = addresses(this.layout).placement(room), next = addresses(layout2).placement(room), p = addresses(layout2).local(room, { ...floorLocal(c, old), y: 0 });
          c.x = p.x;
          c.z = p.z;
          c.yaw += next.yaw - old.yaw;
        } else {
          c.x = Math.max(layout2.bounds.minX + 0.24, Math.min(layout2.bounds.maxX - 0.24, c.x));
          c.z = Math.max(layout2.bounds.minZ + 0.24, Math.min(layout2.bounds.maxZ - 0.24, c.z));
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
    this.layout = layout2;
    this.design = design;
    this.floor.environment(layout2, design);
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
  spray(round, owner, putting2, run) {
    const c = this.cat, r = putting2.snapshot.round;
    if (!c || !r || r.id !== round || r.owner !== owner || r.status !== "active" || this.protectedRound === round || !c.warning && c.mode !== "paw") return false;
    this.protectedRound = round;
    c.warning = void 0;
    c.paw = void 0;
    this.beginExit(void 0, true);
    putting2.cancelCharge();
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
  bump(key5, touching, message) {
    if (touching) {
      if (!this.contact.has(key5)) this.sound("aggressive", message);
      this.contact.add(key5);
    } else this.contact.delete(key5);
  }
  /** Return body/paw motion for the same physical slice used by golf. */
  advance(ms, context) {
    if (!finite2(ms) || ms < 0) return [];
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

// web/office-relocation-model.ts
var relocationDuration = 12500;
var relocationPhase = (p) => p < 0.15 ? "packing" : p < 0.72 ? "moving" : p < 0.86 ? "unpacking" : "returning";
function sealEstate(layout2) {
  validateEstate(layout2);
  const frozen = Object.isFrozen(layout2) && Object.isFrozen(layout2.bounds) && Object.isFrozen(layout2.placements) && layout2.placements.every((p) => Object.isFrozen(p) && Object.isFrozen(p.position)) && (!layout2.amenity || Object.isFrozen(layout2.amenity) && Object.isFrozen(layout2.amenity.position));
  if (frozen) return layout2;
  return Object.freeze({ ...layout2, bounds: Object.freeze({ ...layout2.bounds }), placements: Object.freeze(layout2.placements.map((p) => Object.freeze({ ...p, position: Object.freeze({ ...p.position }) }))), amenity: layout2.amenity ? Object.freeze({ ...layout2.amenity, position: Object.freeze({ ...layout2.amenity.position }) }) : void 0 });
}
var RelocationCoordinator = class {
  value;
  authority;
  listeners = /* @__PURE__ */ new Set();
  pending;
  serial = 0;
  last;
  allowed = false;
  constructor(initial3 = foundingEstate, authority = nextEstate) {
    this.value = sealEstate(initial3);
    this.authority = authority;
  }
  get current() {
    return this.value;
  }
  /** Restore a validated shared-session charter before production starts. */
  restore(layout2) {
    if (this.pending) throw Error("A moving estate cannot be replaced.");
    this.value = sealEstate(layout2);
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

// web/office-estate-records.ts
var titles = ["The Great Boundaryless Containment", "Project Horizontal Ascendancy", "The Accountability Dispersal Initiative", "Operation Unbroken Silos", "The Furniture-Led Recovery", "A Return to Forward Thinking", "The Strategic Proximity Correction", "Project Tomorrow Was Yesterday", "The Workplace Simplification Complex", "The Final Interim Configuration", "The Synergy Redistribution Event", "The Transformational Transformation"];
var rationales = ["The old rooms had become dangerously familiar. Familiarity permits decisions without asking where to go.", "An independent consultant observed that our office had an arrangement. We have acted decisively on this finding.", "Staff could locate the printer from memory. This constituted an unmanaged concentration of institutional knowledge.", "The company requires a change of direction. Facilities has supplied several, including a turn past the new wall.", "Our previous floorplan contained silos. These new enclosures have each signed a declaration denying that description.", "Management promised movement. No specific mention was made of progress.", "The board wished to see a matrix. Facilities would like the board to stop using metaphors around contractors.", "The estate was aligned with the last strategy. A new strategy has since been left in a meeting room.", "The shortest route had become a single point of failure. We have diversified the inconvenience.", "Several desks reported a sense of stability. The company takes such allegations seriously.", "A photograph suggested we had finished organizing. Facilities regrets the misleading impression.", "Our long-term vision remains unchanged: to have a long-term vision after the next move."];
var estateLabel = (l) => "Edition " + l.edition + " \xB7 " + l.rows + "\xD7" + l.columns;
var qualifiedAddress = (l, room) => estateLabel(l) + " / " + l.placements.find((p) => p.room === room).address;
function meanCommute(l) {
  const planner = routes(l);
  let total = 0, count = 0;
  for (const from of rooms) for (const to of rooms) if (from !== to) {
    total += routeLength(planner.route({ room: from.id, station: "desk" }, { room: to.id, station: "desk" }));
    count++;
  }
  return total / count;
}
function estateMemo(from, to) {
  if (from.seed !== to.seed || to.edition !== from.edition + 1) throw new Error("These minutes do not describe one consecutive relocation.");
  const before = meanCommute(from), after = meanCommute(to), change = (after / before - 1) * 100;
  const finding = Math.abs(change) < 0.05 ? "Paper travel is unchanged. Facilities has nevertheless achieved a complete renewal of the signage." : change > 0 ? "Illustrated paper travel increased " + change.toFixed(1) + "%. Facilities reports improved cross-functional exposure." : "Illustrated paper travel decreased " + Math.abs(change).toFixed(1) + "%. Facilities is investigating the accidental efficiency.";
  return Object.freeze({ from, to, title: titles[(to.edition - 1) % titles.length], rationale: rationales[(to.edition - 1) % rationales.length], before, after, finding });
}
function readEstateSession(raw) {
  if (raw.length > 12e3) throw new Error("Facilities has exceeded its filing cabinet.");
  const record2 = JSON.parse(raw);
  if (record2.schema !== "slopbuzz-estate-session/v1" || typeof record2.current !== "string" || !Array.isArray(record2.history) || record2.history.length > 10) throw new Error("The saved estate charter is unfamiliar.");
  const current = parseLayoutToken(record2.current), history2 = [];
  for (const pair of record2.history) {
    if (!Array.isArray(pair) || pair.length !== 2 || pair.some((p) => typeof p !== "string")) throw new Error("Incomplete relocation minutes.");
    const from = parseLayoutToken(pair[0]), to = parseLayoutToken(pair[1]);
    if (history2.length && layoutToken(history2.at(-1).to) !== layoutToken(from)) throw new Error("The minutes are out of sequence.");
    history2.push(estateMemo(from, to));
  }
  if (history2.length && layoutToken(history2.at(-1).to) !== layoutToken(current)) throw new Error("The minutes refer to another estate.");
  return { current, history: history2 };
}
function writeEstateSession(current, history2) {
  return JSON.stringify({ schema: "slopbuzz-estate-session/v1", current: layoutToken(current), history: history2.slice(-10).map((m) => [layoutToken(m.from), layoutToken(m.to)]) });
}
var amenities = {
  atrium: { name: "The Strategic Growth Atrium", story: "One plant has been promoted to Chief Growth Officer. Its superior performance is attributed to remaining silent during planning. The benches are for admiring growth; sitting is interpreted as a development objective.", actions: [{ label: "Inspect the promotion", answer: "The fern grew four millimeters without a stand-up. Management has requisitioned a root-cause analysis and a smaller pot." }, { label: "Review the seating policy", answer: "The benches are permanently available for the idea of taking a break. Physical occupancy requires a compelling business case." }, { label: "Request natural light", answer: "The skylight is a forecast. Facilities has installed a plaque confirming that brighter days remain on the roadmap." }] },
  breakroom: { name: "The Compulsory Optional Restoration Suite", story: "A coffee machine occupies the ninth cell as an independent cost center. The mugs say WE VALUE YOUR INPUT. None has a handle. A biscuit is being withheld pending clarification of whether crumbs count as deliverables.", actions: [{ label: "Request a coffee", answer: "The machine dispenses a cup of hot water and a statement of intent. The bean dependency is in procurement. It has been in procurement since the founding." }, { label: "Inspect the biscuit", answer: "It is a display biscuit. Consuming company culture is encouraged in principle, but this would compromise the exhibit." }, { label: "Read the fridge notice", answer: "PLEASE LABEL ALL ITEMS WITH NAME, DATE, COST CENTER, AND SUCCESSION PLAN. An unlabeled yogurt has been appointed interim facilities director." }] }
};

// web/office-estate.ts
var OfficeEstate = class extends RelocationCoordinator {
};
var estateRecords = { notice: "", history: [] };
var key3 = "slopbuzz:estate:v1";
var initial = foundingEstate;
try {
  const url = new URL(location.href), token = url.searchParams.get("estate");
  let saved;
  try {
    const raw = sessionStorage.getItem(key3);
    if (raw) saved = readEstateSession(raw);
  } catch {
    estateRecords.notice = "Facilities could not read its saved minutes. This arrangement remains available for the current visit.";
  }
  if (token !== null) {
    try {
      initial = parseLayoutToken(token);
      if (saved && layoutToken(saved.current) === token) estateRecords.history = saved.history;
    } catch {
      estateRecords.notice = "This relocation memo is malformed or belongs to an unfamiliar edition. The founding estate is open; counting and inspections remain available.";
    }
  } else if (url.searchParams.has("tour")) initial = foundingEstate;
  else if (saved) {
    initial = saved.current;
    estateRecords.history = saved.history;
  } else {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    initial = estate([...bytes].map((b) => b.toString(16).padStart(2, "0")).join(""), 0);
  }
} catch {
}
var officeEstate = liveEstate(new OfficeEstate(initial));
officeEstate.subscribe((event) => {
  if (event.kind !== "committed") return;
  estateRecords.notice = "";
  estateRecords.history.push(estateMemo(event.relocation.from, event.relocation.to));
  estateRecords.history = estateRecords.history.slice(-10);
  try {
    sessionStorage.setItem(key3, writeEstateSession(officeEstate.current, estateRecords.history));
  } catch {
    estateRecords.notice = "Facilities cannot save this visit in tab storage. The current arrangement and its minutes remain available until this page closes.";
  }
  try {
    const url = new URL(location.href);
    if (document.body.dataset.sitePage === "demo") {
      url.searchParams.set("estate", layoutToken(officeEstate.current));
      history.replaceState(history.state, "", url);
    }
  } catch {
  }
});

// web/office-design-catalog.ts
var designCategories = ["finish", "carpet", "poster", "plant", "object"];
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
var itemsFor = (category) => designCatalog.filter((item2) => item2.category === category);
var designItem = (category, id) => designCatalog.find((item2) => item2.category === category && item2.id === id);
var designPresets = [
  { id: "budget", name: "Budget Freeze", items: ["grey", "beige", "temporary", "plastic", "inbox"] },
  { id: "executive", name: "Executive Excess", items: ["burgundy", "marble", "potential", "flowers", "trophy"] },
  { id: "fun", name: "Mandatory Fun", items: ["yellow", "swirl", "synergy", "cactus", "duck"] },
  { id: "wellness", name: "Wellness Initiative", items: ["sage", "green", "wellness", "fern", "garden"] },
  { id: "interim", name: "Permanent Interim", items: ["peach", "runner", "template", "vine", "button"] },
  { id: "archive", name: "Archive Chic", items: ["blue", "grid", "archive", "bonsai", "globe"] }
];

// web/office-design-model.ts
var designVersion = "decor-v2";
var maxFurnishings = 8;
var decorationSlots = ["poster", "plant", "object"];
var emptyRoom = () => ({ finish: "", carpet: "", items: [] });
var originalDesign = () => Object.fromEntries(rooms.map((room) => [room.id, emptyRoom()]));
var cloneDesign = (design) => structuredClone(design);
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
var code = (n, width2 = 1) => n.toString(36).padStart(width2, "0");
function designToken(design) {
  const d = readDesign(design);
  return designVersion + "." + rooms.map(({ id }) => {
    const r = d[id];
    return code(r.finish ? itemsFor("finish").findIndex((i) => i.id === r.finish) + 1 : 0) + code(r.carpet ? itemsFor("carpet").findIndex((i) => i.id === r.carpet) + 1 : 0) + code(r.items.length) + r.items.map((i) => code(i.id, 3) + code(decorationSlots.indexOf(i.slot)) + code(itemsFor(i.slot).findIndex((v) => v.id === i.item)) + code(Math.round(i.x * 100) + 320, 2) + code(Math.round(i.z * 100) + 300, 2) + code(i.rotation)).join("");
  }).join("");
}
function parseDesignToken(token) {
  if (/^decor-v1\.[0-9a-z]{88}$/.test(token)) {
    const legacy = {};
    for (const [index, { id }] of rooms.entries()) {
      const codes = [...token.slice(9 + index * 11, 20 + index * 11)].map((c) => parseInt(c, 36)), r = {}, categories = ["finish", "carpet", ...decorationSlots];
      categories.forEach((c, i) => {
        if (codes[i] > itemsFor(c).length) throw Error("Unknown legacy item.");
        r[c] = codes[i] ? itemsFor(c)[codes[i] - 1].id : "";
      });
      r.placement = Object.fromEntries(decorationSlots.map((s, i) => [s, { position: codes[5 + i * 2], rotation: codes[6 + i * 2] }]));
      legacy[id] = r;
    }
    return readDesign(legacy);
  }
  if (!/^decor-v2\.[0-9a-z]{24,664}$/.test(token)) throw Error("This decorating link is unfamiliar.");
  const out = originalDesign();
  let offset = 9;
  const take = (width2 = 1) => {
    const s = token.slice(offset, offset + width2);
    offset += width2;
    if (s.length !== width2) throw Error("Incomplete decorating link.");
    return parseInt(s, 36);
  };
  for (const { id } of rooms) {
    const r = out[id];
    for (const c of ["finish", "carpet"]) {
      const n = take();
      if (n > itemsFor(c).length) throw Error("Unknown finish.");
      r[c] = n ? itemsFor(c)[n - 1].id : "";
    }
    const count = take();
    if (count > maxFurnishings) throw Error("Too many furnishings.");
    for (let n = 0; n < count; n++) {
      const instanceId = take(3), slot = decorationSlots[take()];
      if (!slot) throw Error("Unknown furnishing category.");
      const item2 = itemsFor(slot)[take()];
      if (!item2) throw Error("Unknown furnishing.");
      r.items.push({ id: instanceId, slot, item: item2.id, x: (take(2) - 320) / 100, z: (take(2) - 300) / 100, rotation: take() });
    }
  }
  if (offset !== token.length) throw Error("Extra decorating data.");
  return readDesign(out);
}
var sameDesign = (a, b) => designToken(a) === designToken(b);
function presetRoom(id) {
  const p = designPresets.find((p2) => p2.id === id);
  if (!p) throw Error("Unknown style.");
  return { finish: p.items[0], carpet: p.items[1], items: decorationSlots.map((slot, i) => ({ id: i + 1, slot, item: p.items[i + 2], x: decorationPositions[slot][0].x, z: decorationPositions[slot][0].z, rotation: 0 })) };
}
function consultantDesign(seed2) {
  if (!seed2 || seed2.length > 100) throw Error("Enter a short consultant reference.");
  let h = 2166136261;
  for (const c of seed2) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const next = (max) => {
    h = Math.imul(h, 1664525) + 1013904223 >>> 0;
    return h % max;
  }, out = originalDesign();
  for (const { id } of rooms) {
    const r = out[id];
    for (const c of ["finish", "carpet"]) r[c] = itemsFor(c)[next(itemsFor(c).length)].id;
    for (const [i, slot] of decorationSlots.entries()) {
      const item2 = itemsFor(slot)[next(itemsFor(slot).length)].id, p = decorationPositions[slot][next(2)];
      const proposed = { id: i + 1, slot, item: item2, x: p.x, z: p.z, rotation: next(4) * 6 };
      if (placementIssue(r, proposed)) proposed.rotation = 0;
      if (placementIssue(r, proposed)) {
        const valid = newInstance(r, slot, item2);
        if (valid) r.items.push(valid);
      } else r.items.push(proposed);
    }
  }
  return out;
}
function appraisal(r) {
  if (r.items.some((i) => i.item === "plastic")) return "Another quarter of zero organic growth. The evergreen forecast has been renewed.";
  if (r.items.some((i) => i.item === "duck")) return "All decisions remain subject to quack review.";
  if (r.finish === "burgundy" && r.items.some((i) => ["stapler", "trophy"].includes(i.item))) return "The desk accessory now outranks its operator.";
  return r.items.length ? `${r.items.length} furnishings. An unprecedented concentration of taste.` : "The original room is coping with its unsettling adequacy.";
}
function footprint(i) {
  const a = i.slot === "poster" ? 0.58 : i.slot === "plant" ? 0.35 : 0.23, b = i.slot === "poster" ? 0.18 : i.slot === "plant" ? 0.35 : 0.17, t = i.rotation * Math.PI / 12;
  return { x: Math.abs(Math.cos(t)) * a + Math.abs(Math.sin(t)) * b, z: Math.abs(Math.sin(t)) * a + Math.abs(Math.cos(t)) * b };
}
function placementIssue(room, i) {
  const f = footprint(i), overlaps = (x, z, w, d) => Math.abs(i.x - x) < f.x + w && Math.abs(i.z - z) < f.z + d;
  if (i.slot === "object") {
    if (Math.abs(i.x) + f.x > 0.83 || Math.abs(i.z) + f.z > 0.5) return "Keep desk objects on the desk.";
    if (overlaps(0.48, 0.1, 0.15, 0.35) || overlaps(-0.55, 0, 0.12, 0.18)) return "Leave the monitor and paperwork clear.";
  } else {
    if (Math.abs(i.x) + f.x > 3.16 || Math.abs(i.z) + f.z > 2.77) return "Keep furnishings inside this room.";
    if (overlaps(0, 0, 0.94, 0.6) || overlaps(0, 1.68, 0.62, 1.12) || overlaps(0.53, -0.95, 0.35, 0.42)) return "Keep the desk and walking route clear.";
    for (const x of [-2.35, 2.35]) for (const z of [-1.6, 2.15]) if (overlaps(x, z, 0.8, 0.56)) return "Leave the existing office furniture clear.";
    if (overlaps(2.7, 0.25, 0.3, 0.3)) return "The office plant already occupies this space.";
  }
  for (const other of room.items) {
    if (other.id === i.id || other.slot === "object" !== (i.slot === "object")) continue;
    const o = footprint(other);
    if (overlaps(other.x, other.z, o.x + 0.04, o.z + 0.04)) return "Give each furnishing a little space.";
  }
  return void 0;
}
function newInstance(room, slot, item2) {
  if (room.items.length >= maxFurnishings) return;
  let id = 1;
  while (room.items.some((i) => i.id === id)) id++;
  const instance = { id, slot, item: item2, x: 0, z: 0, rotation: 0 };
  for (const p of decorationPositions[slot]) {
    Object.assign(instance, { x: p.x, z: p.z });
    if (!placementIssue(room, instance)) return instance;
  }
  const step = slot === "object" ? 0.12 : 0.2;
  for (let z = slot === "object" ? -0.3 : -2.5; z <= (slot === "object" ? 0.3 : 2.5); z += step) for (let x = slot === "object" ? -0.6 : -2.8; x <= (slot === "object" ? 0.6 : 2.8); x += step) {
    Object.assign(instance, { x: quantize(x), z: quantize(z) });
    if (!placementIssue(room, instance)) return instance;
  }
  return void 0;
}
var DesignHistory = class _DesignHistory {
  present;
  past = [];
  future = [];
  constructor(design = originalDesign()) {
    this.present = readDesign(design);
  }
  change(design) {
    const next = readDesign(design);
    if (sameDesign(next, this.present)) return false;
    this.past.push(cloneDesign(this.present));
    this.past = this.past.slice(-30);
    this.present = next;
    this.future = [];
    return true;
  }
  undo() {
    const p = this.past.pop();
    if (p) {
      this.future.push(this.present);
      this.present = p;
    }
  }
  redo() {
    const n = this.future.pop();
    if (n) {
      this.past.push(this.present);
      this.present = n;
    }
  }
  serialize() {
    return { present: cloneDesign(this.present), past: this.past.map(cloneDesign), future: this.future.map(cloneDesign) };
  }
  static restore(value) {
    const r = record(value);
    if (!Array.isArray(r.past) || !Array.isArray(r.future) || r.past.length + r.future.length > 30) throw Error("Too much design history.");
    const h = new _DesignHistory(readDesign(r.present));
    h.past = r.past.map(readDesign);
    h.future = r.future.map(readDesign);
    return h;
  }
};

// web/office-design-store.ts
var designStorageKey = "slopbuzz:office-design:v2";
var designDraftKey = "slopbuzz:office-design-draft:v2";
var sharedDesignDraftKey = "slopbuzz:office-design-visit-draft:v2";
function readSavedDesign(raw) {
  if (raw.length > 24e3) throw Error("Oversized design.");
  const v = JSON.parse(raw);
  if (!["office-design/v1", "office-design/v2"].includes(v?.schema) || typeof v.revision !== "string" || v.revision.length > 100) throw Error("Unfamiliar saved design.");
  return { schema: "office-design/v2", revision: v.revision, design: readDesign(v.design) };
}
var initial2 = () => ({ schema: "office-design/v2", revision: "", design: originalDesign() });
var OfficeDesignStore = class {
  approved;
  history;
  editing = false;
  shared = false;
  conflict = false;
  recovered = false;
  gesture = false;
  notice = "";
  status = "saved";
  saved;
  baseRevision = "";
  listeners = /* @__PURE__ */ new Set();
  queue = Promise.resolve();
  generation = 0;
  outstanding = 0;
  local;
  session;
  revision;
  lock;
  visitToken;
  constructor(local5, session, revision3, sharedToken, lock = async (write) => write()) {
    this.local = local5;
    this.session = session;
    this.revision = revision3;
    this.lock = lock;
    this.saved = initial2();
    try {
      this.saved = this.readSaved();
    } catch {
      this.notice = "Saved designs are unavailable. Changes will stay in this visit.";
      this.status = "unsaved";
    }
    this.baseRevision = this.saved.revision;
    this.approved = cloneDesign(this.saved.design);
    this.history = new DesignHistory(this.approved);
    if (sharedToken != null) {
      try {
        this.approved = parseDesignToken(sharedToken);
        this.visitToken = sharedToken;
        this.history = new DesignHistory(this.approved);
        this.shared = true;
        this.status = "visit";
        this.notice = "Shared office. Make it yours to save changes to your personal office.";
      } catch {
        this.notice = "This decorating link is unfamiliar. Your saved office is available.";
      }
    }
    try {
      const raw = session.getItem(this.draftKey) || session.getItem(this.draftKey.replace(":v2", ":v1"));
      if (raw) {
        if (raw.length > 6e5) throw Error("Oversized history.");
        const d = JSON.parse(raw);
        if (!["office-design-draft/v1", "office-design-draft/v2"].includes(d?.schema) || typeof d.baseRevision !== "string") throw Error("Unfamiliar history.");
        if (d.visitToken !== this.visitToken) return;
        this.history = DesignHistory.restore(d.history);
        if (this.shared) this.approved = cloneDesign(this.history.present);
        this.baseRevision = d.baseRevision;
        this.conflict = this.baseRevision !== this.saved.revision;
        this.recovered = !this.shared && !sameDesign(this.history.present, this.approved);
        if (this.recovered) {
          this.status = "unsaved";
          this.notice = "Recovered changes. Restore them or use your saved office.";
        }
      }
    } catch {
      this.history = new DesignHistory(this.approved);
      this.baseRevision = this.saved.revision;
      this.notice = "The saved office is available; its previous editing history could not be restored.";
    }
  }
  readSaved() {
    const raw = this.local.getItem(designStorageKey) || this.local.getItem(designStorageKey.replace(":v2", ":v1"));
    return raw ? readSavedDesign(raw) : initial2();
  }
  get dirty() {
    return !sameDesign(this.history.present, this.approved);
  }
  get displayed() {
    return this.editing ? this.history.present : this.approved;
  }
  get whenSaved() {
    return this.queue;
  }
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
  notify() {
    for (const listener of this.listeners) listener();
  }
  get draftKey() {
    return this.visitToken ? sharedDesignDraftKey : designDraftKey;
  }
  saveDraft() {
    try {
      this.session.setItem(this.draftKey, JSON.stringify({ schema: "office-design-draft/v2", visitToken: this.visitToken, baseRevision: this.baseRevision, history: this.history.serialize() }));
    } catch {
      this.notice = "Session recovery is unavailable. Copy a design link to keep this office.";
    }
  }
  open() {
    this.editing = true;
    this.notify();
  }
  close() {
    this.editing = false;
    this.gesture = false;
    this.saveDraft();
    this.notify();
  }
  change(design) {
    if (this.history.change(design)) {
      this.recovered = false;
      this.afterEdit();
    }
  }
  undo() {
    if (this.history.past.length) {
      this.history.undo();
      this.recovered = false;
      this.afterEdit();
    }
  }
  redo() {
    if (this.history.future.length) {
      this.history.redo();
      this.recovered = false;
      this.afterEdit();
    }
  }
  afterEdit() {
    this.saveDraft();
    if (this.shared) {
      this.approved = cloneDesign(this.history.present);
      this.status = "visit";
      this.notify();
    } else if (this.conflict) {
      this.status = "unsaved";
      this.notify();
    } else void this.save();
  }
  receiveExternal(_raw) {
    try {
      const latest = this.readSaved();
      if (latest.revision === this.saved.revision) return;
      this.saved = latest;
      if (this.gesture || this.outstanding || this.dirty || this.shared || this.recovered) {
        this.conflict = true;
        this.status = "unsaved";
        this.notice = "Another tab changed this office. Use latest or keep your version.";
      } else {
        this.approved = cloneDesign(latest.design);
        this.history = new DesignHistory(this.approved);
        this.baseRevision = latest.revision;
        this.notice = "Updated from another tab.";
        this.status = "saved";
        this.saveDraft();
      }
      this.notify();
    } catch {
      this.notice = "Another tab supplied an unreadable design. Your work is retained.";
      this.notify();
    }
  }
  loadSaved() {
    try {
      this.saved = this.readSaved();
    } catch {
      this.status = "unsaved";
      this.notice = "Saved designs cannot be read right now.";
      this.notify();
      return;
    }
    this.generation++;
    this.approved = cloneDesign(this.saved.design);
    this.history = new DesignHistory(this.approved);
    this.baseRevision = this.saved.revision;
    this.shared = false;
    this.conflict = false;
    this.recovered = false;
    this.status = "saved";
    this.notice = "Saved office restored.";
    this.leaveVisit();
    this.saveDraft();
    this.notify();
  }
  leaveVisit() {
    if (this.visitToken) {
      try {
        this.session.removeItem(sharedDesignDraftKey);
        this.session.removeItem(designDraftKey);
        this.session.removeItem(designDraftKey.replace(":v2", ":v1"));
      } catch {
      }
      this.visitToken = void 0;
    }
  }
  save(overwrite = false, adopt = false) {
    if (this.shared && !adopt) return Promise.resolve();
    const snapshot = cloneDesign(this.history.present), generation = this.generation, reviewed = this.saved.revision;
    this.outstanding++;
    this.status = "saving";
    this.notify();
    this.queue = this.queue.then(() => this.lock(() => {
      if (generation !== this.generation) return;
      try {
        const latest = this.readSaved();
        if (latest.revision !== this.baseRevision && !(overwrite && latest.revision === reviewed)) {
          this.saved = latest;
          this.conflict = true;
          this.status = "unsaved";
          this.notice = "Another tab changed this office. Use latest or keep your version.";
          return;
        }
        if (this.conflict && !overwrite) {
          this.status = "unsaved";
          return;
        }
        const next = { schema: "office-design/v2", revision: this.revision(), design: snapshot };
        this.local.setItem(designStorageKey, JSON.stringify(next));
        this.saved = next;
        this.baseRevision = next.revision;
        this.approved = cloneDesign(snapshot);
        this.conflict = false;
        this.recovered = false;
        this.shared = false;
        this.leaveVisit();
        this.status = "saved";
        this.notice = "";
      } catch {
        this.approved = cloneDesign(snapshot);
        this.status = "unsaved";
        this.notice = "Not saved. Browser storage is unavailable; copy a design link to keep this office.";
      }
    })).catch(() => {
      this.status = "unsaved";
      this.notice = "Not saved. Your changes are still here; try again or copy a design link.";
    }).finally(() => {
      this.outstanding--;
      this.saveDraft();
      if (this.outstanding && this.status === "saved") this.status = "saving";
      this.notify();
    });
    return this.queue;
  }
};

// web/scoring-language.ts
var integer2 = (value) => ({ constant: String(value) });
var field = (variable) => ({ variable });
var operation = (op, ...args) => ({ op, args });
var lookup = (table, key5) => ({ lookup: table, key: key5 });
var sum = (...args) => operation("add", ...args);
var product = (...args) => operation("multiply", ...args);
var clamp3 = (value, low, high) => operation("min", high, operation("max", low, value));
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
function describe(e, number2 = String) {
  if ("constant" in e) return number2(BigInt(e.constant));
  if ("variable" in e) return e.variable.replace(/[A-Z]/g, (c) => " " + c.toLowerCase());
  if ("lookup" in e) return e.lookup + " for " + e.key;
  const a = e.args.map((arg) => describe(arg, number2));
  const infix = { add: " + ", subtract: " \u2212 ", multiply: " \xD7 ", equal: " = ", atLeast: " \u2265 ", mod: " mod " };
  if (infix[e.op]) return "(" + a.join(infix[e.op]) + ")";
  if (e.op === "floorDivide" || e.op === "ceilDivide") return (e.op === "floorDivide" ? "floor" : "ceil") + "(" + a.join(" \xF7 ") + ")";
  return e.op.replace(/[A-Z]/g, (c) => " " + c.toLowerCase()) + "(" + a.join(", ") + ")";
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
var titles2 = { cockroach: "Cockroach Offboarding", ant: "Antitrust Division", "house-spider": "Web Services Terminated", "house-centipede": "Headcount Reduction", cricket: "Silence Compliance", silverfish: "Archive Protection", earwig: "Listening Device Confiscated", woodlouse: "Pillbug Reassignment", "carpet-beetle": "Textile Audit Closed", millipede: "Thousand-Step Exit", weevil: "The Weevil Has Left the Building", "stink-bug": "Odor Complaint Resolved" };
var pestBadgeId = (species) => "pest-" + species;
var pestBadgeRules = [...pestCatalog.map((p) => ({ id: pestBadgeId(p.id), title: titles2[p.id], counter: "pest:" + p.id, target: "1", repeat: false, description: "Capture a " + p.name.toLowerCase() + " while driving the Roomba. Practice counts. Recognition only." })), { id: "pestTen", title: "Tenured Exterminator", counter: "pestTen", target: "1", repeat: false, description: "Capture at least ten pests in one Roomba drive. Practice counts. Recognition only." }];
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
var rates = (category, scope2, items) => items.map(([id, title2, rate, eligibility, cap]) => ({ id, title: title2, category, scope: scope2, formula: product(integer2(rate), field("quantity")), eligibility: eligibility || "Each actual completed occurrence, once per unique receipt.", ...cap === void 0 ? {} : { cap } }));
var rarityTables = { salary: { Common: "100", Uncommon: "250", Rare: "1000", Legendary: "10000", Mythic: "100000" }, rarity: { Common: "1", Uncommon: "2", Rare: "5", Legendary: "10", Mythic: "25" }, entrance: { Common: "0", Uncommon: "0", Rare: "0", Legendary: "250000", Mythic: "2500000" } };
var boostSchedule = [{ every: "5000", factor: 10, cycles: 1 }, { every: "1000", factor: 5, cycles: 4 }, { every: "500", factor: 3, cycles: 10 }, { every: "250", factor: 2, cycles: 20 }];
var scoringPolicy = { recentReceipts: 100, companionIdentities: 3200, reorganizationEvery: "100", initialWarrants: "1", graceMs: 3e3, chaseMs: 15e3, fullRecoveryThroughMs: 4e3, minimumRecoveryFromMs: 14e3, heistCaptureLimit: 10, flightPersonalities: 13, partitionStyles: 12, departments: 8, loyaltyEvery: "10" };
var financialRules = {
  firingPenalty: operation("floorDivide", field("availablePoints"), integer2(2)),
  budget: operation("floorDivide", product(field("openingScore"), integer2(800)), integer2(1e4)),
  stolen: operation("floorDivide", product(field("budget"), clamp3(operation("subtract", field("elapsedMs"), integer2(scoringPolicy.graceMs)), integer2(0), integer2(scoringPolicy.chaseMs - scoringPolicy.graceMs))), integer2(scoringPolicy.chaseMs - scoringPolicy.graceMs)),
  recoveryBasisPoints: clamp3(operation("subtract", integer2(1e4), operation("floorDivide", product(integer2(9), operation("max", integer2(0), operation("subtract", field("elapsedMs"), integer2(scoringPolicy.fullRecoveryThroughMs)))), integer2(10))), integer2(1e3), integer2(1e4)),
  recovery: operation("min", field("stolen"), operation("ceilDivide", product(field("stolen"), field("recoveryBasisPoints")), integer2(1e4)))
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
    ["zeroes", "Trailing decimal zeroes", product(integer2(25), operation("trailingZeroes", field("ordinal")))],
    ["palindrome", "Multi-digit palindrome", product(integer2(100), operation("digits", field("ordinal")), operation("palindrome", field("ordinal")))],
    ["identical", "Multi-digit identical digits", product(integer2(150), operation("digits", field("ordinal")), operation("identicalDigits", field("ordinal")))],
    ["powerTen", "Exact power of ten", product(integer2(100), operation("powerOfTen", field("ordinal")))]
  ].map(([id, title2, formula]) => ({ id, title: title2, formula, category: "Numerical distinctions", scope: "cycle", eligibility: "Once per newly disclosed ordinal. Qualifying numerical distinctions stack." })),
  { id: "appointment", title: "Companion salary and supplements", category: "Companions", scope: "cycle", formula: sum(product(lookup("rarity", "rarity"), sum(lookup("salary", "rarity"), product(integer2(250), field("paired")), product(integer2(500), field("loyalty")))), product(integer2(1e3), field("first"))), eligibility: "Every genuine appointment, including repeats. Pair supplement once per appointment; loyalty every tenth appointment of the identity; first identity once per run." },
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
  { id: "magnitude", title: "Orders of Magnitude", category: "Achievements", scope: "flat", formula: product(integer2(1e3), field("threshold")), eligibility: "Once at each completed-line count 10, 100, 1,000 and subsequent powers of ten." },
  { id: "dividend", title: "Completion dividend", category: "Completion dividend", scope: "flat", formula: sum(integer2(5e3), product(integer2(100), field("completed")), operation("floorDivide", field("netScore"), integer2(10))), eligibility: "Once after a positive-length mandate finishes and its incidents settle. Uses net score before this dividend; abandoned runs do not qualify." }
];
var ruleById = new Map(meritRules.map((rule) => [rule.id, rule]));
var badgeRules = [
  { id: "fired", title: "Involuntary Separation", counter: "firings", target: "1", repeat: false, description: "Be fired after messes block every route while the Roomba is still locked. Recognition only." },
  ...[
    ["frictionless-leadership", "Frictionless Leadership", "Coat ten distinct square metres of floor in one drive. Retracing adds no area."],
    ["controlled-slide", "Controlled Slide", "Turn through 90 degrees while travelling one metre on polish without a collision."],
    ["streamlined-procedure", "Streamlined Procedure", "Finish under par after the played ball travels at least one Roomba diameter on effective polish."]
  ].map(([id, title2, description]) => ({ id, title: title2, counter: id, target: "1", repeat: false, description: description + " Practice counts. Recognition only." })),
  ...[
    ["felineCleanup", "Call of Duty", "Clean your first feline mess."],
    ["felineCleanupTen", "Senior Sanitation Officer", "Clean ten feline messes across visits and practice drives."],
    ["felineDismissal", "Motion to Dismiss", "Spray an approaching cat to protect the entire golf round."],
    ["felineChauffeur", "Executive Chauffeur", "Deliver a voluntary feline passenger to a sunny resting spot."],
    ["felineCaddie", "Unauthorized Caddie", "Finish a cat-assisted hole after at least one player stroke."]
  ].map(([id, title2, description]) => ({ id, title: title2, counter: id, target: "1", repeat: false, description: description + " Cosmetic trophy; practice is eligible." })),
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

// web/office-incidents.ts
var officeIncidents = liveIncidentGate(new OfficeIncidentCoordinator());

// web/office-design.ts
var storage = (kind) => ({ getItem: (key5) => window[kind].getItem(key5), setItem: (key5, value) => window[kind].setItem(key5, value), removeItem: (key5) => window[kind].removeItem(key5) });
var officeDesign = new OfficeDesignStore(storage("localStorage"), storage("sessionStorage"), () => crypto.randomUUID(), new URL(location.href).searchParams.get("decor"), async (write) => {
  if (navigator.locks) await navigator.locks.request("slopbuzz:office-design-write", write);
  else write();
});
officeDesign.subscribe(() => {
  officeIncidents.designEditing = officeDesign.editing;
  document.body.dataset.designEditing = String(officeDesign.editing);
  updateDesignAddress();
  document.dispatchEvent(new Event("office-design-change"));
});
function updateDesignAddress() {
  const url = new URL(location.href);
  if (url.searchParams.has("decor") && !officeDesign.shared) {
    url.searchParams.set("decor", designToken(officeDesign.approved));
    history.replaceState(history.state, "", url);
  }
}
window.addEventListener("storage", (event) => {
  if (event.key === designStorageKey || event.key === null) officeDesign.receiveExternal(event.key === null ? null : event.newValue);
});
for (const name of ["site-page-change", "demo-desk-change"]) document.addEventListener(name, () => {
  if (officeDesign.editing && (document.body.dataset.sitePage !== "demo" || document.body.dataset.desk !== "facilities")) officeDesign.close();
});

// web/office-traction-mask.ts
function tractionMask(layout2, design, mess) {
  let priorLayout, priorDesign, courses = [];
  return (p) => {
    const l = layout2(), d = design();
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

// web/office-hairball.ts
function spline(knots) {
  return knots.slice(0, -1).map((start, i) => {
    const before = knots[Math.max(0, i - 1)], end = knots[i + 1], after = knots[Math.min(knots.length - 1, i + 2)];
    return { start, end, first: { x: start.x + (end.x - before.x) / 6, y: start.y + (end.y - before.y) / 6, z: start.z + (end.z - before.z) / 6 }, second: { x: end.x - (after.x - start.x) / 6, y: end.y - (after.y - start.y) / 6, z: end.z - (after.z - start.z) / 6 } };
  });
}
function hairballShape(variant) {
  let seed2 = 85919657 + variant * 27146105 >>> 0;
  const random2 = () => {
    seed2 = Math.imul(seed2, 1664525) + 1013904223 >>> 0;
    return seed2 / 4294967296;
  };
  const [rx, ry, rz] = [[0.087, 0.079, 0.092], [0.095, 0.084, 0.086], [0.088, 0.087, 0.09]][variant], cy = 0.065 + ry;
  const lobes = [{ x: 0, y: cy, z: 0, width: rx * 2, height: ry * 2, depth: rz * 2 }];
  for (let i = 0; i < 3; i++) {
    const a = random2() * Math.PI * 2, r = 0.026 + random2() * 0.01, size = 0.105 + random2() * 0.012;
    lobes.push({ x: Math.cos(a) * r, y: cy + (random2() - 0.5) * 0.028, z: Math.sin(a) * r, width: size, height: size * 0.92, depth: size });
  }
  const fibers = [];
  for (let i = 0; i < 120; i++) {
    const az = random2() * Math.PI * 2, ny = random2() * 1.9 - 0.9, h = Math.sqrt(1 - ny * ny), roll = random2() * Math.PI * 2;
    const normal = { x: h * Math.cos(az), y: ny, z: h * Math.sin(az) }, u = { x: -Math.sin(az), y: 0, z: Math.cos(az) }, v = { x: ny * Math.cos(az), y: -h, z: ny * Math.sin(az) };
    const tangent = { x: u.x * Math.cos(roll) + v.x * Math.sin(roll), y: v.y * Math.sin(roll), z: u.z * Math.cos(roll) + v.z * Math.sin(roll) };
    const across = { x: -u.x * Math.sin(roll) + v.x * Math.cos(roll), y: v.y * Math.cos(roll), z: -u.z * Math.sin(roll) + v.z * Math.cos(roll) };
    const span = 0.45 + random2() * 1.25, phase = random2() * Math.PI * 2, curl = 0.04 + random2() * 0.12, loose = random2() < 0.2, lift = loose ? 0.08 + random2() * 0.1 : 0.014 + random2() * 0.022;
    const knots = Array.from({ length: 6 }, (_, j) => {
      const t = j / 5, a = (t - 0.5) * span, bend = Math.sin(phase + t * Math.PI * 1.6) * curl;
      const x = normal.x * Math.cos(a) + tangent.x * Math.sin(a) + across.x * bend, y = normal.y * Math.cos(a) + tangent.y * Math.sin(a) + across.y * bend, z = normal.z * Math.cos(a) + tangent.z * Math.sin(a) + across.z * bend;
      const length2 = Math.hypot(x, y, z), r = 1.016 + lift * Math.sin(Math.PI * t);
      return { x: rx * x / length2 * r, y: Math.max(0.068, cy + ry * y / length2 * r), z: rz * z / length2 * r };
    });
    fibers.push({ curves: spline(knots), radius: 45e-5 + random2() * 4e-4, dark: random2() < 0.38 });
  }
  return { lobes, fibers };
}

// web/office-mess-appearance.ts
var palettes = { defecation: ["#70432b", "#8b5731", "#553925"], hairball: ["#94897b", "#aa9b86", "#7c766c"], vomit: ["#b7a64b", "#93a451", "#c0ad62"] };
var messVariants = 3;
function messAppearance(m) {
  let n = Math.imul(m.id, 73244475) ^ (m.kind === "hairball" ? 37489 : m.kind === "vomit" ? 18605 : 5052);
  n = Math.imul(n ^ n >>> 16, 73244475);
  n = (n ^ n >>> 16) >>> 0;
  return { variant: n % messVariants, rotation: (n >>> 8) % 360 * Math.PI / 180, scale: (0.85 + (n >>> 20) % 16 / 100) * (m.kind === "hairball" ? 0.55 : 1) };
}
var shapes = /* @__PURE__ */ new Map();
function messShape(kind, variant) {
  const key5 = kind + ":" + variant, cached = shapes.get(key5);
  if (cached) return cached;
  const lobes = [], fibers = [];
  let outline;
  const lobe = (x, y, z, width2, height, depth2) => lobes.push({ x, y: y + 0.065, z, width: width2, height, depth: depth2 });
  if (kind === "defecation") {
    if (variant === 0) for (let i = 0; i < 14; i++) {
      const t = i / 13, r = 0.085 * (1 - t);
      lobe(Math.sin(t * Math.PI * 4) * r, 0.038 + t * 0.13, Math.cos(t * Math.PI * 4) * r, 0.085 - t * 0.025, 0.07 - t * 0.02, 0.085 - t * 0.025);
    }
    else if (variant === 1) {
      lobe(-0.052, 0.045, -0.04, 0.13, 0.09, 0.12);
      lobe(0.052, 0.043, 0.025, 0.12, 0.086, 0.14);
      lobe(0, 0.105, -5e-3, 0.105, 0.11, 0.095);
    } else for (let i = 0; i < 7; i++) {
      const t = i / 6;
      lobe(Math.sin(t * Math.PI) * 0.035, 0.039, -0.095 + t * 0.19, 0.082, 0.078, 0.085);
    }
  } else if (kind === "hairball") {
    const ball = hairballShape(variant);
    lobes.push(...ball.lobes);
    fibers.push(...ball.fibers);
  } else {
    outline = Array.from({ length: 28 }, (_, i) => {
      const a = i * Math.PI / 14, r = 0.115 + 0.017 * Math.sin(a * (variant + 3) + variant) + 0.01 * Math.cos(a * 7);
      return { x: Math.cos(a) * r, z: Math.sin(a) * r * (variant === 1 ? 0.72 : 0.94) };
    });
  }
  const shape = { lobes, fibers, outline, color: palettes[kind][variant], accent: kind === "hairball" ? "#c3b5a0" : kind === "vomit" ? "#d9c782" : "#a77243", ...kind === "hairball" ? { fiberShadow: "#61594f" } : {} };
  shapes.set(key5, shape);
  return shape;
}

// web/office-mess-map.ts
function drawMess(ctx, m, p, scale, yaw = 0) {
  const look = messAppearance(m), shape = messShape(m.kind, look.variant), pixels = Math.max(34, scale) * look.scale;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(-look.rotation - yaw);
  ctx.scale(pixels, pixels);
  ctx.fillStyle = shape.color;
  ctx.strokeStyle = m.kind === "hairball" ? shape.accent : "#fff0cb";
  ctx.lineWidth = 1 / pixels;
  if (shape.outline) {
    ctx.beginPath();
    shape.outline.forEach((v, i) => {
      if (i) ctx.lineTo(v.x, -v.z);
      else ctx.moveTo(v.x, -v.z);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  for (const l of shape.lobes) {
    ctx.beginPath();
    ctx.ellipse(l.x, -l.z - l.y * 0.2, l.width / 2, l.depth / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    if (m.kind === "defecation") ctx.stroke();
  }
  ctx.lineCap = "round";
  for (const fiber of shape.fibers) {
    ctx.strokeStyle = fiber.dark ? shape.fiberShadow : shape.accent;
    ctx.lineWidth = Math.max(fiber.radius * 2, 0.22 / pixels);
    ctx.beginPath();
    const start = fiber.curves[0].start;
    ctx.moveTo(start.x, -start.z - start.y * 0.2);
    for (const c of fiber.curves) ctx.bezierCurveTo(c.first.x, -c.first.z - c.first.y * 0.2, c.second.x, -c.second.z - c.second.y * 0.2, c.end.x, -c.end.z - c.end.y * 0.2);
    ctx.stroke();
  }
  ctx.restore();
}

// web/office-feline-view.ts
var floor;
var revision = -1;
var layout = "";
function felineFloorView() {
  const s = officeFeline.snapshot, key5 = layoutToken(officeEstate.current);
  if (!floor || revision !== s?.messRevision || layout !== key5) {
    floor = new FelineFloor([...officeFeline.messes()], officeEstate.current, officeDesign.approved);
    revision = s?.messRevision ?? 0;
    layout = key5;
  }
  return floor;
}
function felineGuideTargets(d) {
  const s = officeFeline.snapshot, ride = s?.cat?.ride;
  if (s?.targetMode === "passenger" && ride?.drive === d.id) return [{ id: -1e9, kind: "passenger", name: "Sunny resting spot", ...ride.destination }];
  if (s?.targetMode !== "mess" && d.pests.some((p) => p.state === "chasing")) return;
  const floor2 = felineFloorView();
  let nearby = [];
  for (const radius of [3, 6, 12, 24, 64]) {
    nearby = floor2.query(d.pose, d.pose, radius);
    if (nearby.length >= 12 || nearby.length === floor2.size) break;
  }
  return nearby.sort((a, b) => Math.hypot(a.world.x - d.pose.x, a.world.z - d.pose.z) - Math.hypot(b.world.x - d.pose.x, b.world.z - d.pose.z)).map((m) => ({ id: -m.id, kind: "mess", name: m.kind === "vomit" ? "Tablet vomit" : m.kind === "hairball" ? "Hairball" : "Unscheduled deposit", ...m.world }));
}
var sprayBottleSvg = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M10 12h11l2 15H8l2-15Zm2-1V6h8v6M12 6V3h12l3 4h-7m0 1 4 5M5 6H2m3-3L3 1m2 8-2 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function drawFelineMap(ctx, project, scale) {
  const s = officeFeline.snapshot;
  ctx.save();
  for (const gate of officeEntrances(officeEstate.current)) {
    const p = project(gate);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(-gate.yaw);
    ctx.fillStyle = "#2d665b";
    ctx.fillRect(-9, -6, 18, 12);
    ctx.strokeStyle = "#fff0cf";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.lineTo(0, -4);
    ctx.moveTo(-3, 0);
    ctx.lineTo(0, -4);
    ctx.lineTo(3, 0);
    ctx.stroke();
    ctx.restore();
  }
  for (const m of felineFloorView().worldValues()) {
    const p = project(m.world);
    if (p.x < -20 || p.y < -20 || p.x > ctx.canvas.width + 20 || p.y > ctx.canvas.height + 20) continue;
    drawMess(ctx, m, p, scale, messFrameYaw(m.room, officeEstate.current));
  }
  const c = s?.cat;
  if (c) {
    const p = project(c);
    ctx.translate(p.x, p.y);
    ctx.rotate(-c.yaw);
    ctx.fillStyle = "#dc8b30";
    ctx.strokeStyle = "#674325";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 8);
    ctx.lineTo(-10, 21);
    ctx.lineTo(-2, 16);
    ctx.lineTo(7, 21);
    ctx.lineTo(8, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(14, -26, 6, -31);
    ctx.stroke();
    if (c.warning) {
      ctx.strokeStyle = "#a03c24";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.font = "bold 12px sans-serif";
    ctx.fillStyle = "#57381e";
    ctx.fillText(c.ride ? "Executive passenger" : "Chief Feline Officer", p.x + 15, p.y - 14);
  }
  if (c?.ride) {
    const p = project(c.ride.destination);
    ctx.fillStyle = "#8c6313";
    ctx.font = "24px sans-serif";
    ctx.fillText("\u2600", p.x - 12, p.y + 8);
  }
  ctx.restore();
}
function installFelineSettings() {
  const inputs = [...document.querySelectorAll("[data-cat-enabled]")];
  for (const input of inputs) input.addEventListener("change", () => {
    for (const other of inputs) other.checked = input.checked;
    officeFeline.configure(input.checked);
  });
  officeFeline.subscribe(() => {
    const s = officeFeline.snapshot;
    if (!s) return;
    for (const input of inputs) input.checked = s.enabled;
    const status = document.getElementById("feline-status");
    if (status) status.textContent = s.notice + (s.messCount ? " \xB7 " + s.messCount + " uncleared mess" + (s.messCount === 1 ? "" : "es") : "") + (s.persistent ? "" : " \xB7 Progress could not be saved.");
  });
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
  constructor(saved, layout2 = foundingEstate, design, now = Date.now, trophy = () => {
  }) {
    this.now = now;
    this.trophy = trophy;
    this.layout = layout2;
    this.design = design;
    this.floors = floorKeys(layout2, design);
    const s = saved, t = now();
    if (s?.version === 1 && Array.isArray(s.cells)) for (const row of s.cells.slice(0, 1e5)) {
      if (!Array.isArray(row) || row.length !== 2) continue;
      const [key5, at] = row;
      if (typeof key5 !== "string" || !Number.isFinite(at) || at > t || !polishStrength(at, t)) continue;
      const room = key5.split(":")[0];
      if (room === "c" ? s.estate !== estateKey(layout2) : s.floors?.[room] !== this.floors[room]) continue;
      const p = this.point(key5);
      if (p && this.inBounds(p)) this.cells.set(key5, at);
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
  point(key5) {
    const [room, x, z, ...extra] = key5.split(":");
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
  environment(layout2, design) {
    const floors = floorKeys(layout2, design), moved = estateKey(layout2) !== estateKey(this.layout);
    for (const key5 of this.cells.keys()) {
      const room = key5.split(":")[0];
      if (room === "c" ? moved : floors[room] !== this.floors[room]) this.remove(key5);
    }
    this.layout = layout2;
    this.design = design;
    this.floors = floors;
    if (moved) this.previous = void 0;
  }
  remove(key5) {
    this.cells.delete(key5);
    this.pending.delete(key5);
    this.removed.add(key5);
  }
  expire() {
    const now = this.now();
    if (now - this.lastPrune < 1e3) return;
    this.lastPrune = now;
    for (const [key5, at] of this.cells) if (!polishStrength(at, now)) this.remove(key5);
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
      const key5 = this.key(q), center = this.point(key5);
      if (!floorClear(center, 0.035, this.layout, this.design) || this.mask(center)) continue;
      this.cells.set(key5, now);
      this.pending.set(key5, now);
      this.removed.delete(key5);
      this.area.add(key5);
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
function tractionChevrons(path, surface) {
  const result = [];
  if (!surface) return result;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i], length2 = Math.hypot(b.x - a.x, b.z - a.z), yaw = Math.atan2(b.x - a.x, b.z - a.z);
    for (let d = 0.25; d < length2 && result.length < 24; d += 0.38) {
      const p = { x: a.x + (b.x - a.x) * d / length2, z: a.z + (b.z - a.z) * d / length2 };
      if (surface.strength(p) > 0.05) result.push({ ...p, yaw });
    }
  }
  return result;
}

// web/office-race-config.ts
var raceStyle = { chairColors: ["#bd3654", "#216d8a", "#78603c"], gold: "#efbc42", seatHeight: 0.55, actorHeight: 1.7, actorSize: 1.75, laneOffset: 1.45, bob: 0.045, lean: 0.11, cameraRadius: 9, cameraBeta: 0.74, cameraAlpha: -Math.PI / 2.6 };

// web/office-actor-paths.ts
var cache = /* @__PURE__ */ new Map();
function paths2(key5, build) {
  let value = cache.get(key5);
  if (!value) {
    value = build();
    cache.set(key5, value);
    while (cache.size > 12) cache.delete(cache.keys().next().value);
  }
  return value;
}
function heistGround(s, layout2) {
  const book = addresses(layout2), key5 = layoutToken(layout2) + "|heist|" + s.plan.key;
  const path = paths2(key5, () => {
    const planner = routes(layout2);
    return s.plan.rooms.slice(0, 3).map((room, i) => planner.route({ room, station: "desk" }, { room: s.plan.rooms[i + 1], station: "desk" }));
  })[s.leg];
  const actor = s.plan.actors[s.holder], t = actor.tactic === "snail" ? s.legProgress ** 3 : s.legProgress;
  const start = book.resolve({ room: s.plan.rooms[s.leg], station: "desk" }), end = book.resolve({ room: s.plan.rooms[s.leg + 1], station: "desk" });
  const carrier = actor.tactic === "ghost" ? { x: start.x + (end.x - start.x) * t, y: 0, z: start.z + (end.z - start.z) * t } : pointAlong(path, t);
  return { carrier, path, progress: t, positions: s.plan.actors.map((_, i) => i === s.holder ? carrier : book.local(s.plan.rooms[Math.min(3, s.leg + 1)], { x: i === 0 ? -1.5 : 1.5, y: 0, z: -1.6 })) };
}
function raceGround(s, layout2) {
  const key5 = layoutToken(layout2) + "|race|" + s.route + "|" + s.supported;
  const all = paths2(key5, () => {
    const planner = routes(layout2), rooms2 = ["personnel", "procurement", "notary", "publication"];
    return Array.from({ length: 3 }, (_, i) => rooms2.slice(1).map((to, leg) => leg === 1 && i === s.supported && s.route === "smooth" ? [...planner.route({ room: rooms2[leg], station: "entrance" }, { room: "premises", station: "entrance" }), ...planner.route({ room: "premises", station: "entrance" }, { room: to, station: "entrance" })] : planner.route({ room: rooms2[leg], station: "entrance" }, { room: to, station: "entrance" }))).flat();
  });
  return s.racers.map((r, i) => {
    const path = all[i * 3 + r.leg], p = pointAlong(path, r.progress), ahead = pointAlong(path, Math.min(1, r.progress + 0.01)), offset = (i - (s.racers.length - 1) / 2) * raceStyle.laneOffset;
    return { x: p.x + offset * 0.82, z: p.z + offset * 0.57, y: 0, yaw: Math.atan2(ahead.x - p.x, ahead.z - p.z) + (r.personality === "crab" ? Math.PI / 2 : 0) };
  });
}
function incidentGroundActors(layout2, heist, race) {
  const result = [];
  if (heist && !heist.returning) {
    const g = heistGround(heist, layout2);
    result.push({ key: `heist:${heist.id}:${heist.leg}:${heist.holder}`, x: g.carrier.x, z: g.carrier.z, radius: 0.23, kind: "shoe", name: heist.plan.actors[heist.holder].name });
  }
  if (race) {
    const g = raceGround(race, layout2);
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
function planHeist(mandate, ordinal, authority, companions2, source = "encounter") {
  if (!/^[1-9][0-9]*$/.test(mandate) || !heistEligible(ordinal) || !authority || companions2.length < 1) throw new Error("The heist requires a positive mandate, a multi-digit palindrome and a named accomplice.");
  const unique = [...new Map(companions2.map((c) => [c.id, c])).values()].slice(0, 3);
  if (unique.some((c) => !c.id || !c.name || !c.emoji)) throw new Error("Anonymous suspects must first report to Personnel.");
  const actors = Object.freeze(unique.map((c) => Object.freeze({ ...c, tactic: heistTactic(c.emoji) })));
  const key5 = ["stamp-heist-v1", source, mandate, ordinal, authority, ...actors.map((a) => a.id)].join("|");
  let random2 = seed(key5);
  const pool = [...destinations];
  for (let i = pool.length - 1; i > 0; i--) {
    random2 = Math.imul(random2, 1664525) + 1013904223 >>> 0;
    const j = random2 % (i + 1);
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return Object.freeze({ key: key5, ordinal, mandate, source, actors, rooms: Object.freeze(["notary", ...pool.slice(0, 3)]) });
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
  bindTraction(surface, layout2) {
    this.traction = surface;
    this.layout = layout2;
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

// web/presentation-scheduler.ts
var PresentationScheduler = class {
  constructor(visible3) {
    this.visible = visible3;
  }
  visible;
  frame;
  timer;
  callback;
  painting = false;
  serial = 0;
  request(callback) {
    this.cancel();
    this.callback = callback;
    this.arm();
  }
  cancel() {
    this.clear();
    this.callback = void 0;
  }
  refresh() {
    if (this.callback) {
      this.clear();
      this.arm();
    }
  }
  canPaint() {
    return !document.hidden && this.visible();
  }
  clear() {
    this.serial++;
    if (this.frame !== void 0) cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.frame = void 0;
    this.timer = void 0;
  }
  arm() {
    this.painting = this.canPaint();
    const serial = this.serial;
    const run = (now) => {
      if (serial !== this.serial) return;
      this.clear();
      const callback = this.callback;
      this.callback = void 0;
      callback?.(now);
    };
    if (this.painting) this.frame = requestAnimationFrame(run);
    this.timer = setTimeout(() => run(performance.now()), this.painting ? 100 : 50);
  }
};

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
  const safe = Object.fromEntries(["mode", "engine", "storage", "cache", "revision", "protocol", "narrative"].filter((key5) => info[key5] !== void 0).map((key5) => [key5, info[key5]]));
  headers.set("X-SlopBuzz-Execution-Runtime", JSON.stringify(safe).replace(/[^\x20-\x7e]/g, (char) => "\\u" + char.charCodeAt(0).toString(16).padStart(4, "0")));
  return new Response(response.body, { status: response.status, headers });
}

// web/live-office-protocol.ts
var liveOfficeProtocol = 1;

// web/discovery-model.ts
var seedPolicy = "mandate-v1";
var discoveryStorageKey = "slopbuzz:extraordinary-appointments:v1";
var decimal = (x) => typeof x === "string" && /^(0|[1-9][0-9]*)$/.test(x);
var text = (x) => typeof x === "string" && x.length > 0;
function validDiscovery(x) {
  if (!x || !decimal(x.mandate) || !text(x.strategy) || !text(x.catalogVersion) || x.seedPolicy !== seedPolicy || typeof x.discoveredAt !== "string" || !Number.isFinite(Date.parse(x.discoveredAt))) return false;
  const c = x.companion, a = x.assignment, f = a?.factors;
  if (!c || !["single", "pair"].includes(c.kind) || !Array.isArray(c.components) || !c.components.every(text) || !["Common", "Uncommon", "Rare", "Legendary", "Mythic"].includes(c.rarity) || !Number.isSafeInteger(c.weight) || c.weight < 1 || c.weight > 1e9) return false;
  if (!["id", "emoji", "name", "category", "personality", "backstory", "energy", "goal"].every((key5) => text(c[key5]))) return false;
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
function discoveryLink(d, scope2) {
  const url = new URL("demo/", scope2);
  url.search = new URLSearchParams({ limit: d.mandate, authority: d.strategy, catalog: d.catalogVersion, seedPolicy: d.seedPolicy, ordinal: d.assignment.ordinal, companion: d.companion.id }).toString();
  return url.href;
}

// web/portfolio-model.ts
var portfolioRules = "companion-portfolio/v1";
var portfolioStorageKey = "slopbuzz:companion-portfolio:v1";
var pointRates = Object.freeze({ Common: 10n, Uncommon: 25n, Rare: 100n, Legendary: 400n, Mythic: 1000n });
var scoreRarities = Object.keys(pointRates);
var scorePolicies = ["factor-resonance-v1", "ordinal-constellation-v1"];
var decimal2 = (value) => typeof value === "string" && /^(0|[1-9][0-9]*)$/.test(value);
var appointmentCount = (r) => scoreRarities.reduce((sum2, tier) => sum2 + BigInt(r.counts[tier]), 0n);
var portfolioPoints = (r) => scoreRarities.reduce((sum2, tier) => sum2 + BigInt(r.counts[tier]) * pointRates[tier], 0n);
function newPortfolio(id, mandate, authority, now) {
  if (!decimal2(mandate) || !scorePolicies.includes(authority)) throw Error("Invalid portfolio mandate or authority");
  return { rules: portfolioRules, id, mandate, seedPolicy, catalogVersion: "", startedAt: now, updatedAt: now, status: "active", through: "0", counts: { Common: "0", Uncommon: "0", Rare: "0", Legendary: "0", Mythic: "0" }, seen: [], disabled: "0", unscored: "0", initialAuthority: authority, lastAuthority: authority, authorityChanges: "0", authorities: {} };
}
function decodePortfolio(value) {
  try {
    const r = value;
    if (!r || r.rules !== portfolioRules || r.seedPolicy !== seedPolicy || typeof r.id !== "string" || !r.id || !decimal2(r.mandate) || !decimal2(r.through) || BigInt(r.through) > BigInt(r.mandate)) return;
    if (!["active", "completed", "stopped", "replaced", "interrupted", "failed"].includes(r.status) || ![r.startedAt, r.updatedAt].every((d) => typeof d === "string" && Number.isFinite(Date.parse(d)))) return;
    if (typeof r.catalogVersion !== "string" || !scoreRarities.every((tier) => decimal2(r.counts?.[tier])) || !["disabled", "unscored", "authorityChanges"].every((key5) => decimal2(r[key5]))) return;
    if (![r.initialAuthority, r.lastAuthority].every((p) => scorePolicies.includes(p))) return;
    if (!r.authorities || Object.entries(r.authorities).some(([key5, count2]) => !scorePolicies.includes(key5) || !decimal2(count2))) return;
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
  disclose(start, lines2, authority, finds, now, unavailable = false) {
    const old = this.receipt, first = BigInt(start), end = first + BigInt(lines2.length) - 1n;
    if (!lines2.length || end <= BigInt(old.through)) return false;
    if (first !== BigInt(old.through) + 1n || end > BigInt(old.mandate)) throw Error("Portfolio disclosure is not the next authorized range");
    if (authority && !scorePolicies.includes(authority)) throw Error("Unknown portfolio authority");
    const expected = /* @__PURE__ */ new Map();
    for (const [i, line] of lines2.entries()) {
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
      const key5 = authority ? "unscored" : "disabled";
      next[key5] = String(BigInt(next[key5]) + BigInt(expected.size));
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
var increment = (object, key5, amount) => object[key5] = String(BigInt(object[key5] || "0") + amount);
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
  constructor(storage2, clock = () => (/* @__PURE__ */ new Date()).toISOString(), id = () => crypto.randomUUID(), recover = true) {
    this.storage = storage2;
    this.clock = clock;
    this.id = id;
    this.persistent = !!storage2;
    try {
      const data = JSON.parse(storage2?.getItem(scoringStorageKey) || "null");
      this.current = decodeScoringRun(data?.current);
      this.saved = decodeScoringRun(data?.saved);
      const fines = data?.equipment;
      if (fines && decimal3(fines.pending) && decimal3(fines.assessed) && BigInt(fines.pending) <= BigInt(fines.assessed) && Array.isArray(fines.rounds) && fines.rounds.length <= 256 && fines.rounds.every((id2) => typeof id2 === "string" && id2.length <= 100) && Array.isArray(fines.recent) && fines.recent.length <= 24 && fines.recent.every((r) => r && typeof r.round === "string" && decimal3(r.points) && Number.isFinite(Date.parse(r.at)))) this.equipment = structuredClone(fines);
      const old = JSON.parse(storage2?.getItem(portfolioStorageKey) || "null");
      this.legacy = decodePortfolio(old?.current) || decodePortfolio(old?.saved);
      this.mergeCabinet(JSON.parse(storage2?.getItem(cabinetStorageKey) || "{}"), false);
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
  async disclose(start, lines2, authority, load) {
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
      if (!verification.disclose(start, lines2, authority, finds, this.clock(), unavailable)) return;
    } catch {
      unavailable = true;
      finds = [];
      if (!verification.disclose(start, lines2, authority, [], this.clock(), true)) return;
    }
    const byOrdinal = new Map(finds.map((d) => [d.assignment.ordinal, d]));
    this.adjudicating = run;
    try {
      for (const [index, text2] of lines2.entries()) {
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
    const key5 = id + "|" + multiplier, bucket = r.buckets[key5] ??= { quantity: "0", points: "0", awards: "0" };
    increment(bucket, "quantity", quantity);
    increment(bucket, "points", points);
    increment(bucket, "awards", 1n);
    r.recent.push({ rule: id, quantity: String(quantity), factor: String(multiplier), points: String(points), at: this.clock(), detail: Object.entries(facts).filter(([key6]) => key6 !== "quantity").map(([key6, value]) => key6 + "=" + value).join("; ") });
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
    const r = this.active, key5 = (r?.id || "practice") + ":" + kind + ":" + id;
    if (this.felineClaims.has(key5)) return false;
    if (r && r.id === runId) {
      this.felineClaims.add(key5);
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
    const key5 = rule + ":" + receipt;
    if (c.receipts.has(key5) || (c.counts[rule] || 0) >= (ruleById.get(rule)?.cap || 0)) return false;
    const capture = ["custodialStandard", "custodialAgile", "custodialExpert"].includes(rule);
    if (capture && (c.pests.has(receipt) || c.pests.size >= 12) || rule === "custodialEscape" && !c.pests.has(receipt)) return false;
    c.receipts.add(key5);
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
      const key5 = actorIndex === void 0 ? ruleId : ruleId + "_" + actorIndex, total = BigInt(i.counts[ruleId] || "0"), before = BigInt(i.counts[key5] || "0"), count = BigInt(Math.min(quantity, rule.cap ?? 1)), remaining = BigInt(rule.cap ?? 1) - total, delta = count - before < remaining ? count - before : remaining;
      if (delta > 0n) {
        i.counts[key5] = String(before + delta);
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
    const key5 = kind + "|" + identity;
    if (r.inspections.includes(key5) || r.inspections.length >= 1e4) return;
    r.inspections.push(key5);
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
        for (const [key5, at] of message.delta.set) cells.set(key5, at);
        for (const key5 of message.delta.removed) cells.delete(key5);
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
        const key5 = localStorage.key(i);
        if (key5 && /^slopbuzz:feline:v1:mess:[1-9][0-9]*$/.test(key5)) keys.push(key5);
      }
      for (const key5 of keys) {
        const value = localStorage.getItem(key5);
        if (value) legacy[key5] = value;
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
  async request(path, options = {}, proclamation2 = false) {
    if (this.opening) await this.opening;
    const reply = await this.rpc({ kind: "request", id: crypto.randomUUID(), path, method: options.method, headers: Object.fromEntries(new Headers(options.headers)), proclamation: proclamation2 });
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
var proclamation = (path) => runtime.proclamation(path);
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

// web/companion-dialog.ts
var controllerSymbol = /* @__PURE__ */ Symbol.for("slopbuzz.companion-dialog.v1");
function companionDialog() {
  const dialog = document.querySelector("#companion-dialog");
  if (dialog[controllerSymbol]) return dialog[controllerSymbol];
  let invoker, beganOnBackdrop = false;
  dialog.querySelector("[data-companion-close]").addEventListener("click", () => dialog.close());
  const outside = (e) => {
    const b = dialog.getBoundingClientRect();
    return e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
  };
  dialog.addEventListener("pointerdown", (e) => {
    beganOnBackdrop = e.target === dialog && outside(e);
  });
  dialog.addEventListener("pointercancel", () => {
    beganOnBackdrop = false;
  });
  dialog.addEventListener("click", (e) => {
    const dismiss = dialog.open && beganOnBackdrop && e.target === dialog && outside(e);
    beganOnBackdrop = false;
    if (dismiss) dialog.close();
  });
  dialog.addEventListener("close", () => {
    beganOnBackdrop = false;
    const target = invoker?.isConnected && invoker.getClientRects().length ? invoker : [document.querySelector("#discovery-toggle"), document.querySelector("#discovery-list button"), document.querySelector("main")].find((el) => el?.getClientRects().length);
    target?.focus();
    dialog.dispatchEvent(new Event("companion-closed"));
  });
  const controller = { open(d, opener) {
    invoker = opener;
    const a = d.assignment, c = d.companion;
    dialog.querySelector("h2").textContent = c.name + " \xB7 " + a.ordinal + " " + a.flavor;
    const body = dialog.querySelector("[data-companion-story]");
    body.replaceChildren(characterStory(c));
    body.append(node("h3", "Allocation evidence"), node("p", "Mandate: " + d.mandate + ". Strategy: " + d.strategy + ". Seed policy: " + d.seedPolicy + ". Catalog: " + d.catalogVersion + ". Ticket: " + a.ticket + "."), node("p", "Extracted exact factors: " + a.factors.factors + ". " + (a.factors.complete ? "Complete factorization." : "Unresolved exact cofactor: " + a.factors.cofactor + ". This cofactor is not certified prime.") + " Division checks: " + a.factors.divisions + " of " + a.factors.divisionBudget + "."));
    const label = node("label", "Reproducible encounter link");
    label.htmlFor = "companion-share-link";
    const link = node("input");
    link.id = "companion-share-link";
    link.type = "url";
    link.readOnly = true;
    link.value = discoveryLink(d, scope);
    const copy = node("button", "Copy encounter link");
    copy.type = "button";
    const status = node("p");
    status.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(link.value);
        status.textContent = "Encounter link copied. The recipient can inspect this appointment without running the full mandate.";
      } catch {
        link.focus();
        link.select();
        status.textContent = "Copy the selected link using your browser\u2019s copy command.";
      }
    });
    body.append(label, link, copy, status);
    document.dispatchEvent(new CustomEvent("score-inspection", { detail: { kind: "biography", identity: c.id } }));
    if (!dialog.open) dialog.showModal();
    dialog.querySelector(".companion-dialog-body").scrollTop = 0;
  } };
  dialog[controllerSymbol] = controller;
  return controller;
}

// web/discovery-store.ts
var provisionalDiscoveryPrefix = "slopbuzz:provisional-appointments:";
var storeSymbol = /* @__PURE__ */ Symbol.for("slopbuzz.discovery-store.v2");
function createDiscoveryStore(storage2) {
  let settled = [], finds = [], persistent = !!storage2, publishedPersistent = persistent;
  const listeners4 = /* @__PURE__ */ new Set(), active = /* @__PURE__ */ new Map(), closed = /* @__PURE__ */ new Set();
  const read = () => {
    try {
      return decodeDiscoveries(storage2?.getItem(discoveryStorageKey) || null);
    } catch {
      persistent = false;
      return [];
    }
  };
  const write = (key5, value) => {
    try {
      if (!storage2) throw new Error("Storage unavailable");
      if (value === void 0) storage2.removeItem(key5);
      else if (storage2.getItem(key5) !== value) storage2.setItem(key5, value);
      persistent = true;
    } catch {
      persistent = false;
    }
  };
  const reconcile = (withdrawal = false) => {
    const previous = finds;
    settled = rarestDiscoveries(settled, read());
    const pending = [];
    try {
      if (storage2) for (let i = 0; i < storage2.length; i++) {
        const key5 = storage2.key(i);
        if (key5?.startsWith(provisionalDiscoveryPrefix) && !closed.has(key5)) pending.push(decodeDiscoveries(storage2.getItem(key5)));
      }
    } catch {
      persistent = false;
    }
    finds = rarestDiscoveries(settled, ...pending, ...[...active.values()].map((run) => run.finds));
    if (encodeDiscoveries(previous) !== encodeDiscoveries(finds) || publishedPersistent !== persistent) {
      publishedPersistent = persistent;
      const remaining = new Set(finds.map(discoveryIdentity)), departed = withdrawal ? previous.filter((d) => !remaining.has(discoveryIdentity(d))) : [];
      listeners4.forEach((fn) => fn({ departed }));
    }
  };
  const remember = (incoming) => {
    settled = rarestDiscoveries(settled, incoming, read());
    const value = encodeDiscoveries(settled);
    try {
      if (storage2?.getItem(discoveryStorageKey) !== value) write(discoveryStorageKey, value);
    } catch {
      persistent = false;
    }
    reconcile();
  };
  const store = { snapshot: () => finds, persistent: () => persistent, remember, reconcile, subscribe(fn) {
    listeners4.add(fn);
    return () => listeners4.delete(fn);
  }, settleAll() {
    for (const run of [...active.values()]) run.complete();
  }, beginRun() {
    const key5 = provisionalDiscoveryPrefix + crypto.randomUUID();
    let state = "active";
    const retire = () => {
      closed.add(key5);
      active.delete(key5);
      write(key5);
    };
    const run = { finds: [], complete() {
      if (state !== "active") return;
      state = "complete";
      remember(run.finds);
      retire();
      reconcile();
    } };
    active.set(key5, run);
    return { remember(incoming) {
      if (state === "withdrawn") return;
      if (state === "complete") {
        remember(incoming);
        return;
      }
      run.finds = rarestDiscoveries(run.finds, incoming);
      write(key5, encodeDiscoveries(run.finds));
      reconcile();
    }, complete: () => run.complete(), withdraw() {
      if (state !== "active") return;
      state = "withdrawn";
      retire();
      reconcile(true);
    } };
  } };
  reconcile();
  return store;
}
function discoveryStore() {
  const host = window;
  if (host[storeSymbol]) return host[storeSymbol];
  let storage2;
  try {
    storage2 = window.localStorage;
  } catch {
  }
  const store = createDiscoveryStore(storage2);
  window.addEventListener("storage", (event) => {
    if (event.key === discoveryStorageKey) store.remember(decodeDiscoveries(event.newValue));
    else if (event.key?.startsWith(provisionalDiscoveryPrefix)) store.reconcile(event.newValue === null);
  });
  addEventListener("pagehide", () => store.settleAll());
  host[storeSymbol] = store;
  return store;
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
async function companionPolicies() {
  const r = await request("/companions/strategies");
  if (!r.ok) throw new Error("The strategy registry returned " + r.status + ".");
  const data = await r.json();
  if (!Array.isArray(data.strategies) || !data.strategies.length) throw new Error("No assignment strategy was supplied.");
  return data.strategies;
}
var CompanionDesk = class {
  constructor(office2) {
    this.office = office2;
    const attendance = () => {
      const transition = ++this.rollTransition;
      this.restoringRoll = true;
      if (!this.requireRoll.checked) {
        this.rollScroll = this.scroller.scrollTop;
        if (this.scroller.scrollHeight - this.scroller.clientHeight - this.rollScroll >= 24) this.following = false;
        this.roll.hidden = true;
      } else {
        const following = this.following, position = this.rollScroll;
        this.roll.hidden = false;
        requestAnimationFrame(() => {
          if (transition !== this.rollTransition || !this.requireRoll.checked) return;
          this.scroller.scrollTop = following ? this.scroller.scrollHeight : position;
          requestAnimationFrame(() => {
            if (transition === this.rollTransition) this.restoringRoll = false;
          });
        });
      }
    };
    this.requireRoll.addEventListener("change", attendance);
    attendance();
    this.enabled.addEventListener("change", () => {
      this.office?.clearCompanions();
      this.generation++;
      this.following = true;
      this.list.replaceChildren();
      this.lastSignature = "";
      this.latest.hidden = true;
      if (this.enabled.checked) {
        this.status.textContent = "Opening companion appointments for disclosed output\u2026";
        void this.refresh();
      } else this.status.textContent = "Companion allocation suspended. Official numerical output remains available.";
    });
    this.policy.addEventListener("change", () => {
      if (this.authorityLocked()) {
        this.policy.value = this.selectedPolicy;
        return;
      }
      this.selectedPolicy = this.policy.value;
      this.office?.clearCompanions();
      this.generation++;
      this.batches.clear();
      this.assigned.clear();
      this.list.replaceChildren();
      this.lastSignature = "";
      this.following = true;
      this.status.textContent = "Consulting the selected allocation authority\u2026";
      void this.refresh();
    });
    this.office?.subscribeAuthority?.(() => this.updateAuthority());
    this.scroller.addEventListener("scroll", () => {
      if (this.roll.hidden || this.restoringRoll || !this.scroller.getClientRects().length) return;
      this.rollScroll = this.scroller.scrollTop;
      const atBottom = this.scroller.scrollHeight - this.scroller.clientHeight - this.scroller.scrollTop < 24;
      const resume = atBottom && !this.following;
      this.following = atBottom;
      if (resume) this.render();
    });
    document.addEventListener("demo-watch-layout", () => {
      const visible3 = this.scroller.getClientRects().length > 0;
      if (visible3 && !this.rollVisible) {
        this.restoringRoll = true;
        this.scroller.scrollTop = this.following ? this.scroller.scrollHeight : this.rollScroll;
        requestAnimationFrame(() => {
          this.restoringRoll = false;
        });
      }
      this.rollVisible = visible3;
    });
    this.latest.addEventListener("click", () => {
      this.following = true;
      this.render();
      this.scroller.scrollTop = this.scroller.scrollHeight;
    });
    void companionPolicies().then((policies) => {
      const selected = new URL(location.href).searchParams.get("authority") || this.policy.value;
      this.policy.replaceChildren(...policies.map((p) => {
        const option = node("option", p.name);
        option.value = p.id;
        return option;
      }));
      if (policies.some((p) => p.id === selected)) this.policy.value = selected;
      this.selectedPolicy = this.policy.value;
      this.policy.dataset.registryReady = "true";
      this.updateAuthority();
    }).catch((error) => {
      this.status.textContent = "Companion policy registry unavailable: " + error.message;
    });
  }
  office;
  present(folios, finds) {
    for (const f of folios) this.visible.set(f.ordinal, f.text);
    for (const d of finds) {
      this.entries.set(d.companion.id, d.companion);
      this.assigned.set(d.assignment.ordinal, d.assignment);
      this.version = d.catalogVersion;
      this.office?.remember(d);
    }
    while (this.visible.size > 1e3) this.visible.delete(this.visible.keys().next().value);
    while (this.assigned.size > 1e3) this.assigned.delete(this.assigned.keys().next().value);
    if (this.enabled.checked) this.render();
  }
  enabled = document.querySelector("#emoji-companions");
  policy = document.querySelector("#companion-strategy");
  list = document.querySelector("#companion-list");
  scroller = document.querySelector("#companion-scroll");
  status = document.querySelector("#companion-status");
  dialog = document.querySelector("#companion-dialog");
  latest = document.querySelector("#companion-latest");
  roll = document.querySelector("#companion-roll");
  requireRoll = document.querySelector("#require-companion-roll-call");
  rollScroll = 0;
  restoringRoll = false;
  rollTransition = 0;
  rollVisible = false;
  visible = /* @__PURE__ */ new Map();
  batches = /* @__PURE__ */ new Map();
  assigned = /* @__PURE__ */ new Map();
  lastSignature = "";
  entries = /* @__PURE__ */ new Map();
  version = "";
  generation = 0;
  following = true;
  mandate = "15";
  discoveryRun;
  selectedPolicy = this.policy.value;
  authorityLocked() {
    return this.office?.authorityHeld?.() ?? false;
  }
  updateAuthority() {
    this.policy.disabled = this.policy.dataset.registryReady !== "true" || this.authorityLocked();
    document.getElementById("companion-authority-help").textContent = this.authorityLocked() ? "Companion appointments are held until the current flight, heist or room move finishes." : "Reassign companions on disclosed and subsequent lines. Numerical output and its audit remain unchanged.";
  }
  beginRun(mandate) {
    this.reset(mandate);
    this.discoveryRun = discoveryStore().beginRun();
  }
  completeRun() {
    if (this.discoveryRun && this.assigned.size) soundCue("companion-retained", "retained:" + this.generation, "companions");
    this.discoveryRun?.complete();
  }
  withdrawRun() {
    this.generation++;
    this.discoveryRun?.withdraw();
    this.discoveryRun = void 0;
  }
  reset(mandate) {
    this.completeRun();
    this.discoveryRun = void 0;
    this.mandate = mandate;
    this.generation++;
    this.visible.clear();
    this.assigned.clear();
    this.batches.clear();
    this.list.replaceChildren();
    this.lastSignature = "";
    this.following = true;
    this.latest.hidden = true;
    this.status.textContent = this.enabled.checked ? "Awaiting the first disclosed Fizz, Buzz or FizzBuzz." : "Companions are disabled.";
  }
  disclose(start, lines2) {
    for (let i = 0; i < lines2.length; i++) {
      this.visible.set((BigInt(start) + BigInt(i)).toString(), lines2[i]);
    }
    while (this.visible.size > 1e3) this.visible.delete(this.visible.keys().next().value);
    if (this.enabled.checked) void this.refresh();
  }
  scoringAuthority() {
    return this.enabled.checked ? this.policy.value || "factor-resonance-v1" : void 0;
  }
  appointments(start, mandate, policy, version) {
    const key5 = mandate + "|" + policy + "|" + start;
    let batch = this.batches.get(key5);
    if (!batch) {
      batch = (async () => {
        const reply = await request("/companions/window?start=" + start + "&count=100&strategy=" + policy + "&seed=" + mandate);
        if (!reply.ok) throw new Error("Assignment desk returned " + reply.status + ".");
        const data = await reply.json();
        if (data.schema !== "slopbuzz-companion-window/v2" || data.seedPolicy !== seedPolicy || data.mandateSeed !== mandate || data.catalogVersion !== version || data.strategy !== policy || data.start !== start || data.count !== 100 || !Array.isArray(data.assignments)) throw new Error("Assignment evidence belongs to a different charter.");
        return data.assignments;
      })();
      this.batches.set(key5, batch);
      batch.catch(() => {
        if (this.batches.get(key5) === batch) this.batches.delete(key5);
      });
    }
    while (this.batches.size > 12) this.batches.delete(this.batches.keys().next().value);
    return batch;
  }
  /** Complete evidence for a new disclosure, independent of the bounded roll-call viewport. */
  async scoringEvidence(start, lines2, mandate, policy) {
    if (!lines2.some((line) => /^(Fizz|Buzz|FizzBuzz)$/.test(line))) return [];
    const catalog = await companionCatalog();
    if (!this.entries.size) {
      this.entries = new Map(catalog.entries.map((c) => [c.id, c]));
      this.version = catalog.version;
    }
    const entries = this.entries;
    const visible3 = new Map(lines2.map((line, i) => [String(BigInt(start) + BigInt(i)), line]));
    const starts = /* @__PURE__ */ new Set();
    for (const [ordinal, line] of visible3) if (/^(Fizz|Buzz|FizzBuzz)$/.test(line)) starts.add(String((BigInt(ordinal) - 1n) / 100n * 100n + 1n));
    const finds = [];
    for (const window2 of starts) for (const a of await this.appointments(window2, mandate, policy, catalog.version)) if (visible3.get(a.ordinal) === a.flavor && entries.has(a.companionId)) finds.push({ ...this.discovery(a, entries.get(a.companionId), mandate, policy), catalogVersion: catalog.version });
    return finds;
  }
  async refresh() {
    const generation = this.generation;
    if (!this.enabled.checked) return;
    const policy = this.policy.value || "factor-resonance-v1", mandate = this.mandate;
    try {
      const catalog = await companionCatalog();
      if (generation !== this.generation) return;
      if (this.entries.size !== catalog.entries.length) {
        this.entries = new Map(catalog.entries.map((c) => [c.id, c]));
        this.version = catalog.version;
      }
      const starts = /* @__PURE__ */ new Set();
      for (const [ordinal, text2] of this.visible) if (/^(Fizz|Buzz|FizzBuzz)$/.test(text2)) starts.add(((BigInt(ordinal) - 1n) / 100n * 100n + 1n).toString());
      for (const start of starts) {
        const assignments = await this.appointments(start, mandate, policy, this.version);
        if (generation !== this.generation || !this.enabled.checked) return;
        const finds = [];
        for (const a of assignments) if (this.visible.get(a.ordinal) === a.flavor && this.entries.has(a.companionId)) {
          this.assigned.set(a.ordinal, a);
          finds.push(this.discovery(a, this.entries.get(a.companionId), mandate, policy));
        }
        if (finds.length) {
          if (this.discoveryRun) this.discoveryRun.remember(finds);
          else discoveryStore().remember(finds);
          for (const d of finds) this.office?.remember(d);
        }
      }
      for (const ordinal of this.assigned.keys()) if (!this.visible.has(ordinal)) this.assigned.delete(ordinal);
      while (this.batches.size > 12) this.batches.delete(this.batches.keys().next().value);
      if (generation === this.generation) this.render();
    } catch (error) {
      if (generation === this.generation) this.status.textContent = "Companion paperwork unavailable: " + error.message + " Numerical output is still valid. Toggle companions to retry.";
    }
  }
  render() {
    const rows = [...this.visible.keys()].map((key5) => this.assigned.get(key5)).filter((a) => !!a).slice(-100);
    const signature = rows.map((a) => a.ordinal + ":" + a.companionId).join("|");
    if (signature === this.lastSignature) return;
    if ((!this.following || this.list.contains(document.activeElement) || this.dialog.open) && this.list.childElementCount) {
      this.latest.hidden = false;
      return;
    }
    this.latest.hidden = true;
    const fragment = document.createDocumentFragment();
    for (const a of rows) {
      const c2 = this.entries.get(a.companionId);
      const li = node("li");
      const button2 = node("button");
      button2.type = "button";
      button2.setAttribute("aria-haspopup", "dialog");
      button2.setAttribute("aria-controls", "companion-dialog");
      const glyph = node("span", c2.emoji);
      glyph.setAttribute("aria-hidden", "true");
      button2.append(glyph, node("span", a.ordinal + " \xB7 " + a.flavor + " \xB7 " + c2.name + " \xB7 " + c2.rarity));
      button2.addEventListener("click", () => this.inspect(a, c2, button2));
      li.append(button2);
      fragment.append(li);
    }
    this.list.replaceChildren(fragment);
    this.lastSignature = signature;
    this.scroller.scrollTop = this.scroller.scrollHeight;
    const last = rows.at(-1);
    const c = last ? this.entries.get(last.companionId) : void 0;
    this.status.textContent = c ? last.ordinal + " has welcomed " + c.name + ". " + c.rarity + " companion; latest " + rows.length + " encounters shown." : this.visible.size ? "No companion-bearing proclamation disclosed yet." : "Awaiting the first disclosed Fizz, Buzz or FizzBuzz.";
  }
  discovery(a, c, mandate = this.mandate, strategy2 = this.policy.value) {
    return { companion: c, assignment: a, mandate, strategy: strategy2, catalogVersion: this.version, seedPolicy, discoveredAt: (/* @__PURE__ */ new Date()).toISOString() };
  }
  inspect(a, c, invoker) {
    this.following = false;
    companionDialog().open(this.discovery(a, c), invoker);
  }
};

// web/office-heist.ts
var officeHeist = liveIncident("heist", new HeistCoordinator(officeIncidents));
var scheduler = new PresentationScheduler(() => !document.hidden && document.body.dataset.sitePage === "demo");
var userPaused = false;
function controlsVisible() {
  if (document.hidden || document.body.dataset.sitePage !== "demo" || officeEstate.moving) return false;
  const modal = [...document.querySelectorAll("dialog[open]")].at(-1);
  return [...document.querySelectorAll(".heist-panel")].some((panel) => {
    if (panel.hidden || panel.closest("[inert]") || modal && !modal.contains(panel)) return false;
    if (officeHeist.snapshot?.plan.source === "encounter" && panel.dataset.scoreHeist !== String(officeHeist.snapshot.id)) return false;
    const required = officeHeist.snapshot?.plan.source === "encounter" ? [panel.querySelector(".heist-finance"), panel.querySelector('[aria-label="Offer an amnesty biscuit"]')] : [panel.querySelector("button")];
    return required.every((element5) => {
      if (!element5) return false;
      const r = element5.getBoundingClientRect(), p = panel.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= Math.max(0, p.top) && r.bottom <= Math.min(innerHeight, p.bottom) && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest(".heist-panel") === panel;
    });
  });
}
function setHeistPaused(paused6) {
  officeHeist.advance(performance.now(), false);
  userPaused = paused6;
  scheduler.refresh();
}
function actOnHeist(action) {
  if (!controlsVisible()) return;
  officeHeist.advance(performance.now(), !userPaused);
  action();
}
function tick(now) {
  if (liveRunning()) return;
  officeHeist.advance(now, !officeEstate.moving && !userPaused);
  if (officeHeist.active) scheduler.request(tick);
}
officeHeist.subscribe(() => {
  if (officeHeist.active) scheduler.request(tick);
  else scheduler.cancel();
});
for (const event of ["visibilitychange", "site-page-change", "demo-desk-change", "office-fullscreen-change", "score-dialog-change"]) document.addEventListener(event, () => {
  officeHeist.advance(performance.now(), false);
  scheduler.refresh();
});
addEventListener("pagehide", () => {
  scheduler.cancel();
  if (!liveRunning()) officeHeist.finish("cancelled");
}, { once: true });
var StampHeistDesk = class {
  constructor(mayInterrupt, wake) {
    this.mayInterrupt = mayInterrupt;
    this.wake = wake;
    try {
      this.enabled = sessionStorage.getItem("slopbuzz:stamp-heists:v1") !== "off";
    } catch {
    }
    this.views = ["supervision", "office"].map((prefix2) => new HeistPanel(prefix2));
    for (const checkbox of document.querySelectorAll("[data-heist-enabled]")) {
      checkbox.checked = this.enabled;
      checkbox.addEventListener("change", () => {
        this.enabled = checkbox.checked;
        for (const other of document.querySelectorAll("[data-heist-enabled]")) other.checked = this.enabled;
        try {
          sessionStorage.setItem("slopbuzz:stamp-heists:v1", this.enabled ? "on" : "off");
        } catch {
        }
        if (!this.enabled) ++this.rehearsalSerial;
      });
    }
    document.getElementById("heist-rehearse").addEventListener("click", () => void this.rehearse());
    document.getElementById("office-close").addEventListener("click", () => {
      ++this.rehearsalSerial;
    });
    officeHeist.subscribe(() => {
      if (this.held !== officeHeist.active) {
        this.held = officeHeist.active;
        this.wake();
      }
      this.records();
    });
  }
  mayInterrupt;
  wake;
  mandate = "";
  active = false;
  seen = /* @__PURE__ */ new Set();
  companions = /* @__PURE__ */ new Map();
  last = "0";
  enabled = true;
  rehearsalSerial = 0;
  views;
  held = false;
  begin(mandate) {
    this.cancel();
    this.mandate = mandate;
    this.active = true;
    this.seen.clear();
    this.companions.clear();
    this.last = "0";
  }
  complete() {
    this.active = false;
  }
  cancel() {
    this.active = false;
    ++this.rehearsalSerial;
    officeHeist.finish("cancelled");
  }
  clear() {
    this.companions.clear();
    officeHeist.finish("cancelled");
  }
  remember(discovery) {
    if (!this.active || discovery.mandate !== this.mandate) return;
    const ordinal = discovery.assignment.ordinal, key5 = discovery.strategy + "|" + ordinal;
    this.companions.set(ordinal, discovery);
    while (this.companions.size > 100) this.companions.delete(this.companions.keys().next().value);
    if (this.seen.has(key5)) return;
    this.seen.add(key5);
    while (this.seen.size > 1e3) this.seen.delete(this.seen.values().next().value);
    if (!this.enabled || !this.mayInterrupt() || !officeIncidents.admits("heist", ordinal) || officeEstate.moving || !heistEligible(ordinal) || BigInt(ordinal) - BigInt(this.last) < 30n) return;
    const previous = [...this.companions.values()].filter((d) => d.strategy === discovery.strategy && BigInt(d.assignment.ordinal) < BigInt(ordinal)).sort((a, b) => BigInt(a.assignment.ordinal) > BigInt(b.assignment.ordinal) ? -1 : 1);
    const roster = [discovery, ...previous].filter((d, i, all) => all.findIndex((a) => a.companion.id === d.companion.id) === i).slice(0, 3).map((d) => d.companion);
    if (officeHeist.start(planHeist(this.mandate, ordinal, discovery.strategy, roster))) {
      this.last = ordinal;
      officeIncidents.record("heist", ordinal);
    }
  }
  async rehearse() {
    if (officeIncidents.active || officeEstate.moving) {
      document.getElementById("heist-rehearsal-status").textContent = "The office is busy. Finish its current incident or room move first.";
      return;
    }
    const serial = ++this.rehearsalSerial, button2 = document.getElementById("heist-rehearse"), status = document.getElementById("heist-rehearsal-status");
    button2.disabled = true;
    status.textContent = "Security is recruiting three entirely fictional suspects\u2026";
    const shared = liveRunning(), run = liveOffice.snapshot?.run;
    try {
      const catalog = await companionCatalog();
      if (serial !== this.rehearsalSerial) return;
      if (run !== liveOffice.snapshot?.run || shared !== liveRunning()) {
        status.textContent = "The run changed while the suspects assembled. Choose a new rehearsal when ready.";
        return;
      }
      if (officeIncidents.active || officeEstate.moving) {
        status.textContent = "The office became busy while the suspects assembled. Try again when its current incident or room move finishes.";
        return;
      }
      const choice = document.getElementById("heist-suspect").value;
      const glyphs2 = [choice, ...["\u{1F40C}", "\u{1F47B}", "\u{1F419}"].filter((g) => g !== choice)];
      const actors = glyphs2.map((g) => g === "\u{1F47B}" ? { id: "security-ghost-v1", name: "Ghost of Pending Approval", emoji: g } : catalog.entries.find((c) => c.emoji === g)).filter((c) => !!c);
      if (actors.length !== 3) throw new Error("The complete rehearsal cast is unavailable.");
      const plan = planHeist("111", "33", "security-rehearsal-v1", actors, "rehearsal");
      const started = shared ? (liveOffice.connection.command({ kind: "heist-rehearsal", actors }), true) : officeHeist.start(plan);
      if (started) {
        status.textContent = (shared ? "Rehearsal requested." : "Rehearsal in progress.") + " These stand-ins earn no companion discoveries.";
        if (document.getElementById("office-fullscreen").open) document.getElementById("office-fullscreen-drawer-close").click();
        document.getElementById("office-stage").scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    } catch (error) {
      if (serial === this.rehearsalSerial) status.textContent = "The rehearsal could not start: " + error.message;
    } finally {
      button2.disabled = false;
    }
  }
  records() {
    const last = officeHeist.records.at(-1), target = document.getElementById("heist-records");
    const key5 = officeHeist.records.map((r) => r.id + ":" + r.resolution).join("|");
    if (target.dataset.records === key5) return;
    target.dataset.records = key5;
    target.replaceChildren(...officeHeist.records.slice().reverse().map((r) => node("li", `${r.plan.source === "rehearsal" ? "Security rehearsal" : "Ordinal " + r.plan.ordinal}: ${r.plan.actors[0].name}. ${r.finding}`)));
    if (last) document.getElementById("heist-rehearsal-status").textContent = last.finding + " Numerical output and companion appointments retain their existing records.";
  }
};
var HeistPanel = class {
  constructor(prefix2) {
    this.prefix = prefix2;
    this.root = node("section");
    this.root.className = "heist-panel";
    this.root.id = prefix2 + "-heist";
    this.root.hidden = true;
    this.root.setAttribute("aria-label", "The Great Rubber-Stamp Heist");
    this.label = node("strong");
    this.status = node("p");
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.status.setAttribute("aria-atomic", "true");
    this.cast = node("div");
    this.cast.className = "heist-suspects";
    this.cast.setAttribute("role", "group");
    this.cast.setAttribute("aria-label", "Intercept a suspect");
    this.actions = node("div");
    this.actions.className = "heist-actions";
    for (const [text2, title2, action] of [["\u{1F463}", "Follow footprints", () => officeHeist.follow()], ["\u{1F36A}", "Offer an amnesty biscuit", () => officeHeist.recover("biscuit")], ["\u21AA", "Skip the chase", () => officeHeist.finish("skipped")]]) {
      const b = node("button", text2);
      b.type = "button";
      b.title = title2;
      b.setAttribute("aria-label", title2);
      b.addEventListener("click", () => {
        if (b.getAttribute("aria-disabled") !== "true") actOnHeist(action);
      });
      this.actions.append(b);
    }
    this.root.append(this.label, this.actions, this.status, this.cast);
    document.getElementById(prefix2 === "office" ? "office-stage" : "supervision-stage").append(this.root);
    officeHeist.subscribe(() => this.render());
    officeEstate.subscribe((event) => {
      if (event.kind !== "progress") this.render();
    });
  }
  prefix;
  root;
  label;
  status;
  cast;
  actions;
  signature = "";
  lastStatus = "";
  record = 0;
  render() {
    const s = officeHeist.snapshot;
    if (!s) {
      const record2 = officeHeist.records.at(-1);
      if (record2 && record2.id !== this.record) {
        this.record = record2.id;
        this.status.textContent = record2.finding;
      }
      if (this.root.contains(document.activeElement)) {
        const target = document.getElementById(document.getElementById("office-fullscreen").open ? "office-fullscreen-exit" : this.prefix === "office" ? "office-close" : "supervision-pause");
        target?.focus({ preventScroll: true });
      }
      this.root.hidden = true;
      this.root.removeAttribute("data-active");
      return;
    }
    this.root.hidden = false;
    this.root.dataset.active = "true";
    this.root.dataset.heistId = String(s.id);
    this.root.dataset.holder = String(s.holder);
    this.root.dataset.phase = s.returning ? "returning" : "chase";
    const title2 = s.plan.source === "rehearsal" ? "Security rehearsal \xB7 Stamp heist" : "Stamp heist \xB7 " + s.plan.ordinal;
    if (this.label.textContent !== title2) this.label.textContent = title2;
    const status = (officeEstate.moving ? "Pursuit held while Facilities moves the rooms. " : s.returning ? "" : heistAntic(s.plan.actors[s.holder]) + " ") + s.announcement;
    if (this.lastStatus !== status) {
      this.status.textContent = status;
      this.lastStatus = status;
    }
    if (this.signature !== s.id + "|" + s.plan.key) {
      this.signature = s.id + "|" + s.plan.key;
      this.cast.replaceChildren(...s.plan.actors.map((actor, index) => {
        const b = node("button", actor.emoji);
        b.type = "button";
        b.title = actor.name;
        b.setAttribute("aria-label", "Intercept " + actor.name);
        b.dataset.suspect = String(index);
        const id = s.id;
        b.addEventListener("click", () => {
          if (b.getAttribute("aria-disabled") !== "true") actOnHeist(() => officeHeist.intercept(index, id));
        });
        return b;
      }));
    }
    for (const button2 of this.cast.querySelectorAll("button")) button2.setAttribute("aria-disabled", String(s.returning || officeEstate.moving));
    for (const button2 of this.actions.querySelectorAll("button")) button2.setAttribute("aria-disabled", String((s.returning || officeEstate.moving) && button2.getAttribute("aria-label") !== "Skip the chase"));
  }
};

// web/office-traction.ts
var local;
var remote;
var revision2 = -1;
var lastSave = 0;
var view;
var stamp = "";
var storageKey = "slopbuzz:traction:v1";
var officeTraction = {
  get coordinator() {
    return local;
  },
  get cues() {
    return liveOffice.connection ? liveOffice.snapshot?.tractionEvents || [] : local?.cues || [];
  },
  get view() {
    const layout2 = officeEstate.current, design = officeDesign.approved;
    if (liveOffice.connection && revision2 !== liveTraction.revision) {
      revision2 = liveTraction.revision;
      remote = new TractionCoordinator(liveTraction.saved, layout2, design);
      remote.bindMask(tractionMask(() => officeEstate.current, () => officeDesign.approved, (p) => !!felineFloorView().query(p).length));
    }
    const model2 = liveOffice.connection ? remote : local;
    if (!model2) return;
    model2.environment(layout2, design);
    const key5 = revision2 + ":" + Math.floor(Date.now() / 250) + ":" + layout2.seed + ":" + layout2.edition;
    if (stamp !== key5) {
      stamp = key5;
      view = { revision: key5, points: model2.saved().cells.flatMap(([k]) => {
        const p = model2.point(k), strength = p ? model2.strength(p) : 0;
        return p && strength ? [{ x: p.x, z: p.z, strength }] : [];
      }), strength: (p) => model2.strength(p) };
    }
    return view;
  }
};
function initializeTraction(putting2, score2) {
  if (liveOffice.connection) return;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey) || "null");
  } catch {
  }
  local = new TractionCoordinator(saved, officeEstate.current, officeDesign.approved, Date.now, (id) => score2.tractionTrophy(id));
  putting2.bindTraction(local);
  officeCustodial.coordinator?.bindTraction(local);
  officeFeline.coordinator?.bindTraction(local);
  officeHeist.bindTraction(local, () => officeEstate.current);
  local.bindMask(tractionMask(() => officeEstate.current, () => officeDesign.approved, (p) => !!officeFeline.floor?.query(p).length));
  addEventListener("pagehide", save);
}
function save() {
  if (local) try {
    localStorage.setItem(storageKey, JSON.stringify(local.saved()));
  } catch {
  }
}
function advanceLocalTraction(allow) {
  if (!local || liveOffice.connection) return;
  local.environment(officeEstate.current, officeDesign.approved);
  local.follow(officeCustodial.snapshot, allow);
  if (Date.now() - lastSave > 1e3) {
    lastSave = Date.now();
    save();
  }
}

// web/office-putting-model.ts
var stepMs = 1e3 / 120;
var stopSpeed = 0.035;
var maxSpeed = 4.2;
var finite3 = (v) => typeof v === "number" && Number.isFinite(v);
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
function golfAimPath(course, ball, angle2) {
  const v = { x: Math.sin(angle2), z: Math.cos(angle2) }, bounds = course.bounds;
  const bounded = (p, d, max) => {
    const a = golfLocal(course, p), b = golfLocal(course, { x: p.x + d.x, z: p.z + d.z });
    for (const [origin, delta, min, end2] of [[a.x, b.x - a.x, bounds.minX, bounds.maxX], [a.z, b.z - a.z, bounds.minZ, bounds.maxZ]]) if (Math.abs(delta) > 1e-8) max = Math.min(max, Math.max(0, ((delta > 0 ? end2 : min) - origin) / delta));
    return max;
  };
  const distance7 = bounded(ball, v, Math.hypot(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ));
  const hit = golfContact(course, ball, v, distance7), end = { x: ball.x + v.x * (hit?.t ?? distance7), z: ball.z + v.z * (hit?.t ?? distance7) }, path = [{ x: ball.x, z: ball.z }, end];
  if (hit) {
    const d = (1 + restitution(hit.material)) * dot(v, hit.normal), bounce = { x: v.x - d * hit.normal.x, z: v.z - d * hit.normal.z }, speed = Math.hypot(bounce.x, bounce.z);
    bounce.x /= speed;
    bounce.z /= speed;
    const start = { x: end.x + bounce.x * 1e-3, z: end.z + bounce.z * 1e-3 }, limit = bounded(start, bounce, 1.1), next = golfContact(course, start, bounce, limit), remaining = (next?.t ?? limit) + 1e-3;
    path.push({ x: end.x + bounce.x * remaining, z: end.z + bounce.z * remaining });
  }
  return path;
}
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
function geometryIdentity(layout2, design) {
  return layoutToken(layout2) + "|" + JSON.stringify(layout2.placements.map((p) => [p.room, p.partition, (design?.[p.room].items || []).filter((i) => i.slot !== "object").map((i) => [i.id, i.x, i.z, i.rotation, footprint(i)])]));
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
  constructor(saved, layout2 = foundingEstate, design, id = () => crypto.randomUUID(), clock = () => (/* @__PURE__ */ new Date()).toISOString()) {
    this.layout = layout2;
    this.design = design;
    this.id = id;
    this.clock = clock;
    this.geometry = geometryIdentity(layout2, design);
    try {
      const s = saved;
      if (s?.version !== 1) return;
      if (safeInteger(s.serial)) this.serial = s.serial;
      if (s.bests && typeof s.bests === "object") this.bests = Object.fromEntries(Object.entries(s.bests).filter(([k, v]) => k.length < 500 && safeInteger(v)).slice(-60));
      if (Array.isArray(s.history)) this.history = s.history.filter((h) => h && typeof h.id === "string" && Array.isArray(h.results) && h.results.length <= 3).slice(-12);
      const r = s.round;
      if (!r || typeof r.id !== "string" || r.id.length > 100 || !safeInteger(r.hole) || r.hole > 2 || !safeInteger(r.strokes) || !Array.isArray(r.results) || r.results.length > 3 || !r.results.every((v) => safeInteger(v.hole) && v.hole < 3 && safeInteger(v.strokes)) || !["active", "suspended", "completed", "lost", "abandoned"].includes(r.status) || ![r.ball?.x, r.ball?.z, r.ball?.vx, r.ball?.vz, r.safe?.x, r.safe?.z].every(finite3)) return;
      const course = makeGolfCourse(r.hole, layout2, design);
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
      this.round.ball.motionMs = finite3(r.ball.motionMs) ? r.ball.motionMs : 0;
      if (this.round.ball.state === "holed" && this.round.status === "suspended") this.round.transitionMs = finite3(r.transitionMs) ? Math.max(0, Math.min(1e3, r.transitionMs)) : 1e3;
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
  environment(layout2, design) {
    const identity = geometryIdentity(layout2, design);
    if (identity === this.geometry) return;
    const old = this.layout, r = this.round, moved = layoutToken(layout2) !== layoutToken(old);
    this.layout = layout2;
    this.design = design;
    this.geometry = identity;
    if (!r || !["active", "suspended"].includes(r.status)) return;
    if (moved) {
      const room = r.course.room, previous = addresses(old).placement(room), next = addresses(layout2).placement(room), carry = (p) => addresses(layout2).local(room, { ...floorLocal(p, previous), y: 0 }), ball = carry(r.ball), safe = carry(r.safe), delta = next.yaw - previous.yaw, c = Math.cos(delta), s = Math.sin(delta), vx = r.ball.vx, vz = r.ball.vz;
      Object.assign(r.ball, ball, { vx: vx * c + vz * s, vz: -vx * s + vz * c, revision: r.ball.revision + 1 });
      r.safe = safe;
      r.course = { ...r.course, origin: { x: next.position.x, z: next.position.z }, yaw: next.yaw };
      if (r.lastShot) r.lastShot.point = carry(r.lastShot.point);
      this.touching.clear();
    }
    const candidate = makeGolfCourse(r.hole, layout2, design);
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
        if (r.ball.state !== "resting" || action.revision !== r.ball.revision || ![action.angle, action.power].every(finite3) || action.power <= 0 || action.power > 1 || r.strokes >= 7) return false;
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
    const key5 = r.results.map((h) => h.course).join("|") + "|" + (r.results.some((h) => h.assisted) ? "assisted" : "clean") + (r.results.some((h) => h.prepared) ? ":prepared" : ""), total = r.results.reduce((sum2, h) => sum2 + h.strokes, 0);
    if (!r.practice && r.results.length === 3) {
      this.bests[key5] = Math.min(this.bests[key5] ?? Infinity, total);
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
    if (!finite3(ms) || ms < 0) return;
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
    if (![b.x, b.z, b.vx, b.vz].every(finite3)) {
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
    for (const key5 of this.touching) {
      const a = motions.find((m) => m.key === key5);
      if (!a || length(sub(b, lerp(a.from, a.to, toFraction))) > a.radius + golfRadius + 0.04) this.touching.delete(key5);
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
  const sealed = Object.freeze(actors.map((a) => Object.freeze({ ...a }))), key5 = [racePolicy.version, mandate, ordinal, ...actors.map((a) => a.id)].join("|");
  return Object.freeze({ key: key5, mandate, ordinal, actors: sealed, host: sealed[0] });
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
    const announcement2 = phase === "assembly" ? "Unscheduled Seated Mobility Exercise. Choose your entrant." : phase === "countdown" ? "PROPOSED \u2192 REVIEWED \u2192 REGRETTABLY APPROVED" : phase === "podium" ? p.plan.actors[order[0]].name + " receives the Golden Caster." : racePersonality(racers[order[0]].actor).quip;
    return Object.freeze({ ...p, phase, racers, order, endAt, routeUsed, handoffUsed, clean: routeUsed && handoffUsed && actual[2] < baseline[2] && actual[3] < baseline[3], announcement: announcement2 });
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

// web/office-race.ts
var officeRace = liveIncident("race", new RaceCoordinator(officeIncidents));
var paused = false;
var visible = () => !document.hidden && document.body.dataset.sitePage === "demo" && !document.querySelector("dialog[open]:not(#office-fullscreen)") && [...document.querySelectorAll(".race-panel[data-active]")].some((p) => {
  const r = p.getBoundingClientRect();
  return !p.closest("[inert]") && r.width > 0 && r.bottom > 0 && r.top < innerHeight;
});
var scheduler2 = new PresentationScheduler(visible);
function setRacePaused(value) {
  officeRace.advance(performance.now(), false);
  paused = value;
  scheduler2.refresh();
}
function actOnRace(action) {
  if (!officeEstate.moving && visible()) action();
}
function tick2(now) {
  if (liveRunning()) return;
  officeRace.advance(now, !paused && !officeEstate.moving);
  if (officeRace.active) scheduler2.request(tick2);
}
officeRace.subscribe(() => {
  if (officeRace.active) scheduler2.request(tick2);
  else scheduler2.cancel();
});
officeEstate.subscribe((event) => {
  if (event.kind === "staged") officeRace.advance(performance.now(), false);
  if (event.kind === "committed") officeRace.relocated();
});
for (const event of ["visibilitychange", "site-page-change", "demo-desk-change", "office-fullscreen-change", "score-dialog-change"]) document.addEventListener(event, () => {
  officeRace.advance(performance.now(), false);
  scheduler2.refresh();
});
addEventListener("pagehide", () => {
  scheduler2.cancel();
  if (!liveRunning()) officeRace.finish("cancelled");
}, { once: true });
var ChairRaceDesk = class {
  constructor(mayInterrupt) {
    this.mayInterrupt = mayInterrupt;
    try {
      this.enabled = sessionStorage.getItem("slopbuzz:chair-races:v1") !== "off";
    } catch {
    }
    for (const input of document.querySelectorAll("[data-race-enabled]")) {
      input.checked = this.enabled;
      input.addEventListener("change", () => {
        this.enabled = input.checked;
        for (const other of document.querySelectorAll("[data-race-enabled]")) other.checked = this.enabled;
        try {
          sessionStorage.setItem("slopbuzz:chair-races:v1", this.enabled ? "on" : "off");
        } catch {
        }
        if (!this.enabled) {
          this.pending = void 0;
          officeIncidents.cancelRace();
          officeRace.finish("disabled");
        }
      });
    }
    for (const prefix2 of ["office", "supervision"]) new RacePanel(prefix2);
    let key5 = "";
    officeRace.subscribe(() => {
      const signature = officeRace.records.map((r) => r.id + ":" + r.resolution + ":" + r.points).join("|");
      if (signature === key5) return;
      key5 = signature;
      document.getElementById("race-records")?.replaceChildren(...officeRace.records.slice().reverse().map((r) => node("li", `Heat at ${r.plan.ordinal}: ${r.finding}${r.points === void 0 ? "" : " " + BigInt(r.points).toLocaleString() + " points earned."}`)));
    });
  }
  mayInterrupt;
  mandate = "";
  active = false;
  enabled = true;
  latest = 0n;
  appointments = 0n;
  next = BigInt(racePolicy.firstAppointments);
  sequence = 0n;
  recent = [];
  pending;
  begin(mandate) {
    this.cancel();
    this.mandate = mandate;
    this.active = true;
    this.latest = 0n;
    this.appointments = 0n;
    this.next = BigInt(racePolicy.firstAppointments);
    this.sequence = 0n;
    this.recent = [];
  }
  complete() {
    this.active = false;
    this.pending = void 0;
    officeIncidents.cancelRace();
  }
  cancel() {
    this.complete();
    officeRace.finish("cancelled");
  }
  clear() {
    this.recent = [];
    this.pending = void 0;
    officeIncidents.cancelRace();
    officeRace.finish("cancelled");
  }
  remember(d) {
    if (!this.active || d.mandate !== this.mandate || BigInt(d.assignment.ordinal) <= this.latest) return;
    this.latest = BigInt(d.assignment.ordinal);
    this.appointments++;
    this.recent.push(d);
    if (this.recent.length > racePolicy.recentAppointments) this.recent.shift();
    if (this.pending || !this.enabled || !this.mayInterrupt() || this.appointments < this.next) return;
    const cast = [d, ...this.recent.slice().reverse()].filter((p, i, all) => p.strategy === d.strategy && all.findIndex((a) => a.companion.id === p.companion.id) === i).slice(0, 3).map((p) => p.companion);
    if (cast.length < 2) return;
    this.pending = cast;
    officeIncidents.requestRace();
  }
  boundary(ordinal) {
    if (!this.active || !this.enabled || !this.pending || !this.mayInterrupt() || officeEstate.moving || !officeIncidents.admits("race", ordinal)) return;
    if (officeRace.start(planRace(this.mandate, ordinal, this.pending))) {
      officeIncidents.record("race", ordinal);
      this.pending = void 0;
      this.sequence++;
      this.next = this.appointments + raceInterval(this.mandate, this.sequence);
    }
  }
};
var RacePanel = class {
  constructor(prefix2) {
    this.prefix = prefix2;
    this.root.id = prefix2 + "-race";
    this.root.className = "flight-panel race-panel";
    this.root.hidden = true;
    this.root.setAttribute("aria-label", "Office Chair Grand Prix");
    this.notice.setAttribute("role", "status");
    this.notice.setAttribute("aria-live", "polite");
    this.cast.className = "race-cast";
    this.cast.setAttribute("role", "group");
    this.cast.setAttribute("aria-label", "Support a racer");
    this.hint.className = "race-hint";
    this.standings.className = "race-standings";
    const controls = node("div");
    controls.className = "race-controls";
    for (const [select, id, label, values] of [[this.route, "route", "Route", [["direct", "Direct \xB7 tight turns"], ["smooth", "Smooth \xB7 polished detour"]]], [this.handoff, "handoff", "Handoff", [["stop", "Stop and stamp"], ["rolling", "Rolling exchange"]]]]) {
      select.id = prefix2 + "-race-" + id;
      const caption = node("label", label);
      caption.htmlFor = select.id;
      for (const [value, text2] of values) {
        const option = node("option", text2);
        option.value = value;
        select.append(option);
      }
      controls.append(caption, select);
    }
    this.route.addEventListener("change", () => actOnRace(() => officeRace.chooseRoute(this.route.value)));
    this.handoff.addEventListener("change", () => actOnRace(() => officeRace.chooseHandoff(this.handoff.value)));
    this.skip.type = "button";
    this.skip.addEventListener("click", () => actOnRace(() => officeRace.finish("skipped")));
    this.root.append(this.title, this.notice, this.cast, this.hint, this.standings, controls, this.skip);
    document.getElementById(prefix2 + "-stage").append(this.root);
    officeRace.subscribe(() => this.render());
    officeEstate.subscribe((e) => {
      if (e.kind !== "progress") this.render();
    });
  }
  prefix;
  root = node("section");
  title = node("strong", "Office Chair Grand Prix");
  notice = node("p");
  cast = node("div");
  standings = node("p");
  hint = node("p");
  route = node("select");
  handoff = node("select");
  skip = node("button", "Skip ceremony");
  signature = 0;
  render() {
    const s = officeRace.snapshot;
    if (!s) {
      if (this.root.contains(document.activeElement)) document.getElementById(document.getElementById("office-fullscreen").open ? "office-fullscreen-exit" : this.prefix === "office" ? "office-close" : "supervision-pause")?.focus({ preventScroll: true });
      this.root.hidden = true;
      delete this.root.dataset.active;
      return;
    }
    this.root.hidden = false;
    this.root.dataset.active = "true";
    this.root.dataset.raceId = String(s.id);
    this.root.dataset.phase = s.phase;
    this.root.dataset.elapsed = String(Math.floor(s.elapsed));
    this.root.dataset.order = s.order.join(",");
    this.title.textContent = "Office Chair Grand Prix \xB7 " + s.plan.ordinal;
    const notice = officeEstate.moving ? "Chairs secured. Facilities is moving the course." : s.announcement;
    if (this.notice.textContent !== notice) this.notice.textContent = notice;
    if (this.signature !== s.id) {
      this.signature = s.id;
      this.cast.replaceChildren(...s.plan.actors.map((a, i) => {
        const b = node("button", a.emoji);
        b.type = "button";
        b.title = a.name;
        b.setAttribute("aria-label", "Support " + a.name);
        b.dataset.racer = String(i);
        b.addEventListener("click", () => actOnRace(() => officeRace.support(i, s.id)));
        return b;
      }));
    }
    for (const [i, b] of [...this.cast.querySelectorAll("button")].entries()) {
      b.setAttribute("aria-pressed", String(i === s.supported));
      b.setAttribute("aria-disabled", String(s.elapsed >= racePolicy.startMs || officeEstate.moving));
    }
    const p = racePersonality(s.plan.actors[s.supported]);
    this.hint.textContent = p.name + " \xB7 " + p.hint;
    const standings = s.order.map((i, place) => `${place + 1}. ${s.plan.actors[i].emoji} ${s.racers[i].finished ? "Finished" : s.racers[i].stage === "handoff" ? "Stamping" : "Leg " + (s.racers[i].leg + 1)}`).join(" \xB7 ");
    if (this.standings.textContent !== standings) this.standings.textContent = standings;
    this.route.value = s.route;
    this.handoff.value = s.handoff;
    this.route.disabled = s.elapsed >= racePolicy.routeLockMs || officeEstate.moving;
    this.handoff.disabled = s.elapsed >= racePolicy.handoffLockMs || officeEstate.moving;
    this.skip.disabled = officeEstate.moving;
  }
};

// web/office-putting.ts
var storageKey2 = "slopbuzz:putting:v1";
var listeners = /* @__PURE__ */ new Set();
var local2;
var paused2 = false;
var emit = () => {
  for (const listener of listeners) listener();
};
observeLiveOffice(emit);
var officePutting = {
  get snapshot() {
    return liveOffice.snapshot?.putting || local2?.snapshot;
  },
  get owner() {
    return liveOffice.connection?.view || "local";
  },
  get playing() {
    const r = this.snapshot?.round;
    return r?.status === "active" && r.owner === this.owner;
  },
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  command(action) {
    if (liveOffice.connection) liveOffice.connection.command({ kind: "putting", action });
    else {
      if (action.method !== "away" && (paused2 || officeEstate.moving || officeDesign.editing || officeCustodial.snapshot?.drive)) return;
      local2?.command(action, "local");
      emit();
    }
  },
  away() {
    const r = this.snapshot?.round;
    if (r && r.owner === this.owner) this.command({ method: "away", round: r.id });
  },
  pause(value) {
    paused2 = value;
  },
  stop() {
    if (!liveOffice.connection) {
      local2?.suspend();
      emit();
    }
  }
};
function initializePutting(scoring2) {
  if (liveOffice.connection) return;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey2) || "null");
  } catch {
  }
  local2 = new PuttingCoordinator(saved, officeEstate.current, officeDesign.approved);
  initializeFeline(local2, scoring2);
  initializeTraction(local2, scoring2);
  local2.bindScoring({ catHole: (id, run) => scoring2.felineAward("caddie", id, run), runId: () => scoring2.runId, award: (...args) => scoring2.golfHole(...args) });
  const recovered = local2.snapshot.round?.loss;
  if (recovered) scoring2.equipmentLoss(recovered.id, recovered.fine);
  let before = incidentGroundActors(officeEstate.current, officeHeist.snapshot, officeRace.snapshot), robot = officeCustodial.snapshot, last = performance.now(), stored = "", lastSave3 = 0, lastRevision = "";
  const save3 = () => {
    const state = JSON.stringify(local2.saved());
    if (state !== stored) {
      try {
        localStorage.setItem(storageKey2, state);
        stored = state;
        local2.storageAvailable(true);
      } catch {
        local2.storageAvailable(false);
      }
    }
  };
  const tick5 = () => {
    if (liveOffice.connection) return;
    const now = performance.now(), after = incidentGroundActors(officeEstate.current, officeHeist.snapshot, officeRace.snapshot), nextRobot = officeCustodial.snapshot;
    local2.environment(officeEstate.current, officeDesign.approved);
    const felineMotions = advanceLocalFeline(now - last, !paused2 && !officeEstate.moving && !officeDesign.editing, after);
    advanceLocalTraction(!paused2 && !officeEstate.moving && !officeDesign.editing);
    local2.advance(now - last, [...golfMotions(before, after, robot, nextRobot), ...felineMotions], !paused2 && !officeEstate.moving && !officeDesign.editing);
    last = now;
    before = after;
    robot = nextRobot;
    const loss = local2.snapshot.round?.loss;
    if (loss && scoring2.equipmentLoss(loss.id, loss.fine)) local2.trophy();
    emit();
    if (now - lastSave3 > 1e3 || lastRevision !== local2.revision) {
      lastSave3 = now;
      lastRevision = local2.revision;
      save3();
    }
  };
  const timer = setInterval(tick5, 25);
  addEventListener("pagehide", (e) => {
    officePutting.away();
    save3();
    if (!e.persisted) clearInterval(timer);
  });
  document.addEventListener("putting-yield", () => officePutting.away());
}

// web/office-custodial-rewards.ts
function earnedCustodialUnlock(score2) {
  return [score2.current, score2.saved].some((r) => !!r && BigInt(r.counters.heists || "0") > 0n) || !!score2.cabinet.affairs || !!score2.cabinet.untouched || !!score2.cabinet.reappropriation;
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
  const loops = holdingLoops(ordinal), key5 = ["paper-aviation-v1", source, mandate, ordinal, text2, authority, ...actors.map((a) => a.id)].join("|");
  const alternatives = rooms.map((r) => r.id).filter((id) => id !== "publication").sort((a, b) => hash2(key5 + a) - hash2(key5 + b) || a.localeCompare(b));
  return Object.freeze({ key: key5, ordinal, mandate, text: text2, loops, overflow: /0000$/.test(ordinal), tactic: personalityFor(actors[0].emoji).id, actors: Object.freeze(actors.map((a) => Object.freeze({ ...a }))), source, alternatives: Object.freeze(alternatives) });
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
    const person = personality(p.plan.tactic), announcement2 = p.notice || (phase === "folding" ? person.fold : phase === "landing" ? person.land : person.cruise);
    return Object.freeze({ ...p, phase, progress: Math.min(1, (p.elapsed - start) / duration2), arrival, announcement: announcement2, fans: Object.freeze([...p.fans]), applied: Object.freeze([...p.applied]) });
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

// web/office-flight.ts
var officeFlight = liveIncident("flight", new FlightCoordinator(officeIncidents));
var paused3 = false;
function setFlightPaused(value) {
  officeFlight.advance(performance.now(), false);
  paused3 = value;
  scheduler3.refresh();
}
var scheduler3 = new PresentationScheduler(() => !document.hidden && document.body.dataset.sitePage === "demo");
function tick3(now) {
  if (liveRunning()) return;
  officeFlight.advance(now, !paused3 && !officeEstate.moving);
  if (officeFlight.active) scheduler3.request(tick3);
}
officeFlight.subscribe(() => {
  if (officeFlight.active) scheduler3.request(tick3);
  else scheduler3.cancel();
});
for (const event of ["visibilitychange", "site-page-change", "demo-desk-change", "office-fullscreen-change"]) document.addEventListener(event, () => scheduler3.refresh());
addEventListener("pagehide", () => {
  scheduler3.cancel();
  if (!liveRunning()) officeFlight.finish("cancelled");
}, { once: true });
var PaperAviationDesk = class {
  constructor(mayInterrupt) {
    this.mayInterrupt = mayInterrupt;
    try {
      this.enabled = sessionStorage.getItem("slopbuzz:paper-aviation:v1") !== "off";
    } catch {
    }
    for (const checkbox of document.querySelectorAll("[data-flight-enabled]")) {
      checkbox.checked = this.enabled;
      checkbox.addEventListener("change", () => {
        this.enabled = checkbox.checked;
        for (const other of document.querySelectorAll("[data-flight-enabled]")) other.checked = this.enabled;
        try {
          sessionStorage.setItem("slopbuzz:paper-aviation:v1", this.enabled ? "on" : "off");
        } catch {
        }
        officeIncidents.flightsAvailable = this.enabled && this.active && this.mayInterrupt();
        if (!this.enabled) officeFlight.finish("disabled");
      });
    }
    for (const prefix2 of ["office", "supervision"]) new FlightPanel(prefix2);
    officeFlight.subscribe(() => this.records());
  }
  mayInterrupt;
  mandate = "";
  active = false;
  enabled = true;
  latest = 0n;
  companions = /* @__PURE__ */ new Map();
  begin(mandate) {
    this.cancel();
    this.mandate = mandate;
    this.active = true;
    this.latest = 0n;
    this.companions.clear();
  }
  complete() {
    this.active = false;
    officeIncidents.flightsAvailable = false;
  }
  cancel() {
    this.active = false;
    officeIncidents.flightsAvailable = false;
    officeFlight.finish("cancelled");
  }
  clear() {
    this.companions.clear();
    officeFlight.finish("cancelled");
  }
  remember(d) {
    officeIncidents.flightsAvailable = this.active && this.enabled && this.mayInterrupt();
    if (!this.active || d.mandate !== this.mandate) return;
    const ordinal = d.assignment.ordinal;
    this.companions.set(ordinal, d);
    while (this.companions.size > 100) this.companions.delete(this.companions.keys().next().value);
    if (BigInt(ordinal) <= this.latest) return;
    this.latest = BigInt(ordinal);
    if (!this.enabled || !this.mayInterrupt() || officeEstate.moving || !flightEligible(ordinal) || !officeIncidents.admits("flight", ordinal)) return;
    const previous = [...this.companions.values()].filter((p) => p.strategy === d.strategy && BigInt(p.assignment.ordinal) < BigInt(ordinal)).reverse();
    const cast = [d, ...previous].filter((p, i, all) => all.findIndex((a) => a.companion.id === p.companion.id) === i).slice(0, 3).map((p) => p.companion);
    if (officeFlight.start(planFlight(this.mandate, ordinal, d.assignment.flavor, d.strategy, cast))) officeIncidents.record("flight", ordinal);
  }
  records() {
    const target = document.getElementById("flight-records"), key5 = officeFlight.records.map((r) => r.id + ":" + r.resolution).join("|");
    if (target.dataset.records === key5) return;
    target.dataset.records = key5;
    target.replaceChildren(...officeFlight.records.slice().reverse().map((r) => node("li", `${r.plan.source === "rehearsal" ? "Test flight" : "Flight"} ${r.plan.ordinal} \xB7 ${r.plan.actors[0].name} \xB7 ${r.plan.loops} holding pattern${r.plan.loops === 1 ? "" : "s"}. ${r.finding}`)));
    const last = officeFlight.records.at(-1);
    if (last) document.getElementById("flight-status").textContent = last.finding;
  }
};
var FlightPanel = class {
  constructor(prefix2) {
    this.prefix = prefix2;
    this.root.id = prefix2 + "-flight";
    this.root.className = "flight-panel";
    this.root.hidden = true;
    this.root.setAttribute("aria-label", "Paper Airplane Air-Traffic Control");
    this.pilot.className = "flight-pilot";
    this.phases.className = "flight-phases";
    this.hold.className = "flight-hold";
    this.hold.textContent = "Proceedings held until landing.";
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.status.setAttribute("aria-atomic", "true");
    this.map.className = "flight-route";
    this.map.setAttribute("aria-label", "Readable flight route");
    const controls = node("div");
    controls.className = "flight-controls";
    const label = node("label", "Landing department");
    this.destination.id = prefix2 + "-flight-destination";
    label.htmlFor = this.destination.id;
    for (const room of rooms) {
      const option = node("option", room.short);
      option.value = room.id;
      this.destination.append(option);
    }
    this.destination.addEventListener("change", () => {
      if (!officeEstate.moving) officeFlight.destination(this.destination.value);
      this.render();
    });
    controls.append(label, this.destination);
    for (let i = 0; i < 3; i++) {
      const b = node("button");
      b.type = "button";
      b.dataset.fan = String(i);
      b.addEventListener("click", () => {
        if (!officeEstate.moving) officeFlight.turn(i);
      });
      this.fans.push(b);
      controls.append(b);
    }
    this.land.type = "button";
    this.land.addEventListener("click", () => {
      if (!officeEstate.moving) officeFlight.land();
    });
    controls.append(this.land);
    this.root.append(this.label, this.pilot, this.hold, this.phases, this.status, this.map, controls);
    document.getElementById(prefix2 === "office" ? "office-stage" : "supervision-stage").append(this.root);
    officeFlight.subscribe(() => this.render());
    officeEstate.subscribe((event) => {
      if (event.kind !== "progress") this.render();
    });
  }
  prefix;
  root = node("section");
  label = node("strong");
  pilot = node("p");
  phases = node("p");
  hold = node("p");
  status = node("p");
  map = node("p");
  destination = node("select");
  fans = [];
  land = node("button", "Land now");
  lastStatus = "";
  render() {
    const s = officeFlight.snapshot;
    if (!s) {
      if (this.root.contains(document.activeElement)) document.getElementById(document.getElementById("office-fullscreen").open ? "office-fullscreen-exit" : this.prefix === "office" ? "office-close" : "supervision-pause")?.focus({ preventScroll: true });
      this.root.hidden = true;
      this.root.removeAttribute("data-active");
      return;
    }
    this.root.hidden = false;
    this.root.dataset.active = "true";
    this.root.dataset.phase = s.phase;
    this.root.dataset.flightId = String(s.id);
    this.root.dataset.tactic = s.plan.tactic;
    this.root.dataset.elapsed = String(Math.floor(s.elapsed));
    this.root.dataset.arrival = s.arrival;
    const pilot = personality(s.plan.tactic), title2 = `${s.plan.source === "rehearsal" ? "Test flight" : "Flight"} ${s.plan.text.toUpperCase()}-${s.plan.ordinal} \xB7 ${s.plan.loops} holding pattern${s.plan.loops === 1 ? "" : "s"}`;
    if (this.label.textContent !== title2) this.label.textContent = title2;
    const name = s.plan.actors[0].emoji + " " + s.plan.actors[0].name + " \xB7 " + pilot.name;
    if (this.pilot.textContent !== name) this.pilot.textContent = name;
    const hold = officeEstate.moving ? "Airspace frozen while Facilities moves the rooms." : "Proceedings held until landing.";
    if (this.hold.textContent !== hold) this.hold.textContent = hold;
    if (this.phases.dataset.phase !== s.phase) {
      this.phases.dataset.phase = s.phase;
      this.phases.replaceChildren(...["folding", "cruise", "holding", "landing"].map((phase, i) => {
        const step = node("span", ["Folding", "Flying", "Holding", "Landing"][i]);
        if (phase === s.phase) step.setAttribute("aria-current", "step");
        return step;
      }));
    }
    const status = (officeEstate.moving ? "Airspace frozen while Facilities moves the rooms. " : pilot.name + ". ") + s.announcement + (s.plan.overflow ? " Additional circular activity exceeds the circular-activity budget." : "");
    if (status !== this.lastStatus) {
      this.status.textContent = status;
      this.lastStatus = status;
    }
    const destination = rooms.find((r) => r.id === s.destination), arrival = rooms.find((r) => r.id === s.arrival), address = officeEstate.current.placements.find((p) => p.room === s.destination).address;
    const route = `Publication \u2192 ${s.phase} \u2192 ${destination.short} (${address})${s.arrival !== s.destination ? " \xB7 Crosswind diversion: " + arrival.short + " \u2192 ground courier" : ""}`;
    if (this.map.textContent !== route) this.map.textContent = route;
    if (this.destination.value !== s.destination) this.destination.value = s.destination;
    this.destination.setAttribute("aria-disabled", String(s.phase === "landing" || officeEstate.moving));
    for (const [i, b] of this.fans.entries()) {
      const direction = s.fans[i] === 0 ? "straight" : s.fans[i] < 0 ? "left" : "right";
      b.textContent = `${i + 1} ${s.fans[i] === 0 ? "\u2191" : s.fans[i] < 0 ? "\u2190" : "\u2192"}`;
      b.setAttribute("aria-label", `Turn fan ${i + 1}, currently ${direction}`);
      b.title = `Fan ${i + 1}: ${direction}`;
      b.dataset.direction = direction;
      b.setAttribute("aria-disabled", String(s.phase === "landing" || officeEstate.moving));
    }
    this.land.setAttribute("aria-disabled", String(s.phase === "landing" || officeEstate.moving));
  }
};

// web/office-custodial.ts
var storageKey3 = "slopbuzz:custodial:v1";
var local3;
var paused4 = false;
var score;
var listeners2 = /* @__PURE__ */ new Set();
var emit2 = () => {
  for (const listener of listeners2) listener();
};
observeLiveOffice(emit2);
var officeCustodial = {
  get snapshot() {
    return liveOffice.connection ? liveOffice.snapshot?.custodial : local3?.snapshot;
  },
  get coordinator() {
    return local3;
  },
  get owner() {
    return liveOffice.connection?.view || "local";
  },
  get driving() {
    return this.snapshot?.drive?.owner === this.owner;
  },
  subscribe(listener) {
    listeners2.add(listener);
    return () => listeners2.delete(listener);
  },
  start() {
    if (liveOffice.connection) liveOffice.connection.command({ kind: "custodial-start" });
    else if (!paused4 && !officeEstate.moving && !officeDesign.editing) {
      const ball = officePutting.snapshot?.round?.ball;
      if (ball && ["resting", "rolling"].includes(ball.state)) local3?.avoidFloorBall(ball);
      if (local3?.start("local", score?.runId)) {
        officePutting.away();
        score?.startCustodial(local3.snapshot.serial);
      }
    }
  },
  steer(forward, turn, active) {
    const d = this.snapshot?.drive;
    if (!d || d.owner !== this.owner || d.phase !== "driving") return;
    if (liveOffice.connection) liveOffice.connection.command({ kind: "custodial-input", drive: d.id, forward, turn, active });
    else local3?.steer("local", d.id, forward, turn, active);
  },
  polish() {
    const d = this.snapshot?.drive;
    if (!d || d.owner !== this.owner) return;
    if (liveOffice.connection) liveOffice.connection.command({ kind: "custodial-polish", drive: d.id, value: !d.polishing });
    else if (!paused4 && !officeEstate.moving && !officeDesign.editing) local3?.polish("local", d.id, !d.polishing);
    emit2();
  },
  end() {
    const d = this.snapshot?.drive;
    if (!d || d.owner !== this.owner) return;
    if (liveOffice.connection) liveOffice.connection.command({ kind: "custodial-end", drive: d.id });
    else local3?.end("local", d.id);
  },
  pause(value) {
    paused4 = value;
    if (value) local3?.hardStop();
  },
  stop() {
    if (!liveOffice.connection) local3?.stop();
  },
  practice() {
    if (!liveOffice.connection) local3?.practice();
  }
};
function initializeCustodial(scoring2) {
  score = scoring2;
  if (liveOffice.connection) return;
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(storageKey3) || "null");
  } catch {
  }
  local3 = new CustodialCoordinator(saved, earnedCustodialUnlock(scoring2.snapshot()), officeEstate.current, (...args) => scoring2.custodialAward(...args), (...args) => scoring2.custodialCapture(...args));
  bindCustodialRewards(local3, officeHeist, officeFlight);
  let stored = "", lastSave3 = 0;
  local3.subscribe(() => {
    emit2();
    if (performance.now() - lastSave3 < 1e3 && local3?.snapshot.drive) return;
    lastSave3 = performance.now();
    const value = JSON.stringify(local3.saved());
    if (value !== stored) {
      stored = value;
      try {
        localStorage.setItem(storageKey3, value);
      } catch {
      }
    }
  });
  const timer = setInterval(() => {
    if (liveOffice.connection) return;
    local3.environment(officeEstate.current, officeDesign.approved, officeEstate.moving);
    local3.presence("local", !document.hidden && document.hasFocus());
    local3.advance(performance.now(), !paused4 && !officeDesign.editing, officeEstate.moving);
  }, 50);
  addEventListener("pagehide", (event) => {
    officeCustodial.steer(0, 0, false);
    if (!event.persisted) {
      clearInterval(timer);
      local3?.stop();
    }
  });
}

// web/office-feline.ts
var key4 = "slopbuzz:feline:v1";
var prefix = key4 + ":mess:";
var listeners3 = /* @__PURE__ */ new Set();
var local4;
var putting;
var scoring;
var lastSave2 = 0;
var pendingMesses = /* @__PURE__ */ new Map();
var emit3 = () => {
  for (const listener of listeners3) listener();
};
observeLiveOffice(emit3);
var officeFeline = {
  get snapshot() {
    return liveOffice.connection ? liveOffice.snapshot?.feline : local4?.snapshot;
  },
  get coordinator() {
    return local4;
  },
  get floor() {
    return local4?.floor;
  },
  vomit(point) {
    if (!liveOffice.connection) {
      const event = local4?.tabletVomit(point);
      save2();
      for (const listener of listeners3) listener();
      return event;
    }
  },
  messes() {
    return liveOffice.connection ? liveFelineMesses.values() : local4?.floor.values() || (/* @__PURE__ */ new Map()).values();
  },
  subscribe(listener) {
    listeners3.add(listener);
    return () => listeners3.delete(listener);
  },
  configure(enabled) {
    if (liveOffice.connection) liveOffice.connection.command({ kind: "policy", policy: { cat: enabled } });
    else {
      local4?.configure(enabled, officeCustodial.coordinator);
      save2();
      emit3();
    }
  },
  spray(round) {
    if (liveOffice.connection) liveOffice.connection.command({ kind: "feline-spray", round });
    else if (local4 && putting) {
      local4.spray(round, "local", putting, scoring?.runId);
      save2();
      emit3();
    }
  },
  cycleTarget() {
    if (liveOffice.connection) liveOffice.connection.command({ kind: "feline-target" });
    else {
      local4?.cycleTarget();
      emit3();
    }
  }
};
function save2() {
  if (!local4) return;
  const delta = local4.floor.drain();
  for (const m of delta.added) pendingMesses.set(m.id, m);
  for (const id of delta.removed) pendingMesses.set(id, null);
  try {
    localStorage.setItem(key4, JSON.stringify(local4.saved()));
    for (const [id, m] of pendingMesses) {
      if (m) localStorage.setItem(prefix + id, JSON.stringify(m));
      else localStorage.removeItem(prefix + id);
      pendingMesses.delete(id);
    }
    local4.storageAvailable(true);
  } catch {
    local4.storageAvailable(false);
  }
}
function initializeFeline(model2, score2) {
  if (liveOffice.connection) return;
  putting = model2;
  scoring = score2;
  let saved, messes = [];
  try {
    saved = JSON.parse(localStorage.getItem(key4) || "null");
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith(prefix)) try {
        messes.push(JSON.parse(localStorage.getItem(k)));
      } catch {
      }
    }
  } catch {
  }
  local4 = new FelineCoordinator(saved, messes, officeEstate.current, officeDesign.approved, (...args) => score2.felineAward(...args));
  local4.bindCustodial(officeCustodial.coordinator);
  addEventListener("pagehide", save2);
}
function advanceLocalFeline(ms, allow, actors) {
  const robot = officeCustodial.coordinator;
  if (!local4 || !putting || !robot || liveOffice.connection) return [];
  local4.environment(officeEstate.current, officeDesign.approved);
  const prior = local4.floor.revision, motions = local4.advance(ms, { active: !!scoring?.runId || putting.active || !!robot.snapshot.drive, allow, unlocked: robot.snapshot.unlocked, run: scoring?.runId, robot, putting, actors });
  if (performance.now() - lastSave2 > 1e3 || prior !== local4.floor.revision) {
    lastSave2 = performance.now();
    save2();
  }
  emit3();
  return motions;
}

// web/office-camera-follow.ts
var model = new CameraFollowModel();
function refresh() {
  const lock = officeCustodial.driving ? "roomba" : officeDesign.editing ? "decorating" : officeEstate.moving ? "relocation" : void 0;
  if (model.update({ session: liveOffice.snapshot?.session, cat: officeFeline.snapshot?.cat?.visit, flight: officeFlight.snapshot?.id, race: officeRace.snapshot?.id }, lock, !officePutting.playing)) document.dispatchEvent(new CustomEvent("office-camera-follow-change", { detail: { automatic: true } }));
  return model;
}
var officeCameraFollow = {
  orbit: new OfficeCameraOrbit(),
  get model() {
    return refresh();
  },
  get selected() {
    return this.model.selected;
  },
  choose(subject) {
    if (!this.model.choose(subject)) return false;
    if (subject.kind === "free") this.orbit.beginFree();
    document.dispatchEvent(new Event("office-camera-follow-change"));
    return true;
  }
};
for (const source of [officeFeline, officeFlight, officeRace]) source.subscribe(refresh);

// web/office-camera-follow-view.ts
var glyphs = { tabulator: "\u25A3", free: "", cat: "\u{1F408}", flight: "\u27A4", race: "\u{1FA91}" };
var reasons = { roomba: "Roomba camera active; your choice applies after driving", decorating: "Your choice applies after decorating", relocation: "Your choice applies after the office moves", unavailable: "Your choice is saved; the 3D view is unavailable" };
var CameraFollowDesk = class {
  surfaces = [];
  active;
  popup = node("div");
  choices = /* @__PURE__ */ new Map();
  offered = /* @__PURE__ */ new Map();
  note = node("p");
  officeHelp = document.getElementById("office-camera-help");
  officeHelpDefault = this.officeHelp?.textContent || "";
  constructor() {
    this.popup.id = "camera-follow-options";
    this.popup.className = "camera-follow-options";
    this.popup.hidden = true;
    this.popup.setAttribute("popover", "manual");
    this.popup.setAttribute("role", "group");
    this.popup.setAttribute("aria-label", "Camera view");
    for (const kind of ["tabulator", "free", "cat", "flight", "race"]) {
      const b = node("button"), icon = node("span", glyphs[kind]);
      b.type = "button";
      b.dataset.subject = kind;
      icon.setAttribute("aria-hidden", "true");
      if (kind === "free") {
        playbackIcon(b, "eye", cameraSubjectLabels[kind]);
        b.classList.remove("playback-icon");
      } else b.append(icon);
      b.append(node("span", cameraSubjectLabels[kind]));
      b.addEventListener("click", () => this.select(kind));
      this.choices.set(kind, b);
      this.popup.append(b);
    }
    this.note.className = "camera-follow-note";
    this.note.hidden = true;
    this.popup.append(this.note);
    for (const drive of document.querySelectorAll(".custodial-drive")) {
      const office2 = drive.id === "office-drive-roomba", root = node("span"), button2 = node("button"), description = node("span");
      root.className = "camera-picker";
      button2.type = "button";
      button2.id = office2 ? "office-camera-follow" : "camera-follow";
      button2.className = "demo-activity-button camera-follow-button";
      playbackIcon(button2, "camera", "Choose camera view");
      button2.setAttribute("aria-expanded", "false");
      button2.setAttribute("aria-controls", this.popup.id);
      description.id = button2.id + "-status";
      description.className = "workspace-sr";
      button2.setAttribute("aria-describedby", description.id);
      root.append(button2, description);
      drive.after(root);
      const surface = { root, button: button2, description, office: office2, canvas: office2 ? "office-canvas" : "supervision-canvas" };
      this.surfaces.push(surface);
      button2.addEventListener("click", () => this.toggle(surface));
    }
    const refresh2 = () => this.refresh();
    for (const source of [officeFeline, officeFlight, officeRace, officeCustodial, officePutting, officeDesign]) source.subscribe(refresh2);
    officeEstate.subscribe(refresh2);
    for (const event of ["office-camera-follow-change", "office-fullscreen-change", "demo-desk-change", "demo-presentation-change", "site-page-change"]) document.addEventListener(event, () => {
      if (event !== "office-camera-follow-change") this.close(false);
      refresh2();
    });
    document.addEventListener("pointerdown", (e) => {
      if (this.active && !this.active.root.contains(e.target)) this.close(false);
    });
    document.addEventListener("keydown", (e) => {
      if (!this.active) return;
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.close(true);
      } else if (this.popup.contains(document.activeElement) && ["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const choices = [...this.choices.values()].filter((b) => !b.hidden), index = choices.indexOf(document.activeElement);
        choices[e.key === "Home" ? 0 : e.key === "End" ? choices.length - 1 : (index + (e.key === "ArrowDown" ? 1 : -1) + choices.length) % choices.length]?.focus();
      }
    }, true);
    document.addEventListener("focusin", () => {
      if (this.active && !this.active.root.contains(document.activeElement)) this.close(false);
    });
    const observer = new MutationObserver(refresh2);
    for (const id of ["supervision-stage", "office-stage"]) {
      const stage = document.getElementById(id);
      if (stage) observer.observe(stage, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-rendered", "data-renderer"] });
    }
    addEventListener("resize", () => this.position());
    addEventListener("scroll", () => this.position(), true);
    addEventListener("pagehide", (e) => {
      this.close(false);
      if (!e.persisted) observer.disconnect();
    });
    this.refresh();
  }
  lock(s) {
    if (officeCustodial.driving) return "roomba";
    if (officeDesign.editing) return "decorating";
    if (officeEstate.moving) return "relocation";
    const canvas = document.getElementById(s.canvas);
    if (canvas?.dataset.rendered !== "true" || canvas.dataset.renderer === "directory" || canvas.hidden) return "unavailable";
  }
  refresh() {
    const model2 = officeCameraFollow.model;
    for (const s of this.surfaces) {
      const lock2 = this.lock(s), reason = lock2 ? reasons[lock2] : officePutting.playing ? "Choose a view to step away from putting" : model2.selected.kind === "free" ? "Free view \xB7 drag to pan" : cameraSubjectLabels[model2.selected.kind];
      s.button.disabled = false;
      s.button.title = "Choose camera view \xB7 " + reason;
      if (s.description.textContent !== reason) s.description.textContent = reason;
      s.button.dataset.following = model2.selected.kind;
    }
    const free = model2.selected.kind === "free", help = document.getElementById("supervision-camera-help"), hint = document.querySelector(".supervision-camera-controls span");
    const text2 = free ? "Drag to pan around the office. Shift-drag or right-drag to rotate. Pinch or scroll to zoom. Arrow keys or WASD pan; Shift-arrow keys rotate. Home resets this view." : "Drag to rotate around the subject. Pinch or scroll to zoom. Arrow keys rotate; plus or minus zoom; Home resets.";
    if (help && help.textContent !== text2) help.textContent = text2;
    const short = free ? "Drag to pan \xB7 Shift-drag to rotate \xB7 Pinch to zoom" : "Drag to rotate \xB7 Pinch to zoom";
    if (hint && hint.textContent !== short) hint.textContent = short;
    const officeText = free ? text2 : this.officeHelpDefault;
    if (this.officeHelp && this.officeHelp.textContent !== officeText) this.officeHelp.textContent = officeText;
    if (!this.active) return;
    const lock = this.lock(this.active);
    this.note.hidden = !lock;
    const note = lock ? reasons[lock] : "";
    if (this.note.textContent !== note) this.note.textContent = note;
    const focus = document.activeElement;
    this.offered = new Map(model2.options.map((s) => [s.kind, s]));
    for (const [kind, b] of this.choices) {
      b.hidden = !this.offered.has(kind);
      b.setAttribute("aria-pressed", String(!officePutting.playing && sameCameraSubject(model2.selected, this.offered.get(kind) || { kind })));
    }
    if (focus instanceof HTMLElement && focus.hidden && this.popup.contains(focus)) this.choices.get("tabulator").focus();
  }
  position() {
    if (!this.active) return;
    const b = this.active.button.getBoundingClientRect(), p = this.popup.getBoundingClientRect();
    this.popup.style.left = Math.max(8, Math.min(b.left, innerWidth - p.width - 8)) + "px";
    this.popup.style.top = Math.max(8, b.top > p.height + 16 ? b.top - p.height - 8 : Math.min(innerHeight - p.height - 8, b.bottom + 8)) + "px";
  }
  toggle(s) {
    if (this.active === s) {
      this.close(true);
      return;
    }
    this.close(false);
    this.refresh();
    if (s.button.disabled) return;
    this.active = s;
    s.root.append(this.popup);
    this.popup.hidden = false;
    this.popup.showPopover?.();
    s.button.setAttribute("aria-expanded", "true");
    this.refresh();
    this.position();
    this.choices.get(officePutting.playing ? "tabulator" : officeCameraFollow.selected.kind).focus({ preventScroll: true });
  }
  close(focus) {
    const s = this.active;
    if (!s) return;
    this.active = void 0;
    if (this.popup.matches(":popover-open")) this.popup.hidePopover();
    this.popup.hidden = true;
    s.button.setAttribute("aria-expanded", "false");
    if (focus) {
      if (!s.button.disabled) s.button.focus({ preventScroll: true });
      else document.getElementById(s.canvas)?.focus({ preventScroll: true });
    }
  }
  select(kind) {
    const s = this.active, subject = this.offered.get(kind);
    if (!s || !subject || !officeCameraFollow.model.options.some((v) => sameCameraSubject(v, subject))) {
      this.refresh();
      return;
    }
    document.dispatchEvent(new Event("camera-follow-select"));
    officePutting.away();
    this.close(false);
    officeCameraFollow.choose(subject);
    s.button.focus({ preventScroll: true });
  }
};

// web/sound-traction.ts
function installTractionSounds() {
  let session = liveOffice.snapshot?.session, serial = officeTraction.cues.at(-1)?.id ?? 0;
  const variants = /* @__PURE__ */ new Map();
  const off = officePutting.subscribe(() => {
    if (session !== liveOffice.snapshot?.session) {
      session = liveOffice.snapshot?.session;
      serial = officeTraction.cues.at(-1)?.id ?? 0;
      return;
    }
    for (const e of officeTraction.cues) {
      if (e.id <= serial) continue;
      serial = e.id;
      if (liveOffice.synchronizing) continue;
      let id = "traction-" + e.cue;
      if (["wheel-glide", "shoe-skid", "cat-paw-scrabble"].includes(e.cue)) {
        const next = variants.has(e.cue) ? 3 - variants.get(e.cue) : 1 + Math.floor(Math.random() * 2);
        variants.set(e.cue, next);
        id += "-0" + next;
      }
      soundCue(id, "traction:" + liveOffice.snapshot?.session + ":" + e.id, "custodial-traction");
    }
  });
  addEventListener("pagehide", (e) => {
    if (!e.persisted) off();
  });
}

// web/sound-feline.ts
function felineSoundId(e) {
  const base = e.sound === "defecation-clean" || e.sound === "hairball-clean" ? "roomba-" + e.sound : e.sound.startsWith("spray") ? e.sound : "cat-" + e.sound;
  const id = ["gentle", "aggressive", "defecate", "hairball"].includes(e.sound) ? base + "-" + String(e.variant).padStart(2, "0") : base;
  if (!soundById.has(id)) throw Error("Unknown feline recording: " + id);
  return id;
}
function installFelineSounds() {
  let serial = officeFeline.snapshot?.eventSerial ?? 0, visit = 0;
  const off = officeFeline.subscribe(() => {
    const s = officeFeline.snapshot;
    if (!s) return;
    const cat = s.cat;
    if (cat && cat.visit !== visit) {
      visit = cat.visit;
      demoSound().preloadGroup("feline");
    }
    const point = officeCustodial.driving ? officeCustodial.snapshot?.pose : officePutting.playing ? officePutting.snapshot?.round?.ball : liveOffice.snapshot?.cue?.step.shot.target;
    for (const e of s.events) if (e.id > serial && !liveOffice.synchronizing) {
      const dx = point ? e.x - point.x : 0, dz = point ? e.z - point.z : 0, level = point ? Math.max(0.15, 1 / (1 + Math.hypot(dx, dz) / 6)) : 0.6;
      demoSound().mixScope("feline-effects", level, Math.max(-0.7, Math.min(0.7, dx / 8)));
      soundCue(felineSoundId(e), "feline:" + e.id, "feline-effects");
    }
    serial = s.eventSerial;
    const purring = cat && ["sit", "ride", "groom"].includes(cat.mode) && !liveOffice.snapshot?.paused && (!!officeCustodial.snapshot?.drive || officePutting.snapshot?.round?.status === "active" || !!liveOffice.snapshot && ["running", "requesting"].includes(liveOffice.snapshot.status));
    soundLoop(purring ? "cat-purr-loop" : void 0, "feline-purr");
    if (purring) demoSound().mixScope("feline-purr", 0.2);
  });
  addEventListener("pagehide", (e) => {
    if (!e.persisted) {
      off();
      demoSound().stopScope("feline-purr");
    }
  });
}

// web/sound-putting.ts
function installPuttingSounds() {
  let serial = officePutting.snapshot?.serial ?? 0, round = "";
  const off = officePutting.subscribe(() => {
    const s = officePutting.snapshot;
    if (!s) return;
    const r = s.round;
    if (r?.id !== round) {
      round = r?.id || "";
      demoSound().preloadGroup("putting");
    }
    for (const e of s.events) if (e.id > serial && !liveOffice.synchronizing) {
      const id = e.cue === "approval-stamp" ? "approval-stamp" : e.cue === "round-complete" ? "heist-caught" : e.cue === "golf-applause" ? e.cue : `golf-${e.cue}`;
      soundCue(id, round + ":golf:" + e.id, "putting-effects");
    }
    serial = s.serial;
    const rolling = r?.status === "active" && r.ball.state === "rolling" && !liveOffice.snapshot?.paused;
    soundLoop(rolling ? golfMaterialAt(r.course, r.ball) === "wood" ? "golf-roll-wood-loop" : "golf-roll-felt-loop" : void 0, "putting-roll");
    if (rolling) demoSound().mixScope("putting-roll", Math.min(0.45, Math.hypot(r.ball.vx, r.ball.vz) * 0.16));
  });
  addEventListener("pagehide", (e) => {
    if (!e.persisted) off();
  });
}

// web/office-traction-view.ts
function drawTractionMap(ctx, project, scale) {
  const surface = officeTraction.view;
  if (!surface) return;
  ctx.save();
  for (const p of surface.points) {
    const q = project(p), size = tractionPolicy.cell * scale;
    if (q.x < 0 || q.y < 0 || q.x > ctx.canvas.width || q.y > ctx.canvas.height) continue;
    ctx.globalAlpha = 0.38 * p.strength;
    ctx.fillStyle = "#65d8d1";
    ctx.fillRect(q.x - size / 2, q.y - size / 2, size + 0.5, size + 0.5);
    ctx.globalAlpha = 0.65 * p.strength;
    ctx.strokeStyle = "#17665f";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(q.x - size / 2, q.y + size / 2);
    ctx.lineTo(q.x + size / 2, q.y - size / 2);
    ctx.stroke();
  }
  ctx.restore();
}

// web/office-putting-input.ts
function puttingTurnDegrees(ms) {
  const t = Math.max(0, ms) / 1e3, slow = Math.min(t, 0.25), ramp = Math.max(0, Math.min(1, t - 0.25));
  return 4 * slow + 4 * ramp + 35.5 * ramp * ramp + 75 * Math.max(0, t - 1.25);
}
function puttingPowerPercent(ms) {
  return Math.round(Math.max(0, ms) % 2e3 / 20);
}
var PuttingHold = class {
  active;
  degrees = 0;
  power = 0;
  start(kind, at, revision3, input) {
    this.active = { kind, at, revision: revision3, input };
    this.degrees = 0;
    this.power = 0;
  }
  sample(now) {
    const a = this.active;
    if (!a) return 0;
    if (a.kind === "putt") {
      this.power = puttingPowerPercent(now - a.at);
      return 0;
    }
    const total = puttingTurnDegrees(now - a.at), delta = total - this.degrees;
    this.degrees = total;
    return delta * (a.kind === "left" ? -1 : 1);
  }
  release(input) {
    const a = this.active;
    if (!a || a.input !== input) return;
    const shot = a.kind === "putt" && this.power > 0 ? { revision: a.revision, power: this.power / 100 } : void 0;
    this.cancel();
    return shot;
  }
  cancel() {
    this.active = void 0;
    this.degrees = 0;
    this.power = 0;
  }
};

// web/office-putting-view.ts
var radians = Math.PI / 180;
var PuttingDesk = class {
  constructor(ports) {
    this.ports = ports;
    for (const target of document.querySelectorAll(".demo-activity-controls")) {
      const button2 = node("button");
      button2.type = "button";
      button2.className = "demo-activity-button putting-entry";
      button2.id = this.buttons.length ? "office-play-putting" : "play-putting";
      playbackIcon(button2, "putting", "Play putting");
      button2.addEventListener("click", () => void this.enter());
      target.append(button2);
      this.buttons.push(button2);
    }
    this.hud.id = "putting-controls";
    this.hud.className = "putting-hud";
    this.hud.setAttribute("aria-label", "Bureau of Mandatory Putting");
    this.hud.hidden = true;
    this.title.id = "putting-title";
    const bar = node("div");
    bar.className = "putting-toolbar";
    const away = this.button("\u2197 Step away", () => {
      officePutting.away();
      this.open = false;
      this.cancel();
      this.render();
    });
    away.id = "putting-away";
    const overview = this.button("\u2316", () => this.ports.overview());
    overview.setAttribute("aria-label", "Show the whole golf hole");
    const map = this.button("\u25A6", () => {
      this.mapMode = !this.mapMode;
      map.setAttribute("aria-pressed", String(this.mapMode));
      this.render();
    });
    map.setAttribute("aria-pressed", "false");
    map.setAttribute("aria-label", "Toggle top-down course");
    away.textContent = "\u2197";
    away.setAttribute("aria-label", "Step away from putting");
    this.spray.type = "button";
    this.spray.id = "putting-spray";
    this.spray.innerHTML = sprayBottleSvg;
    this.spray.setAttribute("aria-label", "Spray cat \xB7 Q");
    this.spray.title = "Spray cat \xB7 Q \xB7 protects this round";
    this.spray.disabled = true;
    this.spray.addEventListener("click", () => {
      const r = officePutting.snapshot?.round;
      if (r) {
        this.cancel();
        officeFeline.spray(r.id);
      }
    });
    this.catWarning.id = "putting-cat-warning";
    this.catWarning.setAttribute("role", "status");
    bar.append(this.title, this.catWarning, this.spray, overview, map, away);
    this.status.id = "putting-status";
    this.status.setAttribute("role", "status");
    this.status.className = "putting-status";
    const controls = node("div");
    controls.className = "putting-shot";
    const aim = (kind) => {
      const b = node("button");
      b.type = "button";
      b.id = "putting-aim-" + kind;
      b.className = "putting-aim";
      b.setAttribute("aria-label", "Hold to aim " + kind);
      b.title = "Aim " + kind;
      const svg2 = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg2.setAttribute("viewBox", "0 0 32 32");
      svg2.setAttribute("aria-hidden", "true");
      svg2.innerHTML = '<circle cx="16" cy="24" r="3" fill="currentColor"/><path d="M26 22a10 10 0 0 0-18-6M8 8v8h8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
      if (kind === "right") svg2.style.transform = "scaleX(-1)";
      b.append(svg2);
      this.bindHold(b, kind);
      this.turnButtons.push(b);
      return b;
    };
    this.shoot.id = "putting-putt";
    this.shoot.type = "button";
    this.shoot.setAttribute("aria-label", "Hold to charge, release to putt");
    this.shoot.title = "Hold mouse, touch, Space or Enter. Release to putt; Escape cancels.";
    this.shoot.setAttribute("aria-describedby", "putting-help");
    this.powerValue.className = "putting-power-value";
    this.powerValue.setAttribute("aria-hidden", "true");
    this.shoot.append(this.shootLabel, this.powerValue);
    this.bindHold(this.shoot, "putt");
    controls.append(aim("left"), this.shoot, aim("right"));
    const help = node("p", "Aim. Hold Putt. Release.");
    help.id = "putting-help";
    help.className = "putting-help";
    try {
      help.hidden = localStorage.getItem("slopbuzz:putting-help") === "dismissed";
    } catch {
    }
    const summary = node("summary", "\u2022\u2022\u2022");
    summary.setAttribute("aria-label", "Putting options");
    summary.title = "Putting options";
    this.details.className = "putting-menu";
    const options = node("div");
    options.className = "putting-options";
    options.append(this.button("Help", () => {
      help.hidden = !help.hidden;
      try {
        localStorage.setItem("slopbuzz:putting-help", help.hidden ? "dismissed" : "open");
      } catch {
      }
    }), this.button("Retry shot \xB7 practice", () => this.action("retry")), this.button("Abandon round", () => {
      this.action("abandon");
      this.open = false;
      this.render();
    }));
    for (let hole = 0; hole < 3; hole++) options.append(this.button("Practice " + (hole + 1), () => this.restart(hole)));
    const past = node("details");
    past.append(node("summary", "Recent rounds"), this.history);
    const menu = node("div");
    menu.className = "putting-menu-panel";
    menu.append(options, past);
    this.details.append(summary, menu);
    bar.append(this.details);
    this.result.id = "putting-scorecard";
    this.result.className = "putting-result";
    this.result.hidden = true;
    this.result.setAttribute("aria-label", "Final golf scorecard");
    this.result.setAttribute("role", "region");
    this.result.tabIndex = -1;
    this.score.setAttribute("aria-label", "Golf scorecard");
    const resultActions = node("div");
    resultActions.className = "putting-result-actions";
    const replay = this.button("Play again", () => this.restart());
    replay.id = "putting-replay";
    const close = this.button("Close", () => {
      this.open = false;
      this.render();
    });
    close.id = "putting-scorecard-close";
    resultActions.append(replay, close, this.button("Certificate", () => this.certificate()));
    this.result.append(this.resultTitle, this.score, this.best, resultActions);
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !this.eligible() || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "KeyQ" && !this.spray.disabled) {
        e.preventDefault();
        this.spray.click();
        return;
      }
      if (e.key === "Escape") {
        this.cancel();
        return;
      }
      const key5 = e.code, kind = key5 === "ArrowLeft" || key5 === "KeyA" ? "left" : key5 === "ArrowRight" || key5 === "KeyD" ? "right" : (key5 === "Space" || key5 === "Enter") && (e.target === this.shoot || e.target === this.map || e.target === document.getElementById("office-canvas")) ? "putt" : void 0;
      if (kind) {
        e.preventDefault();
        if (!e.repeat) this.beginHold(kind, "key:" + key5);
      }
    });
    document.addEventListener("keyup", (e) => {
      if (this.hold.active?.input === "key:" + e.code) {
        e.preventDefault();
        this.releaseHold("key:" + e.code);
      }
    });
    this.map.width = 840;
    this.map.height = 490;
    this.map.className = "putting-map";
    this.map.tabIndex = 0;
    this.map.setAttribute("aria-label", "Top-down putting course. Pull back from the ball to putt, or use the Putt button and arrow keys.");
    this.toast.className = "putting-toast";
    this.toast.setAttribute("role", "status");
    this.toast.hidden = true;
    this.hud.append(bar, this.status, controls, help, this.result);
    const stage = document.getElementById("office-stage");
    stage.append(this.map, this.hud, this.toast);
    this.map.hidden = true;
    let hudFrame = 0;
    new ResizeObserver(() => {
      if (hudFrame) return;
      hudFrame = requestAnimationFrame(() => {
        hudFrame = 0;
        if (this.hud.hidden) return;
        const height = Math.ceil(this.hud.getBoundingClientRect().height) + "px";
        if (stage.style.getPropertyValue("--putting-controls-height") !== height) stage.style.setProperty("--putting-controls-height", height);
      });
    }).observe(this.hud);
    for (const canvas of [document.getElementById("office-canvas"), this.map]) {
      let nativeScale = 1;
      canvas.addEventListener("gesturestart", (e) => {
        if (!this.eligible()) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.cancel();
        this.gesture = true;
        nativeScale = 1;
        this.ports.gesture(true);
      });
      canvas.addEventListener("gesturechange", (e) => {
        if (!this.eligible() || !this.gesture) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        const scale = e.scale;
        if (Number.isFinite(scale) && scale > 0) {
          this.ports.zoom(nativeScale / scale);
          nativeScale = scale;
        }
      });
      canvas.addEventListener("gestureend", (e) => {
        if (!this.gesture) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        this.cancel();
      });
      canvas.addEventListener("wheel", (e) => {
        if (!this.eligible()) return;
        e.preventDefault();
        this.cancel();
        this.ports.zoom(Math.exp(Math.max(-0.3, Math.min(0.3, e.deltaY * 2e-3))));
      }, { passive: false });
      canvas.addEventListener("pointerdown", (e) => this.down(e, canvas), true);
      canvas.addEventListener("pointermove", (e) => this.move(e, canvas), true);
      canvas.addEventListener("pointerup", (e) => this.up(e), true);
      for (const name of ["pointercancel", "lostpointercapture"]) canvas.addEventListener(name, () => this.cancel(), true);
    }
    for (const name of ["visibilitychange", "demo-desk-change", "site-page-change", "score-dialog-change"]) document.addEventListener(name, () => {
      this.cancel();
      if (document.hidden || document.body.dataset.sitePage !== "demo" || document.body.dataset.desk !== "facilities") officePutting.away();
    });
    addEventListener("blur", () => this.cancel());
    document.addEventListener("camera-follow-select", () => {
      this.cancel();
      this.open = false;
      this.render();
    });
    document.addEventListener("focusin", () => {
      if (document.activeElement?.closest(".camera-picker")) this.cancel();
    });
    document.addEventListener("putting-open", () => void this.enter());
    officeFeline.subscribe(() => this.render());
    officePutting.subscribe(() => this.render());
    officeCustodial.subscribe(() => {
      if (officeCustodial.driving) {
        this.open = false;
        this.cancel();
      }
      this.render();
    });
    this.render();
  }
  ports;
  spray = node("button");
  catWarning = node("span");
  buttons = [];
  hud = node("section");
  title = node("strong");
  status = node("p");
  powerValue = node("span");
  shoot = node("button");
  shootLabel = node("span", "Hold to putt");
  result = node("section");
  resultTitle = node("strong");
  hold = new PuttingHold();
  holdFrame = 0;
  turnButtons = [];
  cardKey = "";
  details = node("details");
  map = node("canvas");
  mapMode = false;
  score = node("table");
  best = node("p");
  history = node("ul");
  open = false;
  roundId = "";
  revision = -1;
  event = -1;
  angle = 0;
  strength = 0.45;
  pointers = /* @__PURE__ */ new Map();
  armed;
  pinch;
  gesture = false;
  pending = false;
  toast = node("p");
  lastToast = 0;
  toastTimer;
  courseKeys = [];
  button(label, action) {
    const b = node("button", label);
    b.type = "button";
    b.addEventListener("click", action);
    return b;
  }
  eligible() {
    return officePutting.playing && !liveOffice.snapshot?.paused && !officeCustodial.snapshot?.drive && !document.hidden && document.body.dataset.desk === "facilities" && !document.querySelector("dialog[open]:not(#office-fullscreen):not(#office-modal)");
  }
  action(method) {
    const r = officePutting.snapshot?.round;
    if (r) officePutting.command({ method, round: r.id });
  }
  async enter() {
    if (this.pending) return;
    this.pending = true;
    this.render();
    try {
      await this.ports.open();
      const r = officePutting.snapshot?.round;
      if (r && ["lost", "completed"].includes(r.status)) {
        this.open = true;
        this.render();
        return;
      }
      if (!makeGolfCourse(r && ["active", "suspended"].includes(r.status) ? r.hole : 0, officeEstate.current, officeDesign.approved)) {
        this.toast.textContent = "The course needs clear floor space. Open Decorate this department to make room.";
        this.toast.hidden = false;
        clearTimeout(this.toastTimer);
        this.toastTimer = setTimeout(() => {
          this.toast.hidden = true;
        }, 7500);
        return;
      }
      this.open = true;
      if (r && ["active", "suspended"].includes(r.status)) this.action("resume");
      else officePutting.command({ method: "start" });
      this.render();
      this.shoot.focus({ preventScroll: true });
    } finally {
      this.pending = false;
      this.render();
    }
  }
  restart(practiceHole) {
    this.cancel();
    this.details.open = false;
    const r = officePutting.snapshot?.round;
    if (r && ["active", "suspended"].includes(r.status)) this.action("abandon");
    officePutting.command({ method: "start", practiceHole });
  }
  turn(degrees) {
    this.angle += degrees * radians;
    this.preview();
  }
  preview() {
    const charging = this.hold.active?.kind === "putt";
    this.powerValue.textContent = charging ? this.hold.power + "%" : "";
    this.shootLabel.textContent = charging ? "Release" : "Hold to putt";
    this.shoot.style.setProperty("--putt-power", charging ? this.hold.power + "%" : "0%");
    this.shoot.dataset.charging = String(charging);
    this.hud.dataset.power = String(Math.round(this.strength * 100));
    this.hud.dataset.aim = String(this.angle);
    this.ports.aim(this.eligible() ? { angle: this.angle, power: this.strength } : void 0);
    this.renderMap();
  }
  bindHold(button2, kind) {
    button2.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      button2.focus({ preventScroll: true });
      if (this.beginHold(kind, "pointer:" + e.pointerId)) button2.setPointerCapture(e.pointerId);
    });
    button2.addEventListener("pointerup", (e) => {
      e.preventDefault();
      this.releaseHold("pointer:" + e.pointerId);
    });
    for (const name of ["pointercancel", "lostpointercapture"]) button2.addEventListener(name, () => {
      if (this.hold.active) this.cancel();
    });
    button2.addEventListener("keydown", (e) => {
      if ((e.code === "Space" || e.code === "Enter") && kind !== "putt") {
        e.preventDefault();
        e.stopPropagation();
        if (!e.repeat) this.beginHold(kind, "key:" + e.code);
      }
    });
  }
  beginHold(kind, input) {
    const r = officePutting.snapshot?.round;
    if (!this.eligible() || !r || r.ball.state !== "resting" || r.strokes >= 7) return false;
    this.cancel();
    this.hold.start(kind, performance.now(), r.ball.revision, input);
    if (kind === "putt") this.strength = 0;
    const frame = () => {
      this.holdFrame = 0;
      const live = officePutting.snapshot?.round;
      if (!this.hold.active || !this.eligible() || live?.ball.revision !== this.hold.active.revision || live.ball.state !== "resting") {
        this.cancel();
        return;
      }
      const delta = this.hold.sample(performance.now());
      this.angle += delta * radians;
      if (this.hold.active.kind === "putt") this.strength = this.hold.power / 100;
      for (const b of this.turnButtons) b.dataset.held = String(b.id.endsWith(this.hold.active.kind));
      this.preview();
      this.holdFrame = requestAnimationFrame(frame);
    };
    frame();
    return true;
  }
  releaseHold(input) {
    if (this.hold.active?.input !== input) return;
    const shot = this.hold.release(input);
    cancelAnimationFrame(this.holdFrame);
    this.holdFrame = 0;
    for (const b of this.turnButtons) b.dataset.held = "false";
    if (shot) {
      this.strength = shot.power;
      this.putt(shot.revision);
    }
    this.preview();
  }
  putt(revision3 = officePutting.snapshot?.round?.ball.revision) {
    const r = officePutting.snapshot?.round;
    if (!r || !this.eligible() || revision3 === void 0) return;
    officePutting.command({ method: "putt", round: r.id, revision: revision3, angle: this.angle, power: this.strength });
    this.cancel();
  }
  point(e, canvas) {
    const r = officePutting.snapshot?.round;
    if (!r) return;
    if (canvas !== this.map) return this.ports.point(e.clientX, e.clientY);
    const box = canvas.getBoundingClientRect(), scale = Math.min(box.width / canvas.width, box.height / canvas.height), left = box.left + (box.width - canvas.width * scale) / 2, top = box.top + (box.height - canvas.height * scale) / 2, x = (e.clientX - left) / scale, z = (e.clientY - top) / scale, b = r.course.bounds, unit = Math.min(800 / (b.maxX - b.minX), 450 / (b.maxZ - b.minZ));
    return golfWorld(r.course, { x: (x - 420) / unit, z: (245 - z) / unit });
  }
  down(e, canvas) {
    if (!this.eligible() || e.pointerType === "mouse" && e.button !== 0) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size === 2) {
      this.armed = void 0;
      this.gesture = true;
      this.ports.gesture(true);
      const [a, b] = [...this.pointers.values()];
      this.pinch = Math.hypot(a.x - b.x, a.y - b.y);
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (this.gesture) return;
    const r = officePutting.snapshot?.round, p = this.point(e, canvas);
    if (!r || !p || r.ball.state !== "resting" || Math.hypot(p.x - r.ball.x, p.z - r.ball.z) > 0.3) return;
    this.armed = { id: e.pointerId, revision: r.ball.revision, origin: { x: r.ball.x, z: r.ball.z }, moved: false };
    this.ports.gesture(true);
    canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  move(e, canvas) {
    if (!this.pointers.has(e.pointerId)) return;
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointers.size >= 2) {
      const [a, b] = [...this.pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (this.pinch && d > 0) this.ports.zoom(this.pinch / d);
      this.pinch = d;
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (!this.armed || this.armed.id !== e.pointerId) return;
    const p = this.point(e, canvas);
    if (!p) return;
    const dx = this.armed.origin.x - p.x, dz = this.armed.origin.z - p.z;
    this.armed.moved = Math.hypot(dx, dz) > 0.04;
    this.angle = Math.atan2(dx, dz);
    this.strength = Math.max(0.02, Math.min(1, Math.hypot(dx, dz) / 1.6));
    this.preview();
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  up(e) {
    const armed = this.armed;
    this.pointers.delete(e.pointerId);
    if (armed?.id === e.pointerId && !this.gesture) {
      e.preventDefault();
      e.stopImmediatePropagation();
      this.armed = void 0;
      if (armed.moved) this.putt(armed.revision);
      else this.shoot.focus({ preventScroll: true });
    } else if (this.gesture) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
    if (!this.pointers.size) {
      this.gesture = false;
      this.pinch = void 0;
      this.ports.gesture(false);
    }
  }
  cancel() {
    this.hold.cancel();
    cancelAnimationFrame(this.holdFrame);
    this.holdFrame = 0;
    for (const b of this.turnButtons) b.dataset.held = "false";
    const held = !!this.armed || this.gesture;
    this.armed = void 0;
    this.pointers.clear();
    this.pinch = void 0;
    this.gesture = false;
    if (held) this.ports.gesture(false);
    this.ports.aim(void 0);
  }
  render() {
    const s = officePutting.snapshot, r = s?.round, active = !!r && ["active", "suspended"].includes(r.status), own = officePutting.playing;
    if (s && s.serial > this.lastToast) {
      const event = s.events.filter((e) => e.id > this.lastToast && ["roomba-ball-ingestion", "hole-in-none"].includes(e.cue)).at(-1);
      this.lastToast = s.serial;
      if (event && !liveOffice.synchronizing) {
        clearTimeout(this.toastTimer);
        this.toast.textContent = event.message;
        this.toast.hidden = false;
        this.toastTimer = setTimeout(() => {
          this.toast.hidden = true;
        }, 7500);
      }
    }
    for (const b of this.buttons) {
      const label = this.pending ? "Opening course\u2026" : active ? "Resume putting \xB7 hole " + (r.hole + 1) + "/3 \xB7 " + r.strokes + " strokes" : r && ["lost", "completed"].includes(r.status) ? "Golf scorecard" : "Play putting";
      playbackIcon(b, "putting", label);
      b.disabled = this.pending || !!liveOffice.snapshot?.paused || !!officeCustodial.snapshot?.drive || !!r?.owner && r.owner !== officePutting.owner;
      if (r?.owner && r.owner !== officePutting.owner) b.title = label + " \u2014 the other view must step away first.";
    }
    const terminal = !!r && ["completed", "lost", "abandoned"].includes(r.status);
    this.hud.hidden = !this.open || !own && !terminal;
    this.map.hidden = this.hud.hidden || !(this.mapMode || document.getElementById("office-canvas")?.dataset.renderer === "directory");
    if (!r) return;
    const feline = officeFeline.snapshot, cat = feline?.cat, protectedRound = feline?.protectedRound === r.id, approaching = cat?.warning?.round === r.id || cat?.mode === "paw";
    this.spray.disabled = !this.eligible() || protectedRound || !approaching;
    this.spray.dataset.ready = String(!this.spray.disabled);
    this.catWarning.textContent = protectedRound ? "Round protected" : approaching ? "Cat approaching \xB7 Q" : "";
    if (!own) this.cancel();
    const identity = r.id + ":" + r.hole + ":" + r.course.key;
    if (identity !== this.roundId) {
      this.roundId = identity;
      const cup = golfWorld(r.course, r.course.cup);
      this.angle = Math.atan2(cup.x - r.ball.x, cup.z - r.ball.z);
      this.strength = 0.45;
      this.courseKeys = [0, 1, 2].map((h) => makeGolfCourse(h, officeEstate.current, officeDesign.approved)?.key);
    }
    if (this.revision !== r.ball.revision) {
      this.revision = r.ball.revision;
      if (this.armed || this.hold.active) this.cancel();
    }
    this.title.textContent = terminal ? r.status === "completed" ? "Round complete" : "Round ended" : `${r.hole + 1}/3 \xB7 Par ${r.course.par} \xB7 ${r.strokes}/7`;
    this.title.title = r.course.name + (r.practice ? " \xB7 Practice" : "") + (r.assisted ? " \xB7 Office-assisted" : "") + (r.prepared ? " \xB7 Prepared surface" : "");
    if (this.event !== s.serial || this.status.dataset.round !== identity + "|" + r.notice + "|" + s.persistent) {
      this.event = s.serial;
      this.status.dataset.round = identity + "|" + r.notice + "|" + s.persistent;
      this.status.textContent = r.ball.state === "holed" ? r.notice : !s.persistent ? "Progress could not be saved" : "";
    }
    this.shoot.disabled = !this.eligible() || r.ball.state !== "resting";
    for (const b of this.turnButtons) b.disabled = this.shoot.disabled;
    const newCard = this.result.hidden && terminal;
    this.result.hidden = !terminal;
    if (newCard && this.open && document.body.dataset.desk === "facilities" && !officeCustodial.driving) requestAnimationFrame(() => requestAnimationFrame(() => {
      if (this.open && !this.hud.hidden) {
        this.result.focus({ preventScroll: true });
        this.result.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    }));
    this.hud.dataset.terminal = String(terminal);
    this.hud.dataset.hole = String(r.hole);
    this.hud.dataset.strokes = String(r.strokes);
    this.resultTitle.textContent = r.status === "completed" ? "Round complete" : r.notice;
    const key5 = JSON.stringify([r.results, r.status, r.strokes, s.history, s.bests]);
    if (key5 !== this.cardKey) {
      this.cardKey = key5;
      const head = node("tr");
      for (const text2 of ["Hole", "Par", "Strokes", "Result"]) head.append(node("th", text2));
      const rows = [0, 1, 2].map((h) => {
        const result = r.results.find((v) => v.hole === h), row = node("tr");
        row.append(node("th", String(h + 1)), node("td", String(h + 2)), node("td", result ? String(result.strokes) + (result.pickedUp ? " \xB7 cap" : "") : h === r.hole ? String(r.strokes) : "\u2014"), node("td", result ? result.pickedUp ? "Stroke limit" : (result.assisted ? "Office-assisted" : "Holed") + (result.prepared ? " \xB7 Prepared" : "") : terminal ? "Unfinished" : h === r.hole ? "In play" : "Awaiting tee"));
        return row;
      });
      this.score.replaceChildren(head, ...rows);
      const courseKeys = [0, 1, 2].map((h) => r.results.find((v) => v.hole === h)?.course || this.courseKeys[h]), compatible = Object.entries(s.bests).filter(([key6]) => key6.split("|").slice(0, 3).every((key7, i) => key7 === courseKeys[i])), describe2 = (kind) => {
        const values = compatible.filter(([key6]) => key6.endsWith("|" + kind)).map(([, n]) => n);
        return values.length ? String(Math.min(...values)) : "\u2014";
      };
      const total = r.results.reduce((sum2, h) => sum2 + h.strokes, 0) + (r.results.some((h) => h.hole === r.hole) ? 0 : r.strokes), relative = total - r.results.reduce((sum2, h) => sum2 + h.par, 0);
      this.best.textContent = "Total: " + total + (r.status === "completed" ? " \xB7 " + (relative === 0 ? "Even par" : relative > 0 ? "+" + relative + " over par" : relative + " under par") : "") + (r.results.some((h) => (h.points || 0) > 0) ? " \xB7 +" + r.results.reduce((sum2, h) => sum2 + (h.points || 0), 0).toLocaleString() + " points" : "") + " \xB7 Best: " + describe2("clean") + " / prepared " + describe2("clean:prepared") + " / assisted " + describe2("assisted") + " / both " + describe2("assisted:prepared");
      this.history.replaceChildren(...s.history.slice().reverse().map((h) => node("li", h.status + " \xB7 " + h.results.length + "/3 holes \xB7 " + (h.results.reduce((n, v) => n + v.strokes, 0) + (h.unfinished?.strokes || 0)) + " recorded strokes" + (h.practice ? " \xB7 practice" : "") + " \xB7 " + new Date(h.at).toLocaleDateString())));
    }
    this.hud.dataset.state = r.status;
    this.hud.dataset.ball = r.ball.state;
    this.hud.dataset.round = r.id;
    this.preview();
  }
  renderMap() {
    if (this.map.hidden) return;
    const r = officePutting.snapshot?.round;
    if (!r) return;
    const ctx = this.map.getContext("2d");
    if (!ctx) return;
    const c = r.course, b = c.bounds, unit = Math.min(800 / (b.maxX - b.minX), 450 / (b.maxZ - b.minZ)), px = (x) => 420 + x * unit, pz = (z) => 245 - z * unit;
    ctx.fillStyle = "#efdfbf";
    ctx.fillRect(0, 0, 840, 490);
    ctx.strokeStyle = "#cb694c";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.strokeRect(px(b.minX), pz(b.maxZ), (b.maxX - b.minX) * unit, (b.maxZ - b.minZ) * unit);
    ctx.setLineDash([]);
    ctx.fillStyle = "#714631";
    ctx.font = "14px sans-serif";
    ctx.fillText("RETURN LINE", px(b.minX) + 8, pz(b.minZ) - 6);
    ctx.fillStyle = "#2b8055";
    for (const polygon of c.greens) {
      ctx.beginPath();
      polygon.forEach((p, i) => i ? ctx.lineTo(px(p.x), pz(p.z)) : ctx.moveTo(px(p.x), pz(p.z)));
      ctx.closePath();
      ctx.fill();
    }
    for (const solid of c.solids) {
      ctx.fillStyle = solid.material === "metal" ? "#879e9f" : solid.material === "rubber" ? "#e9b93e" : "#876748";
      ctx.beginPath();
      if (solid.kind === "circle") ctx.arc(px(solid.x), pz(solid.z), solid.radius * unit, 0, Math.PI * 2);
      else solidCorners(solid).forEach((p, i) => i ? ctx.lineTo(px(p.x), pz(p.z)) : ctx.moveTo(px(p.x), pz(p.z)));
      ctx.closePath();
      ctx.fill();
    }
    drawTractionMap(ctx, (p) => {
      const q = golfLocal(c, p);
      return { x: px(q.x), y: pz(q.z) };
    }, unit);
    for (const p of c.patches) {
      ctx.fillStyle = p.material === "sand" ? "#dfc58c" : "#ae7045";
      ctx.fillRect(px(p.x - p.width / 2), pz(p.z + p.depth / 2), p.width * unit, p.depth * unit);
      if (p.material === "sand") {
        ctx.fillStyle = "#352d1d";
        ctx.font = "bold 13px sans-serif";
        ctx.fillText("PENDING REVIEW", px(p.x - p.width / 2) + 3, pz(p.z));
      }
    }
    ctx.lineWidth = 8;
    for (const w of c.walls) {
      ctx.strokeStyle = w.material === "rubber" ? "#e9b93e" : w.material === "metal" ? "#a7babc" : "#ae7045";
      ctx.beginPath();
      ctx.moveTo(px(w.a.x), pz(w.a.z));
      ctx.lineTo(px(w.b.x), pz(w.b.z));
      ctx.stroke();
    }
    ctx.fillStyle = "#112a22";
    ctx.beginPath();
    ctx.arc(px(c.cup.x), pz(c.cup.z), 0.13 * unit, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ff7659";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("\u2691", px(c.cup.x) + 6, pz(c.cup.z) - 10);
    if (c.arch) {
      ctx.strokeStyle = "#ff7659";
      ctx.lineWidth = 4;
      ctx.strokeRect(px(c.arch.x - 0.19), pz(c.arch.z) - 3, 0.38 * unit, 6);
    }
    for (const actor of incidentGroundActors(officeEstate.current, officeHeist.snapshot, officeRace.snapshot)) {
      const p = golfLocal(c, actor);
      ctx.fillStyle = actor.kind === "chair" ? "#b64f7b" : "#425b94";
      ctx.beginPath();
      ctx.arc(px(p.x), pz(p.z), actor.radius * unit, 0, Math.PI * 2);
      ctx.fill();
    }
    const robot = officeCustodial.snapshot?.drive;
    if (robot) {
      const p = golfLocal(c, robot.pose);
      ctx.fillStyle = "#b5b8ac";
      ctx.strokeStyle = "#263c31";
      ctx.beginPath();
      ctx.arc(px(p.x), pz(p.z), 0.28 * unit, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    if (r.ball.state === "resting") {
      for (const p of tractionChevrons(golfAimPath(c, r.ball, this.angle), officeTraction.view)) {
        const q = golfLocal(c, p);
        ctx.save();
        ctx.translate(px(q.x), pz(q.z));
        ctx.rotate(p.yaw - c.yaw);
        ctx.strokeStyle = "#8bffed";
        ctx.lineWidth = 2.5;
        for (const offset of [0, 7]) {
          ctx.beginPath();
          ctx.moveTo(-5, 5 + offset);
          ctx.lineTo(0, offset);
          ctx.lineTo(5, 5 + offset);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    drawFelineMap(ctx, (p) => {
      const q = golfLocal(c, p);
      return { x: px(q.x), y: pz(q.z) };
    }, unit);
    const ball = golfLocal(c, r.ball);
    if (r.ball.state !== "holed" && r.ball.state !== "swallowed") {
      ctx.fillStyle = "#fffde5";
      ctx.strokeStyle = "#152c24";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px(ball.x), pz(ball.z), 0.075 * unit, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (r.ball.state === "resting") {
        const path = golfAimPath(c, r.ball, this.angle).map((p) => golfLocal(c, p));
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1], b2 = path[i];
          for (const [width2, color] of [[7, "#183c32"], [3, i === 1 ? "#ffe19a" : "#58efd5"]]) {
            ctx.strokeStyle = color;
            ctx.lineWidth = width2;
            ctx.beginPath();
            ctx.moveTo(px(a.x), pz(a.z));
            ctx.lineTo(px(b2.x), pz(b2.z));
            ctx.stroke();
          }
        }
        const end = path.at(-1), before = path.at(-2), yaw = Math.atan2(pz(end.z) - pz(before.z), px(end.x) - px(before.x));
        ctx.fillStyle = path.length === 3 ? "#58efd5" : "#ffe19a";
        ctx.strokeStyle = "#183c32";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px(end.x), pz(end.z));
        for (const side of [-1, 1]) ctx.lineTo(px(end.x) - Math.cos(yaw) * 13 + Math.sin(yaw) * side * 6, pz(end.z) - Math.sin(yaw) * 13 - Math.cos(yaw) * side * 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        if (path.length === 3) {
          ctx.beginPath();
          ctx.arc(px(path[1].x), pz(path[1].z), 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }
  }
  certificate() {
    const r = officePutting.snapshot?.round;
    if (!r) return;
    const total = r.results.reduce((n, h) => n + h.strokes, 0), verdict = r.status === "lost" ? "Hole in None" : r.status !== "completed" ? "Partial scorecard" : r.results.some((h) => h.strokes === 1 && !h.assisted) ? "Certificate of Excessive Efficiency" : total <= 9 ? "Procedural Compliance" : "Comprehensive Stakeholder Consultation", lines2 = ["BUREAU OF MANDATORY PUTTING", verdict, "", ...r.results.map((h) => `Hole ${h.hole + 1}: ${h.strokes}${h.pickedUp ? " (cap)" : ""} strokes / par ${h.par}${h.assisted ? " \u2014 Office-assisted" : ""}${h.prepared ? " \u2014 Prepared surface" : ""}`), "Unfinished-hole strokes: " + (r.results.some((h) => h.hole === r.hole) ? 0 : r.strokes), "Status: " + r.status, r.practice ? "Practice round" : "Official recreation", r.startedAt];
    const url = URL.createObjectURL(new Blob([lines2.join("\n")], { type: "text/plain" })), a = document.createElement("a");
    a.href = url;
    a.download = "mandatory-putting-certificate.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
};

// web/office-walking.ts
var walkingCodes = /* @__PURE__ */ new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

// web/office-custodial-guide.ts
var distance6 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
var CustodialGuide = class {
  key = "";
  width = 0;
  height = 0;
  cell = 0.32;
  minX = 0;
  minZ = 0;
  cells = new Int8Array();
  latest;
  next = 0;
  roster = "";
  update(d, layout2, design, now, targets) {
    const pests = targets ?? d.pests.filter((p) => p.state === "chasing"), roster = d.id + ":" + pests.map((p) => (p.kind || "pest") + ":" + p.id).join(",");
    if (now < this.next && roster === this.roster) return this.latest;
    this.next = now + 250;
    this.roster = roster;
    if (!pests.length) return this.latest = void 0;
    const key5 = layoutToken(layout2) + "|" + (design ? designToken(design) : "");
    if (key5 !== this.key) {
      this.key = key5;
      const b = layout2.bounds;
      this.cell = Math.max(0.32, Math.sqrt((b.maxX - b.minX) * (b.maxZ - b.minZ) / 6e3));
      this.minX = b.minX;
      this.minZ = b.minZ;
      this.width = Math.ceil((b.maxX - b.minX) / this.cell);
      this.height = Math.ceil((b.maxZ - b.minZ) / this.cell);
      this.cells = new Int8Array(this.width * this.height);
    }
    const clear = (p) => floorClear(p, custodialPolicy.radius, layout2, design);
    const segment = (a, b) => {
      const n = Math.ceil(distance6(a, b) / 0.14);
      for (let i = 0; i <= n; i++) if (!clear({ x: a.x + (b.x - a.x) * i / Math.max(1, n), z: a.z + (b.z - a.z) * i / Math.max(1, n) })) return false;
      return true;
    };
    const point = (index) => ({ x: this.minX + (index % this.width + 0.5) * this.cell, z: this.minZ + (Math.floor(index / this.width) + 0.5) * this.cell });
    const walkable = (index) => {
      if (!this.cells[index]) this.cells[index] = clear(point(index)) ? 1 : -1;
      return this.cells[index] === 1;
    };
    const neighbors = (p) => {
      const x = Math.floor((p.x - this.minX) / this.cell), z = Math.floor((p.z - this.minZ) / this.cell), found = [];
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const nx = x + dx, nz = z + dz, index = nz * this.width + nx;
        if (nx >= 0 && nx < this.width && nz >= 0 && nz < this.height && walkable(index) && segment(p, point(index))) found.push(index);
      }
      return found.sort((a, b) => distance6(p, point(a)) - distance6(p, point(b)));
    };
    let parents, steps;
    const search = () => {
      parents = new Int32Array(this.cells.length);
      parents.fill(-1);
      steps = new Int32Array(this.cells.length);
      steps.fill(-1);
      const queue = new Int32Array(this.cells.length), start = neighbors(d.pose)[0];
      if (start === void 0) return;
      let head = 0, tail = 0;
      queue[tail++] = start;
      parents[start] = start;
      steps[start] = 0;
      while (head < tail) {
        const at = queue[head++], x = at % this.width, z = Math.floor(at / this.width);
        for (const [dx, dz] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nx = x + dx, nz = z + dz, n = nz * this.width + nx;
          if (nx < 0 || nx >= this.width || nz < 0 || nz >= this.height || steps[n] >= 0 || !walkable(n)) continue;
          parents[n] = at;
          steps[n] = steps[at] + 1;
          queue[tail++] = n;
        }
      }
    };
    const candidates = [];
    for (const pest of pests) {
      if (segment(d.pose, pest)) {
        candidates.push({ id: pest.id, species: pest.species, kind: pest.kind, name: pest.name, distance: distance6(d.pose, pest), target: pest, waypoint: pest });
        continue;
      }
      if (!parents) search();
      const ends = neighbors(pest).filter((n) => steps[n] >= 0).sort((a, b) => steps[a] - steps[b]);
      let end = ends[0];
      if (end === void 0) continue;
      const path = [{ x: pest.x, z: pest.z }];
      while (parents[end] !== end) {
        path.push(point(end));
        end = parents[end];
      }
      path.push(point(end));
      path.reverse();
      let total = 0, prior = d.pose;
      for (const p of path) {
        total += distance6(prior, p);
        prior = p;
      }
      let waypoint = path[0];
      for (const p of path) {
        if (!segment(d.pose, p)) break;
        waypoint = p;
      }
      candidates.push({ id: pest.id, species: pest.species, kind: pest.kind, name: pest.name, distance: total, target: pest, waypoint });
    }
    candidates.sort((a, b) => a.distance - b.distance);
    const closest = candidates[0], previous = candidates.find((p) => p.id === this.latest?.id);
    return this.latest = closest && previous && previous.distance <= closest.distance * 1.12 ? previous : closest;
  }
};

// web/office-custodial-view.ts
var CustodialDesk = class {
  constructor(openDriving) {
    this.openDriving = openDriving;
    for (const target of document.querySelectorAll(".demo-activity-controls")) {
      const button2 = node("button"), label = node("span");
      button2.type = "button";
      button2.className = "demo-activity-button custodial-drive";
      button2.disabled = true;
      button2.id = this.buttons.length ? "office-drive-roomba" : "drive-roomba";
      playbackIcon(button2, "roomba", "Drive Roomba");
      label.className = "custodial-reward-status workspace-sr";
      label.id = button2.id + "-status";
      button2.setAttribute("aria-describedby", label.id);
      button2.addEventListener("click", () => void this.start());
      target.append(button2, label);
      this.buttons.push(button2);
      this.labels.push(label);
    }
    this.hud.className = "custodial-hud";
    this.hud.id = "custodial-controls";
    this.hud.hidden = true;
    this.hud.setAttribute("aria-label", "Roomba driving controls");
    const end = node("button", "End drive");
    end.type = "button";
    end.id = "custodial-end";
    end.addEventListener("click", () => officeCustodial.end());
    this.overhead.type = "button";
    this.overhead.setAttribute("aria-pressed", "false");
    this.overhead.addEventListener("click", () => {
      this.mapMode = !this.mapMode;
      this.overhead.setAttribute("aria-pressed", String(this.mapMode));
      this.render();
    });
    const bar = node("div");
    bar.className = "custodial-toolbar";
    this.targetButton.type = "button";
    this.targetButton.id = "custodial-target";
    this.targetButton.textContent = "\u25CE";
    this.targetButton.setAttribute("aria-label", "Change guide target: pests, messes or passenger");
    this.targetButton.addEventListener("click", () => officeFeline.cycleTarget());
    this.polishButton.type = "button";
    this.polishButton.id = "custodial-polish";
    this.polishButton.className = "custodial-polish";
    this.polishButton.setAttribute("aria-label", "Polish floor (B)");
    this.polishButton.title = "Polish floor (B) \xB7 Polish a path. Putts roll farther.";
    this.polishButton.innerHTML = '<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="15" cy="23" rx="11" ry="5"/><path d="M4 23v3c0 6 22 6 22 0v-3M15 18V7m-5 0h10m5-5 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/></svg>';
    this.polishButton.addEventListener("click", () => officeCustodial.polish());
    bar.append(this.title, this.status, this.polishButton, this.targetButton, this.overhead, end);
    this.announcement.className = "custodial-announcement";
    this.announcement.setAttribute("role", "status");
    const help = node("p", "WASD / arrows: drive \xB7 B: polish \xB7 Escape: end");
    help.className = "custodial-help";
    help.id = "custodial-help";
    this.passenger.id = "custodial-passenger";
    this.passenger.hidden = true;
    this.passenger.setAttribute("role", "img");
    this.passenger.setAttribute("aria-label", "Cat riding the Roomba");
    this.passenger.title = "Executive passenger aboard";
    this.title.after(this.passenger);
    const pad = node("div");
    pad.className = "custodial-pad";
    pad.setAttribute("aria-label", "Hold a direction to drive");
    for (const [label, symbol, forward, turn] of [["Turn left", "\u21B6", 0, -1], ["Forward", "\u2191", 1, 0], ["Reverse", "\u2193", -1, 0], ["Turn right", "\u21B7", 0, 1]]) {
      const b = node("button", symbol);
      b.type = "button";
      b.setAttribute("aria-label", label);
      b.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        b.setPointerCapture(e.pointerId);
        this.touch = { forward, turn };
        this.send();
      });
      for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(event, () => {
        this.touch = { forward: 0, turn: 0 };
        this.send();
      });
      b.addEventListener("keydown", (e) => {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.touch = { forward, turn };
        }
      });
      b.addEventListener("keyup", () => {
        this.touch = { forward: 0, turn: 0 };
      });
      pad.append(b);
    }
    this.map.width = 720;
    this.map.height = 360;
    this.map.tabIndex = 0;
    this.map.setAttribute("aria-label", "Overhead driving map. Use WASD or arrow keys to sweep up the visible pest.");
    this.map.className = "custodial-map";
    this.hologram.className = "custodial-guide";
    this.hologram.id = "custodial-guide";
    this.hologram.hidden = true;
    this.hologram.setAttribute("role", "img");
    this.hologram.innerHTML = '<svg class="custodial-guide-arrow" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><g transform="translate(50 50)"><path/></g></svg>';
    this.guideArrow = this.hologram.querySelector("g");
    this.guideShape = this.hologram.querySelector("path");
    const caption = node("div");
    caption.append(this.guideIcon, this.guideName);
    this.hologram.append(caption, this.guideDistance);
    this.hud.append(bar, this.announcement, help, this.map, this.hologram, pad);
    document.getElementById("office-stage").append(this.hud);
    document.addEventListener("keydown", (e) => {
      if (!this.eligible() || !this.ownsFocus() || e.ctrlKey || e.metaKey) return;
      if (e.code === "KeyB" && !e.repeat) {
        e.preventDefault();
        e.stopImmediatePropagation();
        officeCustodial.polish();
        return;
      }
      if (e.code === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        officeCustodial.end();
        return;
      }
      if (walkingCodes.has(e.code)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.keys.add(e.code);
        this.send();
      }
    }, true);
    document.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
      this.send();
    });
    const clear = () => {
      this.keys.clear();
      this.touch = { forward: 0, turn: 0 };
      officeCustodial.steer(0, 0, false);
    };
    for (const event of ["visibilitychange", "site-page-change", "demo-desk-change", "score-dialog-change"]) document.addEventListener(event, clear);
    addEventListener("blur", clear);
    document.addEventListener("focusin", () => {
      if (!this.ownsFocus()) clear();
    });
    for (const event of ["site-page-change", "demo-desk-change", "demo-watch-layout", "office-fullscreen-change"]) document.addEventListener(event, () => this.render());
    const timer = setInterval(() => {
      this.send();
      if (officeCustodial.driving) this.renderMap();
    }, 100);
    addEventListener("pagehide", (e) => {
      clear();
      if (!e.persisted) clearInterval(timer);
    });
    officeFeline.subscribe(() => this.render());
    officeCustodial.subscribe(() => this.render());
    this.render();
  }
  openDriving;
  buttons = [];
  labels = [];
  keys = /* @__PURE__ */ new Set();
  touch = { forward: 0, turn: 0 };
  guide = new CustodialGuide();
  guidance;
  hologram = node("div");
  guideArrow;
  guideShape;
  guideName = node("span");
  guideDistance = node("strong");
  guideIcon = node("span");
  guideSpecies = "";
  polishButton = node("button");
  targetButton = node("button");
  felineEvent = -1;
  hud = node("section");
  title = node("strong");
  status = node("span");
  announcement = node("p");
  map = node("canvas");
  overhead = node("button", "\u2316 Overhead");
  mapMode = false;
  lastEvent = -1;
  driveId = 0;
  pending = false;
  passenger = node("span", "\u{1F408}");
  surface() {
    return document.body.dataset.desk === "observe" ? "supervision" : "office";
  }
  canvas() {
    return document.getElementById(this.surface() + "-canvas");
  }
  onDrivingDesk() {
    return document.body.dataset.sitePage === "demo" && ["observe", "facilities"].includes(document.body.dataset.desk || "");
  }
  ownsFocus() {
    const e = document.activeElement;
    return e === this.canvas() || !!e && this.hud.contains(e);
  }
  eligible() {
    return officeCustodial.driving && !document.hidden && document.hasFocus() && this.onDrivingDesk() && !document.querySelector("dialog[open]:not(#office-fullscreen):not(#office-modal)");
  }
  send() {
    if (!officeCustodial.driving) return;
    const active = this.eligible() && this.ownsFocus(), on = (a, b) => Number(this.keys.has(a) || this.keys.has(b));
    if (!active) {
      this.keys.clear();
      this.touch = { forward: 0, turn: 0 };
    }
    officeCustodial.steer(this.touch.forward || on("KeyW", "ArrowUp") - on("KeyS", "ArrowDown"), this.touch.turn || on("KeyD", "ArrowRight") - on("KeyA", "ArrowLeft"), active);
  }
  async start() {
    if (this.pending) return;
    this.pending = true;
    this.render();
    try {
      await this.openDriving();
      officeCustodial.start();
    } finally {
      this.pending = false;
      this.render();
    }
  }
  render() {
    const s = officeCustodial.snapshot;
    if (!s) return;
    const d = s.drive, own = officeCustodial.driving, visible3 = own && this.onDrivingDesk();
    if (this.onDrivingDesk()) {
      const stage = document.getElementById(this.surface() + "-stage");
      if (this.hud.parentElement !== stage) stage.append(this.hud);
    }
    for (const surface of ["office", "supervision"]) {
      const driving = visible3 && surface === this.surface();
      document.getElementById(surface + "-camera-help").hidden = driving;
      document.getElementById(surface + "-canvas").setAttribute("aria-describedby", driving ? "custodial-help" : surface + "-camera-help");
    }
    for (const b of this.buttons) {
      b.disabled = this.pending || !s.unlocked || !!d || s.cooldownMs > 0 || !!liveOffice.snapshot?.paused;
      b.dataset.ready = String(!b.disabled);
      const caption = this.pending ? "Opening office\u2026" : !s.unlocked ? "Roomba locked \u2014 catch a stamp thief" : d ? "Roomba driving" : s.cooldownMs > 0 ? "Roomba ready in " + Math.ceil(s.cooldownMs / 1e3) + "s" : liveOffice.snapshot?.paused ? "Resume the run to drive Roomba" : "Drive Roomba \u2014 earned run ready";
      playbackIcon(b, b.disabled ? "roomba" : "roomba-ready", caption);
    }
    for (const l of this.labels) l.textContent = !s.unlocked ? "Catch a stamp thief to unlock" : d ? own ? "You are at the wheel" : "Another view is driving" : s.bankMs ? "Next cooldown: " + Math.ceil(s.bankMs / 1e3) + "s" : "";
    const ended = this.driveId > 0 && !own, restoreFocus = ended && !!document.activeElement && this.hud.contains(document.activeElement);
    this.hud.hidden = !visible3;
    if (!d || !own) {
      this.driveId = 0;
      this.keys.clear();
      if (restoreFocus && this.onDrivingDesk()) (this.canvas().checkVisibility() ? this.canvas() : document.getElementById(this.surface() === "supervision" ? "watch-view" : "office-drive-roomba"))?.focus({ preventScroll: true });
      return;
    }
    this.polishButton.setAttribute("aria-pressed", String(!!d.polishing));
    this.polishButton.dataset.sliding = String(!!d.sliding);
    this.polishButton.title = (d.polishing ? "Polish on" : "Polish off") + (d.sliding ? " \xB7 Sliding" : "") + " (B)";
    this.title.textContent = "Roomba";
    const practice = !d.run || liveOffice.snapshot && liveOffice.snapshot.status !== "running";
    this.status.textContent = Math.ceil((6e4 - d.elapsed) / 1e3) + "s \xB7 " + d.captures + " caught \xB7 " + d.pests.filter((p) => p.state === "chasing").length + " loose" + (practice ? " \xB7 Practice" : " \xB7 " + d.points + " pts");
    const feline = officeFeline.snapshot;
    this.passenger.hidden = feline?.cat?.ride?.drive !== d.id;
    this.hud.dataset.passenger = String(!this.passenger.hidden);
    this.hud.dataset.catSwipe = String(!!feline?.cat?.ride?.grab);
    this.targetButton.textContent = feline?.targetMode === "passenger" ? "\u2600" : feline?.targetMode === "mess" ? "\u2672" : "\u25CE";
    this.targetButton.title = "Guide: " + (feline?.targetMode || "pest") + " \xB7 click to change";
    if (feline && feline.eventSerial !== this.felineEvent) {
      this.felineEvent = feline.eventSerial;
      this.announcement.textContent = feline.notice;
    }
    if (s.event !== this.lastEvent) {
      this.lastEvent = s.event;
      this.announcement.textContent = s.notice;
    }
    const fallback = ["directory", "evidence"].includes(this.canvas().dataset.renderer || "");
    this.map.hidden = !this.mapMode && !fallback;
    if (this.driveId !== d.id && visible3) {
      this.driveId = d.id;
      (fallback ? this.map : this.canvas()).focus({ preventScroll: true });
    }
    this.hud.dataset.phase = d.phase;
    this.hud.dataset.captures = String(d.captures);
    this.renderGuide();
    this.renderMap();
  }
  renderGuide() {
    const d = officeCustodial.snapshot?.drive;
    if (!d) return;
    const g = this.guidance = this.guide.update(d, officeEstate.current, officeDesign.approved, performance.now(), felineGuideTargets(d));
    this.hologram.hidden = !g;
    if (!g) return;
    const angle2 = Math.atan2(g.waypoint.x - d.pose.x, g.waypoint.z - d.pose.z) - d.pose.yaw, near = 1 - Math.min(1, g.distance / 7), length2 = 37 - near * 12, width2 = 10 + near * 12;
    this.guideArrow.setAttribute("transform", `translate(50 50) rotate(${angle2 * 180 / Math.PI})`);
    this.guideShape.setAttribute("d", `M0 ${-length2} L${width2} ${length2 * 0.35} L0 ${length2 * 0.12} L${-width2} ${length2 * 0.35} Z`);
    const species = pestCatalog.find((p) => p.id === g.species), name = g.name || species?.name || "Target", identity = (g.species || g.kind || "") + ":" + name;
    if (this.guideSpecies !== identity) {
      this.guideSpecies = identity;
      this.guideName.textContent = name;
      this.guideIcon.innerHTML = g.species ? '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">' + pestBadgeArt(g.species) + "</svg>" : g.kind === "passenger" ? "\u2600" : "\u2672";
    }
    this.guideDistance.textContent = g.distance.toFixed(1) + " m";
    this.hologram.dataset.pest = String(g.id);
    this.hologram.dataset.distance = g.distance.toFixed(1);
    this.hologram.setAttribute("aria-label", name + ", " + g.distance.toFixed(1) + " metres along the available floor route.");
  }
  renderMap() {
    if (this.map.hidden) return;
    const s = officeCustodial.snapshot, d = s?.drive;
    if (!d) return;
    const ctx = this.map.getContext("2d");
    if (!ctx) return;
    const scale = 55, px = (x) => 360 + (x - d.pose.x) * scale, pz = (z) => 180 + (z - d.pose.z) * scale;
    ctx.fillStyle = "#f3e8cc";
    ctx.fillRect(0, 0, 720, 360);
    ctx.strokeStyle = "#40534e";
    ctx.lineWidth = 5;
    for (const room of officeEstate.current.placements) {
      ctx.save();
      ctx.translate(px(room.position.x), pz(room.position.z));
      ctx.rotate(-room.yaw);
      ctx.beginPath();
      ctx.moveTo(-3.14 * scale, -2.8 * scale);
      ctx.lineTo(-3.14 * scale, 2.75 * scale);
      ctx.lineTo(-0.65 * scale, 2.75 * scale);
      ctx.moveTo(0.65 * scale, 2.75 * scale);
      ctx.lineTo(3.14 * scale, 2.75 * scale);
      if (room.partition !== "classic") ctx.lineTo(3.14 * scale, -2.8 * scale);
      ctx.stroke();
      ctx.fillStyle = "#6f625033";
      ctx.fillRect(-0.874 * scale, -0.525 * scale, 1.748 * scale, 1.05 * scale);
      ctx.fillStyle = "#40534e";
      ctx.font = "12px sans-serif";
      ctx.fillText(room.room, -2.8 * scale, -2.4 * scale);
      ctx.restore();
    }
    drawTractionMap(ctx, (p) => ({ x: px(p.x), y: pz(p.z) }), scale);
    for (const room of officeEstate.current.placements) {
      ctx.save();
      ctx.translate(px(room.position.x), pz(room.position.z));
      ctx.rotate(-room.yaw);
      ctx.fillStyle = "#796650";
      for (const solid of officeGolfSolids(room.room, room.partition, officeDesign.approved)) {
        if (solid.name === "skirting") continue;
        ctx.save();
        ctx.translate(solid.x * scale, solid.z * scale);
        if (solid.kind === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, solid.radius * scale, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.rotate(-solid.yaw);
          ctx.fillRect(-solid.width * scale / 2, -solid.depth * scale / 2, solid.width * scale, solid.depth * scale);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    const bounds = officeEstate.current.bounds;
    ctx.strokeStyle = "#213d37";
    ctx.lineWidth = 3;
    ctx.strokeRect(px(bounds.minX), pz(bounds.minZ), (bounds.maxX - bounds.minX) * scale, (bounds.maxZ - bounds.minZ) * scale);
    for (const p of d.pests) if (p.state === "chasing") {
      const type = pestCatalog.find((t) => t.id === p.species);
      ctx.fillStyle = type.color;
      ctx.beginPath();
      ctx.arc(px(p.x), pz(p.z), 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#182d28";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(type.name, px(p.x) + 12, pz(p.z));
    }
    if (this.guidance) {
      const g = this.guidance;
      ctx.save();
      ctx.strokeStyle = "#087d72";
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.moveTo(360, 180);
      ctx.lineTo(px(g.waypoint.x), pz(g.waypoint.z));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(px(g.target.x), pz(g.target.z), 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const scrap of d.scraps) if (!scrap.cleaned) {
      ctx.fillStyle = "#b29b68";
      ctx.fillRect(px(scrap.x) - 3, pz(scrap.z) - 2, 6, 4);
    }
    const golf = officePutting.snapshot?.round;
    if (golf && ["active", "suspended"].includes(golf.status) && ["resting", "rolling"].includes(golf.ball.state)) {
      ctx.fillStyle = "#fffde5";
      ctx.strokeStyle = "#243a30";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px(golf.ball.x), pz(golf.ball.z), 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#243a30";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("Golf ball", px(golf.ball.x) + 9, pz(golf.ball.z) - 5);
    }
    ctx.save();
    ctx.translate(360, 180);
    ctx.rotate(-d.pose.yaw);
    ctx.fillStyle = "#e7e7de";
    ctx.strokeStyle = "#213d37";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#2a7957";
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.lineTo(-7, 10);
    ctx.lineTo(7, 10);
    ctx.fill();
    ctx.restore();
    drawFelineMap(ctx, (p) => ({ x: px(p.x), y: pz(p.z) }), scale);
  }
};

// web/sound-office-model.ts
function productionSound(step) {
  if (step.event.kind.endsWith("REJECTED")) return "rejection-stamp";
  if (step.event.kind === "PREMISES_DISCOVERY") return "premises-tenant-found";
  if (step.event.kind.startsWith("HR_")) return step.event.office.includes("Independent Audit") ? "personnel-hired" : "approval-stamp";
  const sounds = { paper: "file-arrives", wire: "file-arrives", recruit: "approval-stamp", boundary: "committee-vote", classify: "committee-vote", allocate: "file-arrives", survey: "premises-survey", evict: "premises-eviction", lease: "premises-lease", release: "audit-filed", requisition: "glyph-requisition", deliver: "glyph-delivery", glyph: "glyph-accepted", assemble: "glyph-assembled", fragment: "glyph-accepted", notarize: "notary-seal", print: "printer-line", audit: "audit-filed", queue: "file-arrives", commit: "approval-stamp", cleanup: "audit-filed", succession: "committee-vote", memory: "runtime-cache-hit" };
  return sounds[step.action];
}
function flightSounds(previous, current) {
  if (!previous || previous.id !== current.id) return ["flight-paper-fold"];
  const result = [];
  if (current.phase !== previous.phase) {
    if (current.phase === "cruise") result.push("flight-launch");
  }
  if (current.fans.some((value, i) => value !== previous.fans[i])) result.push("flight-fan-turn");
  if (current.destination !== previous.destination) result.push("flight-rerouted");
  if (current.passed > previous.passed && current.applied.slice(previous.passed, current.passed).some(Boolean)) result.push("flight-gust");
  return result;
}
function heistSounds(previous, current) {
  if (!previous || previous.id !== current.id) return ["heist-stamp-snatch"];
  const result = [];
  if (!current.returning && current.holder !== previous.holder) result.push("heist-stamp-handoff");
  if (current.footprints && !previous.footprints) result.push("heist-trail-revealed");
  if (current.alibis.length > previous.alibis.length) result.push("heist-wrong-suspect");
  if (current.resolution !== previous.resolution) {
    if (current.resolution === "biscuit") result.push("heist-biscuit-offered");
    if (current.resolution === "intercepted") result.push("heist-caught");
    if (current.resolution === "automatic") result.push("heist-escaped");
  }
  return result;
}
function raceSounds(previous, current) {
  if (!previous || previous.id !== current.id) return ["race-grid-assembly"];
  const result = [];
  if (current.phase === "countdown" && (previous.phase !== "countdown" || Math.floor((current.elapsed - 3e3) / 650) !== Math.floor((previous.elapsed - 3e3) / 650))) result.push("race-countdown-tick");
  if (current.phase === "racing" && previous.phase !== "racing") result.push("race-start");
  if (current.phase === "podium" && previous.phase !== "podium") result.push("race-golden-caster");
  if (current.route !== previous.route || current.supported !== previous.supported || current.handoff !== previous.handoff) result.push("race-route-selected");
  for (const racer2 of current.racers) {
    const before = previous.racers[racer2.index];
    if (racer2.signature && !before.signature) result.push("race-corner-squeak");
    if (racer2.handoffs > before.handoffs) result.push(racer2.index === current.supported && current.handoff === "rolling" && racer2.handoffs === 2 ? "race-handoff-rolling" : "race-handoff-stamp");
    if (racer2.finished && !before.finished) result.push("race-finish");
  }
  return [...new Set(result)];
}
var propSounds = {
  "ticket-machine": "prop-ticket-dispenser",
  "suggestion-shredder": "prop-suggestion-shredder",
  "orientation-chair": "prop-chair-squeak",
  "approved-forklift": "prop-forklift-beep",
  "supplier-phone": "prop-phone-ring",
  "capitalization-court": "prop-gavel-tap",
  "reuse-court": "prop-gavel-tap",
  "forgotten-shelf": "prop-drawer-open",
  "expiry-clock": "prop-clock-wind",
  "celebration-budget": "prop-confetti-pop",
  "strategy-whiteboard": "prop-whiteboard-scribble",
  "rubber-stamp": "approval-stamp",
  "serious-printer": "printer-line",
  "paper-airport": "flight-paper-fold"
};

// web/sound-office.ts
function installOfficeSounds() {
  let flight = officeFlight.snapshot, heist = officeHeist.snapshot, race = officeRace.snapshot, relocationPhase2 = "", sequence = 0;
  const emit4 = (ids, scope2) => {
    if (liveOffice.synchronizing) return;
    for (const id of ids) soundCue(id, `${scope2}:${++sequence}`, scope2);
  };
  const flightUpdate = () => {
    const next = officeFlight.snapshot;
    if (next) {
      if (!flight || flight.id !== next.id) demoSound().preloadGroup("aviation");
      emit4(flightSounds(flight, next), "flight");
    } else if (flight) {
      const record2 = officeFlight.records.at(-1);
      if (record2 && ["landed", "redirected", "expedited"].includes(record2.resolution)) {
        finishSoundScope("flight");
        emit4(["flight-land"], "office-completion");
      } else stopSoundScope("flight");
    }
    flight = next;
    soundLoop(next && !officeEstate.moving ? next.phase === "cruise" ? "flight-glide-loop" : next.phase === "holding" ? "flight-holding-loop" : void 0 : void 0, "flight");
  };
  const heistUpdate = () => {
    const next = officeHeist.snapshot;
    if (next) {
      if (!heist || heist.id !== next.id) demoSound().preloadGroup("heists");
      emit4(heistSounds(heist, next), "heist");
    } else if (heist) {
      const record2 = officeHeist.records.at(-1);
      if (record2 && ["biscuit", "intercepted", "automatic"].includes(record2.resolution)) {
        finishSoundScope("heist");
        emit4(["heist-stamp-returned"], "office-completion");
      } else stopSoundScope("heist");
    }
    heist = next;
    soundLoop(next && !next.returning && !officeEstate.moving ? "heist-sneak-loop" : void 0, "heist");
  };
  const raceUpdate = () => {
    const next = officeRace.snapshot;
    if (next) {
      if (!race || race.id !== next.id) demoSound().preloadGroup("racing");
      emit4(raceSounds(race, next), "race");
    } else if (race) {
      if (officeRace.records.at(-1)?.resolution === "finished") finishSoundScope("race");
      else stopSoundScope("race");
    }
    race = next;
    soundLoop(next?.phase === "racing" && !officeEstate.moving ? "race-casters-loop" : void 0, "race");
  };
  const remove = [officeFlight.subscribe(flightUpdate), officeHeist.subscribe(heistUpdate), officeRace.subscribe(raceUpdate), officeEstate.subscribe((event) => {
    if (event.kind === "staged") {
      demoSound().preloadGroup("facilities");
      emit4(["relocation-announced"], "relocation");
      relocationPhase2 = "";
    }
    if (event.kind === "progress" && relocationPhase2 !== event.relocation.phase) {
      relocationPhase2 = event.relocation.phase;
      emit4([{ packing: "relocation-box-tape", moving: "relocation-furniture-slide", unpacking: "relocation-unpack", returning: "relocation-wall-click" }[relocationPhase2]], "relocation");
    }
    if (event.kind === "committed") {
      finishSoundScope("relocation");
      emit4(["relocation-complete"], "relocation");
    } else if (event.kind === "cancelled") stopSoundScope("relocation");
    if (event.kind !== "progress") {
      flightUpdate();
      heistUpdate();
      raceUpdate();
    }
  })];
  addEventListener("pagehide", (event) => {
    if (!event.persisted) for (const unsubscribe of remove) unsubscribe();
  });
}

// web/sound-custodial.ts
function installCustodialSounds() {
  let previous = officeCustodial.snapshot?.drive, duckUntil = 0, lastTurn = 0;
  const pestScopes = /* @__PURE__ */ new Set();
  const emit4 = (id, key5) => {
    if (!liveOffice.synchronizing) soundCue(id, key5, "custodial-effects");
  };
  const off = officeCustodial.subscribe(() => {
    const next = officeCustodial.snapshot?.drive, now = performance.now();
    if (next) {
      const same = previous?.id === next.id, key5 = "custodial:" + next.id;
      if (!same) {
        for (const scope2 of pestScopes) demoSound().stopScope(scope2);
        pestScopes.clear();
        demoSound().preloadGroup("custodial");
        emit4("robot-start", key5 + ":start");
      }
      if (next.phase === "parking" && previous?.phase === "driving") emit4("robot-wind-down", key5 + ":wind-down");
      if (next.bump && next.bump !== previous?.bump) emit4("robot-bumper", key5 + ":bump:" + next.bump);
      if (same && Math.abs(next.pose.yaw - previous.pose.yaw) > 0.05 && now - lastTurn > 1500) {
        lastTurn = now;
        emit4("robot-turn", key5 + ":turn:" + Math.floor(now));
      }
      for (const scrap of next.scraps) if (scrap.cleaned && !previous?.scraps.find((s) => s.id === scrap.id)?.cleaned) emit4("robot-debris-pickup", key5 + ":scrap:" + scrap.id);
      for (const p of next.pests) {
        const before = same ? previous?.pests.find((v) => v.id === p.id) : void 0;
        if (!before) {
          emit4(`pest-${p.species}-spawn`, key5 + ":spawn:" + p.id);
          duckUntil = now + 650;
        }
        if (p.state === "captured" && before?.state !== "captured") {
          emit4(`pest-${p.species}-capture`, key5 + ":capture:" + p.id);
          duckUntil = now + 650;
        }
      }
      const movingPests = next.pests.filter((p) => p.state === "chasing" && p.moving), activeScopes = new Set(movingPests.map((p) => "custodial-pest:" + p.id));
      for (const scope2 of pestScopes) if (!activeScopes.has(scope2)) {
        demoSound().stopScope(scope2);
        pestScopes.delete(scope2);
      }
      soundLoop(next.phase === "driving" ? next.moving ? next.polishing ? "traction-polisher-loop" : next.carpet ? "robot-carpet-loop" : "robot-hardfloor-loop" : "robot-idle-loop" : void 0, "custodial-motor");
      for (const pest of movingPests) {
        const scope2 = "custodial-pest:" + pest.id;
        pestScopes.add(scope2);
        soundLoop(`pest-${pest.species}-move-loop`, scope2);
        const dx = pest.x - next.pose.x, dz = pest.z - next.pose.z, side = dx * Math.cos(next.pose.yaw) - dz * Math.sin(next.pose.yaw);
        demoSound().mixScope(scope2, Math.min(0.65, 1.2 / Math.max(1, Math.hypot(dx, dz))), side / 3);
      }
      demoSound().mixScope("custodial-motor", now < duckUntil ? 0.22 : 1);
    } else {
      soundLoop(void 0, "custodial-motor");
      for (const scope2 of pestScopes) demoSound().stopScope(scope2);
      pestScopes.clear();
      if (previous) emit4(previous.phase === "parking" ? "robot-dock" : "robot-stop", "custodial:" + previous.id + ":stop");
    }
    previous = next;
  });
  addEventListener("pagehide", (event) => {
    if (!event.persisted) off();
  });
}

// web/sound-controls.ts
function installControlSounds() {
  document.addEventListener("leaderboard-sound", (event) => {
    const detail = event.detail;
    soundCue(detail.kind === "qualified" ? "leaderboard-qualified" : "leaderboard-submitted", detail.run + ":leaderboard:" + detail.kind, "recognition");
  });
}

// web/sound-recognition.ts
var SoundRecognition = class {
  constructor(score2) {
    this.score = score2;
    this.badges = new Set(Object.keys(score2.snapshot().cabinet));
    const release = score2.subscribe(() => {
      const state = score2.snapshot(), run = state.current;
      if (!run) return;
      if (this.run !== run.id) {
        this.run = run.id;
        this.through.clear();
        this.boost = 1;
      }
      for (const badge of Object.keys(state.cabinet)) if (!this.badges.has(badge)) {
        this.badges.add(badge);
        soundCue("badge-unlocked", run.id + ":badge:" + badge, "recognition");
      }
      const boost = run.status === "active" ? cycleAuthority(BigInt(run.verification.through) + 1n).factor : 1;
      if (boost !== this.boost) {
        soundCue(boost > 1 ? "score-boost-start" : "score-boost-end", run.id + ":boost:" + run.verification.through, "recognition");
        this.boost = boost;
      }
    });
    const discoveries = discoveryStore().subscribe((change) => {
      if (change.departed.length) soundCue("companion-departure", void 0, "companions");
    });
    addEventListener("pagehide", (event) => {
      if (!event.persisted) {
        release();
        discoveries();
      }
    });
  }
  score;
  known = new Set(discoveryStore().snapshot().map((d) => d.companion.id));
  run = "";
  through = /* @__PURE__ */ new Map();
  badges = /* @__PURE__ */ new Set();
  boost = 1;
  remember(discovery) {
    const ordinal = BigInt(discovery.assignment.ordinal), last = this.through.get(discovery.strategy) || 0n;
    if (ordinal <= last) return;
    this.through.set(discovery.strategy, ordinal);
    const id = discovery.companion.id, newFind = !this.known.has(id);
    this.known.add(id);
    const rarity = { Common: "companion-common", Uncommon: "companion-uncommon", Rare: "companion-rare", Legendary: "companion-legendary", Mythic: "companion-mythic" };
    soundCue(newFind && ["Common", "Uncommon"].includes(discovery.companion.rarity) ? "companion-new-discovery" : rarity[discovery.companion.rarity], this.run + ":companion:" + discovery.strategy + ":" + ordinal, "companions");
  }
  points(event) {
    if (event.kind === "reset" || event.points === 0n) return;
    const cue = { earned: "points-banked", pending: "points-pending", banked: "points-banked", stolen: "points-stolen", recovered: "points-recovered", penalty: "points-stolen" };
    soundCue(cue[event.kind], event.runId + ":points:" + event.id, "recognition");
  }
};

// web/live-office-discoveries.ts
function presentLiveDiscoveries(state, storage2, store, key5, changedRun) {
  store.remember(state.settled);
  if (state.run) storage2.setItem(key5, encodeDiscoveries(state.provisional));
  else storage2.removeItem(key5);
  store.reconcile(changedRun);
}

// web/office-model.ts
var roomForEvent = (e) => {
  const k = e.kind;
  if (k.startsWith("HR_")) return "personnel";
  if (k.startsWith("PREMISES_")) return "premises";
  if (["REQUISITION", "DELIVERY", "GLYPH_ACCEPTED", "GLYPH_ASSEMBLED"].includes(k)) return "procurement";
  if (k === "NOTARY" || k === "EXTENDED_NOTARY") return "notary";
  if (k.startsWith("CACHE_") || k.startsWith("PRECEDENT_")) return "memory";
  if (["PUBLICATION", "AUDIT_APPEND", "QUEUE_ENQUEUED", "TRANSACTION_COMMIT"].includes(k)) return "publication";
  if (["ASSEMBLY", "CLASSIFICATION", "EXTENDED_CLASSIFICATION", "TRANSACTION_BEGIN", "NUMERAL", "SUCCESSION", "EXTENDED_SUCCESSION"].includes(k)) return "reception";
  return void 0;
};
function routeFor(file) {
  if (!file) return [];
  if (file.cache === "HIT") return [{ room: "memory", label: "Institutional memory returned prior text", source: "receipt", finding: "The response reported a cache hit. Fresh recruitment, procurement and printing are not inferred." }, { room: "publication", label: "Retained result disclosed", source: "disclosed", finding: "The retained text " + file.text + " was disclosed in the demo." }];
  const route = [];
  for (const e of file.events) {
    const room = roomForEvent(e);
    if (room && route.at(-1)?.room !== room) route.push({ room, label: e.office, source: "recorded", finding: e.finding });
  }
  const capped = route.slice(0, 23);
  if (capped.at(-1)?.room !== "publication") capped.push({ room: "publication", label: "Observed output disclosed", source: "disclosed", finding: "The demo disclosed " + file.text + ". " + (file.recorded ? "The route summarizes the supplied records." : "No complete production dossier accompanied this result.") });
  return capped;
}
var OfficeArchive = class {
  mandate = "15";
  mode = "mandate";
  latest;
  files = /* @__PURE__ */ new Map();
  companions = /* @__PURE__ */ new Map();
  globals = [];
  selected = "latest";
  omitted = 0;
  disclosed = 0;
  begin(mandate, mode = "mandate") {
    this.mandate = mandate;
    this.mode = mode;
    this.latest = void 0;
    this.files.clear();
    this.companions.clear();
    this.globals = [];
    this.selected = "latest";
    this.omitted = 0;
    this.disclosed = 0;
  }
  receive(events, omitted) {
    this.globals = events.filter((e) => e.ordinal === null).slice(0, 300);
    this.omitted = omitted;
  }
  disclose(folios) {
    for (const f of folios) {
      if (!this.files.has(f.ordinal)) this.disclosed++;
      this.latest = f.ordinal;
      this.files.set(f.ordinal, { mandate: this.mandate, ordinal: f.ordinal, text: f.text, events: f.events.slice(0, 300), cache: f.cache, recorded: f.recorded, omitted: Math.max(0, f.events.length - 300), globals: this.globals, sourceOmitted: this.omitted });
    }
    this.trim();
  }
  /** Replace a same-run catch-up window without discarding the reader's papers. */
  resynchronize(folios, finds) {
    const retained = [this.files.get("1"), this.selected === "latest" ? void 0 : this.current()].filter((file) => !!file);
    const companions2 = retained.map((file) => this.companions.get(file.ordinal)).filter((find) => !!find);
    this.files.clear();
    this.companions.clear();
    this.latest = void 0;
    this.disclosed = 0;
    this.disclose(folios);
    for (const file of retained) this.files.set(file.ordinal, file);
    for (const find of [...finds, ...companions2]) this.remember(find);
    this.trim();
  }
  trim() {
    while (this.files.size > 32) {
      const victim = [...this.files.keys()].find((k) => k !== "1" && k !== this.selected && k !== this.latest);
      if (!victim) break;
      this.files.delete(victim);
      this.companions.delete(victim);
    }
  }
  choose(ordinal, snapshot, companion) {
    if (ordinal === "latest") {
      this.selected = "latest";
      return;
    }
    if (!this.files.has(ordinal)) {
      if (!snapshot || snapshot.ordinal !== ordinal || snapshot.mandate !== this.mandate) return;
      this.files.set(ordinal, snapshot);
    }
    this.selected = ordinal;
    if (companion) this.remember(companion);
    this.trim();
  }
  inspect(f) {
    if (!this.files.has(f.ordinal)) this.files.set(f.ordinal, { mandate: this.mandate, ordinal: f.ordinal, text: f.text, events: f.events.slice(0, 300), cache: f.cache, recorded: f.recorded, omitted: Math.max(0, f.events.length - 300), globals: [], sourceOmitted: 0 });
    this.selected = f.ordinal;
    this.mode = "inspection";
    this.trim();
  }
  current() {
    return this.selected === "latest" ? this.files.get(this.latest || "") : this.files.get(this.selected);
  }
  remember(d) {
    if (d.mandate !== this.mandate || !this.files.has(d.assignment.ordinal)) return;
    this.companions.set(d.assignment.ordinal, d);
  }
  evidence(room) {
    const file = this.current();
    const actual = (file?.cache === "HIT" ? [] : file?.events || []).filter((e) => roomForEvent(e) === room);
    const global = (file?.globals || this.globals).filter((e) => roomForEvent(e) === room);
    return [...global, ...actual].slice(0, 60);
  }
};
function tourSeed(text2) {
  let h = 2166136261;
  for (let i = 0; i < text2.length; i++) h = Math.imul(h ^ text2.charCodeAt(i), 16777619);
  return h >>> 0;
}
function officeShare(scope2, mandate, room, prop2, authority = "factor-resonance-v1", action, estate2, decor) {
  if (estate2) parseLayoutToken(estate2);
  const url = new URL("demo/", scope2);
  url.search = new URLSearchParams({ limit: mandate, authority, tour: officeVersion, room, ...prop2 ? { prop: prop2 } : {}, ...action === 0 || action === 1 ? { action: String(action) } : {} }).toString();
  if (estate2) url.searchParams.set("estate", estate2);
  if (decor) url.searchParams.set("decor", decor);
  url.hash = "office-tour";
  return url.href;
}
function parseTourLink(search) {
  const p = new URLSearchParams(search);
  if (p.get("tour") !== officeVersion) return;
  const room = roomById(p.get("room") || "reception");
  if (!room) return;
  const prop2 = room.props.find((x) => x.id === p.get("prop"));
  const action = p.get("action");
  return { room: room.id, prop: prop2?.id, action: prop2 && (action === "0" || action === "1") ? Number(action) : void 0 };
}

// web/office-design-thumbnails.ts
var escape = (text2) => text2.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function designThumbnail(item2) {
  const [a, b, c = a] = item2.colors;
  let shape = "";
  if (item2.category === "finish") shape = `<path d="M12 60V16h43v44Z" fill="${a}"/><path d="M55 16 87 30v30H55Z" fill="${c}"/><path d="M12 60h75L55 78Z" fill="${b}"/>`;
  else if (item2.category === "carpet") {
    shape = `<rect x="10" y="12" width="80" height="64" rx="3" fill="${a}"/>`;
    for (let i = 0; i < 7; i++) shape += item2.id === "swirl" ? `<path d="M${15 + i * 11} 17q-14 12 0 25t0 25" fill="none" stroke="${i % 2 ? b : c}" stroke-width="4"/>` : item2.id === "green" ? `<ellipse cx="${26 + i * 7}" cy="44" rx="${7 + i * 3}" ry="${3 + i * 3}" fill="none" stroke="${b}"/>` : item2.id === "marble" ? `<path d="M10 ${17 + i * 8} 35 ${29 + i * 5} 60 ${15 + i * 8} 90 ${24 + i * 7}" stroke="${i % 2 ? b : c}" stroke-width="1" fill="none"/>` : `<path d="M${14 + i * 11} 12v64M10 ${15 + i * 9}h80" stroke="${b}" stroke-width="${item2.id === "runner" ? 3 : 1}"/>`;
  } else if (item2.category === "poster") {
    shape = `<rect x="19" y="6" width="62" height="76" fill="${b}"/><rect x="23" y="10" width="54" height="68" fill="${a}"/>`;
    const words = item2.name.split(" ");
    let lines2 = [""];
    for (const word of words) {
      if ((lines2.at(-1) + " " + word).length > 12) lines2.push(word);
      else lines2[lines2.length - 1] += (lines2.at(-1) ? " " : "") + word;
    }
    shape += `<circle cx="50" cy="26" r="9" fill="${b}"/>` + lines2.map((line, i) => `<text x="50" y="${46 + i * 8}" text-anchor="middle" font-size="6" font-weight="bold" fill="${b}">${escape(line)}</text>`).join("");
  } else if (item2.category === "plant") {
    shape = `<path d="M32 57h36l-6 23H38Z" fill="${c}"/><path d="M50 58V18" stroke="${a}" stroke-width="5"/>`;
    if (item2.id === "cactus") shape += `<path d="M50 48H31V30m19 8h20V20" fill="none" stroke="${a}" stroke-width="10" stroke-linecap="round"/>`;
    else for (let i = 0; i < 6; i++) shape += `<ellipse cx="${50 + (i % 2 ? 1 : -1) * (12 + i)}" cy="${19 + i * 6}" rx="${item2.id === "flowers" ? 9 : 13}" ry="${item2.id === "flowers" ? 9 : 5}" fill="${i % 2 ? a : b}" transform="rotate(${i % 2 ? 25 : -25} ${50 + (i % 2 ? 1 : -1) * (12 + i)} ${19 + i * 6})"/>`;
  } else {
    const forms = {
      duck: `<ellipse cx="45" cy="55" rx="28" ry="17" fill="${a}"/><circle cx="66" cy="31" r="16" fill="${a}"/><path d="m79 31 14 6-15 6Z" fill="${b}"/><circle cx="71" cy="26" r="2" fill="${c}"/>`,
      stapler: `<rect x="16" y="60" width="68" height="9" fill="${c}"/><path d="m17 58 7-27 61 9-3 13Z" fill="${a}"/><path d="m24 32 58 9" stroke="${b}" stroke-width="5"/>`,
      boardroom: `<ellipse cx="50" cy="44" rx="29" ry="16" fill="${a}"/>` + [20, 40, 60, 80].map((x) => `<rect x="${x - 7}" y="20" width="14" height="13" rx="3" fill="${b}"/><rect x="${x - 7}" y="58" width="14" height="13" rx="3" fill="${b}"/>`).join(""),
      button: `<path d="M18 48h64v25H18Z" fill="${c}"/><ellipse cx="50" cy="40" rx="25" ry="16" fill="${a}"/><path d="M22 65h56" stroke="${b}" stroke-width="4"/>`,
      garden: `<rect x="10" y="20" width="80" height="55" fill="${b}"/><rect x="15" y="25" width="70" height="45" fill="${a}"/><path d="M20 33h55M20 42h55M20 51h55M20 60h55" stroke="${b}"/><ellipse cx="60" cy="50" rx="12" ry="8" fill="${c}"/>`,
      trophy: `<path d="M30 14h40v23Q65 52 54 54v15h16v9H30v-9h16V54Q35 52 30 37Z" fill="${a}"/><path d="M31 20H18q0 25 20 25m31-25h13q0 25-20 25" fill="none" stroke="${b}" stroke-width="6"/>`,
      cradle: `<path d="M18 75V15h64v60" stroke="${a}" stroke-width="5" fill="none"/>` + [30, 43, 56, 69].map((x) => `<path d="M${x} 15v39" stroke="${c}"/><circle cx="${x}" cy="60" r="7" fill="${b}"/>`).join(""),
      inbox: [0, 1, 2].map((i) => `<path d="M18 ${30 + i * 13}h65v13H18Z" fill="${a}"/><path d="M25 ${28 + i * 13}h50" stroke="${b}" stroke-width="5"/>`).join(""),
      globe: `<circle cx="50" cy="36" r="25" fill="${a}"/><path d="m32 20 17 5-5 19-13 4m28-17 12 8-7 14" fill="${b}"/><path d="M46 62v10H31v7h38v-7H54V62" fill="${c}"/>`,
      hourglass: `<path d="M25 12h50M25 77h50" stroke="${b}" stroke-width="8"/><path d="M30 16q0 18 20 28Q30 60 30 73h40q0-18-20-29 20-17 20-28Z" fill="${c}"/><path d="M35 68 50 51l15 17Zm0-44h30L50 40Z" fill="${a}"/>`
    };
    shape = forms[item2.id];
  }
  return `<svg viewBox="0 0 100 88" aria-hidden="true" focusable="false">${shape}</svg>`;
}

// web/office-design-icons.ts
var paths3 = {
  back: "M15 5l-7 7 7 7M8 12h13",
  undo: "M9 5L3 10l6 5M3 10h11a6 6 0 010 12",
  redo: "M15 5l6 5-6 5M21 10H10a6 6 0 000 12",
  finish: "M4 4h14v7H4zM18 7h3v7h-9v7",
  carpet: "M4 5h16v14H4zM1 6h3M1 10h3M1 14h3M1 18h3M20 6h3M20 10h3M20 14h3M20 18h3M7 8l10 8M7 16l10-8",
  poster: "M4 3h16v18H4zM7 16l4-6 3 4 3-2M8 7h.01",
  plant: "M7 15h10l-2 7H9zM12 15V7M12 10C3 11 3 3 3 3s9 0 9 7zM12 7c0-6 9-6 9-6s0 8-9 6z",
  object: "M3 17c0-5 7-3 9-6-3-5 4-9 6-4l4 2-4 2c2 9-14 11-15 6zM16 7h.01",
  move: "M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4",
  rotate: "M4 10a8 8 0 111 8M4 3v7h7",
  duplicate: "M8 8h13v13H8zM4 16H2V2h14v2",
  remove: "M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7",
  replace: "M3 7h16l-4-4M21 17H5l4 4M19 7l-4 4M5 17l4-4",
  info: "M12 11v7M12 6h.01M22 12a10 10 0 11-20 0 10 10 0 0120 0",
  styles: "M4 20L18 6M15 3l6 6M5 3v4M3 5h4M17 15v6M14 18h6",
  share: "M12 16V2M7 7l5-5 5 5M4 12v9h16v-9",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  close: "M5 5l14 14M5 19L19 5",
  chevron: "M6 9l6 6 6-6",
  expand: "M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5",
  check: "M4 12l5 5L20 6",
  left: "M15 4l-8 8 8 8",
  right: "M9 4l8 8-8 8",
  up: "M4 15l8-8 8 8",
  down: "M4 9l8 8 8-8",
  list: "M8 5h14M8 12h14M8 19h14M2 5h.01M2 12h.01M2 19h.01",
  zoomIn: "M10 6v8M6 10h8M16 16l6 6M18 10a8 8 0 11-16 0 8 8 0 0116 0",
  zoomOut: "M6 10h8M16 16l6 6M18 10a8 8 0 11-16 0 8 8 0 0116 0"
};
function designIcon(name) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths3[name] || paths3.more}"/></svg>`;
}

// web/office-design-editor.ts
var button = (label, click, icon) => {
  const b = node("button");
  b.type = "button";
  b.setAttribute("aria-label", label);
  b.title = label;
  if (icon) b.innerHTML = designIcon(icon);
  else b.textContent = label;
  b.addEventListener("click", click);
  return b;
};
var svg = (name) => document.createElementNS("http://www.w3.org/2000/svg", name);
var OfficeDesignEditor = class {
  constructor(onEditing, onReaction, mandate, scene) {
    this.onEditing = onEditing;
    this.onReaction = onReaction;
    this.mandate = mandate;
    this.scene = scene;
    this.host.id = "office-design-host";
    this.host.append(this.opener);
    document.querySelector(".office-room-heading").after(this.host);
    this.studio.id = "design-studio";
    this.studio.className = "design-studio";
    this.studio.setAttribute("aria-label", "Decorate your office");
    this.studio.addEventListener("cancel", (e) => {
      e.preventDefault();
      this.escape();
    });
    this.studio.addEventListener("close", () => {
      if (officeDesign.editing) this.close();
    });
    this.roomButton.className = "design-room-button";
    this.status.id = "design-save-status";
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.name.className = "design-studio-brand";
    this.name.textContent = "Unnecessary Interior Design";
    const extras = node("div");
    extras.className = "design-top-extras";
    extras.append(button("Styles", () => this.styles(), "styles"), button("Share office", () => this.share(), "share"));
    this.top.append(this.back, this.roomButton, this.name, this.undo, this.redo, this.status, extras, button("More decorating tools", () => this.more(), "more"));
    this.viewport.className = "design-viewport";
    this.viewport.id = "design-viewport";
    this.context.className = "design-object-tools";
    this.context.setAttribute("role", "group");
    this.context.setAttribute("aria-label", "Selected furnishing");
    this.selectedTitle.id = "design-selected-name";
    const actions = [["Move furnishing", "move", () => {
      this.canvas.focus();
      this.hint.textContent = "Drag the furnishing, or use the arrow keys to nudge it.";
    }], ["Rotate left", "rotate", () => this.rotate(-1)], ["Rotate right", "rotate", () => this.rotate(1)], ["Replace furnishing", "replace", () => this.replace()], ["Duplicate furnishing", "duplicate", () => this.duplicate()], ["Remove furnishing", "remove", () => this.remove()], ["Inspect furnishing", "info", () => this.inspectInfo()]];
    this.toolbarButtons = actions.map(([label, icon, fn]) => button(label, fn, icon));
    this.toolbarButtons[1].classList.add("design-flip-icon");
    this.context.append(this.selectedTitle, ...this.toolbarButtons);
    this.context.hidden = true;
    this.hint.id = "design-placement-hint";
    this.hint.setAttribute("role", "status");
    this.notice.id = "design-status";
    this.notice.setAttribute("role", "status");
    this.notice.setAttribute("aria-live", "polite");
    this.map.setAttribute("viewBox", "0 0 640 600");
    this.map.setAttribute("role", "img");
    this.map.setAttribute("aria-label", "Room floorplan. Select furnishings from the placed-item list or move them on this plan.");
    this.map.classList.add("design-floorplan");
    this.map.tabIndex = 0;
    const viewTools = node("div");
    viewTools.className = "design-view-tools";
    viewTools.append(button("Zoom in", () => this.scene.zoom(-1), "zoomIn"), button("Zoom out", () => this.scene.zoom(1), "zoomOut"), button("Placed furnishings", () => this.placed(), "list"));
    this.viewport.append(this.map, this.context, viewTools, this.hint);
    this.popover.className = "design-popover";
    this.popover.hidden = true;
    this.popover.setAttribute("aria-label", "Decorating tools");
    this.tabs.className = "design-categories";
    this.tabs.setAttribute("role", "group");
    this.tabs.setAttribute("aria-label", "Decoration categories");
    const labels = { finish: "Finishes", carpet: "Carpets", poster: "Posters", plant: "Plants", object: "Desk objects" };
    for (const c of designCategories) {
      const b = button(labels[c], () => {
        this.cancel();
        this.category = c;
        this.replacing = false;
        this.popover.hidden = true;
        this.render();
      }, c);
      b.dataset.designCategory = c;
      b.append(node("span", labels[c]));
      this.tabs.append(b);
    }
    const tray = node("div");
    tray.className = "design-tray";
    this.grid.className = "design-catalog";
    this.grid.setAttribute("role", "group");
    this.grid.setAttribute("aria-label", "Furnishing catalogue");
    tray.append(button("Previous catalogue items", () => this.grid.scrollBy({ left: -this.grid.clientWidth * 0.75, behavior: "instant" }), "left"), this.grid, button("Next catalogue items", () => this.grid.scrollBy({ left: this.grid.clientWidth * 0.75, behavior: "instant" }), "right"));
    const dockHead = node("div");
    dockHead.className = "design-dock-heading";
    const expand = button("Expand catalogue", () => {
      this.expanded = !this.expanded;
      expand.setAttribute("aria-expanded", String(this.expanded));
      this.studio.classList.toggle("design-expanded", this.expanded);
      this.scene.resize();
    }, "expand");
    expand.setAttribute("aria-expanded", "false");
    dockHead.append(this.tabs, expand);
    this.dock.className = "design-dock";
    this.dock.append(dockHead, tray);
    this.studio.append(this.top, this.notice, this.viewport, this.dock, this.popover);
    document.body.append(this.studio);
    this.studio.addEventListener("keydown", (e) => this.key(e));
    this.studio.addEventListener("keyup", () => this.commitNudge());
    this.canvas.addEventListener("pointerdown", (e) => this.pointerDown(e), true);
    this.map.addEventListener("pointerdown", (e) => this.pointerDown(e));
    window.addEventListener("pointermove", (e) => this.pointerMove(e), { passive: false });
    window.addEventListener("pointerup", (e) => this.pointerUp(e));
    window.addEventListener("pointercancel", () => this.cancel());
    window.addEventListener("blur", () => this.cancel());
    this.canvas.addEventListener("blur", () => {
      this.commitNudge();
      if (this.drag) this.cancel();
    });
    const observer = new MutationObserver(() => {
      if (officeDesign.editing) this.render();
    });
    observer.observe(this.canvas, { attributes: true, attributeFilter: ["data-renderer", "data-rendered"] });
    new ResizeObserver(() => {
      if (officeDesign.editing) this.scene.resize();
    }).observe(this.viewport);
    const textProbe = node("span");
    textProbe.className = "design-text-probe";
    textProbe.setAttribute("aria-hidden", "true");
    this.studio.append(textProbe);
    new ResizeObserver(() => {
      this.studio.classList.toggle("design-large-text", textProbe.getBoundingClientRect().height >= 24);
    }).observe(textProbe);
    officeDesign.subscribe(() => {
      if (!officeDesign.editing && this.studio.open) this.finishClose();
      this.render();
      this.onEditing(officeDesign.editing);
    });
    officeIncidents.subscribe(() => this.render());
    officeEstate.subscribe(() => {
      const next = layoutToken(officeEstate.displayed);
      if (officeEstate.moving || next !== this.layout) {
        this.layout = next;
        this.cancel();
      }
      this.render();
    });
    this.render();
  }
  onEditing;
  onReaction;
  mandate;
  scene;
  restoreFocus = true;
  host = node("section");
  studio = node("dialog");
  top = node("header");
  viewport = node("div");
  dock = node("section");
  grid = node("div");
  tabs = node("div");
  context = node("div");
  popover = node("section");
  notice = node("p");
  status = node("span");
  hint = node("p");
  name = node("span");
  map = svg("svg");
  category = "finish";
  room = "reception";
  selected;
  candidate;
  adding = false;
  issue;
  serial = 0;
  replacing = false;
  expanded = false;
  flat = false;
  renderedCategory = "";
  layout = "";
  drag;
  restore;
  cardDrag;
  suppressClick = false;
  nudgeStart;
  opener = button("Decorate this department", () => this.open());
  back = button("Back to office", () => this.close(), "back");
  roomButton = button("Choose department", () => this.rooms(), "chevron");
  undo = button("Undo", () => {
    this.cancel();
    officeDesign.undo();
  }, "undo");
  redo = button("Redo", () => {
    this.cancel();
    officeDesign.redo();
  }, "redo");
  selectedTitle = node("span");
  toolbarButtons = [];
  slot = document.createComment("Decorating canvas home");
  canvas = document.getElementById("office-canvas");
  stage = document.getElementById("office-stage");
  get editing() {
    return officeDesign.editing;
  }
  get editingState() {
    return officeDesign.editing ? { room: this.room, selected: this.selected, candidate: this.candidate, valid: !this.issue } : void 0;
  }
  setRoom(room) {
    if (this.room !== room) {
      this.cancel();
      this.selected = void 0;
      this.room = room;
    }
    this.render();
  }
  open() {
    if (officeIncidents.active || officeEstate.moving) return;
    if (!this.studio.open) {
      this.stage.before(this.slot);
      this.viewport.prepend(this.stage);
      const full = document.fullscreenElement;
      (full instanceof HTMLElement ? full : document.body).append(this.studio);
      this.studio.showModal();
      document.documentElement.classList.add("design-is-open");
      this.restore = () => {
        this.slot.replaceWith(this.stage);
      };
    }
    officeDesign.open();
    this.back.focus({ preventScroll: true });
    this.scene.resize();
  }
  close(restoreFocus = true) {
    this.restoreFocus = restoreFocus;
    this.cancel();
    officeDesign.close();
  }
  finishClose() {
    this.popover.hidden = true;
    this.studio.close();
    this.restore?.();
    this.restore = void 0;
    document.documentElement.classList.remove("design-is-open");
    this.scene.resize();
    if (this.restoreFocus && this.opener.getClientRects().length) this.opener.focus({ preventScroll: true });
    this.restoreFocus = true;
  }
  inspect(id) {
    this.selected = id;
    const i = this.current.items.find((i2) => i2.id === id);
    if (i) this.category = i.slot;
    this.open();
    this.render();
  }
  get current() {
    return officeDesign.history.present[this.room];
  }
  get selection() {
    return this.candidate || this.current.items.find((i) => i.id === this.selected);
  }
  changed() {
    this.render();
    this.onEditing(true);
  }
  edit(change) {
    const next = cloneDesign(officeDesign.history.present);
    change(next[this.room]);
    officeDesign.change(next);
  }
  begin(item2, slot = this.category, copy) {
    if (this.current.items.length >= maxFurnishings) {
      this.hint.textContent = "Eight furnishings fit this department\u2019s remit. Remove one to add another.";
      return;
    }
    const fresh = newInstance(this.current, slot, item2);
    if (!fresh) {
      this.hint.textContent = "There is no clear space for that furnishing. Move or remove something first.";
      return;
    }
    if (copy) fresh.rotation = copy.rotation;
    this.candidate = fresh;
    this.adding = true;
    this.selected = void 0;
    officeDesign.gesture = true;
    this.issue = placementIssue(this.current, fresh);
    this.hint.textContent = "Place in the room. Enter places here; Escape cancels.";
    this.popover.hidden = true;
    this.changed();
  }
  choose(item2) {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    this.cancel();
    if (this.category === "finish" || this.category === "carpet") {
      const category = this.category;
      this.edit((r) => {
        r[category] = item2;
      });
      return;
    }
    if (this.replacing && this.selected !== void 0) {
      const id = this.selected;
      this.edit((r) => {
        const i = r.items.find((i2) => i2.id === id);
        if (i) i.item = item2;
      });
      this.replacing = false;
      this.changed();
      return;
    }
    this.begin(item2);
    this.focusCanvas();
  }
  commit() {
    const candidate = this.candidate;
    if (!candidate) return;
    if (this.issue) {
      this.hint.textContent = this.issue;
      return;
    }
    const wasNew = this.adding;
    this.candidate = void 0;
    this.adding = false;
    this.drag = void 0;
    this.nudgeStart = void 0;
    officeDesign.gesture = false;
    this.selected = candidate.id;
    this.edit((r) => {
      if (wasNew) r.items.push(candidate);
      else {
        const index = r.items.findIndex((i) => i.id === candidate.id);
        if (index >= 0) r.items[index] = candidate;
      }
    });
    this.hint.textContent = "";
    this.changed();
  }
  cancel() {
    this.candidate = void 0;
    this.adding = false;
    this.issue = void 0;
    this.drag = void 0;
    this.nudgeStart = void 0;
    this.cardDrag = void 0;
    officeDesign.gesture = false;
    this.hint.textContent = "";
    if (officeDesign.editing) this.changed();
  }
  remove() {
    const id = this.selected;
    if (id === void 0) return;
    this.cancel();
    this.selected = void 0;
    this.edit((r) => {
      r.items = r.items.filter((i) => i.id !== id);
    });
  }
  duplicate() {
    const item2 = this.selection;
    if (item2) {
      this.cancel();
      this.category = item2.slot;
      this.begin(item2.item, item2.slot, item2);
      this.focusCanvas();
    }
  }
  replace() {
    const item2 = this.selection;
    if (item2) {
      this.category = item2.slot;
      this.replacing = true;
      this.render();
      this.hint.textContent = "Choose a replacement from the catalogue.";
      this.grid.querySelector("button")?.focus();
    }
  }
  rotate(direction) {
    const i = this.selection;
    if (!i) return;
    const next = { ...i, rotation: (i.rotation + direction + 24) % 24 }, issue = placementIssue(this.current, next);
    if (issue) {
      this.hint.textContent = issue;
      return;
    }
    if (this.candidate) {
      this.candidate = next;
      this.changed();
    } else this.edit((r) => {
      r.items[r.items.findIndex((v) => v.id === i.id)] = next;
    });
  }
  focusCanvas() {
    (this.mapShown ? this.map : this.canvas).focus({ preventScroll: true });
  }
  get mapShown() {
    return this.flat || this.canvas.dataset.renderer === "directory";
  }
  point(x, y, slot) {
    if (!this.mapShown) return this.scene.point(x, y, slot);
    const r = this.map.getBoundingClientRect(), scale = Math.min(r.width / 640, r.height / 600), left = r.left + (r.width - 640 * scale) / 2, top = r.top + (r.height - 600 * scale) / 2;
    return { x: quantize(((x - left) / scale - 320) / 100), z: quantize(((y - top) / scale - 300) / 100) };
  }
  overRoom(x, y) {
    const r = (this.mapShown ? this.map : this.canvas).getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  preview(x, y, rotate = false) {
    const i = this.candidate;
    if (!i) return;
    const p = this.point(x, y, i.slot);
    if (!p) return;
    this.candidate = rotate ? { ...i, rotation: (Math.round(Math.atan2(p.z - i.z, p.x - i.x) * 12 / Math.PI) + 24) % 24 } : { ...i, x: Math.round(p.x * 20) / 20, z: Math.round(p.z * 20) / 20 };
    this.issue = placementIssue(this.current, this.candidate);
    this.hint.textContent = this.issue || "Release to place. Escape cancels.";
    this.changed();
  }
  pointerDown(e) {
    if (!officeDesign.editing || officeEstate.moving || e.button !== 0) return;
    const hit = this.mapShown ? e.target instanceof Element ? e.target.closest("[data-instance]") : null : void 0;
    const pick = this.mapShown ? hit ? { id: Number(hit.dataset.instance), rotate: false } : void 0 : this.scene.hit(e.clientX, e.clientY);
    const i = this.candidate || this.current.items.find((i2) => i2.id === pick?.id);
    if (!i) {
      this.selected = void 0;
      this.changed();
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
    this.popover.hidden = true;
    this.selected = this.adding ? void 0 : i.id;
    this.category = i.slot;
    officeDesign.gesture = true;
    this.drag = { startX: e.clientX, startY: e.clientY, original: { ...i }, rotate: !!pick?.rotate, moved: false, adding: this.adding, pointer: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    this.focusCanvas();
    this.changed();
  }
  pointerMove(e) {
    if (!officeDesign.editing) return;
    if (this.cardDrag) {
      const d = this.cardDrag;
      if (!d.started && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 && (e.pointerType !== "touch" || Math.abs(e.clientY - d.y) > 12)) {
        d.started = true;
        this.begin(d.item);
        this.cardDrag = d;
      }
      if (d.started) {
        e.preventDefault();
        if (this.overRoom(e.clientX, e.clientY)) this.preview(e.clientX, e.clientY);
      }
      return;
    }
    if (this.drag) {
      if (e.pointerId !== this.drag.pointer) return;
      if (Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY) > 5) this.drag.moved = true;
      if (this.drag.moved) {
        this.candidate ??= { ...this.drag.original };
        e.preventDefault();
        this.preview(e.clientX, e.clientY, this.drag.rotate);
      }
      return;
    }
    if (this.adding && this.overRoom(e.clientX, e.clientY)) this.preview(e.clientX, e.clientY);
  }
  pointerUp(e) {
    if (this.cardDrag) {
      const d2 = this.cardDrag;
      this.cardDrag = void 0;
      if (d2.started) {
        this.suppressClick = true;
        setTimeout(() => {
          this.suppressClick = false;
        }, 0);
        if (this.overRoom(e.clientX, e.clientY) && !this.issue) this.commit();
        else this.cancel();
      }
      return;
    }
    if (!this.drag || e.pointerId !== this.drag.pointer) return;
    const d = this.drag;
    this.drag = void 0;
    if (d.moved || d.adding) {
      if (!this.issue && this.overRoom(e.clientX, e.clientY)) this.commit();
      else {
        const problem = this.issue;
        this.cancel();
        this.hint.textContent = problem || "Placement cancelled.";
      }
    } else {
      this.candidate = void 0;
      officeDesign.gesture = false;
      this.changed();
    }
  }
  key(e) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      this.escape();
      return;
    }
    const editable = e.target instanceof Element && !!e.target.closest("input,select,textarea,[contenteditable=true]");
    if (editable) return;
    if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
      e.preventDefault();
      this.cancel();
      e.shiftKey ? officeDesign.redo() : officeDesign.undo();
      return;
    }
    if (e.target !== this.canvas && e.target !== this.map) return;
    if (e.key === "Enter" && this.candidate) {
      e.preventDefault();
      this.commit();
      return;
    }
    if ((e.key === "Delete" || e.key === "Backspace") && this.selected !== void 0) {
      e.preventDefault();
      this.remove();
      return;
    }
    const delta = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const d = delta[e.key], i = this.selection;
    if (!d || !i) return;
    e.preventDefault();
    e.stopPropagation();
    if (!this.candidate) {
      this.nudgeStart = { ...i };
      this.candidate = { ...i };
      officeDesign.gesture = true;
    }
    const next = { ...this.candidate, x: quantize(this.candidate.x + d[0] * (e.shiftKey ? 0.2 : 0.05)), z: quantize(this.candidate.z + d[1] * (e.shiftKey ? 0.2 : 0.05)) };
    const issue = placementIssue(this.current, next);
    if (!issue) {
      this.candidate = next;
      this.issue = void 0;
      this.changed();
    }
    this.hint.textContent = issue || "Arrow keys move; Shift takes larger steps.";
  }
  commitNudge() {
    if (this.nudgeStart) this.commit();
  }
  escape() {
    if (!this.popover.hidden) {
      this.popover.hidden = true;
      this.back.focus();
    } else if (this.candidate) this.cancel();
    else if (this.selected !== void 0) {
      this.selected = void 0;
      this.changed();
    } else this.close();
  }
  sheet(title2) {
    this.popover.replaceChildren();
    const h = node("h2", title2);
    h.tabIndex = -1;
    const header = node("div");
    header.append(h, button("Close tools", () => {
      this.popover.hidden = true;
      this.back.focus();
    }, "close"));
    this.popover.append(header);
    this.popover.hidden = false;
    h.focus({ preventScroll: true });
    return this.popover;
  }
  rooms() {
    const sheet = this.sheet("Choose a department"), grid = node("div");
    grid.className = "design-room-grid";
    for (const room of rooms) grid.append(button(room.short, () => {
      this.cancel();
      this.popover.hidden = true;
      this.scene.select(room.id);
      this.focusCanvas();
    }));
    sheet.append(grid);
  }
  styles() {
    const sheet = this.sheet("Choose a style"), grid = node("div");
    grid.className = "design-style-grid";
    for (const p of designPresets) {
      const b = button(p.name, () => {
        this.cancel();
        this.edit((r) => Object.assign(r, presetRoom(p.id)));
        this.popover.hidden = true;
      });
      const illustration = node("div");
      illustration.className = "design-style-art";
      for (const [index, c] of designCategories.entries()) illustration.innerHTML += designThumbnail(designItem(c, p.items[index]));
      b.prepend(illustration);
      grid.append(b);
    }
    sheet.append(grid);
  }
  share() {
    const sheet = this.sheet("Share this office"), input = node("input"), label = node("label", "Office link");
    input.type = "url";
    input.readOnly = true;
    input.id = "design-share-link";
    label.htmlFor = input.id;
    const authority = document.getElementById("companion-strategy")?.value || "factor-resonance-v1", url = new URL(officeShare(scope, this.mandate(), this.room, void 0, authority, void 0, layoutToken(officeEstate.current)));
    url.searchParams.set("decor", designToken(officeDesign.history.present));
    input.value = url.href;
    sheet.append(label, input, button("Copy office link", () => {
      void Promise.resolve().then(() => navigator.clipboard.writeText(input.value)).then(() => {
        this.hint.textContent = "Office link copied.";
      }).catch(() => {
        input.focus();
        input.select();
      });
    }), node("p", "Visitors can explore and edit their own copy. Your office stays yours."));
  }
  more() {
    const sheet = this.sheet("More decorating tools");
    sheet.append(button("Styles", () => this.styles()), button("Share office", () => this.share()), button(this.flat ? "Use 3D view" : "Use 2D placement view", () => {
      this.flat = !this.flat;
      this.popover.hidden = true;
      this.render();
      this.scene.resize();
    }), button("Placed furnishings", () => this.placed()), button("Restore original room", () => {
      this.cancel();
      this.edit((r) => Object.assign(r, emptyRoom()));
      this.popover.hidden = true;
    }));
    const copy = node("select"), copyLabel = node("label", "Copy another room");
    copy.id = "design-copy-source";
    copyLabel.htmlFor = copy.id;
    for (const r of rooms) {
      const o = node("option", r.short);
      o.value = r.id;
      copy.append(o);
    }
    sheet.append(copyLabel, copy, button("Copy room design", () => {
      const from = structuredClone(officeDesign.history.present[copy.value]);
      this.cancel();
      this.edit((r) => Object.assign(r, from));
      this.popover.hidden = true;
    }));
    const seed2 = node("input"), seedLabel = node("label", "Consultant reference");
    seed2.id = "design-consultant-reference";
    seed2.maxLength = 100;
    seed2.value = "consultant-1";
    seedLabel.htmlFor = seed2.id;
    sheet.append(seedLabel, seed2, button("Ask a consultant", () => {
      if (!seed2.value.trim()) {
        seed2.focus();
        return;
      }
      const proposal = consultantDesign(seed2.value.trim());
      this.cancel();
      this.edit((r) => Object.assign(r, proposal[this.room]));
      this.popover.hidden = true;
    }));
    sheet.append(button("Apply this room\u2019s style to all eight departments", () => {
      this.cancel();
      const next = cloneDesign(officeDesign.history.present);
      for (const r of rooms) next[r.id] = structuredClone(this.current);
      officeDesign.change(next);
      this.popover.hidden = true;
    }), button("Restore all eight original rooms", () => {
      this.cancel();
      const next = cloneDesign(officeDesign.history.present);
      for (const r of rooms) next[r.id] = emptyRoom();
      officeDesign.change(next);
      this.popover.hidden = true;
    }));
  }
  placed() {
    const sheet = this.sheet("Furnishings in this room"), list = node("div");
    list.className = "design-placed-list";
    for (const i of this.current.items) {
      const b = button(designItem(i.slot, i.item).name, () => {
        this.cancel();
        this.selected = i.id;
        this.category = i.slot;
        this.popover.hidden = true;
        this.changed();
        this.focusCanvas();
      });
      b.dataset.selectInstance = String(i.id);
      list.append(b);
    }
    sheet.append(list, node("p", this.current.items.length + " of " + maxFurnishings + " furnishings. Arrow keys nudge the selected item; Delete removes it."));
  }
  inspectInfo() {
    const i = this.selection;
    if (!i) return;
    const item2 = designItem(i.slot, i.item);
    const sheet = this.sheet(item2.name);
    sheet.append(node("p", item2.description), button(item2.action || "Inspect", () => {
      this.onReaction({ room: this.room, instance: i.id, serial: ++this.serial });
      if (item2.sound) soundCue(item2.sound, void 0, "tour");
      answer.textContent = item2.answer || "";
    }));
    const answer = node("p");
    answer.id = "design-answer";
    answer.setAttribute("role", "status");
    sheet.append(answer, node("p", appraisal(this.current)));
  }
  render() {
    const s = officeDesign;
    this.opener.disabled = officeIncidents.active || officeEstate.moving;
    this.opener.textContent = this.opener.disabled ? "Decorate after the current activity" : "Decorate this department";
    if (!s.editing) return;
    this.roomButton.innerHTML = designIcon("chevron");
    this.roomButton.append(node("span", roomById(this.room).short));
    this.roomButton.dataset.designRoom = this.room;
    this.status.textContent = s.status === "saved" ? "Saved" : s.status === "saving" ? "Saving\u2026" : s.status === "visit" ? "Shared copy" : "Not saved";
    this.status.dataset.state = s.status;
    this.undo.disabled = !s.history.past.length;
    this.redo.disabled = !s.history.future.length;
    const noticeKey = [s.shared, s.conflict, s.recovered, s.status === "unsaved", s.notice].join("|");
    if (this.notice.dataset.state !== noticeKey) {
      this.notice.dataset.state = noticeKey;
      this.notice.replaceChildren();
      if (s.notice) this.notice.append(node("span", s.notice));
      if (s.shared) this.notice.append(button("Make this my office", () => {
        this.cancel();
        void s.save(s.conflict, true);
      }));
      if (s.conflict || s.recovered) {
        this.notice.append(button("Use latest", () => {
          this.cancel();
          s.loadSaved();
        }), button(s.conflict ? "Keep mine" : "Restore changes", () => {
          this.cancel();
          void s.save(s.conflict, s.shared);
        }));
      } else if (s.status === "unsaved") this.notice.append(button("Try saving again", () => {
        void s.save();
      }));
    }
    this.notice.hidden = !this.notice.childNodes.length;
    for (const b of this.tabs.querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.dataset.designCategory === this.category));
    if (this.renderedCategory !== this.category) {
      this.renderedCategory = this.category;
      this.grid.replaceChildren();
      const surface = this.category === "finish" || this.category === "carpet";
      if (surface) {
        const none = button("Original", () => this.choose(""));
        none.dataset.designItem = "";
        none.innerHTML = designIcon("undo");
        none.append(node("span", "Original"));
        this.grid.append(none);
      }
      for (const item2 of itemsFor(this.category)) {
        const b = button(item2.name, () => this.choose(item2.id));
        b.dataset.designItem = item2.id;
        b.innerHTML = designThumbnail(item2);
        b.append(node("span", item2.name));
        b.title = item2.name + " \u2014 " + item2.description;
        if (!surface) b.addEventListener("pointerdown", (e) => {
          if (e.button === 0) this.cardDrag = { item: item2.id, x: e.clientX, y: e.clientY, pointer: e.pointerId, started: false };
        });
        this.grid.append(b);
      }
      this.grid.scrollLeft = 0;
    }
    for (const b of this.grid.querySelectorAll("button")) {
      const chosen = this.category === "finish" || this.category === "carpet" ? this.current[this.category] : this.selection?.item;
      b.setAttribute("aria-pressed", String(b.dataset.designItem === chosen));
    }
    const selected = this.selection;
    this.context.hidden = !selected;
    this.studio.classList.toggle("design-placing", this.adding);
    if (selected) {
      this.selectedTitle.textContent = designItem(selected.slot, selected.item)?.name || "";
      this.toolbarButtons[3].disabled = this.adding;
      this.toolbarButtons[4].disabled = this.adding || this.current.items.length >= maxFurnishings;
      this.toolbarButtons[5].disabled = this.adding;
    }
    this.map.toggleAttribute("hidden", !this.mapShown);
    this.stage.hidden = this.mapShown;
    if (this.mapShown) this.drawMap();
  }
  drawMap() {
    this.map.replaceChildren();
    const rect = (x, z, w, d, color) => {
      const r = svg("rect");
      for (const [key5, value] of Object.entries({ x: x * 100 + 320, y: z * 100 + 300, width: w * 100, height: d * 100, fill: color })) r.setAttribute(key5, String(value));
      this.map.append(r);
    };
    rect(-3.2, -2.8, 6.4, 5.6, "#eee3cc");
    rect(-0.874, -0.525, 1.748, 1.05, "#b18c68");
    rect(-0.62, 0.6, 1.24, 2.1, "#e4dac8");
    const items = this.current.items.filter((i) => i.id !== this.candidate?.id);
    if (this.candidate) items.push(this.candidate);
    for (const i of items) {
      const g = svg("g");
      g.dataset.instance = String(i.id);
      g.setAttribute("transform", `translate(${320 + i.x * 100} ${300 + i.z * 100}) rotate(${i.rotation * 15})`);
      const c = svg("circle");
      c.setAttribute("r", i.slot === "object" ? "20" : "34");
      c.setAttribute("fill", this.candidate?.id === i.id && this.issue ? "#d9897a" : "#fdf9ef");
      c.setAttribute("stroke", i.id === this.selected || i.id === this.candidate?.id ? "#28605b" : "#8c806b");
      c.setAttribute("stroke-width", "4");
      const label = svg("text");
      label.textContent = i.slot === "plant" ? "\u2667" : i.slot === "poster" ? "\u25A3" : "\u25C6";
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("dy", ".35em");
      label.setAttribute("font-size", "25");
      g.append(c, label);
      this.map.append(g);
    }
  }
};

// web/office-relocation.ts
var reduced = matchMedia("(prefers-reduced-motion: reduce)");
function visible2() {
  if (document.hidden) return false;
  if (document.querySelector("dialog[open]:not(#office-modal):not(#office-fullscreen)")) return false;
  return ["office-stage", "supervision-stage"].some((id) => {
    const el = document.getElementById(id);
    if (!el || el.closest("[hidden]")) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && Math.min(r.bottom, innerHeight) - Math.max(r.top, 0) > Math.min(60, r.height * 0.2);
  });
}
var scheduler4 = new PresentationScheduler(visible2);
function tick4(now) {
  if (!officeEstate.moving) return;
  if (reduced.matches || document.getElementById("office-motion")?.checked === false) {
    officeEstate.finish();
    return;
  }
  officeEstate.advance(now, true);
  if (officeEstate.moving) scheduler4.request(tick4);
}
officeEstate.subscribe((event) => {
  if (event.kind === "staged") scheduler4.request(tick4);
  else if (event.kind === "committed" || event.kind === "cancelled") scheduler4.cancel();
});
for (const event of ["visibilitychange", "site-page-change", "demo-desk-change", "demo-watch-layout", "office-fullscreen-change"]) document.addEventListener(event, () => scheduler4.refresh());
reduced.addEventListener("change", () => {
  if (reduced.matches) finishReorganization();
});
addEventListener("pagehide", () => {
  scheduler4.cancel();
  officeEstate.finish();
}, { once: true });
function requestReorganization() {
  if (liveOffice.connection && liveOffice.snapshot?.run) {
    liveOffice.connection.command({ kind: "estate", method: reduced.matches ? "reorganize" : "request" });
    return;
  }
  officeEstate.request();
  if (reduced.matches) officeEstate.finish();
}
function finishReorganization() {
  if (liveOffice.connection && liveOffice.snapshot?.run) liveOffice.connection.command({ kind: "estate", method: "finish" });
  else officeEstate.finish();
}

// web/mandate-input.ts
function parseMandate(raw) {
  const text2 = raw.trim();
  if (!/^[0-9]+$/.test(text2)) return null;
  const ordinary = Number(text2);
  return Number.isSafeInteger(ordinary) ? ordinary : BigInt(text2);
}
var autocorrectMandate = (raw) => raw.replace(/[^0-9]/g, "");
var addOrdinals = (value, count) => typeof value === "bigint" ? value + BigInt(count) : value + count;
function windowCount(next, limit) {
  if (typeof next === "bigint" && typeof limit === "bigint") return Number(limit - next + 1n < 100n ? limit - next + 1n : 100n);
  return Math.min(100, Number(limit) - Number(next) + 1);
}
var magnitudeWarnings = Object.freeze([
  "PROVISIONAL INCIDENT: Your integer may possibly have exceeded its delegated magnitude authority.",
  "POLICY REVIEW PENDING: This request might have crossed an undocumented numerical border.",
  "PRELIMINARY ESCALATION: An oversized ordinal may have entered circulation without executive indemnity.",
  "POSSIBLE CONTROL BREACH: The requested magnitude appears larger than the committee\u2019s confidence.",
  "UNCONFIRMED NUMERICAL EMERGENCY: Your upper limit may require a larger filing cabinet.",
  "POTENTIAL JURISDICTIONAL EVENT: This integer might be operating beyond the ordinary-number charter.",
  "TENTATIVE COMPLIANCE ALERT: A digit may have arrived without its magnitude escort.",
  "CONDITIONAL SEVERITY ONE: Your request could conceivably exceed our ceremonial insurance allowance.",
  "SUSPECTED ORDINAL EXCESS: Management cannot presently exclude the possibility of too much number.",
  "PROVISIONAL GOVERNANCE FAILURE: This value may have outgrown its approved organizational chart.",
  "MAGNITUDE EXCEPTION SUSPECTED: The decimal expansion might require a second board of directors.",
  "POSSIBLE POLICY DEVIATION: An unauthorized quantity of integer may be present in this request.",
  "PRECAUTIONARY EXECUTIVE NOTICE: Your number could be larger than the policy author anticipated.",
  "UNVERIFIED BOUNDARY INCIDENT: The requested ordinal may have escaped the standard arithmetic enclosure.",
  "CONTINGENT DISCIPLINARY REVIEW: Someone might possibly need to explain all these digits.",
  "PRELIMINARY RISK FINDING: This upper limit may have exceeded the building\u2019s authorized numerical load.",
  "POTENTIAL CHARTER OVERRUN: The committee has not ruled out a surplus of mathematical ambition.",
  "PROVISIONAL EXCESS-MAGNITUDE NOTICE: This request may require an unusually solemn signature.",
  "SUSPECTED SCALE VIOLATION: Your integer might be too substantial for the current stationery.",
  "POSSIBLE ENTERPRISE INCIDENT: This value may have activated a policy nobody has finished writing."
]);
function chooseMagnitudeWarning(previous = -1, random2 = Math.random) {
  const width2 = previous >= 0 ? magnitudeWarnings.length - 1 : magnitudeWarnings.length;
  let index = Math.min(width2 - 1, Math.floor(random2() * width2));
  if (previous >= 0 && index >= previous) index++;
  return { index, text: magnitudeWarnings[index] };
}

// web/dom.ts
var byId = (id) => {
  const node3 = document.getElementById(id);
  if (!node3) throw new Error(`Missing element ${id}`);
  return node3;
};
function setText(id, value) {
  byId(id).textContent = String(value);
}

// web/office-fullscreen.ts
var OfficeFullscreen = class {
  dialog = byId("office-fullscreen");
  surface = byId("office-fullscreen-surface");
  panels = byId("office-fullscreen-panels");
  exit = byId("office-fullscreen-exit");
  restorations = [];
  invoker;
  native = false;
  serial = 0;
  position = { x: 0, y: 0 };
  mode;
  placeChronicle;
  constructor() {
    playbackIcon(byId("supervision-fullscreen"), "fullscreen", "Full-screen office observation");
    playbackIcon(byId("office-fullscreen-enter"), "fullscreen", "Full-screen office view");
    playbackIcon(this.exit, "restore", "Exit full-screen and return to website");
    this.exit.addEventListener("click", () => this.close());
    this.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.close();
    });
    this.dialog.addEventListener("close", () => {
      if (!this.dialog.open) this.close();
    });
    this.panels.addEventListener("change", () => this.layout());
    addEventListener("resize", () => {
      if (this.mode) this.adapt();
    });
    document.addEventListener("demo-watch-layout", () => {
      if (this.mode === "observe") this.layout();
    });
    byId("office-fullscreen-inspect").addEventListener("click", () => this.inspection(byId("office-fullscreen-drawer").hidden === true));
    byId("office-fullscreen-drawer-close").addEventListener("click", () => this.inspection(false, true));
    byId("office-fullscreen-drawer").addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        this.inspection(false, true);
      }
    });
    document.addEventListener("fullscreenchange", () => {
      if (!this.mode) return;
      if (document.fullscreenElement === this.surface) this.native = true;
      else if (this.native) this.close();
    });
    document.addEventListener("demo-presentation-change", () => {
      if (this.mode !== "observe") return;
      if (!byId("executive-hovering").checked) this.close();
      else this.layout();
    });
    const resize = new ResizeObserver(() => {
      this.surface.style.setProperty("--immersive-controls-height", Math.ceil(byId("office-fullscreen-controls").getBoundingClientRect().height) + "px");
      this.surface.style.setProperty("--immersive-header-height", Math.ceil(byId("office-fullscreen-header").getBoundingClientRect().height) + "px");
      this.surface.style.setProperty("--immersive-banner-height", Math.ceil(byId("active-run-banner").getBoundingClientRect().height) + "px");
    });
    resize.observe(byId("office-fullscreen-controls"));
    resize.observe(byId("office-fullscreen-header"));
    resize.observe(byId("active-run-banner"));
    addEventListener("pagehide", () => this.close(false), { once: true });
  }
  open(mode, invoker) {
    if (this.mode) return;
    if (mode === "observe" && byId("supervision-pane").hidden) return;
    byId("office-modal").close();
    this.mode = mode;
    const serial = ++this.serial;
    this.invoker = invoker;
    this.position = { x: scrollX, y: scrollY };
    this.surface.dataset.view = mode;
    document.documentElement.classList.add("office-is-fullscreen");
    byId("office-fullscreen-title").textContent = mode === "observe" ? "Executive Occupation of the Entire Screen" : "The Serious Business Office \xB7 Full estate access";
    byId("office-fullscreen-panel-control").hidden = mode !== "observe";
    byId("office-fullscreen-inspect").hidden = mode !== "facilities";
    this.adapt();
    this.panels.value = this.surface.dataset.largeText === "true" ? "none" : innerWidth < 360 || innerHeight < 450 ? "log" : "both";
    if (mode === "observe") {
      this.move(byId("score-cluster"), "office-fullscreen-header");
      this.move(byId("supervision-pane"), "office-fullscreen-stage");
      this.move(byId("watch-output"), "office-fullscreen-output-slot");
      this.move(byId("supervision-caption"), "office-fullscreen-current-slot");
      this.move(byId("chronicle-scroll").closest(".chronicle"), "office-fullscreen-log-slot", true);
      this.move(document.querySelector(".watch-transport"), "office-fullscreen-controls");
      this.move(byId("watch-settings"), "office-fullscreen-settings");
      this.move(byId("companion-spotlight"), "office-fullscreen-companion");
    } else {
      this.move(byId("active-run-banner"), this.surface);
      this.move(byId("office-stage"), "office-fullscreen-stage");
      this.move(document.querySelector(".office-toolbar"), "office-fullscreen-controls");
      this.move(byId("office-walking-controls"), "office-fullscreen-controls");
      const playback = document.createElement("div");
      playback.className = "immersive-route-controls";
      byId("office-fullscreen-controls").append(playback);
      this.restorations.push(() => playback.remove());
      this.move(byId("office-pause"), playback);
      this.move(byId("office-next"), playback);
      for (const element5 of [document.querySelector(".office-live-bar"), byId("office-camera-help"), document.querySelector(".office-inspection"), document.querySelector(".office-playback"), byId("office-route-status"), byId("office-route"), byId("office-reorganization"), document.querySelector(".office-options")]) this.move(element5, "office-fullscreen-inspection-slot");
    }
    const notice = byId(mode === "observe" ? "run-status" : "office-status");
    const previousTabIndex = notice.getAttribute("tabindex");
    notice.tabIndex = 0;
    this.restorations.push(() => {
      if (previousTabIndex === null) notice.removeAttribute("tabindex");
      else notice.setAttribute("tabindex", previousTabIndex);
    });
    this.move(notice, "office-fullscreen-notice");
    for (const id of ["companion-dialog", "personnel-dialog", "score-dialog", "high-scores-dialog"]) this.move(byId(id), this.surface);
    this.inspection(false);
    this.layout();
    this.dialog.showModal();
    this.exit.focus({ preventScroll: true });
    this.changed();
    byId("office-fullscreen-status").textContent = "The office fills this tab. Return to website restores your previous view.";
    if (document.fullscreenEnabled && this.surface.requestFullscreen) {
      try {
        void this.surface.requestFullscreen({ navigationUI: "hide" }).then(() => {
          if (serial !== this.serial || !this.mode) {
            if (document.fullscreenElement === this.surface) void document.exitFullscreen().catch(() => {
            });
          } else {
            this.native = true;
            byId("office-fullscreen-status").textContent = "Browser full-screen is active. Escape or Return to website leaves the office view.";
          }
        }).catch(() => {
          if (serial === this.serial && this.mode) byId("office-fullscreen-status").textContent = "Browser full-screen is unavailable. The office still fills this tab; all controls remain available.";
        });
      } catch {
      }
    }
  }
  close(restoreFocus = true) {
    if (!this.mode) return;
    const observed = this.mode === "observe";
    this.mode = void 0;
    this.serial++;
    this.native = false;
    for (const child of this.surface.querySelectorAll("dialog[open]")) child.close();
    this.dialog.close();
    for (const restore of this.restorations.reverse()) restore();
    this.restorations = [];
    document.documentElement.classList.remove("office-is-fullscreen");
    const nativeExit = document.fullscreenElement === this.surface ? document.exitFullscreen().catch(() => {
    }) : Promise.resolve();
    this.changed();
    if (restoreFocus) {
      const invoker = this.invoker, position = this.position, serial = this.serial;
      void nativeExit.then(() => requestAnimationFrame(() => {
        if (serial !== this.serial || this.mode) return;
        const target = invoker?.getClientRects().length ? invoker : observed ? byId("watch-view") : byId("office-enter");
        target.focus({ preventScroll: true });
        window.scrollTo({ left: position.x, top: position.y, behavior: "instant" });
      }));
    }
    return nativeExit;
  }
  inspection(open, focus = false) {
    byId("office-fullscreen-drawer").hidden = !open;
    byId("office-fullscreen-inspect").setAttribute("aria-expanded", String(open));
    if (focus) byId("office-fullscreen-inspect").focus({ preventScroll: true });
  }
  move(element5, destination, chronicle2 = false) {
    const target = typeof destination === "string" ? byId(destination) : destination;
    const marker = document.createComment("Retained office presentation slot");
    element5.before(marker);
    if (chronicle2 && this.placeChronicle) this.placeChronicle(target);
    else target.append(element5);
    this.restorations.push(() => {
      if (chronicle2 && this.placeChronicle) {
        this.placeChronicle(marker.parentElement);
        marker.remove();
      } else marker.replaceWith(element5);
    });
  }
  layout() {
    const panels = this.panels.value;
    byId("office-fullscreen-output").hidden = this.mode !== "observe" || !["both", "output"].includes(panels);
    byId("office-fullscreen-log").hidden = this.mode !== "observe" || !["both", "log"].includes(panels);
    byId("office-fullscreen-companion").hidden = this.mode !== "observe" || panels === "none" || !byId("emoji-companions").checked || !byId("require-companion-roll-call").checked;
    this.surface.dataset.panels = panels;
  }
  adapt() {
    const large = parseFloat(getComputedStyle(document.documentElement).fontSize) > 20;
    this.surface.dataset.largeText = String(large);
    const names = large ? ["Both", "Output", "Log", "Hide"] : ["Output + log", "Output", "Running log", "Hide panels"];
    [...this.panels.options].forEach((option, index) => {
      if (option.textContent !== names[index]) option.textContent = names[index];
    });
  }
  changed() {
    document.dispatchEvent(new Event("office-fullscreen-change"));
  }
};
var presentation;
function officeFullscreen() {
  return presentation ||= new OfficeFullscreen();
}

// web/office-pack-contract.ts
function parseOfficeManifest(x) {
  const m = x;
  if (!m || m.schema !== "slopbuzz-office-pack/v1" || m.file !== "office-world.js" || !Number.isSafeInteger(m.bytes) || m.bytes < 1 || typeof m.sha256 !== "string" || !/^[a-f0-9]{64}$/.test(m.sha256)) throw new Error("The building manifest is unfamiliar.");
  return m;
}
async function verifyOfficePackage(manifest, bytes) {
  const hash3 = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((x) => x.toString(16).padStart(2, "0")).join("");
  if (bytes.byteLength !== manifest.bytes || hash3 !== manifest.sha256) throw new Error("The delivered building does not match its manifest.");
}

// web/office-pack-key.ts
var officePackPrefix = (base) => `slopbuzz-office-${encodeURIComponent(base)}-`;
function officeCacheKey(base, url) {
  const id = url.pathname.match(/\/assets\/([a-f0-9]{16})\/office-world\.js$/)?.[1];
  return id ? officePackPrefix(base) + id : void 0;
}

// web/office-pack.ts
var officePackKey = (base = scope, url = releaseAsset("office-world.js")) => officeCacheKey(base, url);
async function saveOfficePack() {
  const url = releaseAsset("office-world.js"), key5 = officePackKey();
  if (!key5) throw new Error("This deployment does not publish a versioned offline building.");
  const manifestReply = await fetch(releaseAsset("office-pack.json"));
  if (!manifestReply.ok) throw new Error("The building manifest could not be obtained.");
  const manifest = parseOfficeManifest(await manifestReply.json());
  const reply = await fetch(url);
  if (!reply.ok) throw new Error("The building could not be downloaded.");
  const bytes = await reply.arrayBuffer();
  await verifyOfficePackage(manifest, bytes);
  const cache2 = await caches.open(key5);
  await cache2.put(url, new Response(bytes, { headers: { "Content-Type": "text/javascript; charset=UTF-8", "Cache-Control": "public, max-age=31536000, immutable" } }));
  return bytes.byteLength;
}

// web/office-tour.ts
var byId2 = (id) => document.getElementById(id);
var curiosityKey = "slopbuzz:office-curiosities:v1";
var OfficeTourDesk = class {
  liveState;
  liveCue;
  liveMode = false;
  selectedMode = false;
  followingActivity = false;
  liveBar = node("div");
  modeLive = node("button", "\u25CF Live");
  modeRecorded = node("button", "Recorded");
  activityFollow = node("button", "Follow activity");
  liveStatus = node("p");
  livePause = node("button", "Pause run");
  design;
  designMode = false;
  designPause = false;
  designFollow = false;
  designReaction;
  archive = new OfficeArchive();
  offeredFiles = /* @__PURE__ */ new Map();
  offeredCompanions = /* @__PURE__ */ new Map();
  room = "reception";
  selectedProp;
  selectedAction;
  renderer;
  module;
  completedZero = false;
  exitFocus;
  opened = false;
  enlarged = false;
  opening = 0;
  paused = false;
  routeIndex = -1;
  routeKey = "";
  lastEvidence;
  visited = /* @__PURE__ */ new Set();
  persistence = true;
  walking = false;
  root = byId2("office-experience");
  canvas = byId2("office-canvas");
  dialog = byId2("office-modal");
  enter = byId2("office-enter");
  fileSelect = byId2("office-file");
  motion = byId2("office-motion");
  follow = byId2("office-follow");
  media = matchMedia("(prefers-reduced-motion: reduce)");
  directory = /* @__PURE__ */ new Map();
  routePlayback = byId2("office-pause").closest(".office-playback");
  constructor() {
    document.addEventListener("demo-run-state", () => this.syncLiveTransport());
    this.liveBar.className = "office-live-bar";
    this.liveBar.setAttribute("role", "group");
    this.liveBar.setAttribute("aria-label", "Office viewing mode");
    for (const b of [this.modeLive, this.modeRecorded, this.activityFollow, this.livePause]) b.type = "button";
    this.modeLive.id = "office-mode-live";
    this.modeRecorded.id = "office-mode-recorded";
    this.activityFollow.id = "office-follow-activity";
    this.liveStatus.id = "office-live-status";
    this.liveStatus.setAttribute("role", "status");
    this.modeLive.addEventListener("click", () => {
      this.selectedMode = true;
      this.setLiveMode(true);
    });
    this.modeRecorded.addEventListener("click", () => {
      this.selectedMode = true;
      this.setLiveMode(false);
    });
    document.addEventListener("office-camera-follow-change", (event) => {
      if (event.detail?.automatic && !this.liveMode) return;
      this.followingActivity = true;
      this.activityFollow.setAttribute("aria-pressed", "true");
      this.selectedMode = true;
      this.setLiveMode(true);
    });
    this.activityFollow.addEventListener("click", () => {
      this.followingActivity = !this.followingActivity;
      this.syncRenderer();
      this.activityFollow.setAttribute("aria-pressed", String(this.followingActivity));
    });
    this.livePause.addEventListener("click", () => {
      if (liveOffice.connection) liveOffice.connection.command({ kind: "pause", value: !this.liveState?.paused });
      else byId2("pause-reading").click();
    });
    const stop = node("button", "Stop run");
    stop.type = "button";
    stop.id = "office-stop-run";
    stop.addEventListener("click", () => byId2("stop-reading").click());
    this.liveBar.append(this.modeLive, this.modeRecorded, this.activityFollow, this.livePause, stop, this.liveStatus);
    byId2("office-stage").before(this.liveBar);
    this.setLiveMode(false);
    document.addEventListener("office-live-cue", (event) => {
      if (liveOffice.connection) return;
      this.liveCue = event.detail;
      if (!this.selectedMode) this.setLiveMode(true);
      this.syncRenderer();
    });
    this.design = new OfficeDesignEditor((open) => {
      if (open !== this.designMode) {
        if (open) {
          this.designPause = this.paused;
          this.designFollow = byId2("office-follow-route").checked;
          this.paused = true;
          this.routeCamera(false);
          this.retainFile();
        } else {
          this.paused = this.designPause;
          this.routeCamera(this.designFollow);
        }
        this.designMode = open;
      }
      this.syncRenderer();
      this.shareLink();
    }, (reaction) => {
      this.designReaction = reaction;
      this.syncRenderer();
    }, () => this.archive.mandate, { resize: () => {
      requestAnimationFrame(() => {
        this.renderer?.resize();
        this.activity();
      });
    }, select: (room) => this.select(room), zoom: (direction) => this.renderer?.zoom(direction), point: (x, y, slot) => this.renderer?.designPoint?.(x, y, slot), hit: (x, y) => this.renderer?.designHit?.(x, y) });
    officeFeline.subscribe(() => this.syncRenderer());
    officePutting.subscribe(() => this.syncRenderer());
    officeCustodial.subscribe(() => this.syncRenderer());
    officeHeist.subscribe(() => this.syncRenderer());
    officeRace.subscribe(() => this.syncRenderer());
    officeFlight.subscribe(() => this.syncRenderer());
    officeEstate.subscribe((event) => {
      this.syncRenderer();
      if (event.kind === "committed") {
        this.renderAddress();
        this.shareLink();
      }
    });
    try {
      const limit = new URL(location.href).searchParams.get("limit");
      if (limit !== null) this.archive.mandate = String(parseMandate(limit));
    } catch {
    }
    this.motion.checked = !this.media.matches;
    this.follow.checked = true;
    try {
      const saved = JSON.parse(localStorage.getItem(curiosityKey) || "[]");
      if (Array.isArray(saved)) {
        for (const id of saved) if (typeof id === "string" && rooms.some((r) => r.props.some((p) => p.id === id))) this.visited.add(id);
      }
    } catch {
      this.persistence = false;
    }
    rooms.forEach((room, index) => {
      const b = node("button", String(index + 1).padStart(2, "0") + " \xB7 " + room.short);
      b.type = "button";
      b.title = room.name;
      b.setAttribute("aria-pressed", String(room.id === this.room));
      b.addEventListener("click", () => this.select(room.id));
      this.directory.set(room.id, b);
      byId2("office-directory").append(b);
    });
    this.enter.addEventListener("click", () => void this.open());
    byId2("office-close").addEventListener("click", () => this.close());
    byId2("office-choose-mandate").addEventListener("click", () => {
      const input = byId2("limit");
      this.close(input);
      input.scrollIntoView({ block: "center", behavior: this.media.matches ? "instant" : "smooth" });
    });
    byId2("office-enlarge").addEventListener("click", () => this.enlarged ? this.dialog.close() : this.enlarge());
    byId2("office-modal-close").addEventListener("click", () => this.dialog.close());
    byId2("office-fullscreen-enter").addEventListener("click", () => officeFullscreen().open("facilities", byId2("office-fullscreen-enter")));
    document.addEventListener("office-fullscreen-change", () => {
      this.activity();
      requestAnimationFrame(() => this.renderer?.resize());
    });
    document.addEventListener("site-page-change", () => {
      this.activity();
      this.renderer?.resize();
    });
    document.addEventListener("office-amenity", (event) => {
      if (event.detail === "office" && officeFullscreen().mode === "facilities") officeFullscreen().inspection(true);
    });
    let backdrop = false;
    const outside = (e) => {
      const b = this.dialog.getBoundingClientRect();
      return e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
    };
    this.dialog.addEventListener("pointerdown", (e) => {
      backdrop = e.target === this.dialog && outside(e);
    });
    this.dialog.addEventListener("pointercancel", () => {
      backdrop = false;
    });
    this.dialog.addEventListener("click", (e) => {
      const dismiss = backdrop && e.target === this.dialog && outside(e);
      backdrop = false;
      if (dismiss) this.dialog.close();
    });
    this.dialog.addEventListener("close", () => {
      backdrop = false;
      this.enlarged = false;
      byId2("office-home-slot").append(this.root);
      byId2("office-enlarge").textContent = "Enlarge office";
      this.renderer?.resize();
      if (this.opened) byId2("office-enlarge").focus();
      else (this.exitFocus || this.enter).focus();
    });
    byId2("office-overview").addEventListener("click", () => {
      this.renderer?.overview();
      this.routeCamera(false);
    });
    byId2("office-walk").addEventListener("click", () => {
      if (!this.renderer) return;
      if (this.walking) {
        this.renderer.overview();
        return;
      }
      this.retainFile();
      this.renderer.walk(this.room);
      byId2("office-stage").scrollIntoView({ block: "nearest", behavior: "instant" });
      this.activity();
      this.canvas.focus({ preventScroll: true });
    });
    byId2("office-zoom-in").addEventListener("click", () => this.renderer?.zoom(-1));
    byId2("office-zoom-out").addEventListener("click", () => this.renderer?.zoom(1));
    document.querySelectorAll("[data-office-move]").forEach((b) => b.addEventListener("click", () => {
      byId2("office-stage").scrollIntoView({ block: "nearest", behavior: "instant" });
      this.activity();
      this.renderer?.move(b.dataset.officeMove);
    }));
    this.canvas.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !this.dialog.open && !this.design.editing) {
        this.renderer?.overview();
        byId2("office-walk").focus();
      }
    });
    byId2("office-pause").addEventListener("click", () => {
      if (!this.motion.checked || !this.renderer) return;
      this.paused = !this.paused;
      this.syncRenderer();
      this.playbackLabels();
    });
    byId2("office-replay").addEventListener("click", () => {
      if (!routeFor(this.archive.current()).length) return;
      this.seekRoute(0);
      this.paused = !this.renderer || !this.motion.checked;
      this.syncRenderer();
      this.playbackLabels();
    });
    byId2("office-next").addEventListener("click", () => {
      const route = routeFor(this.archive.current());
      if (!route.length) {
        this.status("A mandate must disclose a file before its recorded route can be stepped through.");
        return;
      }
      this.paused = true;
      this.seekRoute((this.routeIndex + 1) % route.length);
      this.playbackLabels();
    });
    this.fileSelect.addEventListener("focus", () => {
      this.offeredFiles = new Map(this.archive.files);
      this.offeredCompanions = new Map(this.archive.companions);
      this.retainFile();
    });
    this.fileSelect.addEventListener("blur", () => {
      this.offeredFiles.clear();
      this.offeredCompanions.clear();
      this.updateFiles();
    });
    byId2("office-evidence").addEventListener("focusin", () => this.retainFile());
    byId2("office-evidence").addEventListener("wheel", () => this.retainFile(), { passive: true });
    this.fileSelect.addEventListener("change", () => {
      const value = this.fileSelect.value;
      this.selectedMode = true;
      this.setLiveMode(false);
      this.archive.choose(value, this.offeredFiles.get(value), this.offeredCompanions.get(value));
      this.follow.checked = value === "latest";
      this.renderEvidence();
      this.updateRoute();
      this.syncRenderer();
    });
    this.follow.addEventListener("change", () => {
      if (this.follow.checked) {
        this.archive.selected = "latest";
        this.fileSelect.value = "latest";
        this.renderEvidence();
        this.updateRoute();
        this.syncRenderer();
      } else this.retainFile();
    });
    byId2("office-follow-route").addEventListener("change", () => {
      if (byId2("office-follow-route").checked && this.routeIndex >= 0) {
        const route = routeFor(this.archive.current());
        if (route[this.routeIndex]) this.select(route[this.routeIndex].room, false);
      }
      this.syncRenderer();
    });
    this.motion.addEventListener("change", () => {
      if (!this.motion.checked) finishReorganization();
      this.syncRenderer();
      this.playbackLabels();
    });
    this.media.addEventListener("change", () => {
      this.motion.checked = !this.media.matches;
      this.syncRenderer();
      this.playbackLabels();
    });
    byId2("office-quality").addEventListener("change", () => this.syncRenderer());
    byId2("office-offline").addEventListener("click", () => void this.saveOffline());
    if (!officePackKey()) {
      byId2("office-offline").hidden = true;
      byId2("office-offline-status").textContent = "The building and its documents are served by this site.";
    }
    byId2("office-share-copy").addEventListener("click", async () => {
      const input = byId2("office-share-link");
      try {
        await navigator.clipboard.writeText(input.value);
        byId2("office-share-status").textContent = "Visit link copied. It opens this room and prefills the mandate; counting starts when the recipient asks.";
      } catch {
        input.focus();
        input.select();
        byId2("office-share-status").textContent = "Copy the selected visit link with your browser\u2019s copy command.";
      }
    });
    byId2("office-companion-story").addEventListener("click", () => {
      const d = this.archive.companions.get(this.archive.current()?.ordinal || "");
      if (d) companionDialog().open(d, byId2("office-companion-story"));
    });
    const observer = new IntersectionObserver(() => this.activity(), { rootMargin: "100px" });
    observer.observe(byId2("office-stage"));
    let resizeFrame = 0;
    const sizeObserver = new ResizeObserver(() => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        this.renderer?.resize();
      });
    });
    sizeObserver.observe(byId2("office-stage"));
    sizeObserver.observe(this.canvas);
    for (const event of ["visibilitychange", "demo-desk-change", "score-dialog-change"]) document.addEventListener(event, () => this.activity());
    addEventListener("pagehide", (event) => {
      if (event.persisted) this.renderer?.active(false);
      else this.renderer?.dispose();
      stopSoundScope("walking");
    });
    addEventListener("pageshow", () => {
      this.activity();
      this.renderer?.resize();
    });
    this.renderRoom();
    this.updateFiles();
    this.updateRoute();
    const shared = parseTourLink(location.search);
    if (shared) {
      this.room = shared.room;
      this.selectedProp = roomById(shared.room)?.props.find((p) => p.id === shared.prop);
      this.renderRoom();
      if (shared.action !== void 0) this.respond(shared.action);
      void this.open(false);
    } else if (location.hash === "#office-tour") this.status("Welcome. Enter the office to open its 3D building and complete room directory.");
  }
  begin(mandate, mode = "mandate") {
    this.completedZero = false;
    this.archive.begin(mandate, mode);
    this.offeredFiles.clear();
    this.offeredCompanions.clear();
    this.follow.checked = true;
    this.routeKey = "";
    this.updateFiles();
    this.renderEvidence();
    this.updateRoute();
    this.syncRenderer();
    this.shareLink();
  }
  complete(zero = false) {
    if (zero && !this.archive.current()) {
      this.completedZero = true;
      this.updateRoute();
    }
  }
  receive(packet) {
    this.archive.receive(packet.events, packet.omitted);
    if (this.opened) this.renderEvidence();
  }
  disclose(mandate, folios) {
    if (mandate !== this.archive.mandate) return;
    this.archive.disclose(folios);
    if (this.follow.checked) this.archive.selected = "latest";
    if (this.opened) {
      this.updateFiles();
      this.renderEvidence();
      this.updateRoute();
      this.syncRenderer();
    }
  }
  resynchronize(folios, finds) {
    this.archive.resynchronize(folios, finds);
    if (this.opened) {
      this.updateFiles();
      this.renderEvidence();
      this.updateRoute();
      this.syncRenderer();
    }
  }
  inspect(f) {
    this.follow.checked = false;
    this.archive.inspect(f);
    this.updateFiles();
    this.renderEvidence();
    this.updateRoute();
    this.syncRenderer();
  }
  remember(d) {
    this.archive.remember(d);
    if (this.opened) {
      this.renderCompanion();
      this.syncRenderer();
    }
  }
  clearCompanions() {
    this.archive.companions.clear();
    this.offeredCompanions.clear();
    if (this.opened) {
      this.renderCompanion();
      this.syncRenderer();
    }
  }
  status(text2) {
    byId2("office-status").textContent = text2;
  }
  async open(scroll = true, focus = scroll) {
    if (!this.selectedMode && liveOffice.connection) this.setLiveMode(liveRunning());
    soundCue("office-door-open", void 0, "tour");
    this.opened = true;
    this.root.hidden = false;
    this.enter.hidden = true;
    const opening = ++this.opening;
    this.renderEvidence();
    this.updateRoute();
    this.updateFiles();
    if (focus) byId2(officeFullscreen().mode === "facilities" ? "office-fullscreen-exit" : "office-close").focus({ preventScroll: true });
    if (scroll) this.root.scrollIntoView({ behavior: this.media.matches ? "instant" : "smooth", block: "start" });
    if (this.renderer) {
      this.activity();
      this.renderer.resize();
      return;
    }
    const loading = byId2("office-loading");
    this.graphicsAvailable(false);
    loading.hidden = false;
    loading.replaceChildren(node("p", "Facilities is locating the building. The room directory and all inspections are already open."));
    try {
      this.module ||= import(releaseAsset("office-world.js").href);
      const module = await this.module;
      if (!this.opened || opening !== this.opening) return;
      let readiness;
      this.canvas.removeAttribute("data-rendered");
      this.canvas.dataset.module = releaseAsset("office-world.js").href;
      this.renderer = module.createOffice({ canvas: this.canvas, state: this.sceneState(), cameraOrbit: officeCameraFollow.orbit, onWalking: (moving) => soundLoop(moving ? "office-footsteps-loop" : void 0, "walking"), onRaceRacer: (index, id) => actOnRace(() => officeRace.support(index, id)), onRaceChoice: (index, id) => actOnRace(() => {
        const r = officeRace.snapshot;
        if (!r || r.id !== id) return;
        if (index === 0) officeRace.chooseRoute(r.route === "direct" ? "smooth" : "direct", id);
        else officeRace.chooseHandoff(r.handoff === "stop" ? "rolling" : "stop", id);
      }), onHeistSuspect: (index, id) => actOnHeist(() => officeHeist.intercept(index, id)), onHeistFootprint: () => actOnHeist(() => officeHeist.follow()), onFlightFan: (index, id) => officeFlight.turn(index, id), onFlightRunway: (room, id) => officeFlight.destination(room, id), onDecoration: (room, instance) => {
        if (this.room !== room) this.select(room);
        this.design.inspect(instance);
      }, onRoom: (id) => this.select(id), onAmenity: () => document.dispatchEvent(new CustomEvent("office-amenity", { detail: "office" })), onProp: (room, prop2) => {
        this.select(room);
        const p = roomById(room)?.props.find((x) => x.id === prop2);
        if (p) this.inspectProp(p);
      }, onStep: (index) => {
        this.routeIndex = index;
        this.highlightRoute();
        if (byId2("office-follow-route").checked && index >= 0) {
          const r = routeFor(this.archive.current())[index];
          if (r) this.select(r.room, false);
        }
        soundCue("file-arrives", void 0, "tour");
      }, onView: (view2) => {
        this.walking = view2 === "walk";
        byId2("office-walk").setAttribute("aria-pressed", String(this.walking));
        byId2("office-walk").textContent = this.walking ? "Return to cutaway" : "Walk in this room";
        byId2("office-walking-controls").hidden = !this.walking;
      }, onReady: () => {
        clearTimeout(readiness);
        loading.hidden = true;
        this.graphicsAvailable(true);
        this.playbackLabels();
        this.status("The estate is open. Select any room or object; its actual evidence and fictional arrangements are labeled separately.");
      }, onProblem: () => this.fallback() });
      this.canvas.dataset.renderer = "babylon";
      this.syncRenderer();
      if (this.room !== "reception" || this.selectedProp) this.renderer.selectRoom(this.room);
      this.activity();
      readiness = setTimeout(() => {
        if (this.opened && opening === this.opening && this.canvas.dataset.rendered !== "true") this.fallback();
      }, 2e4);
    } catch {
      this.module = void 0;
      if (this.opened && opening === this.opening) this.fallback();
    }
  }
  fallback() {
    this.renderer?.dispose();
    this.renderer = void 0;
    this.canvas.dataset.renderer = "directory";
    this.graphicsAvailable(false);
    this.playbackLabels();
    const loading = byId2("office-loading");
    loading.hidden = false;
    const retry = node("button", "Try the 3D display again");
    retry.type = "button";
    retry.addEventListener("click", () => void this.open(false, true));
    loading.replaceChildren(node("p", "The 3D display could not open. All eight rooms, thirty-two stories and recorded papers remain available through the directory."), retry);
    this.status("The office directory is open. The graphics display is unavailable on this visit.");
  }
  graphicsAvailable(value) {
    for (const id of ["office-overview", "office-walk", "office-zoom-in", "office-zoom-out"]) byId2(id).disabled = !value;
    this.canvas.tabIndex = value ? 0 : -1;
    if (value) this.canvas.removeAttribute("aria-hidden");
    else this.canvas.setAttribute("aria-hidden", "true");
  }
  close(target = this.enter) {
    officePutting.away();
    if (officeCustodial.driving) officeCustodial.end();
    this.design.close(false);
    if (officeFullscreen().mode === "facilities") officeFullscreen().close(false);
    this.exitFocus = target;
    this.opened = false;
    ++this.opening;
    this.renderer?.active(false);
    this.root.hidden = true;
    this.enter.hidden = false;
    if (this.dialog.open) this.dialog.close();
    target.focus();
    this.status("Your departure has been approved without an additional form. Reception is reviewing this precedent.");
  }
  enlarge() {
    this.enlarged = true;
    byId2("office-modal-slot").append(this.root);
    this.dialog.showModal();
    byId2("office-enlarge").textContent = "Return to page";
    this.renderer?.resize();
    byId2("office-modal-close").focus();
  }
  select(id, user = true) {
    if (!user && this.design.editing) return;
    if (user && !this.design.editing) {
      soundCue("office-door-open", void 0, "tour");
      document.dispatchEvent(new CustomEvent("score-inspection", { detail: { kind: "department", identity: id } }));
      this.retainFile();
      if (officeFullscreen().mode === "facilities") officeFullscreen().inspection(true);
    }
    this.room = id;
    this.selectedProp = void 0;
    this.selectedAction = void 0;
    this.renderRoom();
    this.syncRenderer();
    this.renderer?.selectRoom(id);
  }
  retainFile() {
    const file = this.archive.current();
    if (file) this.archive.selected = file.ordinal;
    this.follow.checked = false;
    this.fileSelect.value = this.archive.selected;
    this.routeCamera(false);
  }
  routeCamera(value) {
    byId2("office-follow-route").checked = value;
  }
  renderAddress() {
    this.root.dataset.room = this.room;
    document.dispatchEvent(new CustomEvent("office-location", { detail: { view: "office" } }));
    byId2("office-room-label").textContent = "Department " + String(rooms.findIndex((r) => r.id === this.room) + 1).padStart(2, "0") + " \xB7 Address " + officeEstate.current.placements.find((p) => p.room === this.room).address;
  }
  renderRoom() {
    this.design?.setRoom(this.room);
    const room = roomById(this.room);
    for (const [id, b] of this.directory) b.setAttribute("aria-pressed", String(id === this.room));
    this.renderAddress();
    byId2("office-room-title").textContent = room.name;
    byId2("office-room-subtitle").textContent = room.subtitle;
    const selected = this.selectedProp;
    byId2("office-props").replaceChildren(...room.props.map((p) => {
      const b = node("button", p.name);
      b.type = "button";
      b.setAttribute("aria-pressed", String(p.id === selected?.id));
      b.addEventListener("click", () => this.inspectProp(p));
      return b;
    }));
    if (officeDesign.approved[this.room].carpet === "green") {
      const play = node("button", "\u26F3 Play on the Executive Putting Green");
      play.type = "button";
      play.addEventListener("click", () => document.dispatchEvent(new Event("putting-open")));
      byId2("office-props").append(play);
    }
    if (selected) this.inspectProp(selected);
    else {
      byId2("office-story-title").textContent = "Welcome to " + room.short;
      byId2("office-story-text").textContent = "Select a named curiosity or click its object in the building. Facilities encourages looking closely while accepting no responsibility for what you notice.";
      byId2("office-story-answer").textContent = "";
      byId2("office-story-actions").replaceChildren();
    }
    this.curiosityLabel();
    this.renderEvidence();
    this.shareLink();
    this.playbackLabels();
  }
  inspectProp(p) {
    this.selectedProp = p;
    this.selectedAction = void 0;
    this.retainFile();
    this.visited.add(p.id);
    try {
      localStorage.setItem(curiosityKey, JSON.stringify([...this.visited]));
      this.persistence = true;
    } catch {
      this.persistence = false;
    }
    if (officeFullscreen().mode === "facilities") officeFullscreen().inspection(true);
    byId2("office-story-title").textContent = p.name;
    byId2("office-story-text").textContent = p.story;
    byId2("office-story-answer").textContent = "";
    byId2("office-story-actions").replaceChildren(...p.actions.map((a, index) => {
      const b = node("button", a.label);
      b.type = "button";
      b.addEventListener("click", () => this.respond(index));
      return b;
    }));
    for (const b of byId2("office-props").querySelectorAll("button")) b.setAttribute("aria-pressed", String(b.textContent === p.name));
    this.curiosityLabel();
    this.shareLink();
  }
  respond(index) {
    const action = this.selectedProp?.actions[index];
    if (!action) return;
    this.selectedAction = index;
    document.dispatchEvent(new CustomEvent("score-inspection", { detail: { kind: "curiosity", identity: this.selectedProp.id + ":" + index } }));
    byId2("office-story-answer").textContent = action.answer;
    this.renderer?.react(this.selectedProp.id, index);
    if (this.selectedProp.id !== "bel-doorbell") soundCue(propSounds[this.selectedProp.id] || "ui-paper-inspect", void 0, "tour");
    this.shareLink();
  }
  curiosityLabel() {
    byId2("office-curiosities").textContent = this.visited.size + " of 32 curiosities discovered." + (this.visited.size === 32 ? " Facilities appoints you Senior Visitor (Acting)." : "") + (this.persistence ? " Remembered in this browser." : " Storage is unavailable; this visit remembers them temporarily.");
  }
  updateFiles() {
    if (document.activeElement === this.fileSelect) return;
    const known = new Set(this.archive.files.keys());
    for (const option of [...this.fileSelect.options]) if (option.value !== "latest" && !known.has(option.value)) option.remove();
    for (const f of this.archive.files.values()) if (![...this.fileSelect.options].some((o) => o.value === f.ordinal)) {
      const o = node("option", "Ordinal " + f.ordinal + " \xB7 " + f.text);
      o.value = f.ordinal;
      this.fileSelect.append(o);
    }
    this.fileSelect.value = this.archive.selected;
  }
  renderEvidence() {
    const file = this.archive.current(), globals = file?.globals || this.archive.globals;
    const previous = this.lastEvidence;
    if (previous && previous.file === file && previous.room === this.room && previous.globals === globals) {
      this.renderCompanion();
      return;
    }
    this.lastEvidence = { file, room: this.room, globals };
    const events = this.archive.evidence(this.room);
    let source = file ? "File " + file.ordinal + " \xB7 disclosed text \u201C" + file.text + "\u201D. " + (file.cache === "HIT" ? "Institutional memory returned prior text; fresh production decisions are not inferred." : file.recorded ? "Only supplied execution records are shown." : "The complete production dossier was unavailable; supplied records remain identifiable.") : "No numerical file has been disclosed. These rooms are open for fictional inspection.";
    if (this.room === "executive") source += " The executive room is tour scenery, not an additional production approval.";
    if (file?.sourceOmitted || file?.omitted) source += " The source dossier or finite tour view omitted some records; the route is a summary.";
    byId2("office-evidence-source").textContent = source;
    byId2("office-evidence").replaceChildren(...events.map((e) => {
      const li = node("li");
      li.append(node("strong", e.office), node("p", e.finding));
      if (e.document) {
        const details = node("details"), summary = node("summary", "Inspect supplied document"), pre = node("pre", e.document.slice(0, 12e3) + (e.document.length > 12e3 ? "\n[First 12,000 of " + e.document.length + " characters shown.]" : ""));
        details.append(summary, pre);
        li.append(details);
      }
      return li;
    }));
    if (!events.length) byId2("office-evidence").append(node("li", file ? "No supplied decision for this department accompanies this file. Its furnishings and conversations are fictional tour content." : "Run a mandate to supply actual proceedings."));
    this.renderCompanion();
  }
  renderCompanion() {
    const d = this.archive.companions.get(this.archive.current()?.ordinal || "");
    byId2("office-companion").textContent = d ? "Appointed companion: " + d.companion.name + " \xB7 " + d.companion.rarity + ". This is a disclosed companion assignment, separate from the numerical output." : "";
    byId2("office-companion-story").hidden = !d;
  }
  updateRoute() {
    const file = this.archive.current(), route = routeFor(file), key5 = (file?.ordinal || "") + "|" + route.map((s) => s.room + ":" + s.source).join("|") + "|" + this.completedZero;
    if (key5 === this.routeKey) return;
    this.routeKey = key5;
    this.routeIndex = -1;
    byId2("office-route-status").textContent = file ? "Recorded route summary for " + file.ordinal + " \xB7 " + file.text + ". " + (this.archive.mode !== "mandate" ? "This is retained playback. " : "") + "The moving file illustrates these stops; it does not measure execution time." : this.completedZero ? "Zero\u2019s mandate is complete. No numerical file was needed. The estate\u2019s overhead remains fully funded." : "Run a mandate to supply a recorded file. Every room is open for fictional inspection.";
    byId2("office-route").replaceChildren(...route.map((s, i) => {
      const li = node("li"), b = node("button", i + 1 + ". " + roomById(s.room).short + " \xB7 " + s.source);
      b.type = "button";
      b.title = s.finding;
      b.addEventListener("click", () => {
        this.paused = true;
        this.routeIndex = i;
        this.renderer?.seek(i);
        this.select(s.room);
        this.highlightRoute();
        this.playbackLabels();
      });
      li.append(b);
      return li;
    }));
    this.playbackLabels();
    this.shareLink();
  }
  seekRoute(index) {
    const step = routeFor(this.archive.current())[index];
    if (!step) return;
    this.routeIndex = index;
    this.renderer?.seek(index);
    this.select(step.room, false);
    this.highlightRoute();
  }
  highlightRoute() {
    [...byId2("office-route").querySelectorAll("button")].forEach((b, i) => b.setAttribute("aria-pressed", String(i === this.routeIndex)));
  }
  playbackLabels() {
    const empty = routeFor(this.archive.current()).length === 0;
    for (const id of ["office-replay", "office-next"]) byId2(id).setAttribute("aria-disabled", String(empty));
    byId2("office-pause").setAttribute("aria-disabled", String(!this.motion.checked || !this.renderer));
    byId2("office-pause").textContent = !this.renderer ? "Use recorded stops" : !this.motion.checked ? "Animation off" : this.paused ? "Resume route" : "Pause route";
    byId2("office-pause").setAttribute("aria-pressed", String(this.paused));
  }
  puttingGesture(active) {
    this.renderer?.puttingGesture?.(active);
  }
  puttingPoint(x, y) {
    return this.renderer?.puttingPoint?.(x, y);
  }
  puttingAim(value) {
    this.renderer?.puttingAim?.(value);
  }
  puttingZoom(factor) {
    this.renderer?.puttingZoom?.(factor);
  }
  puttingOverview() {
    this.renderer?.puttingOverview?.();
  }
  sceneState() {
    const file = this.archive.current(), d = file ? this.archive.companions.get(file.ordinal) : void 0;
    return { traction: officeTraction.view, feline: officeFeline.snapshot, felineMesses: () => officeFeline.messes(), putting: officePutting.snapshot, puttingPlaying: officePutting.playing, design: officeDesign.displayed, designEditing: this.design?.editingState, designReaction: this.designReaction, room: this.room, route: routeFor(file), ordinal: file?.ordinal || "", text: file?.text || "", emoji: d?.companion.emoji, companionName: d?.companion.name, paused: this.paused, followRoute: !officePutting.playing && byId2("office-follow-route").checked, reducedMotion: !this.motion.checked, quality: byId2("office-quality").value, seed: tourSeed(this.archive.mandate), layout: officeEstate.displayed, relocation: officeEstate.relocation, heist: officeHeist.snapshot, flight: officeFlight.snapshot, race: officeRace.snapshot, custodial: officeCustodial.snapshot, custodialDriving: officeCustodial.driving };
  }
  syncRenderer() {
    try {
      const state = this.sceneState();
      if (this.liveMode) {
        state.followTarget = this.followingActivity ? officeCameraFollow.selected : void 0;
        state.cameraMode = this.followingActivity && state.followTarget?.kind !== "free" ? "follow" : "free";
        state.route = [];
        state.ordinal = this.liveCue?.step.ordinal || "";
        state.text = this.liveCue?.step.text || "";
        if (this.liveState?.design && !this.design?.editing) state.design = this.liveState.design;
      } else if (liveRunning()) {
        state.heist = void 0;
        state.flight = void 0;
        state.race = void 0;
      }
      this.renderer?.update(state);
      this.renderer?.direct(this.liveMode ? this.liveCue || null : null);
    } catch {
      this.fallback();
    }
  }
  syncLiveTransport() {
    const active = this.liveState ? ["running", "requesting"].includes(this.liveState.status) : !byId2("stop-reading").hidden;
    this.livePause.hidden = !this.liveMode || !active;
    this.livePause.disabled = !active;
    this.liveBar.querySelector("#office-stop-run").hidden = !this.liveMode || !active;
  }
  setLiveMode(value) {
    if (!value && officeCustodial.driving) officeCustodial.end();
    this.liveMode = value;
    this.root.dataset.tourMode = value ? "live" : "recorded";
    this.modeLive.setAttribute("aria-pressed", String(value));
    this.modeRecorded.setAttribute("aria-pressed", String(!value));
    this.activityFollow.hidden = !value;
    this.syncLiveTransport();
    this.liveStatus.hidden = !value;
    byId2("office-route").hidden = value;
    byId2("office-route-status").hidden = value;
    this.routePlayback.hidden = value;
    for (const id of ["office-pause", "office-next"]) byId2(id).hidden = value;
    this.syncRenderer();
  }
  presentLive(snapshot) {
    this.liveState = snapshot;
    this.liveCue = snapshot.cue;
    const activity = snapshot.heist ? "Stamp heist" : snapshot.flight ? "Paper airplane flight" : snapshot.race ? "Chair Grand Prix" : snapshot.cue?.step.event.office || "Reception";
    const text2 = (snapshot.paused ? "Paused" : snapshot.status === "running" ? "Live" : snapshot.status) + " \xB7 " + activity + " \xB7 " + snapshot.through + " / " + snapshot.mandate;
    if (this.liveStatus.textContent !== text2) this.liveStatus.textContent = text2;
    this.livePause.textContent = snapshot.paused ? "Resume run" : "Pause run";
    this.syncLiveTransport();
    this.syncRenderer();
  }
  async openDriving() {
    officePutting.away();
    this.design.close(false);
    this.selectedMode = true;
    this.setLiveMode(true);
    await this.open(false, false);
    byId2("office-stage").scrollIntoView({ block: "center", behavior: "instant" });
    this.canvas.focus({ preventScroll: true });
  }
  openLive() {
    this.selectedMode = true;
    this.setLiveMode(true);
    void this.open();
  }
  points(gain) {
    if (this.opened) this.renderer?.points?.(gain);
  }
  activity() {
    const rect = byId2("office-stage").getBoundingClientRect(), covered = !!document.querySelector("dialog[open]:not(#office-fullscreen):not(#office-modal):not(#design-studio)");
    this.renderer?.active(this.opened && document.body.dataset.sitePage === "demo" && !covered && rect.height > 0 && rect.bottom > -100 && rect.top < innerHeight + 100 && !document.hidden);
  }
  shareLink() {
    byId2("office-share-link").value = officeShare(scope, this.archive.mandate, this.room, this.selectedProp?.id, byId2("companion-strategy").value || "factor-resonance-v1", this.selectedAction, layoutToken(officeEstate.current), designToken(officeDesign.approved));
  }
  async saveOffline() {
    const b = byId2("office-offline");
    if (b.getAttribute("aria-disabled") === "true") return;
    b.setAttribute("aria-disabled", "true");
    byId2("office-offline-status").textContent = "Facilities is saving this release\u2019s 3D building\u2026";
    try {
      await saveOfficePack();
      byId2("office-offline-status").textContent = "The 3D office is saved for offline visits with this installed release.";
    } catch (error) {
      byId2("office-offline-status").textContent = "The offline building could not be saved: " + error.message + " You can keep exploring online.";
    } finally {
      b.setAttribute("aria-disabled", "false");
    }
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
  const kind = event.kind, office2 = event.office;
  if (kind.startsWith("HR_")) return { action: "recruit", room: "personnel", anchor: "personnel" };
  if (kind.startsWith("CACHE_") || kind.startsWith("PRECEDENT_")) return { action: "memory", room: "memory", anchor: "memory" };
  if (kind === "CONTINUATION" || kind === "EXTENDED_CONTINUATION") return { action: "boundary", room: "reception", anchor: "boundary" };
  if (kind.startsWith("PREMISES_")) {
    const action = kind === "PREMISES_RELEASE" ? "release" : kind === "PREMISES_DISCOVERY" ? "survey" : kind === "PREMISES_CERTIFICATE" ? "lease" : office2.includes("Allocation") ? "allocate" : office2.includes("Eviction") ? "evict" : office2.includes("Lease") || office2.includes("Auditor") ? "lease" : "survey";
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
function shotFor(room, anchor, hrIndex = -1, layout2 = foundingEstate) {
  const book = addresses(layout2), placement = book.placement(room), target = book.resolve({ room, station: anchor });
  const historicNorth = layout2.edition === 0 && placement.position.z > 0;
  const alpha = (historicNorth ? Math.PI / 2 : -Math.PI / 2 + placement.yaw) + (anchor === "glyph" ? 0.22 : anchor === "notary" ? -0.22 : anchor === "queue" ? -0.14 : anchor === "personnel" ? hrIndex % 2 === 0 ? -0.12 : 0.12 : 0.1);
  return { room, anchor, target, alpha, beta: layout2.edition > 0 || historicNorth ? 0.7 : anchor === "property" ? 0.85 : 0.93, radius: anchor === "glyph" ? 3.8 : anchor === "printer" ? 3.7 : anchor === "ledger" ? 3.9 : anchor === "boundary" ? 5.5 : 4.6 };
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
  const result = [], glyphs2 = [], hrStates = Array(7).fill(void 0);
  let previous = context.previous, tenantCode;
  for (const [index, event] of events.entries()) {
    const match = event.kind === "GLYPH_ACCEPTED" ? event.finding.match(/Accepted (FizzBuzz|Fizz|Buzz) position (\d+): character (\S), SKU ([^,]+)/) : null;
    if (match && glyphs2.length < 8) glyphs2.push({ product: match[1], position: Number(match[2]), character: match[3], sku: match[4] });
    const { action, room, anchor } = identifyAction(event, previous), hrIndex = personnelOffices.indexOf(event.office), shot = shotFor(room, anchor, hrIndex);
    const status = event.kind.slice(3);
    if (event.kind.startsWith("HR_") && hrIndex >= 0 && ["APPROVED", "REJECTED", "NOT_REACHED"].includes(status)) hrStates[hrIndex] = status;
    if (event.kind === "PREMISES_DISCOVERY") tenantCode = event.finding.match(/U\+[A-Fa-f0-9]{4,6}/)?.[0];
    const same = previous?.shot.room === room && previous.shot.anchor === anchor && (action !== "recruit" || previous.hrIndex === hrIndex);
    const distance7 = previous ? Math.hypot(previous.shot.target.x - shot.target.x, previous.shot.target.z - shot.target.z) : 0;
    const arriveMs = same ? 0 : previous?.shot.room === room ? 620 : 1350 + Math.round(distance7 * 15);
    const [workMs, holdMs] = duration(action, event.kind);
    const step = { id: context.id + ":" + index, event, source: context.source || "recorded", ordinal: context.ordinal || event.ordinal || "", text: context.text || "", action, shot, hasFile: context.hasFile ?? !!context.ordinal, publication: event.kind === "PUBLICATION" || event.kind === "DISCLOSE_OBSERVED", arriveMs, workMs, holdMs, glyphs: [...glyphs2], hrIndex, hrStates: [...hrStates], tenantCode };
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
var ObservationClock = class {
  elapsed = 0;
  last;
  allowed = false;
  step;
  travel;
  constructor(step, travel) {
    this.step = step;
    this.travel = travel;
  }
  tick(now, allow, manual = false, budget = { rate: 1, maxAdvanceMs: Infinity }) {
    const delta = this.last === void 0 || !this.allowed ? 0 : Math.max(0, now - this.last);
    this.last = now;
    this.allowed = allow;
    const advance = budget.rate === Infinity ? delta > 0 ? budget.maxAdvanceMs : 0 : delta * budget.rate;
    if (allow) {
      const next = manual ? stepDuration(this.step) : Math.min(stepDuration(this.step), this.elapsed + Math.min(advance, budget.maxAdvanceMs));
      this.elapsed = this.travel ? this.travel(this.elapsed, next - this.elapsed, delta) : next;
    }
    return cueAt(this.step, this.elapsed);
  }
};

// web/office-direction.ts
var lerp2 = (a, b, t) => a + (b - a) * t;
var angle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
var OfficeShotDirector = class {
  key = "";
  path = [];
  route(step, layout2) {
    const key5 = layoutToken(layout2) + "|" + step.origin?.room + "|" + step.origin?.station + "|" + step.shot.room + "|" + step.shot.anchor;
    if (key5 !== this.key) {
      this.key = key5;
      this.path = step.origin ? routes(layout2).route(step.origin, { room: step.shot.room, station: step.shot.anchor }) : [addresses(layout2).resolve({ room: step.shot.room, station: step.shot.anchor })];
    }
    return this.path;
  }
  duration(step, layout2) {
    if (!step.origin) return step.arriveMs;
    const same = step.origin.room === step.shot.room;
    if (same && step.origin.station === step.shot.anchor) return step.origin.hrIndex === step.hrIndex ? 0 : 620;
    return Math.round((same ? 650 : 1150) + routeLength(this.route(step, layout2)) / 6 * 1e3);
  }
  minimumFrames(step, layout2) {
    if (!step.arriveMs) return 0;
    const to = shotFor(step.shot.room, step.shot.anchor, step.hrIndex, layout2), from = step.origin ? shotFor(step.origin.room, step.origin.station, step.origin.hrIndex, layout2) : { alpha: -Math.PI / 2.6, beta: 0.88, radius: 33 };
    const rotation = Math.abs(Math.atan2(Math.sin(to.alpha - from.alpha), Math.cos(to.alpha - from.alpha)));
    return Math.ceil(Math.max(18, routeLength(this.route(step, layout2)) / 0.4, rotation / 0.045, Math.abs(to.beta - from.beta) / 0.025, Math.abs(to.radius - from.radius) / 0.65));
  }
  pose(cue, layout2) {
    const step = cue.step, to = shotFor(step.shot.room, step.shot.anchor, step.hrIndex, layout2), t = cue.travel;
    const from = step.origin ? shotFor(step.origin.room, step.origin.station, step.origin.hrIndex, layout2) : { ...to, target: { x: 0, y: 0.2, z: 0 }, alpha: -Math.PI / 2.6, beta: 0.88, radius: 33 };
    const p = cue.file ? { ...cue.file, y: 0 } : pointAlong(this.route(step, layout2), t), cross = !!step.origin && step.origin.room !== step.shot.room;
    const target = cue.file ? { x: p.x, y: to.target.y, z: p.z } : step.origin ? { x: p.x, y: lerp2(from.target.y, to.target.y, t) + Math.sin(t * Math.PI) * 0.3, z: p.z } : { x: lerp2(0, to.target.x, t), y: lerp2(0.2, to.target.y, t), z: lerp2(0, to.target.z, t) };
    return { target, file: { x: p.x, y: 0, z: p.z }, alpha: angle(from.alpha, to.alpha, t), beta: lerp2(from.beta, to.beta, t) - (cross ? Math.sin(t * Math.PI) * 0.12 : 0), radius: lerp2(from.radius, to.radius, t) + (cross ? Math.sin(t * Math.PI) * 5 : 0) };
  }
};
function rebaseObservation(elapsed, oldArrival, newArrival) {
  return elapsed < oldArrival && oldArrival > 0 ? elapsed / oldArrival * newArrival : Math.max(0, elapsed - oldArrival) + newArrival;
}

// web/office-cadence.ts
function officeCadenceRate(value) {
  return value === "1800" ? 0.5 : value === "225" ? 2 : value === "0" ? Infinity : 1;
}
var movingWork = /* @__PURE__ */ new Set(["wire", "recruit", "survey", "evict", "lease", "release", "deliver", "glyph", "assemble", "notarize", "print", "audit", "queue", "commit", "succession", "memory"]);
var OfficeCadenceGovernor = class {
  quality = "standard";
  interval = 1e3 / 60;
  cost = 0;
  samples = 0;
  slow = 0;
  recovered = 0;
  observeFrame(intervalMs, renderMs) {
    if (intervalMs <= 0) return false;
    this.interval += 0.15 * (Math.min(100, intervalMs) - this.interval);
    this.cost += 0.15 * (Math.min(100, Math.max(0, renderMs)) - this.cost);
    this.samples++;
    const struggling = this.interval > 28 || this.cost > 18;
    this.slow = struggling ? this.slow + 1 : 0;
    this.recovered = !struggling && this.interval < 20 && this.cost < 10 ? this.recovered + 1 : 0;
    const before = this.quality;
    if (this.samples >= 12 && this.slow >= 12) this.quality = "economy";
    else if (this.quality === "economy" && this.recovered >= 180) this.quality = "standard";
    return before !== this.quality;
  }
  budget(value, step, elapsed, arrivalFrames, painted, reducedMotion = false) {
    const rate = officeCadenceRate(value);
    if (!painted) return { rate, maxAdvanceMs: Infinity };
    let duration2, end, frames2;
    if (elapsed < step.arriveMs) {
      duration2 = step.arriveMs;
      end = step.arriveMs;
      frames2 = arrivalFrames;
    } else if (elapsed < step.arriveMs + step.workMs) {
      duration2 = step.workMs;
      end = step.arriveMs + step.workMs;
      frames2 = movingWork.has(step.action) ? 16 : 8;
    } else {
      duration2 = step.holdMs;
      end = step.arriveMs + step.workMs + step.holdMs;
      frames2 = 2;
    }
    return { rate, maxAdvanceMs: Math.max(0, Math.min(end - elapsed, duration2 / Math.max(1, reducedMotion ? 1 : frames2))) };
  }
};

// web/office-supervision.ts
var element = (id) => document.getElementById(id);
var OfficeSupervisionDesk = class {
  constructor(authority) {
    this.authority = authority;
    officeFeline.subscribe(() => this.updateScene());
    document.addEventListener("office-camera-follow-change", () => this.updateScene());
    officePutting.subscribe(() => this.updateScene());
    officeCustodial.subscribe(() => {
      this.pane.hidden = !this.displayEnabled;
      this.updateScene();
      this.activity();
    });
    officeHeist.subscribe(() => this.updateScene());
    officeFlight.subscribe(() => this.updateScene());
    officeRace.subscribe(() => this.updateScene());
    officeDesign.subscribe(() => this.updateScene());
    officeEstate.subscribe((event) => {
      this.updateScene();
      if (event.kind === "committed") {
        const label = element("supervision-current").querySelector("strong"), step = this.activeStep || this.lastStep;
        if (label && step) label.textContent = label.textContent.replace(/ · Address [A-D][1-3]$/, " \xB7 Address " + officeEstate.current.placements.find((p) => p.room === step.shot.room).address);
      }
      if (event.kind !== "progress") {
        this.syncControls();
        this.authority.wake();
      }
    });
    this.checkbox.addEventListener("change", () => this.applyMode(true));
    this.cadence.addEventListener("change", () => {
      this.pane.dataset.cadence = this.cadence.value;
      this.authority.wake();
    });
    element("supervision-zoom-in").addEventListener("click", () => this.cameraOrbit.zoom(0.85));
    element("supervision-zoom-out").addEventListener("click", () => this.cameraOrbit.zoom(1 / 0.85));
    element("supervision-camera-reset").addEventListener("click", () => this.cameraOrbit.reset());
    element("supervision-pause").addEventListener("click", () => {
      if (this.authority.reading()) this.authority.pause(!this.authority.paused());
    });
    element("supervision-next").addEventListener("click", () => {
      if (!this.authority.reading() || !this.authority.paused() || officeEstate.moving || officeIncidents.active) return;
      if (!element("office-fullscreen").open) element("mandate-output").scrollIntoView({ block: "start", behavior: "instant" });
      if (!liveRunning()) this.credits = 1;
      this.authority.wake();
    });
    const resize = new ResizeObserver(() => {
      this.renderer?.resize();
      this.activity();
    });
    resize.observe(element("supervision-stage"));
    new IntersectionObserver(() => this.activity(), { threshold: [0, 0.15] }).observe(element("supervision-stage"));
    document.addEventListener("visibilitychange", () => this.activity(true));
    document.addEventListener("site-page-change", () => this.activity(true));
    addEventListener("pageshow", () => this.activity(true));
    document.addEventListener("demo-desk-change", () => this.activity());
    document.addEventListener("demo-watch-layout", () => {
      this.activity();
      requestAnimationFrame(() => this.renderer?.resize());
    });
    document.addEventListener("office-fullscreen-change", () => {
      this.pane.hidden = !this.displayEnabled;
      this.activity();
      requestAnimationFrame(() => this.renderer?.resize());
    });
    this.media.addEventListener("change", () => this.updateScene());
    addEventListener("pagehide", (event) => {
      if (event.persisted) this.renderer?.active(false);
      else {
        this.interrupt();
        this.renderer?.dispose();
      }
      clearTimeout(this.readiness);
    });
    this.applyMode(false);
  }
  authority;
  checkbox = element("executive-hovering");
  cadence = element("display-speed");
  pane = element("supervision-pane");
  canvas = element("supervision-canvas");
  cameraOrbit = officeCameraFollow.orbit;
  media = matchMedia("(prefers-reduced-motion: reduce)");
  normalPaceHelp = element("pace-help").textContent || "";
  governor = new OfficeCadenceGovernor();
  paintedAt = 0;
  paintCompletedAt = 0;
  paintedCue;
  renderer;
  module;
  loading;
  ready = false;
  fallback = false;
  sceneActive = false;
  sceneStartedAt = 0;
  readiness;
  epoch = 0;
  serial = 0;
  cancelFrame;
  credits = 0;
  scheduler = new PresentationScheduler(() => this.visible());
  envelope;
  prefixDone = false;
  suffixDone = false;
  lastStep;
  activeStep;
  latestCue;
  packet;
  packetContexts = /* @__PURE__ */ new WeakMap();
  folio;
  published = false;
  companion;
  mandate = "15";
  mode = "mandate";
  observed = 0;
  get enabled() {
    return this.checkbox.checked;
  }
  // A practice drive can use this canvas without turning a text mandate into a scored 3D run.
  get displayEnabled() {
    return this.enabled || officeCustodial.driving || !!this.pane.closest("dialog[open]");
  }
  get generation() {
    return this.epoch;
  }
  get hasStepCredit() {
    return this.credits > 0;
  }
  points(gain) {
    if (this.sceneActive) this.renderer?.points?.(gain);
  }
  applyMode(user) {
    this.cadence.disabled = false;
    this.pane.dataset.cadence = this.cadence.value;
    this.pane.dataset.renderQuality = this.governor.quality;
    if (this.enabled) {
      this.pane.hidden = false;
      element("mandate-output").dataset.supervised = "true";
      element("pace-help").textContent = "Full Board Ratification doubles each deliberation. Interdepartmental Sign-Off preserves established ceremony; Emergency Delegated Authority halves it. Executive Fiat uses the fastest pace the office can present smoothly. Change cadence at any time; every recorded decision keeps its place.";
      if (!this.authority.reading()) this.current("Executive oversight is standing by for supplied proceedings. Run or replay a mandate to begin a new observation.");
      void this.ensureScene();
    } else {
      this.interrupt();
      this.pane.hidden = !this.displayEnabled;
      delete element("mandate-output").dataset.supervised;
      element("pace-help").textContent = this.normalPaceHelp;
    }
    this.activity();
    this.syncControls();
    document.dispatchEvent(new Event("demo-presentation-change"));
    if (user) this.authority.wake();
  }
  syncControls() {
    const reading2 = this.authority.reading(), paused6 = this.authority.paused();
    const button2 = element("supervision-pause");
    playbackIcon(button2, paused6 ? "play" : "pause", paused6 ? "Resume" : "Pause");
    button2.setAttribute("aria-disabled", String(!reading2));
    button2.setAttribute("aria-pressed", String(paused6));
    element("supervision-next").setAttribute("aria-disabled", String(!reading2 || !paused6 || officeEstate.moving || officeIncidents.active));
    if (officeEstate.moving && reading2) this.authority.notice("Facilities has suspended disclosure while all eight departments reconsider their addresses. Your pause and current decision are retained.");
    else if (officeIncidents.kind === "race" && reading2) this.authority.notice("The Grand Prix holds proceedings at this completed number. Your Pause setting is retained.");
    else if (officeIncidents.kind === "flight" && reading2) this.authority.notice("Paperwork is airborne. Proceedings will resume here after landing. Your Pause setting is retained.");
    else if (officeIncidents.active && reading2) this.authority.notice("The approval stamp is missing. Proceedings will resume at this decision when the chase resolves. Your Pause setting is retained.");
  }
  begin(mandate, mode = "mandate") {
    this.interrupt();
    this.mandate = mandate;
    this.mode = mode;
    this.envelope = void 0;
    this.packet = void 0;
    this.prefixDone = false;
    this.suffixDone = false;
    this.lastStep = void 0;
    this.activeStep = void 0;
    this.folio = void 0;
    this.published = false;
    this.companion = void 0;
    this.observed = 0;
    this.pane.dataset.observedSteps = "0";
    this.pane.dataset.state = "waiting";
    this.current("Reception is accepting the mandate. The executive is withholding trust.");
    this.renderer?.direct(null);
    this.updateScene();
    this.syncControls();
  }
  interrupt(preserveFinal = false) {
    officeIncidents.finish("cancelled");
    officeEstate.finish();
    this.epoch++;
    this.credits = 0;
    if (!preserveFinal) this.latestCue = void 0;
    this.cancelFrame?.();
    this.cancelFrame = void 0;
    this.scheduler.cancel();
    this.pane.dataset.state = "stopped";
  }
  receive(packet, start, count) {
    this.packet = packet;
    this.packetContexts.set(packet, { start, count });
    this.envelope = observationEnvelope(packet, start, count);
    this.prefixDone = false;
    this.suffixDone = false;
    this.serial++;
  }
  async prelude(current) {
    if (!this.enabled || this.prefixDone || !this.envelope) return;
    this.prefixDone = true;
    this.folio = void 0;
    this.companion = void 0;
    this.published = false;
    const steps = planOfficeSteps(this.envelope.prefix, { id: "prelude-" + this.serial, hasFile: false, previous: this.lastStep });
    await this.play(steps, current);
  }
  async observe(folio, current, publish) {
    if (!this.enabled) return;
    if (folio.packet && folio.packet !== this.packet) {
      await this.finishPacket(current);
      if (!current() || !this.enabled) return;
      const context = folio.packetContext || this.packetContexts.get(folio.packet);
      this.receive(folio.packet, context?.start || folio.ordinal, context?.count || 1);
    }
    await this.prelude(current);
    if (!current() || !this.enabled) return;
    this.folio = folio;
    this.published = false;
    this.companion = void 0;
    await this.play(planFolio(folio, "folio-" + this.serial + "-" + folio.ordinal, this.lastStep), current, () => {
      if (!current()) return;
      this.published = true;
      publish();
      this.updateScene();
    });
  }
  async finishPacket(current) {
    if (!this.enabled || !this.envelope || this.suffixDone) return;
    await this.prelude(current);
    if (!current() || !this.enabled) return;
    this.suffixDone = true;
    this.folio = void 0;
    this.companion = void 0;
    this.published = false;
    await this.play(planOfficeSteps(this.envelope.suffix, { id: "conclusion-" + this.serial, hasFile: false, previous: this.lastStep }), current);
  }
  async rehearsal(event, current, preceding = []) {
    if (!this.enabled) return;
    this.folio = void 0;
    this.companion = void 0;
    this.published = false;
    await this.play(planOfficeSteps([...preceding, event], { id: "rehearsal-" + ++this.serial, source: "rehearsal", hasFile: false, previous: this.lastStep }).slice(-1), current, void 0, preceding.length, 7);
  }
  remember(discovery) {
    if (!this.published || discovery.mandate !== this.mandate || discovery.assignment.ordinal !== this.folio?.ordinal) return;
    this.companion = discovery;
    this.updateScene();
  }
  clearCompanions() {
    this.companion = void 0;
    this.updateScene();
  }
  complete() {
    if (this.enabled) {
      this.pane.dataset.state = "complete";
      this.current("Observation is complete. The company is still withholding trust.");
    }
    this.syncControls();
  }
  presentLive(snapshot) {
    this.mandate = snapshot.mandate;
    this.observed = snapshot.observed;
    this.pane.dataset.observedSteps = String(this.observed);
    const cue = snapshot.cue;
    if (cue) {
      if (this.latestCue?.step.id !== cue.step.id) this.show(cue.step, snapshot.stepIndex, snapshot.stepCount, snapshot.status === "running" && this.enabled);
      this.latestCue = cue;
      this.activeStep = cue.step;
      this.pane.dataset.phase = cue.phase;
      this.folio = { ordinal: cue.step.ordinal, text: cue.step.text, events: [], cache: "UNKNOWN", recorded: true, runtime: {} };
      this.published = !!cue.step.ordinal && BigInt(cue.step.ordinal) <= BigInt(snapshot.through);
      this.updateScene();
      this.renderer?.direct(cue);
    }
    this.pane.dataset.state = snapshot.paused ? "paused" : snapshot.status;
    this.syncControls();
    this.activity();
    if (this.enabled) void this.ensureScene();
  }
  current(text2) {
    element("supervision-current").textContent = text2;
  }
  sceneState(step = this.activeStep || this.lastStep) {
    return { followTarget: officeCameraFollow.selected, cameraMode: officeCameraFollow.selected.kind === "free" ? "free" : "follow", traction: officeTraction.view, feline: officeFeline.snapshot, felineMesses: () => officeFeline.messes(), putting: officePutting.snapshot, design: liveOffice.snapshot?.design || officeDesign.approved, room: step?.shot.room || "reception", route: [], ordinal: this.folio?.ordinal || "", text: this.published ? this.folio?.text || "" : "PENDING", emoji: this.companion?.companion.emoji, companionName: this.companion?.companion.name, paused: officeCustodial.driving ? this.authority.paused() : true, reducedMotion: this.media.matches, quality: this.governor.quality, seed: tourSeed(this.mandate), layout: officeEstate.displayed, relocation: officeEstate.relocation, heist: officeHeist.snapshot, flight: officeFlight.snapshot, race: officeRace.snapshot, custodial: officeCustodial.snapshot, custodialDriving: officeCustodial.driving };
  }
  painted(frame) {
    this.paintedAt = frame.now;
    this.paintedCue = frame.cue;
    if (this.governor.observeFrame(frame.intervalMs, frame.renderMs)) {
      this.pane.dataset.renderQuality = this.governor.quality;
      this.updateScene();
    }
    this.paintCompletedAt = performance.now();
  }
  updateScene(step = this.activeStep || this.lastStep) {
    try {
      this.renderer?.update(this.sceneState(step));
    } catch (error) {
      this.graphicsFailure(String(error));
    }
  }
  visible() {
    if (!this.displayEnabled || document.hidden || document.querySelector("dialog[open]:not(#office-fullscreen):not(#tablet-fired)")) return false;
    if (document.body.classList.contains("demo-page") && document.body.dataset.desk !== "observe") return false;
    const rect = element("supervision-stage").getBoundingClientRect(), bottom = innerHeight - (document.querySelector("#discovery-register")?.getBoundingClientRect().height || 0);
    return rect.width > 0 && Math.min(rect.bottom, bottom) - Math.max(rect.top, 0) >= Math.min(60, rect.height * 0.2);
  }
  activity(force = false) {
    if (document.hidden && this.renderer) {
      const renderer = this.renderer;
      this.renderer = void 0;
      this.ready = false;
      this.sceneActive = false;
      this.paintedCue = void 0;
      this.paintedAt = 0;
      this.paintCompletedAt = 0;
      clearTimeout(this.readiness);
      this.canvas.removeAttribute("data-rendered");
      this.canvas.dataset.renderer = "suspended";
      try {
        renderer.dispose(true);
      } catch {
      }
      const replacement = this.canvas.cloneNode(true);
      this.canvas.replaceWith(replacement);
      this.canvas = replacement;
    }
    const rect = this.canvas.getBoundingClientRect(), active = this.visible() && !this.canvas.hidden && rect.width > 0 && rect.height > 0;
    if (force || active !== this.sceneActive) {
      this.sceneActive = active;
      this.sceneStartedAt = performance.now();
      if (force && active) this.renderer?.active(false);
      this.renderer?.active(active);
      if (active) {
        this.renderer?.resize();
        if (this.renderer && !this.ready) this.armReadiness();
      }
    }
    if (active && this.ready && !this.fallback && performance.now() - Math.max(this.sceneStartedAt, this.paintCompletedAt) > 3e3) {
      this.graphicsFailure("No completed visible frame for three seconds.");
      return;
    }
    if (active && !this.renderer && !this.fallback && !this.loading) void this.ensureScene();
    this.scheduler.refresh();
  }
  // Activation rearms this allowance: time spent in another view is not a failed
  // graphics attempt, and must not consume the first visible frame's deadline.
  armReadiness() {
    clearTimeout(this.readiness);
    this.readiness = setTimeout(() => {
      if (this.ready || !this.displayEnabled) return;
      if (this.sceneActive) this.graphicsFailure();
      else this.armReadiness();
    }, 2e4);
  }
  async ensureScene() {
    if (!this.visible()) return;
    if (this.renderer) {
      this.activity();
      this.renderer.resize();
      return;
    }
    if (this.fallback) return;
    if (this.loading) return this.loading;
    this.loading = (async () => {
      try {
        this.module ||= import(releaseAsset("office-world.js").href);
        const module = await this.module;
        if (!this.visible()) return;
        this.canvas.hidden = false;
        this.canvas.dataset.module = releaseAsset("office-world.js").href;
        this.canvas.dataset.renderer = "babylon";
        this.renderer = module.createOffice({ canvas: this.canvas, state: this.sceneState(), interactive: false, cameraOrbit: this.cameraOrbit, onRoom: () => {
        }, onProp: () => {
        }, onStep: () => {
        }, onView: () => {
        }, onRaceRacer: (index, id) => actOnRace(() => officeRace.support(index, id)), onRaceChoice: (index, id) => actOnRace(() => {
          const r = officeRace.snapshot;
          if (!r || r.id !== id) return;
          if (index === 0) officeRace.chooseRoute(r.route === "direct" ? "smooth" : "direct", id);
          else officeRace.chooseHandoff(r.handoff === "stop" ? "rolling" : "stop", id);
        }), onHeistSuspect: (index, id) => actOnHeist(() => officeHeist.intercept(index, id)), onHeistFootprint: () => actOnHeist(() => officeHeist.follow()), onFlightFan: (index, id) => officeFlight.turn(index, id), onFlightRunway: (room, id) => officeFlight.destination(room, id), onFrame: (frame) => this.painted(frame), onReady: () => {
          this.ready = true;
          if (this.latestCue) this.renderer?.direct(this.latestCue);
          clearTimeout(this.readiness);
          const loading = element("supervision-loading"), focused = loading.contains(document.activeElement);
          loading.hidden = true;
          if (focused) element("supervision-title").focus({ preventScroll: true });
        }, onProblem: () => this.graphicsFailure() });
        this.sceneActive = !this.visible();
        this.activity();
        this.renderer.resize();
        this.armReadiness();
      } catch {
        this.module = void 0;
        this.graphicsFailure();
      }
    })().finally(() => {
      this.loading = void 0;
    });
    return this.loading;
  }
  graphicsFailure(reason = "The office renderer could not finish opening.") {
    console.warn("Office graphics fallback:", reason);
    clearTimeout(this.readiness);
    const renderer = this.renderer;
    this.renderer = void 0;
    this.ready = true;
    this.fallback = true;
    this.canvas.hidden = true;
    this.canvas.dataset.renderer = "evidence";
    try {
      renderer?.dispose();
    } catch {
    }
    this.activity();
    if (document.activeElement === this.canvas) element("supervision-title").focus({ preventScroll: true });
    const loading = element("supervision-loading");
    loading.hidden = false;
    const retry = node("button", "Requisition another graphics attempt");
    retry.type = "button";
    retry.addEventListener("click", () => {
      this.fallback = false;
      this.ready = false;
      this.module = void 0;
      this.canvas.removeAttribute("data-rendered");
      loading.replaceChildren(node("p", "Facilities is arranging another graphics interview\u2026"));
      element("supervision-title").focus({ preventScroll: true });
      void this.ensureScene();
    });
    loading.replaceChildren(node("p", "The 3D display is unavailable. Executive observation continues through the supplied evidence below. The numbers remain employable."), retry);
  }
  show(step, index, total, announce2 = true) {
    this.activeStep = step;
    this.pane.dataset.room = step.shot.room;
    document.dispatchEvent(new CustomEvent("office-location", { detail: { view: "supervision" } }));
    this.pane.dataset.kind = step.event.kind;
    this.pane.dataset.ordinal = step.ordinal;
    this.pane.dataset.action = step.action;
    this.pane.dataset.state = "running";
    const status = element("supervision-current");
    status.replaceChildren(node("strong", index + 1 + " / " + total + " \xB7 " + step.event.office + " \xB7 Address " + officeEstate.current.placements.find((p) => p.room === step.shot.room).address), document.createTextNode(step.event.finding));
    if (announce2) this.authority.notice((this.authority.paused() ? "Paused observation" : "Observing") + " \xB7 " + (index + 1) + " / " + total + " \xB7 " + step.event.office);
    element("supervision-caption").scrollTop = 0;
    const source = step.source === "rehearsal" ? "Read-only personnel specimen. Numerical output is retained." : step.source === "disclosure" ? "Observed result or cache receipt. Fresh production work is not inferred." : this.mode === "replay" ? "Retained Java evidence. No business operation is being repeated." : "Recorded Java evidence. The operation has already completed; its UI disclosure is being choreographed.";
    element("supervision-source").textContent = source + (this.envelope?.omitted ? " The source dossier omitted " + this.envelope.omitted + " entries; absent work is not reconstructed." : "");
    element("supervision-document").textContent = JSON.stringify(step.event, null, 2).slice(0, 12e3);
    const progress = element("supervision-progress");
    progress.max = total;
    progress.value = index;
    progress.setAttribute("aria-label", "Observed decisions" + (step.ordinal ? " for ordinal " + step.ordinal : ""));
    this.updateScene(step);
  }
  async play(steps, current, publish, offset = 0, total = steps.length) {
    const epoch = this.epoch;
    void this.ensureScene();
    if (epoch !== this.epoch || !current() || !this.enabled) return;
    for (const [index, step] of steps.entries()) {
      if (epoch !== this.epoch || !current() || !this.enabled) return;
      const done = await this.playOne(step, index + offset, total, epoch, current, publish);
      if (!done) return;
      this.lastStep = step;
    }
  }
  playOne(step, index, total, epoch, current, publish) {
    return new Promise((resolve) => {
      const director = new OfficeShotDirector();
      step = { ...step, arriveMs: director.duration(step, officeEstate.current) };
      let layoutKey = layoutToken(officeEstate.current), arrivalFrames = director.minimumFrames(step, officeEstate.current);
      let blockedMs = 0, vomited = false;
      let vomit;
      let travel;
      const clock = new ObservationClock(step, (elapsed, requested, delta) => {
        const floor2 = officeFeline.floor;
        if (!floor2) return elapsed + requested;
        travel ??= new TabletMessTravel(floor2, director.route(step, officeEstate.current), step.arriveMs, stepDuration(step));
        travel.elapsed = elapsed;
        travel.route(director.route(step, officeEstate.current), step.arriveMs, stepDuration(step));
        const next = delta > 0 ? travel.advance(delta, requested / delta) : elapsed;
        if (travel.blocked) {
          blockedMs += delta;
          if (!vomited) {
            vomit = officeFeline.vomit(travel.position);
            vomited = true;
          }
        } else {
          blockedMs = 0;
          vomited = false;
          vomit = void 0;
        }
        return next;
      });
      let shown = false, published = false, worked = false, manual = false, settled = false, clockAt = 0;
      const reportWork = () => {
        if (worked) return;
        worked = true;
        soundCue(productionSound(step), this.epoch + ":" + step.id, "production");
        if (this.mode === "mandate" && step.source === "recorded") this.authority.worked?.(step);
      };
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        this.scheduler.cancel();
        if (this.cancelFrame === cancel) this.cancelFrame = void 0;
        resolve(ok);
      };
      const cancel = () => finish(false);
      this.cancelFrame = cancel;
      const frame = (now) => {
        if (epoch !== this.epoch || !this.enabled || !current()) {
          finish(false);
          return;
        }
        const key5 = layoutToken(officeEstate.current);
        if (key5 !== layoutKey) {
          const arrival = director.duration(step, officeEstate.current);
          clock.elapsed = rebaseObservation(clock.elapsed, step.arriveMs, arrival);
          step.arriveMs = arrival;
          arrivalFrames = director.minimumFrames(step, officeEstate.current);
          layoutKey = key5;
          this.updateScene(step);
        }
        this.activity();
        const moving = officeEstate.moving || officeIncidents.active, paused6 = this.authority.paused();
        if (!shown) {
          if (!moving && (!paused6 || this.credits > 0)) {
            shown = true;
            this.show(step, index, total);
          } else {
            this.scheduler.request(frame);
            return;
          }
        }
        if (!moving && paused6 && this.credits > 0) {
          this.credits = 0;
          manual = true;
        }
        const allow = !moving && (!paused6 || manual);
        const painting = this.sceneActive && this.ready && !this.fallback;
        clockAt = Math.max(clockAt, painting ? this.paintedAt : now);
        const cue = clock.tick(clockAt, allow, manual, this.governor.budget(this.cadence.value, step, clock.elapsed, arrivalFrames, this.sceneActive, this.media.matches));
        if (travel) {
          cue.file = { ...travel.position };
          cue.vomit = vomit;
          cue.blocked = travel.blocked;
          cue.vomiting = travel.blocked && blockedMs < 1800;
          cue.vomitPhase = Math.min(1, blockedMs / 1800);
        }
        if (travel?.blocked && blockedMs >= 1800 && !officeCustodial.snapshot?.unlocked) {
          cue.fired = true;
          cue.vomiting = false;
          cue.vomitPhase = 1;
          this.latestCue = cue;
          this.renderer?.direct(cue);
          document.dispatchEvent(new CustomEvent("office-live-cue", { detail: cue }));
          document.dispatchEvent(new Event("tablet-fired"));
          finish(false);
          return;
        }
        this.latestCue = cue;
        document.dispatchEvent(new CustomEvent("office-live-cue", { detail: cue }));
        if (this.ready) this.renderer?.direct(cue);
        if (this.pane.dataset.phase !== cue.phase) {
          this.pane.dataset.phase = cue.phase;
          element("supervision-progress").title = cue.phase === "arrival" ? "Arriving at the next office" : cue.phase === "work" ? "The supplied decision is being illustrated" : "A mandatory opportunity for executive contemplation";
        }
        if (allow && clock.elapsed >= step.arriveMs + step.workMs && (!painting || manual || this.paintedCue?.step.id === step.id && this.paintedCue.work === 1)) {
          reportWork();
          if (step.publication && !published) {
            published = true;
            publish?.();
          }
        }
        if (cue.complete) {
          const acknowledge = () => {
            if (epoch !== this.epoch || !current()) {
              finish(false);
              return;
            }
            this.activity();
            if (officeEstate.moving || officeIncidents.active || this.sceneActive && this.ready && !this.fallback && !manual && (this.paintedCue?.step.id !== step.id || !this.paintedCue.complete)) {
              this.scheduler.request(acknowledge);
              return;
            }
            reportWork();
            if (step.publication && !published) {
              published = true;
              publish?.();
            }
            this.observed++;
            this.pane.dataset.observedSteps = String(this.observed);
            this.pane.dataset.state = "held";
            element("supervision-progress").value = index + 1;
            finish(true);
          };
          this.scheduler.request(acknowledge);
        } else this.scheduler.request(frame);
      };
      this.scheduler.request(frame);
    });
  }
};

// web/office-reorganization.ts
var announcement = node("p");
announcement.className = "estate-announcement";
announcement.setAttribute("role", "status");
announcement.setAttribute("aria-live", "polite");
announcement.setAttribute("aria-atomic", "true");
document.body.append(announcement);
var announce = (text2) => {
  const parent = document.querySelector("#office-fullscreen[open] #office-fullscreen-surface, #office-modal[open]") || document.body;
  if (announcement.parentElement !== parent) parent.append(announcement);
  if (announcement.textContent !== text2) announcement.textContent = text2;
};
var ReorganizationPanel = class {
  constructor(container) {
    this.container = container;
    container.classList.add("reorganization-panel");
    this.button.type = "button";
    this.button.className = "button button-secondary";
    this.button.addEventListener("click", () => {
      if (officeEstate.moving) return;
      try {
        requestReorganization();
      } catch (error) {
        this.status.textContent = error instanceof Error ? error.message : "Facilities has deferred certainty.";
        announce(this.status.textContent);
      }
    });
    this.status.className = "field-help";
    this.notice.className = "field-help";
    const summary = node("summary", "Inspect the current workplace arrangement");
    summary.addEventListener("click", (event) => {
      if (!this.details.open && this.firstOpen) {
        event.preventDefault();
        this.expand();
      }
    });
    this.details.append(summary);
    this.map.className = "estate-map";
    this.map.setAttribute("role", "list");
    this.map.setAttribute("aria-label", "Current estate floorplan");
    this.table.className = "estate-addresses";
    this.scroll.className = "estate-minutes";
    this.scroll.tabIndex = 0;
    this.scroll.setAttribute("role", "region");
    this.scroll.setAttribute("aria-label", "Minutes of Spatial Achievement");
    this.scroll.append(this.empty, this.minutes);
    this.perk.hidden = true;
    this.perk.className = "estate-perk";
    const share = node("input");
    share.type = "url";
    share.hidden = true;
    share.readOnly = true;
    share.setAttribute("aria-label", "Reorganization visit link");
    const copy = node("button", "Copy This Approved Chaos");
    copy.type = "button";
    copy.addEventListener("click", async () => {
      const input = document.getElementById("limit"), authority = document.getElementById("authorize-companion-strategy") || document.getElementById("companion-strategy");
      let mandate = "15";
      try {
        mandate = String(parseMandate(input.value));
      } catch {
      }
      const room = document.getElementById(this.view === "office" ? "office-experience" : "supervision-pane")?.dataset.room || "reception";
      const visit = this.view === "office" ? document.getElementById("office-share-link").value : officeShare(scope, mandate, room, void 0, authority.value, void 0, layoutToken(officeEstate.current));
      const currentVisit = new URL(visit);
      currentVisit.searchParams.set("limit", mandate);
      currentVisit.searchParams.set("authority", authority.value);
      currentVisit.searchParams.set("estate", layoutToken(officeEstate.current));
      currentVisit.searchParams.set("decor", designToken(officeDesign.approved));
      share.value = currentVisit.href;
      share.hidden = false;
      try {
        await navigator.clipboard.writeText(currentVisit.href);
        announce("Approved chaos copied. The link reproduces this estate and prefills a mandate; it never starts counting automatically.");
      } catch {
        share.focus();
        share.select();
        announce("Copy the selected visit link using your browser copy command.");
      }
    });
    const sharing = node("div");
    sharing.className = "estate-controls estate-sharing";
    sharing.append(copy, share);
    this.details.append(sharing, this.map, this.perk, this.table, node("h3", "Minutes of Spatial Achievement"), node("p", "The latest ten transformations are retained in this tab. These distances describe illustrated desk-to-desk paper routes in scene units; they are not service response times."), this.scroll);
    this.skip.type = "button";
    this.skip.addEventListener("click", () => {
      this.button.focus({ preventScroll: true });
      finishReorganization();
    });
    this.progress.max = 1;
    this.progress.setAttribute("aria-label", "Facilities relocation progress");
    const controls = node("div");
    controls.className = "estate-controls";
    controls.append(this.button, this.skip, this.progress);
    container.append(node("p", "Facilities improves the same eight departments by putting them somewhere else. Each announcement alternates a 2\xD74 estate with a 3\xD73 estate, sometimes making room for a thoroughly conditional perk. Disclosure waits during the move; Java does no additional work."), controls, this.status, this.notice, this.details);
    officeEstate.subscribe((event) => {
      this.transaction();
      if (event.kind === "committed" || event.kind === "cancelled") this.render();
      if (event.kind === "committed") announce("Facilities declares victory. " + estateLabel(officeEstate.current) + ". Proceedings may resume at the interrupted decision.");
    });
    document.addEventListener("office-location", (event) => {
      const detail = event.detail;
      if (detail.view === this.view) this.highlight();
    });
    document.addEventListener("office-amenity", (event) => {
      if (event.detail === this.view) {
        this.expand();
        this.inspectAmenity(this.details.querySelector("summary"));
      }
    });
    this.render();
    this.transaction();
  }
  container;
  button = node("button", "Announce Another Reorganization");
  status = node("p");
  notice = node("p");
  details = node("details");
  table = node("table");
  skip = node("button", "Waive the Moving Ceremony");
  progress = node("progress");
  phase = "";
  map = node("ol");
  minutes = node("ol");
  scroll = node("div");
  memoNodes = /* @__PURE__ */ new Map();
  empty = node("p", "No transformations are recorded yet. The company is coping with the unsettling adequacy of its existing furniture.");
  firstOpen = true;
  perk = node("section");
  perkTrigger;
  expand() {
    const first = this.firstOpen;
    this.firstOpen = false;
    this.details.open = true;
    if (first) this.scroll.scrollTop = this.scroll.scrollHeight;
  }
  get view() {
    return this.container.id.startsWith("supervision") ? "supervision" : "office";
  }
  setReading(_reading) {
    this.button.title = "Authorize a new arrangement of the same responsibilities. Current proceedings wait for Facilities.";
  }
  transaction() {
    const r = officeEstate.relocation;
    this.button.setAttribute("aria-disabled", String(!!r));
    if (!r && document.activeElement === this.skip) this.button.focus({ preventScroll: true });
    this.skip.hidden = !r;
    this.progress.hidden = !r;
    if (!r) {
      this.phase = "";
      return;
    }
    this.progress.value = r.progress;
    this.container.dataset.relocationPhase = r.phase;
    if (this.phase !== r.phase) {
      this.phase = r.phase;
      const text2 = { packing: "Packing every department. Responsibilities are being carefully separated from accountability.", moving: "All eight offices are in transit. The moving boxes have been granted acting management authority.", unpacking: "Unpacking the approved future. These addresses remain provisional until Facilities declares victory.", returning: "Returning to the interrupted decision. No work has been repeated; no responsibility has been reduced." }[r.phase];
      this.status.textContent = text2;
      announce(text2);
    }
  }
  highlight() {
    const room = document.getElementById(this.view === "office" ? "office-experience" : "supervision-pane")?.dataset.room || "reception";
    for (const cell2 of this.map.children) {
      if (cell2.dataset.room === room) cell2.setAttribute("aria-current", "location");
      else cell2.removeAttribute("aria-current");
    }
  }
  inspectAmenity(trigger) {
    const l = officeEstate.current;
    if (!l.amenity) return;
    this.perkTrigger = trigger;
    const specimen = amenities[l.amenity.kind], title2 = node("h3", specimen.name + " \xB7 " + estateLabel(l) + " / " + l.amenity.address), answer = node("p");
    answer.setAttribute("role", "status");
    answer.setAttribute("aria-live", "polite");
    answer.setAttribute("aria-atomic", "true");
    title2.tabIndex = -1;
    const actions = node("div");
    actions.className = "estate-controls";
    for (const action of specimen.actions) {
      const button2 = node("button", action.label);
      button2.type = "button";
      button2.addEventListener("click", () => {
        answer.textContent = action.answer;
        if (l.amenity?.kind === "breakroom" && action.label === "Request a coffee") soundCue("prop-coffee-pour", void 0, "tour");
      });
      actions.append(button2);
    }
    const close = node("button", "Close amenity inspection");
    close.type = "button";
    close.addEventListener("click", () => {
      this.perk.hidden = true;
      (this.perkTrigger?.isConnected ? this.perkTrigger : this.details.querySelector("summary"))?.focus({ preventScroll: true });
    });
    this.perk.replaceChildren(title2, node("p", "Fictional Facilities specimen. This perk has no role in the recorded numerical proceedings."), node("p", specimen.story), actions, answer, close);
    this.perk.hidden = false;
    title2.focus({ preventScroll: true });
    this.perk.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
  appendMemo(m) {
    const li = node("li");
    li.append(node("h4", "Transformation " + m.to.edition + ": " + m.title), node("p", m.rationale), node("p", m.finding + " Mean illustrated commute: " + m.before.toFixed(1) + " \u2192 " + m.after.toFixed(1) + " scene units."));
    const moves = node("ul");
    for (const p of m.to.placements) {
      const name = rooms.find((r) => r.id === p.room).short;
      moves.append(node("li", name + ": " + qualifiedAddress(m.from, p.room) + " \u2192 " + qualifiedAddress(m.to, p.room)));
    }
    li.append(moves);
    this.minutes.append(li);
    this.memoNodes.set(m.to.edition, li);
  }
  render() {
    const l = officeEstate.current;
    delete this.container.dataset.relocationPhase;
    this.status.textContent = estateLabel(l) + (l.amenity ? " \xB7 " + l.amenity.kind + " at " + l.amenity.address : " \xB7 all available space is committed to seriousness");
    this.container.dataset.estateEdition = String(l.edition);
    this.notice.textContent = estateRecords.notice;
    this.notice.hidden = !estateRecords.notice;
    const head = node("thead"), row = node("tr");
    for (const name of ["Department", "Address", "Partition policy"]) {
      const th = node("th", name);
      th.scope = "col";
      row.append(th);
    }
    head.append(row);
    const body = node("tbody"), cells = [];
    for (let slot = 0; slot < l.rows * l.columns; slot++) {
      const p = l.placements.find((p2) => p2.slot === slot), cell2 = node("li");
      if (p) {
        cell2.dataset.room = p.room;
        const theme = partitionStyles.find((s) => s.id === p.partition), name = rooms.find((r) => r.id === p.room).short;
        cell2.append(node("strong", p.address), node("span", name));
        const tr = node("tr");
        tr.append(node("td", name), node("td", p.address), node("td", theme ? theme.name + " \xB7 " + theme.claim : "Founding architectural certainty"));
        body.append(tr);
      } else if (l.amenity) {
        const a = l.amenity, button2 = node("button", "Inspect " + a.kind + " at " + a.address);
        button2.type = "button";
        button2.addEventListener("click", () => this.inspectAmenity(button2));
        cell2.append(node("strong", a.address), button2);
        const tr = node("tr");
        tr.append(node("td", a.kind === "atrium" ? "Atrium: Chief Growth Officer in residence" : "Breakroom: mandatory optional restoration"), node("td", a.address), node("td", "The company is accommodating the appearance of a perk."));
        body.append(tr);
      }
      cells.push(cell2);
    }
    if (this.map.contains(document.activeElement)) {
      this.details.querySelector("summary")?.focus({ preventScroll: true });
    }
    this.map.style.setProperty("--estate-columns", String(l.columns));
    this.map.replaceChildren(...cells);
    this.map.setAttribute("aria-label", "Current estate floorplan: " + estateLabel(l));
    this.highlight();
    this.table.replaceChildren(node("caption", "Current department addresses"), head, body);
    this.empty.hidden = estateRecords.history.length > 0;
    const following = this.scroll.scrollHeight - this.scroll.clientHeight - this.scroll.scrollTop < 24, ids = new Set(estateRecords.history.map((m) => m.to.edition));
    for (const [id, el] of this.memoNodes) if (!ids.has(id)) {
      el.remove();
      this.memoNodes.delete(id);
    }
    for (const memo of estateRecords.history) if (!this.memoNodes.has(memo.to.edition)) this.appendMemo(memo);
    if (!estateRecords.history.length) this.minutes.setAttribute("aria-label", "No transformations have been recorded in this tab.");
    else this.minutes.removeAttribute("aria-label");
    if (this.details.open && following) this.scroll.scrollTop = this.scroll.scrollHeight;
  }
};

// web/shared-encounter.ts
var previousReferral = "";
function prepareSharedEncounter(input) {
  const query = new URL(location.href).searchParams, limit = query.get("limit");
  if (limit === null) return;
  const referral = ["limit", "ordinal", "authority", "catalog", "companion", "seedPolicy"].map((key5) => query.get(key5) || "").join("|");
  if (referral === previousReferral) return;
  let mandate;
  try {
    mandate = String(parseMandate(limit));
  } catch {
    return;
  }
  previousReferral = referral;
  document.querySelector(".shared-encounter")?.remove();
  input.value = mandate;
  input.dispatchEvent(new Event("input"));
  const authority = document.querySelector("#authorize-companion-strategy");
  if (authority && [...authority.options].some((option) => option.value === query.get("authority"))) {
    authority.value = query.get("authority");
    authority.dispatchEvent(new Event("change"));
  }
  if (!query.has("ordinal") && !query.has("companion")) return;
  const ordinal = query.get("ordinal"), strategy2 = query.get("authority"), catalogVersion = query.get("catalog"), expected = query.get("companion");
  const panel = node("section");
  panel.className = "shared-encounter";
  panel.setAttribute("aria-labelledby", "shared-encounter-title");
  const title2 = node("h3", "Interdepartmental encounter referral");
  title2.id = "shared-encounter-title";
  const status = node("p", "The referred mandate is ready. Run it to reproduce the sequence. No numerical mandate has been submitted.");
  status.setAttribute("role", "status");
  panel.append(title2, status);
  document.querySelector("#authorize-companion-help, #companion-help").after(panel);
  if (!ordinal || !/^[1-9][0-9]*$/.test(ordinal) || BigInt(ordinal) > BigInt(mandate) || !strategy2 || !catalogVersion || !expected || query.get("seedPolicy") !== seedPolicy) {
    status.textContent = "The mandate was prefilled. This referral has incomplete or unsupported encounter evidence; select an authority and run to explore.";
    return;
  }
  const button2 = node("button", "Inspect shared appointment");
  button2.type = "button";
  button2.setAttribute("aria-haspopup", "dialog");
  button2.setAttribute("aria-controls", "companion-dialog");
  panel.append(button2);
  button2.addEventListener("click", async () => {
    if (button2.getAttribute("aria-disabled") === "true") return;
    button2.setAttribute("aria-disabled", "true");
    status.textContent = "Verifying the referred appointment with the Java allocation authority\u2026";
    try {
      const catalog = await companionCatalog();
      if (catalog.version !== catalogVersion) throw new Error("This referral uses a different catalog version.");
      const response = await request("/companions/window?start=" + ordinal + "&count=1&strategy=" + encodeURIComponent(strategy2) + "&seed=" + mandate);
      if (!response.ok) throw new Error("The referred authority could not approve this appointment.");
      const data = await response.json(), a = data.assignments?.[0], c = catalog.entries.find((c2) => c2.id === expected);
      if (data.schema !== "slopbuzz-companion-window/v2" || data.seedPolicy !== seedPolicy || data.mandateSeed !== mandate || data.catalogVersion !== catalogVersion || data.strategy !== strategy2 || data.start !== ordinal || data.count !== 1 || data.assignments?.length !== 1 || a?.ordinal !== ordinal || a.companionId !== expected || !c) throw new Error("This referral does not reproduce the claimed appointment.");
      const discovery = { companion: c, assignment: a, mandate, strategy: strategy2, catalogVersion, seedPolicy, discoveredAt: (/* @__PURE__ */ new Date()).toISOString() };
      if (!validDiscovery(discovery)) throw new Error("The referral supplied invalid evidence.");
      status.textContent = "Appointment verified. This inspection did not print numbers or add a discovery to your register.";
      companionDialog().open(discovery, button2);
    } catch (error) {
      status.textContent = "Referral could not be verified: " + error.message + " Run the mandate to explore current appointments.";
    } finally {
      button2.setAttribute("aria-disabled", "false");
    }
  });
}

// web/scoring-badges.ts
var plane = '<path d="m12 28 42-16-15 37-7-15-20-6Zm20 6 22-22M32 34l-3 14 10-9"/>';
var badgeArtwork = {
  stampRetirement: '<path d="M8 39h30v15H8zM13 39v-8h20v8M19 31V18h8v13"/><ellipse cx="23" cy="13" rx="10" ry="6"/><circle cx="46" cy="24" r="13"/><path d="m37 33 18-18M14 46h18M38 54v-9m6 0h7v9h-7z"/>',
  fired: '<rect x="15" y="5" width="34" height="46" rx="4"/><path d="m23 17 18 18m0-18L23 35M25 44h14M8 59h48m-39-5 8-7 8 7 8-5 7 5"/>',
  ...pestBadgeArtwork,
  "frictionless-leadership": '<ellipse cx="32" cy="40" rx="23" ry="13"/><path d="M9 40v8c0 16 46 16 46 0v-8M20 40h24M17 8l3 7 8 2-8 3-3 7-3-7-8-3 8-2m32-9 3 6 6 2-6 2-3 6-2-6-6-2 6-2z"/>',
  "controlled-slide": '<path d="M9 55c40 0 5-34 35-34M8 45c29 0-2-34 35-34m-7-6 8 6-8 6"/><ellipse cx="47" cy="43" rx="12" ry="8"/><path d="M35 43v6c0 10 24 10 24 0v-6"/>',
  "streamlined-procedure": '<path d="M43 6v34m0-34 15 6-15 6M6 43l8-8-8-8m12 16 8-8-8-8"/><circle cx="40" cy="49" r="9"/><path d="M37 46h1m5 5h1m-5 2h1"/>',
  felineCleanup: '<ellipse cx="32" cy="45" rx="23" ry="12"/><path d="M9 45v7c0 12 46 12 46 0v-7M20 42h24M30 31V14m-8 9 8-9 8 9"/><path d="m43 6 3 5 6 1-4 4 1 6-6-3-5 3 1-6-4-4 6-1z"/>',
  felineCleanupTen: '<path d="M18 8h28v23c0 16-28 16-28 0zM18 13H7v9c0 10 11 10 11 10m28-19h11v9c0 10-11 10-11 10M32 43v12M21 57h22M24 18v14m9-14h8v14h-8z"/>',
  felineDismissal: '<path d="M12 26h23l4 30H8l4-30Zm5-2V13h14v11M17 13V7h21l7 7H31m2 3 6 8M47 8h10m-12-4 8-3m-5 14 10 4"/><path d="m44 39 4-8 5 8 7-3v12c0 9-17 9-17 0z"/>',
  felineChauffeur: '<ellipse cx="32" cy="47" rx="24" ry="11"/><path d="M8 47v6c0 10 48 10 48 0v-6M22 36V15l8 6h5l8-6v20c0 10-21 10-21 1M28 29h1m8 0h1m-6 5h2M10 15V5m-5 5h10M49 10l7-4m-2 14h8"/>',
  felineCaddie: '<path d="M8 47V16l10 7h12l10-7v29c0 14-32 14-32 2M16 34h1m14 0h1m-9 8h2M46 7v34m0-34 13 5-13 6"/><circle cx="49" cy="51" r="9"/><path d="M46 48h1m6 4h1M4 43h12m-12 6 12-3m16-3h10"/>',
  holeInNone: '<ellipse cx="32" cy="38" rx="25" ry="17"/><path d="M7 38v9c0 20 50 20 50 0v-9M17 32v12h30V32M21 51h22"/><circle cx="32" cy="27" r="10"/><path d="M28 23h1m7 2h1m-5 7h1M32 17V4m0 0 15 5-15 5"/>',
  raceLicense: '<path d="M19 8h23v22H19zM15 30h31v8H15zM30 38v12m-13 0h26M48 7v20m0-20h12v12H48m6-12v12M48 13h12"/><circle cx="17" cy="54" r="4"/><circle cx="43" cy="54" r="4"/>',
  raceLaurel: '<circle cx="32" cy="32" r="12"/><circle cx="32" cy="32" r="4"/><path d="M21 55C1 43 5 18 17 8M43 55c20-12 16-37 4-47M11 17l9 2M8 29l10 1M10 41l10-3m33-21-9 2m12 10-10 1m8 11-10-3M25 53h14"/>',
  raceUnderdog: '<circle cx="20" cy="43" r="12"/><circle cx="20" cy="43" r="4"/><path d="m34 29-3-17 9 6 7-13 6 13 8-6-3 17zM9 20h18m-23 7h18M35 48l15-10-10-3m10 3-2 12"/>',
  raceMove: '<path d="M5 8h34v30H5zM22 25h36v30H22zM16 8v30M5 22h34M34 25v30m-12-16h36"/><circle cx="38" cy="39" r="11"/><path d="m37 32 7 7-7 7m-5-7h12"/>',
  bingo: '<rect x="11" y="11" width="42" height="42" rx="5"/><path d="M32 11v42M11 32h42M16 41l10 10 25-30"/><path d="M20 18v7M39 18h8m-8 0v10m0-5h6"/>',
  century: '<path d="M16 9h32v46H16zM16 17h32M23 9V5m18 4V5"/><rect x="9" y="24" width="46" height="20" rx="4"/><path d="M21 29v10m9-10h6v10h-6zm13 0h6v10h-6zM23 49h18"/>',
  committee: '<path d="m10 17 31-6 8 39-31 6zM19 10h34v39H19z"/><circle cx="35" cy="24" r="5"/><path d="M26 36c1-9 17-9 18 0"/><circle cx="45" cy="46" r="11"/><path d="M41 41v10m5-10h4v10h-4z"/>',
  airline: plane + '<path d="M13 39c-9 9 2 20 12 13M18 38h-8v7h6c7 0 7 10 0 10h-5"/>',
  affairs: '<rect x="9" y="9" width="46" height="46" rx="7"/><path d="M14 16v32m8-9h22v8H22zM27 39v-8h12v8M32 31V20"/><circle cx="32" cy="18" r="5"/><path d="m44 17 2 2m2 4 2 2m-3 4 2 2"/>',
  spectrum: '<path d="M32 7c12 0 9 14 9 14s14-5 17 7-12 15-12 15 9 12-2 17-16-8-16-8-9 11-19 3 2-20 2-20-12-8-4-18 19-1 19-1S21 7 32 7Z"/><path d="m20 25 7 6 5-11 5 11 7-6-3 17H23z"/>',
  census: plane + '<path d="M11 17v-8l7 4zM25 10V3l7 4zM43 5v7l7-3zM56 25h6l-3 6zM53 41h7l-4 6zM45 53v7l-6-4zM25 55v7l-6-4zM9 47H3l3-6zM8 30H2l3-6z"/><path d="M18 43v9m5-9h5l-3 4 3 5h-5"/>',
  partitions: '<path d="m5 16 13-6 14 6 14-6 13 6v35l-13-6-14 6-14-6-13 6zM18 10v35m14-29v35m14-41v35M23 22v15m5-15v15M49 23h8m-8 7h8m-8 7h8m-5-17v20"/><path d="M11 27c-9-8-8 5 0 10 8-5 9-18 0-10Z"/><circle cx="39" cy="24" r="2"/><circle cx="38" cy="36" r="3"/>',
  departments: '<path d="m23 7 18 0 16 16v18L41 57H23L7 41V23zM23 7v11m18-11v11m16 5H46m11 18H46M41 57V46M23 57V46M7 41h11M7 23h11"/><circle cx="30" cy="30" r="11"/><path d="m38 38 13 13"/>',
  magnitude: '<path d="M7 55h50M10 55V39h12v16m0-16V25h12v30m0-30V11h12v44m0-44V5h9v50"/><path d="m6 29 8-8 7 3 13-15M27 9h7v7"/>',
  untouched: '<path d="m32 6 23 9-3 22c-2 10-14 17-20 21-6-4-18-11-20-21L9 15z"/><circle cx="32" cy="32" r="13"/><path d="M26 29h12m-12 6h12M32 21v22"/>',
  reappropriation: '<path d="M8 32V12h29v40H8V39m0-17h29M15 29h9m-9 8h9m-9 8h9M49 13v23c0 13-9 16-19 16m6-7-7 7 7 6"/><circle cx="49" cy="13" r="8"/><path d="M46 13h6m-3-4v8"/>',
  authority: '<path d="M9 36h46v18l-6-4-6 4-6-4-6 4-6-4-6 4-10-4zM15 36v-8h34v8M25 28V15h14v13"/><ellipse cx="32" cy="11" rx="12" ry="7"/><path d="m26 8 12 6m-12 0 12-6M17 41v5m10-5v5m10-5v5m10-5v5"/>',
  ratified: '<path d="M17 10h34v35c0 12-9 12-9 5H9c-8 0-8-10 0-10h8zM17 17H9c-8 0-8-7 0-7h8M24 20h18m-18 8h13m-13 8h9"/><circle cx="44" cy="42" r="10"/><path d="m38 42 4 4 8-9m-13 14-2 10 9-5 8 5-1-12"/>',
  legendary: '<rect x="9" y="29" width="46" height="26" rx="5"/><path d="M9 39h46M26 38v7h12v-7M22 29v-7h20v7m-10-25 4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1z"/>',
  mythic: '<path d="m32 5 5 13 13-6-3 14 14 5-13 6 5 14-14-4-7 13-6-13-14 5 5-14L3 31l14-5-4-14 13 6z"/><path d="m22 25 10-6 10 6v14l-10 6-10-6zm0 0 20 14m0-14L22 39"/><ellipse cx="32" cy="32" rx="31" ry="12" transform="rotate(-32 32 32)"/>'
};
function badgeSVG(id) {
  const artwork = badgeArtwork[id];
  if (!artwork) throw Error("Missing achievement artwork: " + id);
  return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${artwork}</svg>`;
}
for (const badge of badgeRules) if (!badgeArtwork[badge.id]) throw Error("Badge has no SVG");

// web/scoring-format.ts
function pointsFormatter(locales) {
  return new Intl.NumberFormat(locales, { useGrouping: true, maximumFractionDigits: 0 });
}
var formatPoints = (value, locales) => pointsFormatter(locales || (typeof navigator === "undefined" ? void 0 : [...navigator.languages])).format(value);

// web/portfolio.ts
var PortfolioDesk = class extends EnterpriseScoringService {
  dialog = document.createElement("dialog");
  selected;
  invoker;
  tab = "breakdown";
  cabinetMode = false;
  timer;
  lastMilestone = "";
  inventory = "";
  restoreFocus = true;
  lastFinancialStage = "";
  constructor(recover = true) {
    let storage2;
    try {
      storage2 = localStorage;
    } catch {
    }
    super(storage2, void 0, void 0, recover);
    this.dialog.id = "score-dialog";
    this.dialog.className = "score-dialog";
    this.dialog.setAttribute("aria-labelledby", "score-title");
    this.dialog.innerHTML = `<header class="score-dialog-heading"><div><p class="eyebrow">Department of Earned Importance</p><h2 id="score-title" tabindex="-1">Enterprise Points</h2></div><button type="button" id="score-close" aria-label="Close score and badges">\xD7</button></header>
   <div class="score-tabs" role="group" aria-label="Score view"><button type="button" data-score-tab="breakdown" aria-pressed="true">Score breakdown</button><button type="button" data-score-tab="badges" aria-pressed="false">Achievement cabinet</button><a id="score-rules-link">Scoring rules \u2197</a></div>
   <section id="portfolio-record" aria-label="Score breakdown"><label class="portfolio-run-control" for="portfolio-run">Run <select id="portfolio-run"></select></label><p id="portfolio-status"></p>
   <dl class="portfolio-totals"><div><dt>Net Enterprise Points</dt><dd id="portfolio-total">0</dd></div><div><dt>Paid appointments</dt><dd id="portfolio-appearances">0</dd></div><div><dt>Different companions</dt><dd id="portfolio-distinct">0</dd></div></dl>
   <p id="score-reconciliation"></p><p id="portfolio-coverage"></p><div id="score-components"></div>
   <h3>Companion appointment register</h3><div class="portfolio-table" tabindex="0" role="region" aria-label="Companion appointment rates and counts"><table><caption>Every appointment pays, including repeats</caption><thead><tr><th scope="col">Rarity</th><th scope="col">Salary</th><th scope="col">Rarity factor</th><th scope="col">Entrance grant</th><th scope="col">Appointments</th></tr></thead><tbody id="portfolio-tiers"></tbody></table></div>
   <p id="portfolio-highest"></p><p id="portfolio-storage"></p><details><summary>Run receipt and conditions</summary><pre id="portfolio-receipt" tabindex="0" role="region" aria-label="Scoring run receipt"></pre></details>
   <details><summary>Recent award receipts</summary><ol id="score-recent"></ol></details></section>
   <section id="score-badges" aria-labelledby="badges-title" hidden><h3 id="badges-title">The Cabinet of Disproportionate Recognition</h3><div class="score-tabs" role="group" aria-label="Badge collection"><button type="button" id="badges-run" aria-pressed="true">This run</button><button type="button" id="badges-cabinet" aria-pressed="false">My cabinet</button></div><p id="badges-help"></p><div id="badge-grid" class="badge-grid"></div></section>`;
    document.querySelector("#portfolio-record")?.remove();
    document.body.append(this.dialog);
    this.selected = this.dialog.querySelector("#portfolio-run");
    for (const badge of badgeRules) {
      const article = node("article");
      article.className = "score-badge";
      article.dataset.badge = badge.id;
      const icon = node("span");
      icon.className = "badge-art";
      icon.innerHTML = badgeSVG(badge.id);
      const progress = node("p");
      progress.dataset.badgeProgress = "";
      article.append(icon, node("h4", badge.title), node("p", badge.description), progress);
      this.dialog.querySelector("#badge-grid").append(article);
    }
    const specimens = node("a", "Inspect the twelve office pests");
    specimens.href = new URL("pest-specimens/", scope).href;
    specimens.className = "text-button";
    this.dialog.querySelector("#badges-help").after(specimens);
    for (const category of scoreCategories) {
      const details = node("details");
      details.dataset.scoreCategory = category;
      const summary = node("summary"), total = node("strong");
      total.dataset.categoryTotal = "";
      summary.append(node("span", category), total);
      const container = node("div");
      container.className = "portfolio-table";
      container.tabIndex = 0;
      container.setAttribute("role", "region");
      container.setAttribute("aria-label", category + " award details");
      const table = node("table");
      table.innerHTML = '<thead><tr><th scope="col">Completed work and base formula</th><th scope="col">Quantity</th><th scope="col">Factor</th><th scope="col">Points</th></tr></thead><tbody></tbody>';
      container.append(table);
      details.append(summary, container);
      this.dialog.querySelector("#score-components").append(details);
    }
    document.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target.closest('[data-score-open],#portfolio-open,[data-evidence="portfolio"]') : null;
      if (!target) return;
      event.preventDefault();
      this.open(target.dataset.scoreOpen === "badges" ? "badges" : "breakdown", target);
    });
    this.dialog.querySelector("#score-close").addEventListener("click", () => this.dialog.close());
    document.addEventListener("site-page-leaving", () => {
      if (this.dialog.open) this.restoreFocus = false;
    });
    this.dialog.addEventListener("close", () => {
      document.dispatchEvent(new Event("score-dialog-change"));
      if (this.restoreFocus && this.invoker?.getClientRects().length) this.invoker.focus({ preventScroll: true });
    });
    for (const button2 of this.dialog.querySelectorAll("[data-score-tab]")) button2.addEventListener("click", () => {
      this.tab = button2.dataset.scoreTab;
      this.render();
    });
    this.dialog.querySelector("#badges-run").addEventListener("click", () => {
      this.cabinetMode = false;
      this.render();
    });
    this.dialog.querySelector("#badges-cabinet").addEventListener("click", () => {
      this.cabinetMode = true;
      this.render();
    });
    this.selected.addEventListener("change", () => this.render());
    this.subscribe(() => this.schedule());
    document.addEventListener("demo-run-mode", () => this.schedule());
    document.addEventListener("score-inspection", (event) => {
      const { kind, identity } = event.detail || {};
      if (["biography", "evidence", "department", "curiosity"].includes(kind) && typeof identity === "string") this.inspect(kind, identity);
    });
    window.addEventListener("storage", (event) => {
      if (event.key === cabinetStorageKey) try {
        this.mergeCabinet(JSON.parse(event.newValue || "{}"));
      } catch {
      }
    });
    addEventListener("pagehide", () => {
      clearTimeout(this.timer);
      this.finish("interrupted");
    });
    for (const button2 of document.querySelectorAll('.score-badge-button[data-score-open="badges"]')) {
      button2.innerHTML = badgeSVG("ratified");
      button2.setAttribute("aria-label", "Open achievement badges");
      button2.title = "Achievement cabinet";
    }
    this.render();
  }
  schedule() {
    if (this.timer) return;
    this.timer = setTimeout(() => {
      this.timer = void 0;
      this.render();
    }, 250);
  }
  showFinal(invoker) {
    this.selected.value = "current";
    this.open("breakdown", invoker);
  }
  open(tab, invoker) {
    this.tab = tab;
    this.invoker = invoker;
    this.restoreFocus = true;
    if (!this.dialog.open) this.dialog.showModal();
    this.render();
    this.dialog.querySelector("#score-title").focus();
    document.dispatchEvent(new Event("score-dialog-change"));
  }
  render() {
    const textOnly = document.body.dataset.runMode === "text";
    for (const label of document.querySelectorAll(".score-enterprise-label")) label.textContent = textOnly ? "Banked " : "Enterprise ";
    const { current, saved, legacy, cabinet, persistent } = this.snapshot(), points = current ? netPoints(current) : legacy ? portfolioPoints(legacy) : 0n;
    for (const element5 of document.querySelectorAll("[data-portfolio-points]")) {
      const text2 = formatPoints(points);
      if (element5.textContent !== text2) element5.textContent = text2;
      element5.title = text2 + " Enterprise Points";
      element5.dataset.exact = String(points);
    }
    const boost = cycleAuthority(BigInt(current?.verification.through || "0") + 1n);
    for (const element5 of document.querySelectorAll("[data-score-boost]")) {
      element5.hidden = !current || current.status !== "active" || boost.factor === 1;
      element5.textContent = `\xD7${formatPoints(BigInt(boost.factor))} \xB7 ${formatPoints(BigInt(boost.remaining))} cycles left`;
    }
    const partial = document.getElementById("portfolio-incomplete");
    if (partial) partial.hidden = !current?.partial;
    const incident = current?.incident, last = current?.recent.at(-1);
    let activity = last ? `+${formatPoints(BigInt(last.points))} \xB7 ${ruleById.get(last.rule)?.title || last.rule}` : "Every small step earns its place.";
    if (incident?.kind === "heist") {
      const stolen = BigInt(incident.stolen), returned = heistFinancials(BigInt(incident.opening), incident.elapsed, true).recovery;
      const percent = new Intl.NumberFormat(void 0, { style: "percent", maximumFractionDigits: 2 }).format(Number(incident.recoveryBasisPoints) / 1e4);
      activity = incident.settled ? `${formatPoints(stolen)} stolen \xB7 ${formatPoints(BigInt(incident.recovered))} recovered` : incident.elapsed < scoringPolicy.graceMs ? `Stamp heist \xB7 ${formatPoints(BigInt(Math.ceil((scoringPolicy.graceMs - incident.elapsed) / 1e3)))}s grace \xB7 ${formatPoints(BigInt(incident.budget))} at risk` : `${formatPoints(stolen)} stolen \xB7 Recover ${percent}: ${formatPoints(returned)} \xB7 ${formatPoints(BigInt(incident.budget) - stolen)} still at risk`;
    }
    for (const element5 of document.querySelectorAll("[data-score-activity]")) {
      element5.textContent = textOnly ? "Text-only run \xB7 no points or production sound" : activity;
      element5.classList.toggle("score-theft", !textOnly && incident?.kind === "heist");
    }
    let financialAnnouncer;
    const modal = [...document.querySelectorAll("dialog[open]")].at(-1);
    for (const panel of document.querySelectorAll(".heist-panel")) {
      let finance = panel.querySelector(".heist-finance");
      if (!finance) {
        finance = node("p");
        finance.className = "heist-finance";
        panel.querySelector("strong").after(finance);
        const live2 = node("span");
        live2.className = "workspace-sr";
        live2.dataset.heistAnnouncement = "";
        live2.setAttribute("aria-atomic", "true");
        panel.append(live2);
      }
      finance.hidden = incident?.kind !== "heist";
      finance.textContent = activity;
      panel.dataset.scoreHeist = incident?.kind === "heist" ? incident.id : "";
      const live = panel.querySelector("[data-heist-announcement]"), rect = panel.getBoundingClientRect();
      const visible3 = !financialAnnouncer && !panel.hidden && (!modal || modal.contains(panel)) && rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < innerHeight;
      live.setAttribute("aria-live", visible3 ? "polite" : "off");
      if (visible3) financialAnnouncer = live;
    }
    if (incident?.kind === "heist" && financialAnnouncer) {
      const stage = incident.settled ? "settled" : incident.elapsed < scoringPolicy.graceMs ? "grace" : Number(incident.recoveryBasisPoints) <= 1e3 ? "minimum" : Number(incident.recoveryBasisPoints) <= 5e3 ? "half" : "theft", key5 = incident.id + "|" + stage;
      if (key5 !== this.lastFinancialStage) {
        this.lastFinancialStage = key5;
        financialAnnouncer.textContent = activity;
      }
    }
    if (last && BigInt(last.points) >= 10000n) {
      const key5 = current.id + "|" + last.at + "|" + last.rule + "|" + last.points;
      if (key5 !== this.lastMilestone) {
        this.lastMilestone = key5;
        const announcer = document.getElementById("score-announcement");
        if (announcer) announcer.textContent = activity;
      }
    }
    if (!this.dialog.open) return;
    const inventory = [current?.id, saved?.id, !!legacy].join("|");
    if (inventory !== this.inventory) {
      this.inventory = inventory;
      const selected = this.selected.value;
      this.selected.replaceChildren();
      for (const [key5, r, label] of [["current", current, "Current / latest run"], ["saved", saved, "Previous banked run"], ["legacy", legacy, "Legacy companion portfolio"]]) if (r) {
        const option = node("option", label);
        option.value = key5;
        this.selected.append(option);
      }
      if ([...this.selected.options].some((o) => o.value === selected)) this.selected.value = selected;
    }
    const receipt = this.selected.value === "saved" ? saved : this.selected.value === "legacy" ? void 0 : current, old = this.selected.value === "legacy" ? legacy : void 0, verification = receipt?.verification || old;
    this.selected.disabled = this.selected.options.length < 2;
    this.dialog.querySelector("#portfolio-record").hidden = this.tab !== "breakdown";
    this.dialog.querySelector("#score-badges").hidden = this.tab !== "badges";
    for (const button2 of this.dialog.querySelectorAll("[data-score-tab]")) button2.setAttribute("aria-pressed", String(button2.dataset.scoreTab === this.tab));
    this.dialog.querySelector("#score-rules-link").href = new URL(old ? "scoring/companion-portfolio-v1/" : receipt && receipt.identity !== rulesIdentity ? `scoring/${receipt.rules}/${receipt.identity}/` : "scoring/", scope).href;
    const set = (id, text2) => this.dialog.querySelector("#" + id).textContent = text2;
    const statuses = { active: "Earning points", completed: "Mandate complete \xB7 points banked", stopped: "Proceedings stopped \xB7 points banked", replaced: "Replaced mandate \xB7 points banked", interrupted: "Interrupted proceedings \xB7 points banked", failed: "You\u2019ve been FIRED! \xB7 Final score" };
    set("portfolio-status", verification ? (old ? "Legacy rules \xB7 " : "") + statuses[verification.status] : "Authorize a mandate to start earning.");
    set("portfolio-total", formatPoints(receipt ? netPoints(receipt) : old ? portfolioPoints(old) : 0n));
    set("portfolio-appearances", formatPoints(verification ? appointmentCount(verification) : 0n));
    set("portfolio-distinct", formatPoints(BigInt(verification?.seen.length || 0)));
    set("score-reconciliation", receipt ? `${formatPoints(BigInt(receipt.gross))} earned \u2212 ${formatPoints(BigInt(receipt.stolen))} stolen + ${formatPoints(BigInt(receipt.recovered))} recovered + ${formatPoints(BigInt(receipt.dividend))} completion dividend${BigInt(receipt.equipmentDebits || "0") > 0n ? " \u2212 " + formatPoints(BigInt(receipt.equipmentDebits)) + " Roomba equipment fines" : ""}${receipt.status === "failed" ? " \u2212 " + formatPoints(BigInt(receipt.firingDebits || "0")) + " firing penalty (50%)" : ""} = ${formatPoints(netPoints(receipt))} net points.` : old ? "This historical receipt retains its original companion-only rates." : "No work has been credited yet.");
    set("portfolio-coverage", `${formatPoints(BigInt(verification?.disabled || "0"))} appointments disclosed with companions disabled.` + (receipt?.partial ? " Some procedural or appointment evidence was unavailable; this is a partial score. Numerical output remains valid." : ""));
    for (const details of this.dialog.querySelectorAll("[data-score-category]")) {
      details.hidden = !!old;
      const category = details.dataset.scoreCategory;
      details.querySelector("[data-category-total]").textContent = formatPoints(BigInt(receipt?.categories[category] || "0"));
      const rows = Object.entries(receipt?.buckets || {}).filter(([key5]) => ruleById.get(key5.split("|")[0])?.category === category).map(([key5, bucket]) => {
        const [id, factor] = key5.split("|"), rule = ruleById.get(id), row = node("tr"), label = node("th", rule.title);
        label.scope = "row";
        label.append(node("small", describe(rule.formula, (value) => formatPoints(BigInt(value)))));
        row.append(label, node("td", formatPoints(BigInt(bucket.quantity))), node("td", "\xD7" + formatPoints(BigInt(factor))), node("td", formatPoints(BigInt(bucket.points))));
        return row;
      });
      details.querySelector("tbody").replaceChildren(...rows);
    }
    this.dialog.querySelector("#portfolio-tiers").replaceChildren(...Object.keys(rarityTables.salary).map((tier) => {
      const rarity = tier, row = node("tr"), label = node("th", tier);
      label.scope = "row";
      row.append(label, node("td", formatPoints(old ? pointRates[rarity] : BigInt(rarityTables.salary[rarity]))), node("td", "\xD7" + (old ? "1" : rarityTables.rarity[rarity])), node("td", formatPoints(old ? 0n : BigInt(rarityTables.entrance[rarity]))), node("td", formatPoints(BigInt(verification?.counts[rarity] || "0"))));
      return row;
    }));
    const best = verification?.highest;
    set("portfolio-highest", best ? `Highest rarity appointed: ${best.emoji} ${best.name} \xB7 ${best.rarity} \xB7 ordinal ${formatPoints(BigInt(best.ordinal))}.` : "No appointed companion yet.");
    set("portfolio-storage", (BigInt(this.snapshot().equipment?.pending || "0") > 0n ? formatPoints(BigInt(this.snapshot().equipment.pending)) + " equipment-fine points await future earnings. " : "") + (persistent ? "The latest run, previous run and achievement cabinet are saved in this browser. New runs start at zero; ordinary refresh preserves the cabinet." : "Browser storage is unavailable. Accounting remains available until this page closes."));
    set("portfolio-receipt", receipt ? JSON.stringify({ run: receipt.id, rules: receipt.rules, identity: receipt.identity, mandate: receipt.verification.mandate, through: receipt.verification.through, status: receipt.status, startedAt: receipt.startedAt, conditions: receipt.conditions, initialAuthority: receipt.verification.initialAuthority, lastAuthority: receipt.verification.lastAuthority, authorityChanges: receipt.verification.authorityChanges, warrants: receipt.warrants }, null, 2) : old ? JSON.stringify(old, null, 2) : "No run receipt yet.");
    this.dialog.querySelector("#score-recent").replaceChildren(...(this.snapshot().equipment?.recent || []).filter((r) => !receipt || r.run === receipt.id).slice().reverse().map((r) => node("li", (r.points === "0" ? "Golf ball collected \xB7 no points lost" : formatPoints(BigInt(r.points)) + "-point Roomba equipment fine") + " \xB7 " + new Date(r.at).toLocaleString())), ...(receipt?.recent || []).slice().reverse().map((r) => node("li", `${ruleById.get(r.rule)?.title || r.rule}: ${formatPoints(BigInt(r.quantity))} occurrence(s) \xB7 \xD7${formatPoints(BigInt(r.factor))} \xB7 +${formatPoints(BigInt(r.points))}${r.detail ? " \xB7 " + r.detail : ""}`)));
    this.dialog.querySelector("#badges-run").setAttribute("aria-pressed", String(!this.cabinetMode));
    this.dialog.querySelector("#badges-cabinet").setAttribute("aria-pressed", String(this.cabinetMode));
    set("badges-help", this.cabinetMode ? "Your browser\u2019s cabinet retains first-earned dates and highest tiers. Locked badges remain visible." : "Progress in the selected run. Recognition-only badges add no hidden points.");
    for (const badge of badgeRules) {
      const card = this.dialog.querySelector(`[data-badge="${badge.id}"]`), tier = this.cabinetMode ? cabinet[badge.id]?.tier : receipt?.badges[badge.id], progress = BigInt(receipt?.counters[badge.counter] || "0");
      card.dataset.earned = String(!!tier && BigInt(tier) > 0n);
      card.querySelector("[data-badge-progress]").textContent = tier && BigInt(tier) > 0n ? `\u2713 Earned \xB7 ${formatPoints(BigInt(tier))} ${badge.repeat ? "completion(s)" : "award"}${this.cabinetMode ? " \xB7 First earned " + new Date(cabinet[badge.id].firstEarned).toLocaleDateString() : ""}` : `Locked${this.cabinetMode ? "" : " \xB7 " + formatPoints(progress) + " / " + formatPoints(BigInt(badge.target))}`;
    }
  }
};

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
  const paths4 = {
    daily: '<circle cx="22" cy="22" r="13"/><path d="M22 2v4m0 32v4M2 22h4m32 0h4M8 8l3 3m22 22 3 3M8 36l3-3m22-22 3-3"/>',
    weekly: '<path d="m4 7 8 31 10-19 10 19 8-31"/>',
    monthly: '<rect x="4" y="7" width="36" height="33" rx="4"/><path d="M4 15h36M13 3v8M31 3v8"/>',
    "all-time": '<path d="M10 5h24v13c0 8-5 13-12 13s-12-5-12-13V5Zm0 5H3v7c0 6 4 10 11 10m20-17h7v7c0 6-4 10-11 10M22 31v8m-8 2h16"/>'
  };
  return `<svg viewBox="0 0 44 44" width="40" height="40" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths4[board]}</g></svg>`;
}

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
  constructor(send = fetch, storage2, now = Date.now, visible3 = () => !document.hidden) {
    this.send = (input, init) => send(input, init);
    this.now = now;
    this.visible = visible3;
    this.store = storage2;
    try {
      const choice = storage2?.getItem(participationKey);
      if (choice === "public" || choice === "anonymous") this.state.choice = choice;
      else if (choice === "private") this.state.choice = "anonymous";
    } catch {
    }
    try {
      const raw = storage2?.getItem(pendingScoresKey) || "[]";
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
  attach(scoring2) {
    this.unsubscribe?.();
    const read = () => {
      const snapshot = scoring2.snapshot();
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
      const immediate2 = run?.status !== "active" || !!prior && prior.runId !== run?.id || !run?.incident && this.lastIncident;
      this.schedule(immediate2 ? 0 : 250);
    };
    this.unsubscribe = scoring2.subscribe(read);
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

// web/high-scores.ts
var element2 = (tag, text2) => {
  const e = document.createElement(tag);
  if (text2) e.textContent = text2;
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
      const button2 = element2("button");
      button2.type = "button";
      button2.dataset.scoreboard = b.id;
      button2.setAttribute("role", "tab");
      button2.innerHTML = scoreboardIcon(b.id);
      button2.append(document.createTextNode(b.label));
      button2.addEventListener("click", () => this.select(b.id));
      button2.addEventListener("keydown", (event) => {
        const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
        if (!keys.includes(event.key)) return;
        event.preventDefault();
        const i = scoreboards.findIndex((b2) => b2.id === this.selected), next = event.key === "Home" ? 0 : event.key === "End" ? 3 : (i + (event.key === "ArrowRight" ? 1 : 3)) % 4;
        this.select(scoreboards[next].id);
        tabs.children[next].focus();
      });
      tabs.append(button2);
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
    for (const button2 of this.host.querySelectorAll('[role="tab"]')) {
      const active = button2.dataset.scoreboard === this.selected;
      button2.setAttribute("aria-selected", String(active));
      button2.tabIndex = active ? 0 : -1;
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
      const row = element2("tr");
      row.dataset.entryId = entry.id;
      if (own?.id === entry.id) row.className = "leaderboard-my-entry";
      const rank = element2("th", "#" + number(entry.rank));
      rank.scope = "row";
      const info = element2("td");
      info.append(element2("strong", own?.id === entry.id ? this.client.state.personal.name : entry.name));
      if (own?.id === entry.id) info.append(element2("span", " \xB7 You"));
      const status = entry.stale ? "Awaiting update" : entry.status === "active" ? "Earning points" : entry.status === "completed" ? "Completed" : "Points banked";
      info.append(element2("p", `${number(entry.through)} lines \xB7 ${status}`));
      const details = element2("details"), summary = element2("summary", "Run conditions");
      details.open = expanded.has(entry.id);
      details.append(summary);
      details.append(element2("p", `Mandate: ${number(entry.mandate)} \xB7 Rules: ${entry.rules} / ${entry.identity}`));
      const link = element2("a", "Scoring edition");
      link.href = new URL(`scoring/${entry.rules}/${entry.identity}/`, scope).href;
      details.append(link);
      for (const [name, value] of Object.entries(entry.conditions)) details.append(element2("p", `${name}: ${value}`));
      details.append(element2("p", "Score recorded " + new Date(entry.updatedAt).toLocaleString()));
      info.append(details);
      const score2 = element2("td", number(entry.score));
      score2.className = "leaderboard-points";
      row.append(rank, info, score2);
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
    let storage2;
    try {
      storage2 = localStorage;
    } catch {
    }
    this.client = new LeaderboardClient(fetch, storage2);
    this.dialog = element2("dialog");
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
  attach(scoring2) {
    this.client.attach(scoring2);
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
        let visible3 = 0;
        for (const b of scoreboards) {
          const e = state.personal?.standings?.[b.id] ?? (b.id === "all-time" ? entry : null), estimate = qualification?.runId === current?.id ? qualification?.standings?.[b.id] ?? (b.id === "all-time" ? qualification : null) : null;
          const expired = !!e && b.duration > 0 && Date.parse(e.attainedAt) + b.duration <= Date.now() + this.serverClockOffset;
          const rank = e && !expired && e.rank <= 1e3 ? e.rank : !state.personal?.participating && estimate?.qualifies ? estimate.rank : null;
          let button2 = host.querySelector('[data-scoreboard="' + b.id + '"]');
          if (!button2) {
            button2 = element2("button");
            button2.type = "button";
            button2.className = "score-trophy-button scoreboard-rank";
            button2.dataset.highScoresOpen = "board";
            button2.dataset.scoreboard = b.id;
            button2.innerHTML = scoreboardIcon(b.id) + "<span data-high-score-standing></span>";
            host.append(button2);
          }
          button2.hidden = !rank;
          if (!rank) continue;
          visible3++;
          const text2 = number(rank), label = button2.querySelector("[data-high-score-standing]");
          if (label.textContent !== text2) label.textContent = text2;
          const description = b.label + ", " + b.window + ", " + (e ? "rank " : "estimated rank ") + text2 + (e ? " \xB7 " + number(e.score) + " points" + (current && e.runId !== current.id ? " \xB7 earlier run" : "") : " \xB7 not yet recorded") + (state.stale || e?.stale ? " \xB7 last confirmed standing" : "");
          button2.title = description;
          button2.setAttribute("aria-label", "Open " + description);
          button2.classList.toggle("leaderboard-stale", state.stale || !!e?.stale);
          standing += (standing ? " \xB7 " : "") + b.label + " #" + text2;
        }
        host.dataset.placed = String(visible3);
        const fallback = host.querySelector("[data-high-scores-open]:not([data-scoreboard])");
        if (fallback) fallback.hidden = visible3 > 0;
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
          const script = element2("script");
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
      this.challengeHost ??= element2("div");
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
  constructor(scoring2, officeFlight2, officeHeist2, officeRace2, officeEstate2) {
    this.scoring = scoring2;
    this.officeFlight = officeFlight2;
    this.officeHeist = officeHeist2;
    this.officeRace = officeRace2;
    this.officeEstate = officeEstate2;
    this.officeFlight.subscribe(() => this.sync());
    this.officeHeist.subscribe(() => this.sync());
    this.officeRace.subscribe(() => this.sync());
    scoring2.subscribe(() => this.sync());
    this.officeEstate.subscribe((event) => {
      if (event.kind === "staged") {
        this.moveRun = scoring2.runId;
        this.moveHadWork = !!scoring2.runId && (BigInt(scoring2.through) > 0n || this.officeFlight.active || this.officeHeist.active);
      }
      if (event.kind === "committed") {
        scoring2.reorganized(event.relocation.to.placements.map((p) => p.partition).filter((p) => p !== "classic"), !!event.relocation.to.amenity, this.moveHadWork, this.moveRun);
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
    const tick5 = run + "|" + id + "|" + Math.floor(s.chaseElapsed / heistDebitIntervalMs) + "|" + outcome;
    if (tick5 !== this.lastHeistTick) {
      this.lastHeistTick = tick5;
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

// web/scoring-office.ts
var OfficeScoringAdapter = class extends OfficeScoringCore {
  constructor(scoring2) {
    super(scoring2, officeFlight, officeHeist, officeRace, officeEstate);
  }
};

// web/score-popups-config.ts
var scorePopupStyle = {
  durationMs: 500,
  risePx: 58,
  wavePx: 8,
  waveCycles: 1.5,
  headroomPx: 10,
  fontSizePx: 32,
  fontWeight: 900,
  fontFamily: '"Trebuchet MS", system-ui, sans-serif',
  color: "#fff66b",
  outlineColor: "#3b2511",
  outlinePx: 2,
  glowColor: "#ffbe38",
  glowPx: 9,
  shadowColor: "rgba(22, 25, 38, .8)",
  shadowBlurPx: 3,
  entryScale: 1.2,
  fadeStart: 0.4,
  spawnIntervalMs: 80,
  maxVisible: 8,
  edgeInsetPx: 8,
  staggerPx: 16,
  stackGapPx: 6,
  captionSizePx: 11,
  bankedColor: "#77f5ff",
  bankedGlowColor: "#14c9ed",
  bankedCounterColor: "#075d72",
  bankedCounterBackground: "#d4faff",
  stolenColor: "#ff8b92",
  stolenGlowColor: "#e13958",
  recoveredColor: "#86ffae",
  recoveredGlowColor: "#20c96d",
  sparkleCount: 6,
  sparkleColor: "#ffffff",
  sparkleSizePx: 13,
  sparkleRadiusPx: 36
};

// web/points-preference.ts
var pointsPreferenceKey = "slopbuzz:points-animation:v1";
var pointsAnimationsEnabled = () => document.querySelector("#points-animations,[data-points-enabled]")?.checked ?? true;
function onPointsPreference(listener) {
  const changed = () => listener(pointsAnimationsEnabled());
  document.addEventListener("points-preference-change", changed);
  return () => document.removeEventListener("points-preference-change", changed);
}
function initializePointsPreference() {
  let enabled = true;
  try {
    enabled = sessionStorage.getItem(pointsPreferenceKey) !== "off";
  } catch {
  }
  const controls = [...document.querySelectorAll("[data-points-enabled]")];
  for (const input of controls) {
    input.checked = enabled;
    input.addEventListener("change", () => {
      enabled = input.checked;
      for (const control of controls) control.checked = enabled;
      try {
        sessionStorage.setItem(pointsPreferenceKey, enabled ? "on" : "off");
      } catch {
      }
      document.dispatchEvent(new Event("points-preference-change"));
    });
  }
  document.dispatchEvent(new Event("points-preference-change"));
}

// web/score-feedback-view.ts
var ScoreFeedbackView = class {
  service;
  formatter = pointsFormatter([...navigator.languages]);
  animations = /* @__PURE__ */ new Map();
  releasePreference;
  subtotals = [];
  constructor(service) {
    this.service = service;
    for (const total of document.querySelectorAll("[data-portfolio-points]")) {
      const subtotal = document.createElement("small");
      subtotal.dataset.scorePending = "";
      subtotal.hidden = true;
      total.after(subtotal);
      this.subtotals.push(subtotal);
    }
    this.releasePreference = onPointsPreference(() => {
      this.clear();
      this.render();
    });
  }
  render() {
    const points = this.service.pendingPoints;
    for (const subtotal of this.subtotals) {
      if (this.animations.has(subtotal)) continue;
      subtotal.dataset.points = String(points);
      subtotal.textContent = "+" + this.formatter.format(points) + " pending";
      subtotal.hidden = points === 0n;
    }
  }
  event(event) {
    if (event.kind === "reset") this.clear();
    this.render();
    if (event.kind !== "pending") for (const total of document.querySelectorAll("[data-portfolio-points]")) {
      total.textContent = this.formatter.format(this.service.creditedPoints);
      total.dataset.exact = String(this.service.creditedPoints);
    }
    if (event.kind !== "banked" || !pointsAnimationsEnabled() || document.hidden) return;
    for (const total of document.querySelectorAll("[data-portfolio-points]")) if (total.getClientRects().length) this.highlight(total);
    for (const subtotal of this.subtotals) {
      if (!subtotal.parentElement?.getClientRects().length) continue;
      subtotal.hidden = false;
      subtotal.textContent = "+" + this.formatter.format(event.points) + " Banked";
      this.highlight(subtotal);
    }
  }
  highlight(element5) {
    this.animations.get(element5)?.cancel();
    const animation = element5.animate([{ color: scorePopupStyle.bankedCounterColor, backgroundColor: scorePopupStyle.bankedCounterBackground }, { color: "inherit", backgroundColor: "transparent" }], { duration: scorePopupStyle.durationMs, easing: "ease-out" });
    this.animations.set(element5, animation);
    void animation.finished.then(() => {
      if (this.animations.get(element5) === animation) {
        this.animations.delete(element5);
        this.render();
      }
    }, () => {
    });
  }
  clear() {
    for (const animation of this.animations.values()) animation.cancel();
    this.animations.clear();
  }
  dispose() {
    this.clear();
    this.releasePreference();
    for (const node3 of this.subtotals) node3.remove();
  }
};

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

// web/telemetry.ts
function trackUsage(detail) {
  window.dispatchEvent(new CustomEvent("slopbuzz:usage", { detail }));
}

// web/onboarding-model.ts
function parseDossier(value) {
  const data = value;
  if (!data || data.schema !== "slopbuzz-onboarding/v1" || typeof data.caseId !== "string" || !["MANDATE", "REHEARSAL"].includes(data.purpose) || !Number.isInteger(data.candidate) || !["APPROVED", "REJECTED"].includes(data.status) || !Array.isArray(data.steps) || data.steps.length !== 7 || data.steps.some((step) => !step || !["APPROVED", "REJECTED", "NOT_REACHED"].includes(step.state) || ["office", "rule", "received", "finding", "document"].some((key5) => typeof step[key5] !== "string"))) throw new Error("The personnel record has an unsupported format.");
  if (data.status === "APPROVED" && (data.candidate !== 1 || data.startingOrdinal !== 1 || data.steps.some((step) => step.state !== "APPROVED")) || data.status === "REJECTED" && (data.startingOrdinal !== null || !data.steps.some((step) => step.state === "REJECTED"))) throw new Error("The personnel verdict contradicts its recorded decisions.");
  return data;
}

// web/onboarding.ts
var PersonnelProceedings = class {
  constructor(actions, prefix2 = "") {
    this.actions = actions;
    this.prefix = prefix2;
    this.scenarios().forEach((button2) => button2.addEventListener("click", () => {
      if (button2.getAttribute("aria-disabled") !== "true") actions.rehearse(button2.dataset.personnelScenario);
    }));
    this.el("personnel-replay").addEventListener("click", () => {
      if ((this.dossier || this.playbackAvailable) && !this.busy) actions.replay();
    });
    this.el("personnel-step").addEventListener("click", () => {
      if ((this.dossier || this.playbackAvailable) && !this.busy) actions.step();
    });
    this.el("personnel-documents").addEventListener("click", () => {
      if (!this.dossier || this.busy) return;
      this.el("personnel-documents").focus();
      this.el("personnel-dialog").showModal();
    });
    this.el("personnel-dialog-close").addEventListener("click", () => this.el("personnel-dialog").close());
    this.el("personnel-dialog").addEventListener("close", () => {
      const opener = this.el("personnel-documents");
      if (opener.getClientRects().length) opener.focus({ preventScroll: true });
      else document.querySelector("[data-open-personnel]")?.focus({ preventScroll: true });
    });
    this.el("personnel-documents-toggle").addEventListener("click", () => {
      const open = this.el("personnel-documents-toggle").getAttribute("aria-expanded") !== "true";
      this.rows.forEach((row) => row.details.open = open);
      this.synchronizeDisclosure();
    });
    this.updateControls();
  }
  actions;
  prefix;
  el(id) {
    return byId(this.prefix + id);
  }
  text(id, value) {
    this.el(id).textContent = String(value);
  }
  scenarios() {
    return this.prefix ? document.querySelectorAll("#desk-experiment [data-personnel-scenario]") : document.createElement("div").querySelectorAll("button");
  }
  dossier;
  visible = 0;
  rows = [];
  source = "";
  busy = false;
  playbackAvailable = false;
  setPlaybackAvailable(available) {
    this.playbackAvailable = available;
    this.updateControls();
  }
  synchronizeDisclosure() {
    const open = this.rows.length > 0 && this.rows.every((row) => row.details.open);
    this.el("personnel-documents-toggle").setAttribute("aria-expanded", String(open));
    this.text("personnel-documents-toggle", open ? "Fold all documents" : "Expand all documents");
  }
  get record() {
    return this.dossier;
  }
  get progress() {
    return this.visible;
  }
  setBusy(busy) {
    this.busy = busy;
    this.updateControls();
  }
  updateControls() {
    for (const id of ["personnel-replay", "personnel-step"]) this.el(id).setAttribute("aria-disabled", String(!this.dossier && !this.playbackAvailable || this.busy));
    this.el("personnel-documents").setAttribute("aria-disabled", String(!this.dossier || this.busy));
    this.scenarios().forEach((button2) => button2.setAttribute("aria-disabled", String(this.busy)));
  }
  loading() {
    this.clear("Obtaining the personnel file\u2026", "Awaiting response");
    this.setBusy(true);
  }
  clear(message, verdict = "No new proceedings") {
    this.dossier = void 0;
    this.rows = [];
    this.visible = 0;
    this.busy = false;
    this.el("personnel-steps").replaceChildren();
    this.el("personnel-steps").hidden = true;
    this.text("personnel-origin", message);
    this.text("personnel-verdict", verdict);
    this.text("personnel-status", "No new personnel decisions are available to read.");
    this.el("personnel-step").textContent = "Step through";
    this.synchronizeDisclosure();
    this.updateControls();
  }
  responseRecord(response) {
    const state = response.headers.get("X-SlopBuzz-Onboarding-State");
    if (state === "CACHE_REUSED" || response.headers.get("X-SlopBuzz-Cache") === "HIT") {
      this.clear("Institutional memory answered. No new HR proceedings.", "Cache answered");
      return;
    }
    const raw = response.headers.get("X-SlopBuzz-Onboarding-Trace");
    if (!raw) {
      this.clear("The output supplies the observed result. This administration did not forward individual personnel certificates; the chronicle explains the procedure.", "Earlier administration");
      return;
    }
    try {
      if (raw.length > 8192) throw new Error("Personnel record exceeds the response charter.");
      const data = parseDossier(JSON.parse(raw));
      if (data.purpose !== "MANDATE") throw new Error("A mandate needs its own recorded proceedings.");
      return data;
    } catch {
      this.clear("The accompanying personnel record could not be inspected. Numerical output remains independently available.", "Evidence unavailable");
    }
  }
  rehearsalRecord(value) {
    const data = parseDossier(value);
    if (data.purpose !== "REHEARSAL") throw new Error("The desk returned an unrecognized rehearsal record.");
    return data;
  }
  prepare(data, source) {
    this.dossier = data;
    this.visible = 0;
    this.source = source || (data.purpose === "REHEARSAL" ? "Read-only rehearsal" : "Mandate record");
    this.text("personnel-origin", `${this.source} \xB7 Applicant ${data.candidate} \xB7 Position: Initial ordinal \xB7 Case ${data.caseId}`);
    this.text("personnel-verdict", "Reading completed record");
    this.text("personnel-status", "Reading completed proceedings \xB7 0 of 7 offices disclosed.");
    this.text("personnel-step", "Step through");
    this.rows = data.steps.map((step, index) => {
      const item2 = document.createElement("li");
      item2.dataset.read = "false";
      const details = document.createElement("details");
      const summary = document.createElement("summary");
      details.addEventListener("toggle", () => this.synchronizeDisclosure());
      const number2 = document.createElement("span");
      number2.className = "personnel-index";
      number2.textContent = String(index + 1).padStart(2, "0");
      number2.setAttribute("aria-hidden", "true");
      const office2 = document.createElement("span");
      office2.className = "personnel-office";
      office2.textContent = step.office;
      const badge = document.createElement("span");
      badge.className = "personnel-badge";
      badge.textContent = "Not yet read";
      summary.append(number2, office2, badge);
      details.append(summary);
      const facts = document.createElement("dl");
      for (const [label, text2] of [["Rule", step.rule], ["Received", step.received], ["Recorded decision", step.state === "APPROVED" ? "Approved" : step.state === "REJECTED" ? "Rejected" : "Not reached"], ["Finding", step.finding], ["Issued document", step.document]]) {
        const row = document.createElement("div"), term = document.createElement("dt"), value = document.createElement("dd");
        term.textContent = label;
        value.textContent = text2;
        row.append(term, value);
        facts.append(row);
      }
      const note = document.createElement("p");
      note.className = "personnel-record-note";
      note.textContent = "This is a completed Java decision record. Opening the document does not rerun the office.";
      details.append(facts, note);
      item2.append(details);
      return { item: item2, badge, details };
    });
    this.el("personnel-steps").replaceChildren(...this.rows.map((row) => row.item));
    this.el("personnel-steps").hidden = false;
    this.setBusy(false);
    this.synchronizeDisclosure();
  }
  disclose(count) {
    if (!this.dossier) return;
    this.visible = Math.max(0, Math.min(count, 7));
    this.rows.forEach((row, index) => {
      const read = index < this.visible;
      const state = this.dossier.steps[index].state;
      row.item.dataset.read = String(read);
      row.item.dataset.verdict = read ? state : "UNREAD";
      row.badge.textContent = read ? state === "APPROVED" ? "Approved" : state === "REJECTED" ? "Rejected" : "Not reached" : "Not yet read";
    });
    const last = this.dossier.steps[Math.max(0, this.visible - 1)];
    this.text("personnel-status", this.visible === 7 ? this.dossier.status === "APPROVED" ? "All seven offices disclosed. Commencement authorized at 1." : `Personnel application rejected by ${this.dossier.steps.find((step) => step.state === "REJECTED").office}. Subsequent offices were not reached.` : `Reading completed proceedings \xB7 ${this.visible} of 7 offices disclosed${this.visible ? `. ${last.office}: ${last.state === "APPROVED" ? "approved" : last.state === "REJECTED" ? "rejected" : "not reached"}` : ""}.`);
    this.text("personnel-verdict", this.visible === 7 ? this.dossier.status === "APPROVED" ? "Approved to start at 1" : "Application rejected" : "Reading completed record");
    this.text("personnel-step", this.visible > 0 && this.visible < 7 ? "Next office" : "Step through");
    this.actions.disclosed?.(this.dossier, this.visible);
  }
  async read(data, clock, source) {
    this.prepare(data, source);
    for (let i = 0; i < data.steps.length; i++) {
      await clock.waitWhilePaused();
      if (!clock.current()) return;
      await clock.beforeDecision?.(data.steps[i], data);
      if (!clock.current()) return;
      this.disclose(i + 1);
      if (i < data.steps.length - 1) await clock.delay();
    }
  }
  startStepThrough() {
    if (this.dossier) this.prepare(this.dossier, `Step-through inspection of ${this.dossier.purpose === "REHEARSAL" ? "rehearsal" : "mandate record"}`);
  }
  step() {
    this.disclose(this.visible + 1);
  }
  stopReading() {
    this.setBusy(false);
    if (this.dossier && this.visible < 7) this.text("personnel-status", `Reading adjourned after ${this.visible} of 7 offices. Replay or inspect the completed record when ready.`);
    else if (!this.dossier) this.clear("Proceedings adjourned before a personnel file was disclosed.");
  }
};

// web/chronicle-language.ts
var lines = (source) => Object.freeze(source.trim().split("\n").map((line) => line.trim()));
var narrativeTemplates = {
  premises: lines(`
{facts} Facilities has proved that the empty room was empty, an achievement it intends to occupy prominently in its annual report.
The numerical tenant has completed its property formalities. {facts}
{facts} An absence of characters has been established through a sufficient presence of officials.
The company has obtained documentary title to the space between nothing and something. {facts}
{facts} The premises were inspected before anyone had the opportunity to write on them.
Our new address contains no addressable occupants yet. {facts}
{facts} Facilities has issued permission for the deliverable to have somewhere to be.
An empty buffer has secured the institutional recognition previously denied to empty buffers. {facts}
{facts} The vacancy certificate is a historical finding; the company expects its successful premises to become less vacant shortly.
The lease covers exactly the room the inspector visited, a detail Legal has underlined twice. {facts}
{facts} No character acquired tenancy through the mere availability of floor space.
The organization can now distinguish an empty string from an empty string without the appropriate documents. {facts}
`),
  premisesDiscovery: lines(`
{facts} The invisible tenant was visible to the department whose entire operating model requires finding one.
Facilities discovered that nothing was already being occupied. {facts}
{facts} The room contained an unauthorized absence with a Unicode identity.
An apparently vacant property has produced a surprisingly articulate eviction file. {facts}
{facts} The inspector declined to accept invisibility as evidence of non-residence.
The hidden occupant's code point has been entered into the minutes with unusual satisfaction. {facts}
{facts} A character had acquired premises without acquiring permission to be a character here.
The company has removed the squatter while retaining its forwarding designation. {facts}
{facts} The board appreciates an inspection capable of detecting the sort of tenant the board cannot see.
Vacancy has required corrective action, which Facilities regards as a particularly profitable form of emptiness. {facts}
{facts} The occupant left before numerical move-in; its documentary footprint remains considerable.
The property now qualifies as empty for reasons considerably longer than its former contents. {facts}
`),
  one: lines(`
{facts} The starting position has achieved the headcount traditionally associated with being first.
The numerical reception desk can finally point to an occupant. {facts}
{facts} Our opening deliverable has the modest dimensions of a single character and the bearing of a senior appointment.
The enterprise has reached its first visible staffing milestone. {facts}
{facts} A beginning has been located within the beginning and is now available for stakeholder inspection.
The first place is occupied with an exactness management finds reassuring. {facts}
{facts} Our numerical workforce is now large enough to begin its organizational chart.
The transcript has acquired its inaugural tenant. {facts}
{facts} The company recognizes the considerable strategic importance of arriving before two.
A solitary digit has entered public service. {facts}
{facts} The inaugural position is small, yet already sufficient to justify a heading.
We have obtained observable evidence that the sequence has begun. {facts}
`),
  cache: lines(`
{facts} Yesterday's answer has returned with the confidence of a consultant billing for institutional knowledge.
Institutional Memory has spared the production departments another performance. {facts}
{facts} The result enjoys a second public appearance without incurring a second numerical career.
The company has selected recollection as its delivery methodology. {facts}
{facts} Remembering the answer remains our most mature productivity initiative.
Prior work has secured another engagement. {facts}
{facts} The workforce may admire its earlier achievement from a respectful administrative distance.
The institutional drawer has supplied the deliverable. {facts}
{facts} This is the company's celebrated ability to answer the same question without developing new opinions.
An existing answer has been invited back onto the stage. {facts}
{facts} Numerical productivity is being achieved through the disciplined conservation of previous productivity.
The enterprise is benefiting from a result it already knows how to have. {facts}
`),
  cacheProvenance: lines(`
{facts} A fresh reading does not acquire a fresh past.
The clerk distinguishes this disclosure from the work that originally produced it. {facts}
{facts} Corporate memory is useful enough without a fictional autobiography.
The answer's current appearance and its historical manufacture occupy separate columns. {facts}
{facts} Repetition is permitted to improve visibility without pretending to improve chronology.
The provenance desk has declined to embellish the earlier shift. {facts}
{facts} An attractive new paragraph confers no authority to invent an old receipt.
We acknowledge the present disclosure and preserve the limits of the supplied history. {facts}
{facts} Institutional nostalgia is being kept within its evidentiary budget.
The transcript may repeat itself; the supporting history receives no imaginary additions. {facts}
{facts} Our commitment to storytelling remains subject to the existence of the story's documents.
The company is remembering a result rather than reenacting its original employment arrangements. {facts}
`),
  personnel: lines(`
{facts} A literal has acquired the sort of documentary support usually reserved for a disputed acquisition.
Personnel's contribution can now be inspected rather than inferred from the presence of a digit. {facts}
{facts} Recruitment has reached the exceptional stage at which its paperwork supports an actual beginning.
The case papers have entered the minutes with their own reasons intact. {facts}
{facts} The starting value is accompanied by a defensible explanation of why it was allowed to start.
The personnel record is available for a level of scrutiny normally disproportionate to one. {facts}
{facts} The company has made numerical commencement an intelligible employment matter.
The recorded personnel findings follow in their own institutional voices. {facts}
{facts} This is what a starting constant looks like after receiving adequate organizational attention.
The workforce evidence has arrived, including the reasons behind the decisions. {facts}
{facts} An appointment that once fit in a character now comes with a reading obligation.
The personnel department has supplied the papers on which this account actually relies. {facts}
`),
  legacy: lines(`
{facts} The earlier administration's filing limits are respected even when they inconvenience our literary ambitions.
The answer is visible; the scope of the accompanying record is stated here. {facts}
{facts} The clerk offers useful context without commissioning a fictional past.
An earlier administration has supplied a result with a more modest documentary entourage. {facts}
{facts} Corporate history receives an explanatory caption rather than a manufactured certificate.
The present narrator has reached the edge of the earlier paperwork. {facts}
{facts} We may explain the organization while declining to pretend we observed its every historical gesture.
The earlier response is being read within the limits of what it actually forwarded. {facts}
{facts} The company's enthusiasm for detail has encountered a legitimate archival boundary.
An older record can still support a useful account of the visible outcome. {facts}
{facts} The minutes distinguish evidence from the procedures a newer administration would explain.
The institutional archive is being treated as an archive, with all its inconvenient omissions. {facts}
`),
  procedure: lines(`
{facts} This is procedural context, supplied for comprehension rather than retrospective decoration.
The current operating model provides the following explanation. {facts}
{facts} These are the company's arrangements, described without impersonating an absent historical witness.
For orientation, the clerk consults the published procedure. {facts}
{facts} The explanatory diagram has been kept distinct from an actual attendance sheet.
The process can be understood even where individual earlier receipts were not supplied. {facts}
{facts} Corporate context is available without rewriting the date on anyone's paperwork.
The current procedure supplies a map of the offices involved. {facts}
{facts} A map remains useful while openly admitting that it is a map.
The following institutional context accompanies the recorded limits above. {facts}
{facts} The company has authorized explanation without granting it the powers of time travel.
The clerk describes the operating arrangements as procedure. {facts}
`),
  assembly: lines(`
{facts} The abstraction budget has been deployed before anyone is permitted to say anything brief.
The factories have supplied the organizational shape required for this ordinal. {facts}
{facts} Our approach to a small answer begins with a properly furnished collection of contexts.
The implementation has assembled the machinery through which this number will speak. {facts}
{facts} Each abstraction may now experience the dignity of having been necessary to the architecture.
The context assembly has entered the actual record. {facts}
{facts} A direct answer would have left several excellent interfaces with nothing to do.
The factories have established the appropriate distance between an integer and its printed form. {facts}
{facts} The company considers this a suitably substantial introduction to a short line of text.
The appointed contexts are ready for the recorded proceedings. {facts}
{facts} Numerical simplicity has received the infrastructure its simplicity so plainly demanded.
The enterprise has given this ordinal its required structural representation. {facts}
`),
  classification: lines(`
{facts} The number's enthusiasm has no standing beyond the permissions actually recorded.
Classification has entered its findings before the result takes public form. {facts}
{facts} The company's branding privileges remain conditional on arithmetic rather than seniority.
The ordinal has encountered the eligibility arrangements governing its public identity. {facts}
{facts} A positive attitude cannot confer divisibility.
The recorded classification determines which output departments may participate. {facts}
{facts} Our market positioning continues to depend on the number in front of us.
The identity question has received its formal numerical answer. {facts}
{facts} Every permitted contribution must live within the arithmetic franchise.
The recorded permissions are available for inspection. {facts}
{facts} The company can now distinguish a qualified brand contribution from an ambitious suggestion.
The classification findings supply the actual basis for what follows. {facts}
`),
  procurement: lines(`
{facts} Matching characters do not create a transferable entitlement to one another's paperwork.
Procurement has translated a small word into separately accountable commercial obligations. {facts}
{facts} The repeated letters retain individual dignity and individual receiving evidence.
The word's material supply chain is present in the record. {facts}
{facts} Economies of scale do not excuse borrowing a neighboring character's acceptance papers.
The character positions have received the procurement attention their apparent simplicity invited. {facts}
{facts} A word may be short while its bill of materials remains professionally ambitious.
The approved glyphs have passed through their recorded commercial arrangements. {facts}
{facts} The company is finally able to discuss spelling in the language of accountable acquisition.
The receiving evidence accounts for the letters used here. {facts}
{facts} Repetition within a word offers no exemption from position-specific responsibility.
The procurement record explains how these characters reached this proclamation. {facts}
`),
  numeral: lines(`
{facts} The enterprise has protected the digit from the reputational exposure of a direct answer.
The number has acquired the representation in which the public will encounter it. {facts}
{facts} A familiar-looking numeral may still represent a commendable quantity of mediation.
The recorded conversion has made the ordinal suitable for textual office life. {facts}
{facts} Our representation policy gives an ordinary number ample opportunity to become an organizational concern.
The numeral's preparation appears in the actual proceedings. {facts}
{facts} The company respects the difference between having a number and being prepared to print it.
The conversion desk has supplied the recorded textual representation. {facts}
{facts} Apparent obviousness is no reason to waive an appropriate layer of indirection.
The ordinal has reached its public spelling through the documented conversion. {facts}
{facts} A plain numeral can now enjoy the support of a less plain implementation.
The record explains the representation through which this number is disclosed. {facts}
`),
  transaction: lines(`
{facts} Even an invisible line ending deserves to know who is responsible for it.
The output has entered its recorded staging arrangements. {facts}
{facts} Corporate completeness is being assembled from separately accountable pieces.
The transaction desk is keeping the proclamation's components within their actual custody. {facts}
{facts} The company prefers its fragments to acquire a collective identity before meeting the public.
The recorded staging facts explain how the line was prepared. {facts}
{facts} A character's willingness to appear does not itself constitute publication authority.
The proclamation's pieces have received their documented treatment. {facts}
{facts} The numerical answer is being handled with the procedural gravity of a much larger deliverable.
The output chamber has supplied the following custody facts. {facts}
{facts} Line assembly is an occasion on which our appetite for completeness is unusually well placed.
The transaction record accounts for the components of this proclamation. {facts}
`),
  notary: lines(`
{facts} The notarial role gives correctness an opportunity to survive the enthusiasm that produced it.
The independent lexical check has entered the record. {facts}
{facts} Our confidence is strengthened by asking a separate authority to distrust it appropriately.
The proclamation's exact wording has received its recorded notarial examination. {facts}
{facts} A convincing-looking answer must still endure the inconvenient question of whether it is right.
The notary's finding supplies the actual lexical evidence here. {facts}
{facts} The company has found a useful application for disciplined suspicion.
The independent check concerns the complete proclamation rather than the ambition of its authors. {facts}
{facts} Correctness remains a condition of publication even at our impressive level of ceremony.
The recorded notarial finding is available alongside the other department papers. {facts}
{facts} A short line has received the benefit of a second, independently skeptical look.
The lexical inspection has supplied the evidence attributed to it. {facts}
`),
  publication: lines(`
{facts} The answer has reached the public-facing part of its administrative career.
The publication desk's actual action is entered here. {facts}
{facts} A brief proclamation has emerged from an organization with no corresponding ambition toward brevity.
The record identifies the point at which the text left its preparation arrangements. {facts}
{facts} The company can now point to a deliverable in addition to a description of its controls.
The publication facts explain this line's public appearance. {facts}
{facts} Stakeholders receive the answer with the dignity due to a completed little sentence.
The output's recorded release is available for scrutiny. {facts}
{facts} Our public-facing achievement remains compact enough to fit beside its own heading.
The proceedings have reached the recorded publication action. {facts}
{facts} A visible answer is an encouraging development in any organization devoted to explaining itself.
The line's appearance follows the publication facts recorded here. {facts}
`),
  audit: lines(`
{facts} The numerical past has acquired another piece of evidence on which future doubt may exercise itself.
The audit record supplies its actual addition to institutional memory. {facts}
{facts} The company is giving this small event a properly accountable relationship with its predecessors.
The journal's recorded action belongs in the minutes. {facts}
{facts} An answer may be fleeting; its numerical record has a more serious attitude toward continuity.
The ledger has supplied the following facts about this proclamation. {facts}
{facts} Our historical confidence now has a concrete entry to refer to.
The audit evidence describes the action actually taken by the journal. {facts}
{facts} The company has made remembering this line a distinct professional responsibility.
The recorded journal action gives this proclamation its place in the retained history. {facts}
{facts} Numerical accountability is being maintained one inconveniently inspectable event at a time.
The audit department's observed contribution is reported here. {facts}
`),
  queued: lines(`
{facts} Placement in a mailbox does not confer the life experience of having been delivered.
The message-custody record states what has actually happened. {facts}
{facts} The company distinguishes a place in the queue from a receipt at the destination.
The queue's recorded action is available without an embellished delivery claim. {facts}
{facts} A message may have administrative standing while still having somewhere to go.
The numerical minutes have encountered the recorded messaging arrangements. {facts}
{facts} Our enthusiasm for distribution remains subject to the evidence of actual receipt.
The mailbox's contribution is recorded in its proper scope. {facts}
{facts} The company is keeping dispatch vocabulary within the limits of the supplied facts.
The messaging record explains this event's actual custody position. {facts}
{facts} In a serious organization, a queue is entitled to remain a queue until something more has happened.
The observed message handling appears here with its original finding intact. {facts}
`),
  commit: lines(`
{facts} The transaction's resolution has acquired the permanence actually stated by the record.
The commitment facts are entered without enlarging their scope. {facts}
{facts} The company appreciates a decision that can say precisely what it has committed to.
The recorded transaction resolution follows. {facts}
{facts} A small deliverable has reached a consequential point in its paperwork.
The transaction desk's actual commitment is recorded here. {facts}
{facts} Our ability to conclude a transaction remains an achievement worthy of its own paragraph.
The proceedings identify the transaction outcome through the supplied finding. {facts}
{facts} Administrative certainty is most useful when attached to a specific completed action.
The transaction's recorded conclusion is available to the reader. {facts}
{facts} The company has reached the part of the ceremony where this particular obligation can be settled.
The actual commitment finding belongs to this proclamation. {facts}
`),
  cleanup: lines(`
{facts} Even the machinery supporting a short answer deserves an orderly end to its immediate assignment.
The cleanup finding records the transaction desk's actual housekeeping. {facts}
{facts} The company considers leaving appropriate room for subsequent work a defensible operating habit.
The transaction's recorded cleanup appears here. {facts}
{facts} Administrative residue is being accounted for within the scope stated by the finding.
The desk has supplied its actual closing housekeeping record. {facts}
{facts} Our commitment to procedure includes knowing when this particular procedure has finished using its workspace.
The cleanup evidence is retained in the proceedings. {facts}
{facts} A completed line should not require its successors to inherit avoidable transaction clutter.
The recorded housekeeping belongs to this output's supporting machinery. {facts}
{facts} The company is prepared to take even the tidying up of indirection seriously.
The transaction desk's cleanup action has entered the minutes. {facts}
`),
  succession: lines(`
{facts} The next integer's ambitions remain subject to the advancement actually authorized.
The succession record supplies the basis for moving beyond this ordinal. {facts}
{facts} The company has given counting onward the documentary support usually associated with promotion.
The ordinal transition appears with its actual authorization intact. {facts}
{facts} Being next is an administrative position with an arithmetic qualification.
The advancement evidence explains the transition permitted here. {facts}
{facts} Our numerical career ladder continues to favor precisely the appropriate amount of progress.
The successor's recorded authority has entered the minutes. {facts}
{facts} Corporate ambition has been reconciled with the specific advancement in the finding.
The proceedings account for the next ordinal through their actual succession evidence. {facts}
{facts} A sequence can grow responsibly while remaining exceptionally tiresome to explain.
The recorded transition supplies this number's contribution to onward institutional movement. {facts}
`),
  extendedNotary: lines(`
{facts} This transient window receives lexical scrutiny without acquiring a fictional retained audit history.
The extended path's independent wording check is recorded in its proper scope. {facts}
{facts} An enormous ordinal can be inspected without pretending it passed through the retained transaction desk.
The finite window's lexical witness supplies the following finding. {facts}
{facts} The company's enthusiasm for magnitude has not eliminated its obligation to check the text.
The independent extended-path inspection appears here. {facts}
{facts} This is exact textual scrutiny within a transient response, with no invented database ceremony.
The extended proclamation's observed lexical evidence is available. {facts}
{facts} A large number receives a finite, honestly described inspection.
The window's actual independent finding accompanies its visible text. {facts}
{facts} Corporate scale may be vast while the scope of this particular receipt remains precise.
The extended lexical record states what was actually inspected. {facts}
`),
  extendedSuccession: lines(`
{facts} The exact advancement belongs to this transient path, without borrowed bounded-integer certificates.
The extended window records its own numerical movement. {facts}
{facts} Magnitude does not justify an approximate relationship with the next ordinal.
The BigInteger path's actual advancement appears here. {facts}
{facts} The company can proceed beyond ordinary magnitude without rounding its career ladder.
The transient succession finding describes the exact movement observed. {facts}
{facts} This transition is reported under its own implementation's arrangements.
The window's advancement record supplies the actual next-step facts. {facts}
{facts} Large-scale ambition is being expressed through a precisely described small advancement.
The extended path has furnished its own movement evidence. {facts}
{facts} The narrator has declined to dress an exact BigInteger step in a bounded office's borrowed uniform.
The transient ordinal transition is recorded as it actually occurred. {facts}
`),
  fallback: lines(`
{facts} The clerk preserves the observed result without recruiting additional evidence from imagination.
The supplied record supports this account of the visible proclamation. {facts}
{facts} The company's literary confidence remains limited by what was actually forwarded.
The observed line and its available documents are acknowledged here. {facts}
{facts} A modest record can still be described with appropriate institutional care.
The transcript contains the outcome stated in the accompanying facts. {facts}
{facts} Nothing in the narrator's enthusiasm authorizes an extra historical decision.
The available evidence receives the following account. {facts}
{facts} The company has retained the result and the boundaries of its explanation together.
The proclamation is reported within the scope of its supplied documents. {facts}
{facts} Corporate prose can be expansive while its factual claims remain disciplined.
The clerk has entered the visible result with the evidence actually available. {facts}
`),
  reception: lines(`
{facts} The institution has encountered another opportunity to make a straightforward request feel properly received.
Reception opens its account of the mandate. {facts}
{facts} A small numerical instruction has acquired the company's undivided procedural attention.
The incoming request has reached the explanatory part of its journey. {facts}
{facts} The company will now demonstrate the organizational consequences of taking an upper limit seriously.
Reception has the following facts for the minutes. {facts}
{facts} Our capacity to surround a simple instruction with context remains available on demand.
The mandate arrives with the following recorded scope. {facts}
{facts} The enterprise has found a suitably compact starting point for a much less compact explanation.
The clerk begins with what the request actually asks. {facts}
{facts} An upper limit is an excellent occasion for the company to exhibit very few corresponding limits on prose.
The numerical request has entered reception's account. {facts}
`),
  replay: lines(`
{facts} Institutional memory is permitted another reading without being assigned another working day.
The clerk returns to the retained proceedings. {facts}
{facts} A second account of the same record requires attention rather than fresh numerical manufacture.
The existing minutes have been reopened for inspection. {facts}
{facts} The company supports renewed comprehension without a renewed production invoice.
The reader is revisiting evidence already retained. {facts}
{facts} Our capacity to repeat ourselves is being exercised under an unusually honest description.
The completed record is available for another reading. {facts}
{facts} Familiar proceedings may receive fresh attention while keeping their original outcomes.
The clerk is returning to the same institutional record. {facts}
{facts} The company can explain an achievement again without having to achieve it again.
The retained evidence is being brought back into view. {facts}
`),
  courtApproved: lines(`
{facts} The company has made permission to avoid fresh numerical work a properly supported institutional achievement.
The prior-work court's approved outcome enters the minutes. {facts}
{facts} Remembering an answer can now enjoy an accountable relationship with the permission to reuse it.
The actual reuse findings have reached their approved conclusion. {facts}
{facts} Non-performance has acquired the documentary distinction its advocates always believed it deserved.
The court's recorded approvals accompany this reuse of institutional memory. {facts}
{facts} The organization is prepared to take the avoidance of unnecessary production very seriously indeed.
The current reuse petition has received the approvals recorded here. {facts}
{facts} The company has found a professionally satisfying amount of work in deciding not to repeat numerical work.
The court's actual reuse authority is entered into this account. {facts}
{facts} A remembered result now has an appropriately substantial present-tense permission slip.
The approved institutional-memory case supplies its current findings. {facts}
`),
  courtRejected: lines(`
{facts} Institutional memory is useful enough without granting every drawer the authority to be correct.
The prior-work court's actual objection is entered here. {facts}
{facts} A familiar-looking answer has encountered a justified limit on the company's nostalgia.
The recorded court decision declines this proposed reuse. {facts}
{facts} Management's confidence in yesterday has been subjected to the inconvenience of examination.
The reuse petition has reached the rejection stated by its actual papers. {facts}
{facts} The company is prepared to remember that a particular memory should not be adopted.
The objection to the offered precedent appears in the current proceedings. {facts}
{facts} A filing cabinet is being kept distinct from an authority on numerical truth.
The court has supplied the actual grounds on which reuse was refused. {facts}
{facts} Institutional affection for prior work has met an appropriately specific evidentiary objection.
The current precedent has been declined within the scope of the recorded findings. {facts}
`),
  office: lines(`
{facts} The office's recorded state is allowed to speak without a decorative upgrade.
The case file supplies this office entry. {facts}
{facts} A reason and a document are more useful than an executive impression of progress.
The recorded office position appears with its actual scope intact. {facts}
{facts} The narrator has granted this entry no powers beyond its stated decision.
The office record is entered in the language of its actual finding. {facts}
{facts} The company distinguishes an issued authority from an office that was never reached.
The case papers account for this office as follows. {facts}
{facts} Institutional precision includes acknowledging the decisions that did not occur.
The office's place in this case is described by the supplied papers. {facts}
{facts} The account has preserved the finding rather than substituting a reassuring-looking badge.
This entry retains the office state and document actually recorded. {facts}
`),
  runtime: lines(`
{facts} The execution arrangements are reported without hiring an imaginary second infrastructure department.
The selected implementation supplies the following operating context. {facts}
{facts} The company has kept its explanation attached to the machinery actually appointed.
The operating arrangements enter the minutes under their own names. {facts}
{facts} An implementation may be interchangeable while the description of this execution remains specific.
The current execution context is available for inspection. {facts}
{facts} Our enthusiasm for infrastructure has been limited to the infrastructure declared here.
The record identifies the implementation and its operating arrangements. {facts}
{facts} The narrator is working with the appointed implementation rather than a more impressive imaginary deployment.
The execution context has supplied the following factual introductions. {facts}
{facts} A serious explanation should at least know which machinery performed the work.
The actual operating context accompanies these proceedings. {facts}
`),
  omitted: lines(`
{facts} The institution has acknowledged the limits of its filing space before filling them with invention.
The finite observation allowance has the following consequence. {facts}
{facts} The company's appetite for documentation has encountered the browser's capacity to retain it.
The clerk reports the observation limit openly. {facts}
{facts} An omission in the explanatory record does not authorize an omission in honesty about that record.
The supplied dossier has reached the documented allowance. {facts}
{facts} Corporate verbosity remains subject to an actual storage boundary.
The observation allowance is disclosed in the following terms. {facts}
{facts} The company can describe the edge of its evidence without pretending the edge is another approval.
The finite record has supplied its own limitation notice. {facts}
{facts} Our documentation strategy includes recognizing when a filing cabinet is full.
The clerk records the limit on retained observations. {facts}
`),
  rehearsal: lines(`
{facts} Management may inspect a bad idea without requiring the real numerical service to live through it.
The isolated personnel application supplies the scope of this reading. {facts}
{facts} The company has provided an unusually productive home for speculative interventions.
The rehearsal is being reported under its actual read-only remit. {facts}
{facts} An experiment in paperwork can be educational without becoming a new numerical assignment.
The specimen proceedings begin with the following boundaries. {facts}
{facts} Corporate curiosity has acquired a suitable distance from the retained numerical history.
The management rehearsal has supplied its limited purpose. {facts}
{facts} The company supports examining an intervention before allowing it to become an incident.
The read-only application has entered its own explanatory account. {facts}
{facts} A rehearsal is a respectable place to discover that management's confidence requires qualification.
The personnel specimen is being read within its recorded scope. {facts}
`),
  zeroFresh: lines(`
{facts} The absence of deliverables has received a remarkably well-supported beginning.
The zero-work mandate has reached its actual conclusion. {facts}
{facts} The company has demonstrated that an empty workload need not imply an empty organizational purpose.
The recorded zero-number outcome enters the minutes. {facts}
{facts} Nothing has been printed with a level of institutional care difficult to express in nothing.
The fresh zero-work proceedings supply the following facts. {facts}
{facts} Our ability to coordinate the absence of output remains one of our most exact achievements.
The company has reached the recorded outcome of this zero-number assignment. {facts}
{facts} An unused starting position can still illustrate the impressive scale of our commitment to starting positions.
The zero-work record explains the activity surrounding its lack of numerical lines. {facts}
{facts} The enterprise has achieved a carefully supported numerical silence.
The actual zero-number proceedings have concluded in the following terms. {facts}
`),
  zeroCache: lines(`
{facts} The company has remembered how to achieve nothing without asking production to rediscover it.
Institutional memory has supplied the zero-work result. {facts}
{facts} The empty answer has returned with precisely the same commendable absence of numerical ambition.
The cached zero-number mandate receives its own current disclosure. {facts}
{facts} Reusing nothing is a respectable application of the company's conservation policies.
The institution has recalled its prior zero-work achievement. {facts}
{facts} The answer's lack of characters is being preserved with admirable consistency.
The remembered zero-number result is reported here. {facts}
{facts} Nothing's second appearance has avoided the expense of another numerical production campaign.
The zero-work memory has supplied the following outcome. {facts}
{facts} Corporate recollection has proved equal to the considerable challenge of an empty deliverable.
The cached absence of numerical lines is being disclosed again. {facts}
`),
  zeroLegacy: lines(`
{facts} The empty result is visible without a fictional reconstruction of its older employment records.
The earlier zero-number response supplies the limits of this account. {facts}
{facts} The company can explain the current procedure while remaining honest about the older record.
The observed zero-work result is entered within its actual evidentiary scope. {facts}
{facts} A lack of output does not confer unlimited permission to imagine the supporting history.
The earlier administration's empty result is being read as supplied. {facts}
{facts} Institutional explanation remains possible without forging a commencement certificate.
The older zero-work response receives the following factual account. {facts}
{facts} The narrator has kept numerical silence distinct from documentary omniscience.
The available zero-number evidence and procedural context are recorded here. {facts}
{facts} An empty answer is entitled to an honest account of what accompanied it.
The earlier zero-work result has reached the current minutes within its recorded limits. {facts}
`),
  finish: lines(`
{facts} The company has reached the point at which further explanation can become optional inspection.
The clerk closes this reading with the following actual scope. {facts}
{facts} A completed disclosure may now enjoy the professional dignity of being left available to read.
The requested reading has reached its stated conclusion. {facts}
{facts} Corporate continuity is preserved without demanding another numerical performance.
The current proceedings can now be revisited under these arrangements. {facts}
{facts} The answer has been given; its account remains open to comprehension.
The disclosure record has reached the following conclusion. {facts}
{facts} The company considers an inspectable finish a defensible milestone.
The clerk enters the concluding facts of this reading. {facts}
{facts} Our institutional explanation is ready to become institutional reading material.
The requested disclosures have reached the limits stated here. {facts}
`),
  resume: lines(`
{facts} The present has been allowed back into view at the reader's own invitation.
The clerk returns the display to its latest retained minutes. {facts}
{facts} The company recognizes a useful distinction between renewed reading and renewed production.
The reading position has resumed under the following arrangements. {facts}
{facts} The retained history can catch up without asking the business to start over.
The latest minutes have been restored to the visible reading. {facts}
{facts} Reader authority has supplied the appropriate basis for returning to the current account.
The clerk has brought the retained proceedings back into their latest view. {facts}
{facts} The company can restore the present without confiscating the past.
The renewed following of the minutes is recorded here. {facts}
{facts} The reader's return is a sufficient occasion for resuming the explanation.
The visible account has returned to the latest retained evidence. {facts}
`),
  global: lines(`
{facts} These are the supplied operating facts, entered without additional ceremonial inventions.
The request-level record provides this account. {facts}
{facts} The company has given its actual operating observations a place in the minutes.
The recorded reception and operating path are reported here. {facts}
{facts} The narrator's role is to explain these findings rather than expand their authority.
The observed request-level proceedings supply the following context. {facts}
{facts} The company can be expansive about the record while retaining the record's actual boundaries.
The operating findings enter this account in their supplied form. {facts}
{facts} The explanatory department is relying on the observations actually forwarded.
The current record has furnished these operating facts. {facts}
{facts} Corporate fluency is being exercised within the jurisdiction of the available evidence.
The recorded operating path receives its place in this reading. {facts}
`)
};
var corporateAsides = lines(`
Management regards brevity as an undocumented dependency.
The company's confidence is measured in clauses per sentence.
Our organizational chart remains a growth industry.
An uncomplicated explanation would raise difficult questions about departmental headcount.
The business case for further explanation is, regrettably, self-sustaining.
We continue to treat obviousness as an opportunity for institutional development.
The company expects exceptional returns on the careful administration of small things.
Every abstraction deserves the chance to feel indispensable.
Our competitive advantage remains unusually difficult to summarize on purpose.
We recognize the strategic potential of making a familiar answer feel thoroughly supervised.
The institution maintains a strong professional interest in its own continued necessity.
The cost of a sentence is outside the numerical mandate's present scope.
The company's appetite for context remains comfortably ahead of demand.
Simplicity has proved a remarkably fertile source of administrative employment.
We measure organizational maturity by the number of ordinary things requiring an explanation.
Corporate ambition remains available in quantities exceeding the size of the answer.
The company is pleased with how much organization a small result can support.
An integer's modest needs continue to inspire our most extensive arrangements.
We regard unnecessary confidence and unnecessary committees as separate accounting categories.
The enterprise takes pride in the amount of structure a short answer can carry.
Our documentation has demonstrated considerably more room for growth than the game rules.
The company considers a clear explanation an excellent foundation for a longer explanation.
We remain committed to an impressive ratio of institutional vocabulary to printed characters.
Our confidence in the organization occasionally exceeds the organization's confidence in a direct answer.
The enterprise has found considerable strategic room between a requirement and its implementation.
We recognize that a small task can sustain a surprisingly substantial professional ecosystem.
The company remains a reliable source of its own supporting material.
Our market-leading ability to elaborate continues to require no additional numerical features.
The institution has yet to encounter an obvious fact it could not give a reporting structure.
Management's affection for process remains greater than the answer's apparent need for it.
The company is investing in comprehensibility at a scale the original exercise could scarcely have anticipated.
We thank the number for its patience with the organization built around it.
`);
var ChronicleLanguage = class {
  bags = /* @__PURE__ */ new Map();
  random;
  constructor(random2 = Math.random) {
    this.random = random2;
  }
  pick(key5, options) {
    let bag = this.bags.get(key5);
    if (!bag) {
      bag = { remaining: [] };
      this.bags.set(key5, bag);
    }
    if (!bag.remaining.length) {
      bag.remaining = options.map((_, index2) => index2);
      for (let i = bag.remaining.length - 1; i > 0; i--) {
        const j = Math.floor(this.random() * (i + 1));
        [bag.remaining[i], bag.remaining[j]] = [bag.remaining[j], bag.remaining[i]];
      }
      const end = bag.remaining.length - 1;
      if (end > 0 && bag.remaining[end] === bag.last) [bag.remaining[0], bag.remaining[end]] = [bag.remaining[end], bag.remaining[0]];
    }
    const index = bag.remaining.pop();
    bag.last = index;
    return options[index];
  }
  write(situation, facts) {
    return this.pick(situation, narrativeTemplates[situation]).replace("{facts}", () => facts) + " " + this.pick("corporate-asides", corporateAsides);
  }
};

// web/premises-model.ts
var offices = ["Premises Allocation Office", "Character-by-Character Vacancy Inspector", "Hidden Occupant Eviction Authority", "Vacancy Reinspection Office", "Single-Use Occupancy Lease Authority", "Independent Premises Auditor"];
function parsePremises(value) {
  const d = value;
  const invalid = () => {
    throw new Error("The premises office supplied inconsistent inspection papers.");
  };
  if (!d || d.schema !== "slopbuzz-premises/v1" || typeof d.ordinal !== "string" || !/^\d+$/.test(d.ordinal) || d.ordinal[0] === "0" || !["MANDATE", "REHEARSAL"].includes(d.purpose) || !["APPROVED", "REJECTED"].includes(d.status) || typeof d.vacancyCertified !== "boolean" || !(d.initialLength === null || Number.isSafeInteger(d.initialLength) && d.initialLength >= 0 && d.initialLength <= 256) || !Array.isArray(d.tenants) || d.tenants.length > 256 || !Array.isArray(d.steps) || d.steps.length !== offices.length) invalid();
  let position = 0;
  for (const tenant of d.tenants) {
    if (!tenant || tenant.position !== position || typeof tenant.name !== "string" || typeof tenant.excuse !== "string" || typeof tenant.recognized !== "boolean" || typeof tenant.codePoint !== "string" || !/^U\+[0-9A-F]{4,6}$/.test(tenant.codePoint)) invalid();
    const point = Number.parseInt(tenant.codePoint.slice(2), 16);
    if (point > 1114111) invalid();
    position += point > 65535 ? 2 : 1;
  }
  if (d.initialLength === null && d.tenants.length > 0 || d.initialLength !== null && d.initialLength !== position) invalid();
  let rejected = false;
  for (const [index, step] of d.steps.entries()) {
    if (!step || step.office !== offices[index] || typeof step.finding !== "string" || typeof step.document !== "string") invalid();
    if (rejected) {
      if (step.state !== "NOT_REACHED") invalid();
      continue;
    }
    if (step.state === "REJECTED") {
      rejected = true;
      continue;
    }
    const allowed = index === 1 ? ["APPROVED", "DISCOVERED"] : index === 2 ? ["APPROVED", "NOT_REQUIRED"] : ["APPROVED"];
    if (!allowed.includes(step.state)) invalid();
  }
  if (rejected !== (d.status === "REJECTED") || d.status === "APPROVED" && (d.initialLength === null || d.tenants.some((t) => !t.recognized))) invalid();
  if (d.steps[1].state === "DISCOVERED" && d.tenants.length === 0) invalid();
  if (d.vacancyCertified !== (d.steps[3].state === "APPROVED")) invalid();
  if (["APPROVED", "DISCOVERED"].includes(d.steps[1].state) && d.initialLength === null) invalid();
  if (d.steps[1].state === "APPROVED" && d.tenants.length !== 0) invalid();
  if (d.steps[2].state === "NOT_REQUIRED" && d.tenants.length !== 0) invalid();
  if (d.steps[2].state === "APPROVED" && d.tenants.length === 0) invalid();
  return d;
}

// web/premises.ts
function element3(tag, text2, className) {
  const n = document.createElement(tag);
  if (text2 !== void 0) n.textContent = text2;
  if (className) n.className = className;
  return n;
}
function premisesCard(d, details = false) {
  const card = element3("div", void 0, "premises-card");
  card.dataset.premisesOrdinal = d.ordinal;
  card.dataset.premisesVerdict = d.status;
  card.append(element3("p", `Premises inspection \xB7 Ordinal ${d.ordinal}`, "eyebrow"));
  const verdict = d.status === "REJECTED" ? "Occupancy refused" : d.tenants.length ? "Hidden occupants removed; vacancy certified" : "Vacancy certified; lease issued";
  card.append(element3("p", verdict, "premises-verdict"));
  const plan = element3("dl", void 0, "premises-floorplan");
  const before = d.initialLength === null ? "No valid initial survey received" : d.tenants.length ? `${d.initialLength} UTF-16 unit${d.initialLength === 1 ? "" : "s"} occupied` : "Empty: 0 characters";
  for (const [label, text2] of [["Initial survey", before], ["Before numerical occupancy", d.vacancyCertified ? "Reinspection confirmed 0 characters" : "Vacancy authorization withheld"], ["Lease", d.status === "APPROVED" ? "Issued to this request and this premises" : "No usable lease issued"]]) {
    const row = element3("div");
    row.append(element3("dt", label), element3("dd", text2));
    plan.append(row);
  }
  card.append(plan);
  if (d.tenants.length) {
    const list = element3("ul", void 0, "premises-tenants");
    for (const tenant of d.tenants) {
      const row = element3("li");
      row.append(element3("strong", `${tenant.name} \xB7 ${tenant.codePoint}`), element3("p", `Position ${tenant.position}. ${tenant.excuse}`));
      list.append(row);
    }
    card.append(list);
  }
  card.append(element3("p", d.purpose === "REHEARSAL" ? "Read-only specimen. Its lease is closed after inspection; no numerical output, cache entry or audit transaction is created." : "This is the actual pre-occupancy inspection. Authorized numerical text moves in after vacancy is certified.", "field-help"));
  if (details) {
    const list = element3("ol", void 0, "personnel-steps");
    list.setAttribute("aria-label", "Six premises office decisions");
    for (const [index, step] of d.steps.entries()) {
      const item2 = element3("li");
      item2.dataset.verdict = step.state;
      const disclosure = element3("details"), summary = element3("summary");
      const number2 = element3("span", String(index + 1).padStart(2, "0"), "personnel-index");
      number2.setAttribute("aria-hidden", "true");
      summary.append(number2, element3("span", step.office, "personnel-office"), element3("span", step.state.replaceAll("_", " ").toLowerCase(), "personnel-badge"));
      disclosure.append(summary, element3("p", step.finding), element3("p", step.document, "field-help"));
      item2.append(disclosure);
      list.append(item2);
    }
    card.append(list);
  }
  return card;
}
var PremisesDesk = class {
  busy = false;
  serial = 0;
  constructor() {
    byId("premises-form").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!this.busy) void this.inspect();
    });
  }
  async inspect() {
    const ordinal = byId("premises-ordinal"), scenario = byId("premises-scenario").value;
    if (!/^[1-9][0-9]*$/.test(ordinal.value)) {
      ordinal.setAttribute("aria-invalid", "true");
      setText("premises-error", "Enter a positive whole number with no leading zeros.");
      ordinal.focus();
      return;
    }
    ordinal.removeAttribute("aria-invalid");
    setText("premises-error", "");
    const requestedOrdinal = ordinal.value;
    const serial = ++this.serial;
    this.busy = true;
    byId("premises-submit").setAttribute("aria-disabled", "true");
    byId("premises-result").setAttribute("aria-busy", "true");
    setText("premises-status", "The property offices are inspecting a read-only specimen\u2026");
    try {
      const response = await request(`/premises/rehearsal?scenario=${encodeURIComponent(scenario)}&ordinal=${requestedOrdinal}`);
      if (!response.ok) throw new Error(`Inspection desk returned ${response.status}.`);
      const data = parsePremises(await response.json());
      if (data.purpose !== "REHEARSAL" || data.ordinal !== requestedOrdinal) throw new Error("The specimen belongs to another premises request.");
      if (serial !== this.serial) return;
      byId("premises-result").replaceChildren(premisesCard(data, true));
      const refusal = data.steps.find((s) => s.state === "REJECTED");
      setText("premises-status", refusal ? `Occupancy refused by ${refusal.office}. ${refusal.finding}` : data.tenants.length ? `Inspection identified and removed ${data.tenants.map((t) => `${t.name}, ${t.codePoint}`).join("; ")}. Reinspection passed; specimen lease issued and closed.` : "Vacant premises approved. Specimen lease issued and closed.");
    } catch (error) {
      if (serial === this.serial) setText("premises-status", `The property inspection could not be completed: ${error.message} No numerical mandate was submitted.`);
    } finally {
      if (serial === this.serial) {
        this.busy = false;
        byId("premises-submit").setAttribute("aria-disabled", "false");
        byId("premises-result").setAttribute("aria-busy", "false");
      }
    }
  }
};

// web/precedent-model.ts
function parsePrecedent(value) {
  const d = value;
  if (!d || d.schema !== "slopbuzz-precedent/v1" || !["MANDATE", "REHEARSAL"].includes(d.purpose) || typeof d.caseId !== "string" || !["APPROVED", "REJECTED"].includes(d.status) || !Number.isSafeInteger(d.limit) || d.limit < 0 || d.limit > 1e3 || !Number.isSafeInteger(d.repositoryLimit) || !Number.isSafeInteger(d.bodyCharacters) || d.bodyCharacters < 0 || !Array.isArray(d.steps) || d.steps.length !== 5 || d.steps.some((s) => !s || !["APPROVED", "REJECTED", "NOT_REACHED"].includes(s.state) || ["office", "rule", "received", "finding", "document"].some((k) => typeof s[k] !== "string"))) throw new Error("The court returned an unrecognized case file.");
  const rejected = d.steps.findIndex((s) => s.state === "REJECTED");
  if (d.status === "APPROVED" ? d.certifiedLines !== d.limit || d.steps.some((s) => s.state !== "APPROVED") : d.certifiedLines !== null || rejected < 0 || d.steps.some((s, i) => s.state !== (i < rejected ? "APPROVED" : i === rejected ? "REJECTED" : "NOT_REACHED"))) throw new Error("The court returned inconsistent decisions.");
  return d;
}

// web/execution-packet.ts
async function readProclamation(response) {
  const runtime2 = JSON.parse(response.headers.get("X-SlopBuzz-Execution-Runtime") || "{}");
  const packet = { text: "", events: [], omitted: 0, cache: response.headers.get("X-SlopBuzz-Cache") || "UNKNOWN", runtime: runtime2, recorded: false };
  const precedent2 = response.headers.get("X-SlopBuzz-Precedent-Trace");
  if (precedent2 && precedent2.length <= 8192) try {
    const data2 = parsePrecedent(JSON.parse(precedent2));
    if (data2.purpose === "MANDATE") packet.precedent = data2;
  } catch {
  }
  if (!response.headers.get("Content-Type")?.includes("application/json")) {
    const raw = response.headers.get("X-SlopBuzz-Onboarding-Trace");
    if (raw && raw.length <= 8192) try {
      const personnel3 = parseDossier(JSON.parse(raw));
      if (personnel3.purpose === "MANDATE") packet.events = personnel3.steps.map((step) => ({ ordinal: "1", kind: "HR_" + step.state, office: step.office, finding: step.finding, document: step.document }));
    } catch {
    }
    return { ...packet, text: await response.text() };
  }
  const data = await response.json();
  if (data?.schema !== "slopbuzz-execution/v1" || typeof data.text !== "string" || !Array.isArray(data.trace?.events) || data.trace.events.length > 5e4 || !Number.isSafeInteger(data.trace.omitted) || data.trace.omitted < 0 || data.trace.events.some((e) => !e || e.ordinal !== null && (typeof e.ordinal !== "string" || !/^\d+$/.test(e.ordinal)) || ["kind", "office", "finding"].some((k) => typeof e[k] !== "string") || e.document !== null && typeof e.document !== "string")) throw new Error("The execution dossier could not be read. No second mandate was submitted.");
  return { ...packet, text: data.text, events: data.trace.events, omitted: data.trace.omitted, recorded: true, work: parseStructuredWork(data.trace.work) };
}

// web/chronicle.ts
function node2(tag, text2, className) {
  const result = document.createElement(tag);
  if (text2 !== void 0) result.textContent = text2;
  if (className) result.className = className;
  return result;
}
function title(folio) {
  if (folio.ordinal === "1") return "One has reported for duty";
  if (folio.text === "FizzBuzz") return "A cross-departmental branding initiative has concluded";
  if (folio.text === "Fizz") return "The Fizz delegation has been admitted";
  if (folio.text === "Buzz") return "The Buzz delegation has been admitted";
  return `Ordinal ${folio.ordinal} has retained its numerical identity`;
}
function paragraphs(folio, language) {
  const events = folio.events, parts = [];
  const add = (situation, facts) => parts.push(language.write(situation, facts));
  if (folio.ordinal === "1") add("one", "One has reported for duty. The first position is now visibly occupied by exactly one. Zero remains outside the staffing plan; Two must wait for an authorized succession.");
  if (folio.cache === "HIT") {
    add("cache", `Institutional Memory reissued the approved answer \u201C${folio.text}\u201D. No fresh recruitment, classification, glyph requisition or numerical audit transaction was conducted for this cache hit.`);
    add("cacheProvenance", `The observed output is ${folio.text}. Its current disclosure is new; the underlying business result was already held in the output cache. Historical per-line certificates are not manufactured for this replay.`);
    return parts;
  }
  const hr = events.filter((e) => e.kind.startsWith("HR_"));
  if (hr.length) add("personnel", "Personnel has supplied the actual case file. " + hr.map((e) => `${e.office}: ${e.finding}`).join(" "));
  if (!folio.recorded) {
    add("legacy", `The observed proclamation is \u201C${folio.text}\u201D. The earlier administration returned the answer without forwarding a detailed execution dossier. ${hr.length ? "Its supplied personnel approvals are recorded above; the other departments are explained as procedure." : "We can explain the company\u2019s procedure while keeping those explanations distinct from recorded decisions."}`);
    add("procedure", `Under the current procedure, One completes recruitment and induction before a new sequence starts. Each ordinal is classified for Fizz, Buzz or its own decimal identity, and word output obtains its approved characters through procurement. The procedure\u2019s contracts are described here; individual historical approvals are not reconstructed.`);
    add("procedure", `A retained mandate uses staged output, an independent notary, the audit repository and its message queue. Extended-magnitude windows use exact arithmetic and an independent lexical witness without retained audit transactions. The selected runtime\u2019s old receipt does not establish which newer offices attended this particular case.`);
    return parts;
  }
  const assembly = events.find((e) => e.kind === "ASSEMBLY");
  if (assembly) add("assembly", assembly.finding + " The visitor then consulted each certified strategy before allowing its printer to speak.");
  const premises2 = events.filter((e) => e.kind.startsWith("PREMISES_") && e.kind !== "PREMISES_CERTIFICATE");
  if (premises2.length) add(premises2.some((e) => e.kind === "PREMISES_DISCOVERY") ? "premisesDiscovery" : "premises", premises2.map((e) => `${e.office}: ${e.finding}`).join(" "));
  const classification = events.find((e) => e.kind === "CLASSIFICATION" || e.kind === "EXTENDED_CLASSIFICATION");
  if (classification) add("classification", classification.finding);
  const procurement = events.filter((e) => ["REQUISITION", "DELIVERY", "GLYPH_ACCEPTED", "GLYPH_ASSEMBLED"].includes(e.kind));
  if (procurement.length) {
    const received = procurement.filter((e) => e.kind === "GLYPH_ACCEPTED");
    const zs = received.filter((e) => e.finding.includes("character z,"));
    add("procurement", `Glyph Procurement received ${received.length} individually inspected character allocations${zs.length ? `, including ${zs.length} separately certified z\u2019s` : ""}. ` + procurement.filter((e) => e.kind !== "GLYPH_ACCEPTED").map((e) => e.finding).join(" ") + " Every position\u2019s receiving decision is available in the department documents.");
  }
  const numeral = events.find((e) => e.kind === "NUMERAL");
  if (numeral) add("numeral", numeral.finding);
  const begin = events.find((e) => e.kind === "TRANSACTION_BEGIN"), fragments = events.filter((e) => e.kind === "FRAGMENT");
  if (begin) add("transaction", begin.finding + ` ${fragments.length} fragments entered custody: ` + fragments.map((e) => JSON.stringify(e.document)).join(", ") + ". Even the line ending is accounted for; the public receives a complete proclamation.");
  const departments = { NOTARY: "notary", PUBLICATION: "publication", AUDIT_APPEND: "audit", QUEUE_ENQUEUED: "queued", TRANSACTION_COMMIT: "commit", TRANSACTION_CLEANUP: "cleanup", SUCCESSION: "succession", EXTENDED_NOTARY: "extendedNotary", EXTENDED_SUCCESSION: "extendedSuccession" };
  for (const [kind, situation] of Object.entries(departments)) {
    const selected = events.filter((e) => e.kind === kind);
    if (selected.length) add(situation, selected.map((e) => `${e.office}: ${e.finding}`).join(" "));
  }
  if (!parts.length) add("fallback", `The recorded output \u201C${folio.text}\u201D has entered the transcript. The accompanying department documents contain the observed decisions for ordinal ${folio.ordinal}.`);
  return parts;
}
var ExecutiveChronicle = class {
  relocating = false;
  relocation = 0;
  language = new ChronicleLanguage();
  rehearsals = /* @__PURE__ */ new WeakMap();
  packet;
  groups = /* @__PURE__ */ new Map();
  snapshots = /* @__PURE__ */ new Map();
  options = /* @__PURE__ */ new Map();
  rendered = /* @__PURE__ */ new Map();
  serial = 0;
  collapsed = 0;
  inspected;
  pending = false;
  pendingNotes = [];
  pinned = true;
  pinAfterResize = false;
  body = byId("chronicle-scroll");
  entries = byId("chronicle-entries");
  follow = byId("follow-chronicle");
  selector = byId("chronicle-ordinal");
  offered;
  optionTimer;
  constructor() {
    const pause = () => {
      if (this.body.scrollHeight - this.body.clientHeight <= 4) return;
      this.pinned = false;
      this.pinAfterResize = false;
    };
    this.body.addEventListener("scroll", () => {
      if (this.pinAfterResize || this.relocating || !this.body.getClientRects().length) return;
      this.pinned = this.atTop();
      if (this.pinned && this.follow.checked && this.pending) this.latest();
    }, { passive: true });
    this.body.addEventListener("wheel", (event) => {
      if (event.deltaY > 0 && !event.ctrlKey) pause();
    }, { passive: true });
    this.body.addEventListener("keydown", (event) => {
      if (["ArrowDown", "PageDown", "End"].includes(event.key) || event.key === " " && !event.shiftKey) pause();
    });
    let touchY;
    this.body.addEventListener("touchstart", (event) => {
      touchY = event.touches[0]?.clientY;
    }, { passive: true });
    this.body.addEventListener("touchmove", (event) => {
      const next = event.touches[0]?.clientY;
      if (next !== void 0 && touchY !== void 0 && next < touchY) pause();
      touchY = next;
    }, { passive: true });
    this.body.addEventListener("pointerdown", (event) => {
      const bounds = this.body.getBoundingClientRect();
      if (this.body.offsetWidth - this.body.clientWidth > 2 && event.clientX >= bounds.left + this.body.clientWidth) pause();
    }, { passive: true });
    this.follow.addEventListener("change", () => {
      if (this.follow.checked) this.latest();
    });
    this.selector.addEventListener("focus", () => {
      this.offered = new Map(this.snapshots);
      clearTimeout(this.optionTimer);
      this.optionTimer = void 0;
    });
    this.selector.addEventListener("blur", () => {
      this.offered = void 0;
      this.syncOptions();
    });
    this.selector.addEventListener("change", () => {
      if (this.selector.value === "latest") {
        this.latest();
        return;
      }
      const folio = this.offered?.get(this.selector.value) || this.snapshots.get(this.selector.value);
      if (!folio) return;
      this.follow.checked = false;
      this.inspected?.remove();
      this.inspected = this.render(folio);
      this.inspected.prepend(node2("p", "Archive inspection \xB7 original completed record", "chronicle-source"));
      this.inspected.classList.add("chronicle-inspection");
      this.body.prepend(this.inspected);
      this.body.scrollTop = 0;
      setText("chronicle-current", `Inspecting recorded ordinal ${folio.ordinal}. New output can continue without moving this reading position.`);
    });
    const layout2 = () => {
      if (this.pinAfterResize) {
        this.pinAfterResize = false;
        this.followTop();
      }
      const panel = byId("mandate-output");
      panel.dataset.viewportFit = String(innerHeight > 600 && panel.getBoundingClientRect().height <= innerHeight - 24 - (document.querySelector("#discovery-register")?.getBoundingClientRect().height || 0));
    };
    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        layout2();
      });
    };
    const resize = new ResizeObserver(schedule);
    const discoveries = document.querySelector("#discovery-register");
    if (discoveries) resize.observe(discoveries);
    resize.observe(this.body);
    resize.observe(this.entries);
    resize.observe(byId("mandate-output"));
    resize.observe(byId("mandate-output").querySelector(".output-dock"));
    window.addEventListener("resize", () => {
      this.pinAfterResize = this.isFollowing();
      schedule();
    });
  }
  get records() {
    return [...this.snapshots.values()];
  }
  syncOptions() {
    if (this.offered) return;
    const selected = this.selector.value;
    for (const [ordinal, option] of this.options) if (!this.snapshots.has(ordinal) && ordinal !== selected) {
      option.remove();
      this.options.delete(ordinal);
    }
    const additions = document.createDocumentFragment();
    for (const ordinal of this.snapshots.keys()) if (!this.options.has(ordinal)) {
      const option = node2("option", `Ordinal ${ordinal}`);
      option.value = ordinal;
      this.options.set(ordinal, option);
      additions.append(option);
    }
    this.selector.append(additions);
    this.selector.value = selected;
  }
  begin(limit, mode = "mandate") {
    clearTimeout(this.optionTimer);
    this.optionTimer = void 0;
    this.offered = void 0;
    this.packet = void 0;
    this.groups.clear();
    this.snapshots.clear();
    this.options.clear();
    this.rendered.clear();
    this.collapsed = 0;
    this.serial++;
    this.pending = false;
    this.pendingNotes = [];
    this.follow.checked = true;
    this.pinned = true;
    this.pinAfterResize = false;
    this.inspected?.remove();
    this.inspected = void 0;
    this.entries.replaceChildren();
    this.selector.replaceChildren(node2("option", "Latest proceedings"));
    this.selector.options[0].value = "latest";
    this.followTop();
    this.note(this.language.write(mode === "replay" ? "replay" : "reception", mode === "replay" ? "The clerk is rereading completed proceedings. No business operation will be executed again." : `Reception accepted an upper limit of ${limit}. The input passed decimal validation. The company is obtaining a result and will explain each number as it becomes visible.`), "Mandate reception");
    setText("chronicle-current", mode === "replay" ? "Replaying completed corporate minutes." : "The committees have received a numerical mandate.");
  }
  receive(packet) {
    this.packet = packet;
    this.groups.clear();
    for (const event of packet.events) {
      if (event.ordinal !== null) {
        const group = this.groups.get(event.ordinal) || [];
        group.push(event);
        this.groups.set(event.ordinal, group);
      }
    }
    const global = packet.events.filter((e) => e.ordinal === null && !["COMPLETE", "FAILED"].includes(e.kind) && !e.kind.startsWith("PRECEDENT_"));
    if (global.length) this.note(this.language.write("global", global.map((e) => `${e.office}: ${e.finding}`).join(" ")), "Recorded reception and operating path");
    if (packet.precedent) {
      this.note(this.language.write(packet.precedent.status === "APPROVED" ? "courtApproved" : "courtRejected", packet.precedent.status === "APPROVED" ? "Institutional Memory offered prior text. Five actual Java offices examined the current reuse petition." : "Institutional Memory offered an inadmissible precedent. The court refused reuse before a single fresh production run was authorized. The rejected text has not been disclosed as the answer."), "Prior Work Ratification and Institutional Memory Court");
      for (const step of packet.precedent.steps) this.note(this.language.write("office", `${step.state === "APPROVED" ? "Approved" : step.state === "REJECTED" ? "Rejected" : "Not reached"}. ${step.finding} ${step.document}`), step.office);
    }
    const { engine, storage: storage2, cache: cache2 } = packet.runtime;
    if (engine) this.note(this.language.write("runtime", `The appointed implementation is ${String(engine)}. Its declared repository is ${String(storage2 || "unspecified")} and its cache adapter is ${String(cache2 || "unspecified")}. ${packet.cache === "HIT" ? "Institutional memory answered without convening a fresh production workforce." : "The following account distinguishes actual Java decisions from explanatory context."}`), "Execution arrangements");
    if (packet.omitted) this.note(this.language.write("omitted", `${packet.omitted} observation entries exceeded the finite dossier allowance. Numerical output remains independently available.`), "Observation allowance");
  }
  folio(ordinal, text2) {
    return { ordinal, text: text2, events: this.groups.get(ordinal) || [], cache: this.packet?.cache || "UNKNOWN", recorded: this.packet?.recorded || false, runtime: this.packet?.runtime || {}, packet: this.packet };
  }
  disclose(start, lines2) {
    let ordinal = BigInt(start);
    const folios = lines2.map((text2) => {
      const value = ordinal.toString();
      ordinal++;
      return this.folio(value, text2);
    });
    this.discloseFolios(folios);
    return folios;
  }
  discloseFolios(folios) {
    for (const folio of folios) {
      this.snapshots.set(folio.ordinal, folio);
      while (this.snapshots.size > 1e3) this.snapshots.delete(this.snapshots.keys().next().value);
    }
    if (!this.offered && !this.optionTimer) this.optionTimer = setTimeout(() => {
      this.optionTimer = void 0;
      this.syncOptions();
    }, 100);
    this.pauseIfReading();
    if (!this.isFollowing()) {
      this.pending = true;
      return;
    }
    for (const folio of folios.slice(-24)) {
      const old = this.rendered.get(folio.ordinal);
      if (old) {
        old.remove();
        this.rendered.delete(folio.ordinal);
      }
      const article = this.render(folio);
      this.rendered.set(folio.ordinal, article);
      this.entries.prepend(article);
    }
    this.trim();
    const last = folios.at(-1);
    if (last && !this.inspected) {
      if (!this.offered) this.selector.value = "latest";
      setText("chronicle-current", `Ordinal ${last.ordinal}: ${title(last)}. Official output: ${last.text}.`);
    }
    this.followTop();
  }
  resynchronize(folios) {
    this.discloseFolios(folios.map((folio) => this.snapshots.get(folio.ordinal) || folio));
  }
  render(folio) {
    const article = node2("article", void 0, "chronicle-folio");
    article.dataset.ordinal = folio.ordinal;
    article.append(node2("p", `Ordinal ${folio.ordinal} \xB7 ${folio.cache === "HIT" ? "Institutional memory" : folio.recorded ? "Recorded Java proceedings" : folio.events.length ? "Recorded personnel \xB7 procedure explained" : "Observed output \xB7 procedure explained"}`, "chronicle-source"), node2("h3", title(folio)));
    folio.narrative ??= Object.freeze(paragraphs(folio, this.language));
    for (const paragraph of folio.narrative) article.append(node2("p", paragraph, "chronicle-prose"));
    const certificate = folio.events.find((e) => e.kind === "PREMISES_CERTIFICATE");
    if (certificate?.document) try {
      const data = parsePremises(JSON.parse(certificate.document));
      if (data.ordinal === folio.ordinal && data.purpose === "MANDATE" && folio.cache !== "HIT") article.append(premisesCard(data));
    } catch {
    }
    if (folio.events.length) {
      const details = node2("details");
      details.append(node2("summary", `Inspect ${folio.events.length} department records for ordinal ${folio.ordinal}`));
      const list = node2("ol");
      for (const event of folio.events) {
        const item2 = node2("li");
        item2.append(node2("strong", event.office), node2("p", event.finding));
        if (event.document) item2.append(node2("pre", event.document, "chronicle-document"));
        list.append(item2);
      }
      details.append(list);
      details.addEventListener("toggle", () => {
        if (details.open) for (const event of folio.events) document.dispatchEvent(new CustomEvent("score-inspection", { detail: { kind: "evidence", identity: event.kind } }));
      });
      article.append(details);
    }
    return article;
  }
  trim() {
    for (const [key5, article] of this.rendered) {
      if (this.rendered.size <= 24) break;
      if (article.contains(document.activeElement)) continue;
      article.remove();
      this.rendered.delete(key5);
      this.collapsed++;
    }
    let notice = this.entries.querySelector(".chronicle-archive-note");
    if (this.collapsed) {
      if (!notice) {
        notice = node2("p", void 0, "chronicle-archive-note");
        this.entries.append(notice);
      }
      notice.textContent = `Earlier narration has been condensed for a finite browser. Inspect any of the latest ${this.snapshots.size} disclosed ordinals using the selector.`;
    }
  }
  note(text2, heading = "Corporate minutes") {
    this.pauseIfReading();
    if (!this.isFollowing()) {
      this.pending = true;
      this.pendingNotes.push({ text: text2, heading });
      if (this.pendingNotes.length > 16) this.pendingNotes.shift();
      return;
    }
    const article = node2("article", void 0, "chronicle-note");
    article.append(node2("h3", heading), node2("p", text2));
    this.entries.prepend(article);
    const notes = this.entries.querySelectorAll(".chronicle-note");
    if (notes.length > 16) notes[notes.length - 1].remove();
    this.followTop();
  }
  rehearsal(data, count) {
    this.pauseIfReading();
    const key5 = `rehearsal-${data.caseId}`;
    let article = this.entries.querySelector(`[data-rehearsal="${CSS.escape(key5)}"]`);
    if (!article) {
      article = node2("article", void 0, "chronicle-note");
      article.dataset.rehearsal = key5;
      this.entries.prepend(article);
    }
    let prose = this.rehearsals.get(data);
    if (!prose) {
      prose = Object.freeze([this.language.write("rehearsal", "This is a read-only rehearsal using the actual personnel offices. Existing numerical output is retained; the rehearsal creates no numerical audit entries."), ...data.steps.map((decision) => this.language.write("office", `${decision.office} \u2014 ${decision.state === "APPROVED" ? "Approved" : decision.state === "REJECTED" ? "Rejected" : "Not reached"}. ${decision.finding} ${decision.document}`))]);
      this.rehearsals.set(data, prose);
    }
    article.replaceChildren(node2("h3", `Management intervention: applicant ${data.candidate}`), node2("p", prose[0]));
    for (const paragraph of prose.slice(1, count + 1)) article.append(node2("p", paragraph));
    setText("chronicle-current", count === 7 ? data.status === "APPROVED" ? "Personnel rehearsal approved: One may start work." : `Personnel rehearsal rejected by ${data.steps.find((e) => e.state === "REJECTED").office}.` : `Reading completed personnel rehearsal: ${count} of 7 offices.`);
    const rehearsals = this.entries.querySelectorAll("[data-rehearsal]");
    if (rehearsals.length > 8) rehearsals[rehearsals.length - 1].remove();
    this.followTop();
  }
  finish(zero = false) {
    if (zero && !this.inspected) setText("chronicle-current", "Zero-number mandate complete. No numerical output was required.");
    if (zero) this.note(this.language.write(this.packet?.cache === "HIT" ? "zeroCache" : this.packet?.recorded ? "zeroFresh" : "zeroLegacy", this.packet?.cache === "HIT" ? "Institutional memory reissued the zero-work mandate. No new recruitment, numerical line or audit entry was required." : this.packet?.recorded ? "The company hired One for a zero-work mandate. The loop boundary then declined every numerical iteration. No line was printed and no numerical audit entry was needed." : "The observed zero-number mandate published no lines. Under the current procedure One is initialized before the loop boundary declines all work; this older response supplied no individual personnel certificates."), "Zero-number mandate");
    const denied = [...this.groups.values()].filter((events) => !this.snapshots.has(events[0]?.ordinal || "")).flat().filter((e) => e.kind === "CONTINUATION");
    this.note(this.language.write("finish", (denied.length ? denied.map((e) => e.finding).join(" ") + " " : "") + "The requested disclosures are complete. Replay and inspection read these retained minutes without submitting another mandate."), "Proceedings concluded");
  }
  atTop() {
    return this.body.scrollTop <= 4;
  }
  isFollowing() {
    return this.follow.checked && this.pinned;
  }
  pauseIfReading() {
    if (!this.relocating && this.body.getClientRects().length && !this.pinAfterResize && !this.atTop()) this.pinned = false;
  }
  place(target) {
    const section = this.body.closest(".chronicle");
    if (section.parentElement === target) return;
    if (this.body.getClientRects().length && !this.atTop()) this.pinned = false;
    const serial = ++this.relocation, following = this.isFollowing(), position = this.body.scrollTop;
    this.relocating = true;
    target.append(section);
    if (following) this.followTop();
    else this.body.scrollTop = position;
    const restored = this.body.scrollTop;
    requestAnimationFrame(() => {
      if (serial !== this.relocation) return;
      if (this.body.getClientRects().length && Math.abs(this.body.scrollTop - restored) > 4) this.pinned = this.atTop();
      else if (following && this.isFollowing()) this.followTop();
      else this.body.scrollTop = position;
      this.relocating = false;
    });
  }
  followTop() {
    if (this.isFollowing()) this.body.scrollTop = 0;
  }
  latest() {
    this.inspected?.remove();
    this.inspected = void 0;
    this.follow.checked = true;
    this.pinned = true;
    this.pinAfterResize = false;
    this.selector.value = "latest";
    this.followTop();
    this.syncOptions();
    if (this.pending) {
      this.pending = false;
      const notes = this.pendingNotes;
      this.pendingNotes = [];
      this.entries.replaceChildren();
      this.rendered.clear();
      this.note(this.language.write("resume", "Following has resumed at the latest retained minutes. No business operation was submitted again."), "Reading position restored");
      this.discloseFolios(this.records.slice(-24));
      for (const entry of notes) this.note(entry.text, entry.heading);
    }
    const last = this.records.at(-1);
    if (last) setText("chronicle-current", `Ordinal ${last.ordinal}: ${title(last)}. Official output: ${last.text}.`);
    this.followTop();
  }
};

// web/precedent.ts
function element4(tag, text2) {
  const n = document.createElement(tag);
  if (text2 !== void 0) n.textContent = text2;
  return n;
}
var PrecedentView = class {
  constructor(prefix2 = "") {
    this.prefix = prefix2;
    this.form = document.getElementById(prefix2 + "precedent-form");
    this.button = document.getElementById(prefix2 + "precedent-submit");
    this.list = this.el("precedent-steps");
    this.expand = this.el("precedent-expand");
    this.form?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!this.busy) void this.rehearse();
    });
    this.expand.addEventListener("click", () => {
      const details = [...this.list.querySelectorAll("details")];
      const open = details.some((d) => !d.open);
      details.forEach((d) => d.open = open);
      this.synchronize();
    });
    this.el("precedent-latest").addEventListener("click", () => {
      if (this.latest) {
        ++this.serial;
        this.setBusy(false);
        this.show(this.latest);
      }
    });
  }
  prefix;
  el(id) {
    return byId(this.prefix + id);
  }
  text(id, value) {
    this.el(id).textContent = String(value);
  }
  serial = 0;
  busy = false;
  latest;
  form;
  button;
  list;
  expand;
  setBusy(busy) {
    this.busy = busy;
    this.button?.setAttribute("aria-disabled", String(busy));
    this.list.setAttribute("aria-busy", String(busy));
  }
  synchronize() {
    const details = [...this.list.querySelectorAll("details")], all = details.length > 0 && details.every((d) => d.open);
    this.expand.setAttribute("aria-expanded", String(all));
    this.expand.textContent = all ? "Collapse court documents" : "Expand court documents";
  }
  waiting(extended = false) {
    ++this.serial;
    this.latest = void 0;
    this.setBusy(false);
    this.clear(extended ? "Extended proceedings bypass retained institutional memory. No prior-work court is convened." : "Awaiting a repository result. The court convenes only if prior text is offered.");
  }
  mandate(data, cache2) {
    ++this.serial;
    this.setBusy(false);
    this.latest = data;
    this.el("precedent-latest").setAttribute("aria-disabled", String(!data));
    if (data) this.show(data);
    else this.clear(cache2 === "HIT" ? "An earlier administration reused institutional memory without forwarding current court papers. Historical approvals are not reconstructed." : cache2 === "MISS" ? "The repository offered no prior text. Fresh production proceeded without convening a reuse court." : "The repository was bypassed. No prior-work license was required.");
  }
  clear(message) {
    this.text("precedent-source", message);
    this.text("precedent-status", "No court case is open.");
    this.list.replaceChildren();
    this.expand.hidden = true;
    this.el("precedent-latest").setAttribute("aria-disabled", String(!this.latest));
    this.synchronize();
  }
  show(d) {
    this.text("precedent-source", `${d.purpose === "MANDATE" ? "Actual mandate reuse proceedings" : "Read-only specimen rehearsal"} \xB7 Case ${d.caseId} \xB7 Requested ${d.limit} lines \xB7 Repository key ${d.repositoryLimit}. These are current reuse decisions, not the original production history.${d.purpose === "MANDATE" && d.status === "REJECTED" ? " This cached candidate was refused before the ordinary fresh-production path was attempted. The numerical result is shown above." : ""}`);
    const objection = d.steps.find((s) => s.state === "REJECTED");
    this.text("precedent-status", d.status === "APPROVED" ? `Reuse approved. Certificate of Authorized Non-Performance issued for ${d.certifiedLines} lines.` : `Reuse rejected by ${objection.office}. ${objection.finding}`);
    const rows = d.steps.map((step, index) => {
      const item2 = element4("li");
      item2.dataset.verdict = step.state;
      const details = element4("details"), summary = element4("summary");
      const order = element4("span", String(index + 1).padStart(2, "0"));
      order.className = "personnel-index";
      order.setAttribute("aria-hidden", "true");
      const office2 = element4("span", step.office);
      office2.className = "personnel-office";
      const state = element4("span", step.state === "APPROVED" ? "Approved" : step.state === "REJECTED" ? "Rejected" : "Not reached");
      state.className = "personnel-badge";
      summary.append(order, office2, state);
      details.append(summary);
      const facts = element4("dl");
      for (const [label, text2] of [["Published rule", step.rule], ["Received", step.received], ["Finding", step.finding], ["Issued document", step.document]]) {
        const row = element4("div");
        row.append(element4("dt", label), element4("dd", text2));
        facts.append(row);
      }
      details.append(facts);
      details.addEventListener("toggle", () => this.synchronize());
      item2.append(details);
      return item2;
    });
    this.list.replaceChildren(...rows);
    this.expand.hidden = false;
    this.synchronize();
  }
  async rehearse() {
    const serial = ++this.serial, scenario = this.el("precedent-scenario").value;
    this.setBusy(true);
    this.text("precedent-status", "The court is examining a read-only specimen. Your numerical output and cache are retained.");
    try {
      const response = await request(`/precedent/rehearsal?scenario=${encodeURIComponent(scenario)}`);
      if (!response.ok) throw new Error(`Court desk returned ${response.status}.`);
      const data = parsePrecedent(await response.json());
      if (data.purpose !== "REHEARSAL") throw new Error("The specimen desk returned a different purpose.");
      if (serial === this.serial) this.show(data);
    } catch (error) {
      if (serial === this.serial) this.text("precedent-status", `The court rehearsal could not be opened: ${error.message} No numerical mandate was submitted.`);
    } finally {
      if (serial === this.serial) this.setBusy(false);
    }
  }
};

// web/demo-workspace-model.ts
var desks2 = ["authorize", "observe", "experiment", "facilities", "evidence"];
var watchViews = ["overview", "output", "office", "companions", "commentary"];
function readDesk(url) {
  const explicit = url.searchParams.get("desk");
  if (desks2.includes(explicit)) return explicit;
  if (url.searchParams.get("tour") === "office-v1" || url.hash === "#office-tour") return "facilities";
  if (/^#(precedent|chronicle|personnel|supervision-evidence)/.test(url.hash)) return "evidence";
  if (url.hash.startsWith("#premises")) return "experiment";
  if (["#mandate-output", "#output"].includes(url.hash)) return "observe";
  return "authorize";
}
function watchView(value, office2, companions2) {
  if (!watchViews.includes(value)) return "overview";
  if (value === "office" && !office2 || value === "companions" && !companions2) return "output";
  return value;
}
function initialWatchView(mobile, office2) {
  return mobile ? office2 ? "office" : "output" : "overview";
}
function deskURL(source, desk) {
  const next = new URL(source);
  next.searchParams.set("desk", desk);
  next.hash = "";
  return next;
}

// web/companion-tile.ts
function companionGlyph(discovery) {
  const glyph = node("span", discovery.companion.emoji);
  glyph.className = "companion-glyph";
  glyph.dataset.companionIdentity = discoveryIdentity(discovery);
  glyph.dataset.rarity = discovery.companion.rarity;
  glyph.setAttribute("aria-hidden", "true");
  return glyph;
}
function companionTile(discovery) {
  const { companion: c, assignment: a } = discovery, button2 = node("button");
  button2.type = "button";
  button2.className = "companion-chip";
  button2.dataset.rarity = c.rarity;
  button2.dataset.companion = c.id;
  button2.setAttribute("aria-label", c.rarity + " \xB7 " + c.name);
  button2.setAttribute("aria-haspopup", "dialog");
  button2.setAttribute("aria-controls", "companion-dialog");
  button2.title = c.rarity + " \xB7 " + c.name + " \xB7 " + c.weight + " of one billion tickets \xB7 mandate " + discovery.mandate + " \xB7 ordinal " + a.ordinal;
  button2.append(companionGlyph(discovery));
  button2.addEventListener("click", () => companionDialog().open(discovery, button2));
  return button2;
}

// web/recent-appointments.ts
var RecentAppointments = class {
  panel = byId("companion-spotlight");
  host = byId("spotlight-appointments");
  dialog = byId("companion-dialog");
  history = /* @__PURE__ */ new Map();
  queued = false;
  frame = 0;
  constructor() {
    new ResizeObserver(() => this.schedule()).observe(this.host);
    this.host.addEventListener("focusout", () => queueMicrotask(() => this.render()));
    this.dialog.addEventListener("companion-closed", () => this.render());
    document.addEventListener("demo-watch-layout", () => this.schedule());
    document.addEventListener("office-fullscreen-change", () => this.schedule());
  }
  clear() {
    this.history.clear();
    this.queued = false;
    this.host.replaceChildren();
    const placeholder = document.createElement("button");
    placeholder.id = "spotlight-open";
    placeholder.type = "button";
    placeholder.disabled = true;
    placeholder.className = "companion-chip";
    placeholder.setAttribute("aria-label", "Awaiting a companion");
    const glyph = document.createElement("span");
    glyph.id = "spotlight-glyph";
    glyph.className = "companion-glyph";
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = "\u25C7";
    placeholder.append(glyph);
    this.host.append(placeholder);
    byId("spotlight-name").textContent = "Awaiting a companion";
    byId("spotlight-detail").textContent = "No disclosed friend has reported for duty.";
    byId("spotlight-energy").textContent = "";
    this.schedule();
  }
  remember(discovery) {
    const previous = this.history.get(discovery.assignment.ordinal);
    if (previous?.companion.id === discovery.companion.id && previous.strategy === discovery.strategy && previous.catalogVersion === discovery.catalogVersion) return;
    this.history.set(discovery.assignment.ordinal, discovery);
    const ordered = [...this.history.values()].sort((a, b) => BigInt(a.assignment.ordinal) > BigInt(b.assignment.ordinal) ? -1 : 1).slice(0, 100);
    this.history = new Map(ordered.map((d) => [d.assignment.ordinal, d]));
    this.queued = true;
    this.schedule();
  }
  render() {
    if (!this.queued || this.host.contains(document.activeElement) || this.dialog.open) return;
    this.queued = false;
    const rows = [...this.history.values()];
    this.host.replaceChildren(...rows.map((d, index) => {
      const button2 = companionTile(d);
      button2.dataset.ordinal = d.assignment.ordinal;
      if (!index) {
        button2.id = "spotlight-open";
        button2.querySelector(".companion-glyph").id = "spotlight-glyph";
      }
      return button2;
    }));
    if (rows.length) {
      const latest = rows[0];
      byId("spotlight-name").textContent = latest.companion.name;
      byId("spotlight-detail").textContent = latest.assignment.ordinal + " \xB7 " + latest.assignment.flavor + " \xB7 " + latest.companion.rarity;
      byId("spotlight-energy").textContent = latest.companion.energy;
    }
    this.layout();
  }
  schedule() {
    if (!this.frame) this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.render();
      this.layout();
    });
  }
  layout() {
    const compact2 = this.panel.getBoundingClientRect().height < 128 * (parseFloat(getComputedStyle(document.documentElement).fontSize) / 16);
    if (this.panel.dataset.compact !== String(compact2)) this.panel.dataset.compact = String(compact2);
    const box = this.host.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const buttons = [...this.host.querySelectorAll("button")], focused = this.host.contains(document.activeElement);
    for (const button2 of buttons) button2.hidden = false;
    const mobile = matchMedia("(max-width:700px)").matches, first = buttons[0]?.getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(this.host).gap) || 0, padding = parseFloat(getComputedStyle(this.host).paddingTop) || 0;
    const capacity = first ? Math.max(1, Math.floor((box.width - 2 * padding + gap) / (first.width + gap)) * Math.floor((box.height - 2 * padding + gap) / (first.height + gap))) : 1;
    const title2 = !mobile && capacity > 1 ? "Latest appointments" : "Latest appointment";
    if (byId("spotlight-title").textContent !== title2) byId("spotlight-title").textContent = title2;
    let shown = 0;
    for (const button2 of buttons) {
      const rect = button2.getBoundingClientRect(), fits = rect.bottom <= box.bottom - padding + 1 && rect.right <= box.right - padding + 1;
      button2.hidden = mobile && shown >= 1 || !fits;
      if (!button2.hidden) shown++;
    }
    this.panel.dataset.capacity = String(mobile ? 1 : capacity);
    this.panel.dataset.appointments = String(shown);
    if (focused && document.activeElement?.closest("[hidden]")) buttons.find((button2) => !button2.hidden)?.focus({ preventScroll: true });
  }
};

// web/site-navigation.ts
var pages = /* @__PURE__ */ new Set(["", "demo", "api", "about", "company-history", "accessibility", "validation", "bestiary", "pest-specimens", "department-of-improbable-appointments", "changelog", "continuity-register", "response", "high-scores"]);
function sitePage(url) {
  const base = new URL(scope);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  const path = url.pathname.slice(base.pathname.length).replace(/\/$/, "");
  return path === "company-history" ? "about" : pages.has(path) || /^scoring(?:\/(?:enterprise-v\d+\/[a-f0-9]+|companion-portfolio-v1))?$/.test(path) ? path : void 0;
}
function onDemoPage() {
  return sitePage(new URL(location.href)) === "demo";
}
function openSitePage(url) {
  return new Promise((resolve, reject) => document.dispatchEvent(new CustomEvent("site-navigate", { detail: { url: new URL(url, scope), resolve, reject } })));
}

// web/demo-workspace.ts
var DemoWorkspace = class {
  constructor(run) {
    this.run = run;
    const immersive = officeFullscreen();
    immersive.placeChronicle = (target) => this.run.placeChronicle(target);
    const arrival = document.createElement("p");
    arrival.id = "flight-arrival-notice";
    arrival.className = "flight-arrival-notice";
    arrival.hidden = true;
    arrival.setAttribute("role", "status");
    byId("desk-observe").append(arrival);
    officeFlight.subscribe(() => this.flightSpotlight());
    officeHeist.subscribe(() => this.flightSpotlight());
    officeRace.subscribe(() => this.flightSpotlight());
    officeCustodial.subscribe(() => {
      if (officeCustodial.driving !== (this.drivingView !== void 0)) this.layout();
    });
    byId("supervision-fullscreen").addEventListener("click", () => immersive.open("observe", byId("supervision-fullscreen")));
    document.querySelectorAll("[data-desk-link]").forEach((link) => link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      this.navigate(link.dataset.deskLink);
    }));
    document.querySelectorAll("[data-go-desk]").forEach((button2) => button2.addEventListener("click", () => this.navigate(button2.dataset.goDesk)));
    document.querySelectorAll("[data-evidence]").forEach((button2) => button2.addEventListener("click", () => {
      if (button2.dataset.evidence !== "portfolio") this.evidence(button2.dataset.evidence);
    }));
    this.watch.addEventListener("change", () => {
      this.manualView = true;
      this.layout();
    });
    document.addEventListener("demo-presentation-change", () => this.layout());
    byId("authorize-require-companion-roll-call").removeAttribute("aria-controls");
    byId("authorize-executive-hovering").removeAttribute("aria-controls");
    byId("experiment-view").addEventListener("change", () => this.sections("experiment"));
    byId("evidence-view").addEventListener("change", () => this.sections("evidence"));
    byId("resume-current").addEventListener("click", () => this.navigate("observe"));
    byId("active-run-return").addEventListener("click", () => {
      if (onDemoPage()) this.navigate("observe");
      else void openSitePage(new URL("demo/?desk=observe", scope));
    });
    byId("office-choose-mandate").addEventListener("click", () => {
      this.navigate("authorize");
      byId("limit").focus();
    });
    byId("watch-settings-toggle").addEventListener("click", () => this.settings(byId("watch-settings").hidden === true));
    byId("watch-settings-close").addEventListener("click", () => {
      this.settings(false);
      byId("watch-settings-toggle").focus();
    });
    byId("watch-settings").addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        this.settings(false);
        byId("watch-settings-toggle").focus();
      }
    });
    byId("watch-reorganize").addEventListener("click", () => {
      this.settings(false);
      requestReorganization();
      byId("watch-waive").focus({ preventScroll: true });
    });
    byId("watch-waive").addEventListener("click", () => {
      finishReorganization();
      byId("watch-settings-toggle").focus({ preventScroll: true });
    });
    byId("watch-settings-toggle").before(byId("watch-waive"));
    byId("watch-settings").append(byId("follow-output").closest("label"));
    byId("evidence-chronicle-slot").prepend(byId("personnel-replay").closest(".personnel-actions"));
    const ticker = document.createElement("span");
    ticker.id = "watch-latest";
    byId("observed-mandate").after(ticker);
    playbackIcon(byId("watch-waive"), "waive", "Waive the Moving Ceremony");
    playbackIcon(byId("supervision-next"), "next", "Next recorded decision");
    playbackIcon(byId("stop-reading"), "stop", "Stop proceedings");
    playbackIcon(byId("watch-settings-toggle"), "options", "Options");
    playbackIcon(document.querySelector(".watch-transport [data-evidence]"), "evidence", "Evidence");
    byId("companion-spotlight").tabIndex = 0;
    byId("companion-spotlight").setAttribute("role", "region");
    byId("run-status").tabIndex = 0;
    byId("supervision-current").removeAttribute("role");
    byId("supervision-current").setAttribute("aria-live", "off");
    byId("company-menu").addEventListener("click", () => this.companyMenu(document.body.dataset.companyMenu !== "open"));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && document.body.dataset.companyMenu === "open") {
        this.companyMenu(false);
        byId("company-menu").focus();
      }
    });
    officeEstate.subscribe(() => {
      byId("watch-waive").hidden = !officeEstate.moving;
    });
    for (const id of this.policyIds) {
      byId("authorize-" + id).addEventListener("change", () => {
        this.draftSummary();
        this.saveDraft();
      });
      byId(id).addEventListener("change", () => {
        if (!this.committed && !this.applying) this.copyLiveToDraft();
        this.layout();
      });
    }
    byId("limit").addEventListener("input", () => this.draftSummary());
    const registry = byId("companion-strategy");
    new MutationObserver(() => {
      const draft = byId("authorize-companion-strategy"), selected = draft.value;
      draft.replaceChildren(...[...registry.options].map((option) => option.cloneNode(true)));
      const wanted = this.preferredAuthority || selected;
      if ([...draft.options].some((option) => option.value === wanted)) {
        draft.value = wanted;
        this.preferredAuthority = "";
      }
      draft.disabled = registry.dataset.registryReady !== "true";
      this.draftSummary();
    }).observe(registry, { childList: true, attributes: true, attributeFilter: ["data-registry-ready"] });
    document.querySelectorAll("[data-open-personnel]").forEach((button2) => button2.addEventListener("click", () => {
      const trigger = byId("personnel-documents");
      trigger.dispatchEvent(new MouseEvent("click"));
    }));
    new MutationObserver(() => {
      byId("personnel-record-summary").textContent = byId("personnel-origin").textContent;
    }).observe(byId("personnel-origin"), { childList: true, characterData: true, subtree: true });
    addEventListener("popstate", () => {
      if (document.documentElement.dataset.siteShell === "ready" || !onDemoPage()) return;
      const desk = readDesk(new URL(location.href));
      if (desk !== this.desk) this.show(desk, false);
      else this.retainDesk(desk);
    });
    document.addEventListener("site-page-leaving", (event) => {
      if (event.detail.page === "demo") {
        officeFullscreen().close(false);
        this.settings(false);
        this.companyMenu(false);
      }
    });
    const sitePageChanged = () => {
      if (onDemoPage()) {
        const url = new URL(location.href), explicit = url.searchParams.has("desk") || url.searchParams.has("limit") || url.searchParams.has("tour") || !!url.hash, desk = explicit ? readDesk(url) : this.running ? "observe" : this.desk;
        this.show(desk, false, false);
      } else {
        this.updateRunBanner();
        document.dispatchEvent(new Event("demo-watch-layout"));
      }
      this.flightSpotlight();
    };
    document.addEventListener("site-page-change", sitePageChanged);
    document.addEventListener("site-page-ready", sitePageChanged);
    const resize = new ResizeObserver(() => this.fit());
    resize.observe(document.querySelector(".site-header"));
    resize.observe(byId("discovery-register"));
    resize.observe(document.querySelector(".authorization-actions"));
    addEventListener("resize", () => {
      if (!this.manualView && this.committed) {
        this.watch.value = initialWatchView(matchMedia("(max-width: 700px), (max-height: 500px)").matches, this.live().hovering);
        this.layout();
      } else this.fit();
    });
    visualViewport?.addEventListener("resize", () => this.fit());
    const hash3 = location.hash;
    if (hash3.startsWith("#precedent")) this.select("evidence-view").value = "precedent";
    if (hash3.startsWith("#personnel")) this.select("evidence-view").value = "personnel";
    if (hash3.startsWith("#premises")) this.select("experiment-view").value = "premises";
    for (const id of ["stamp-heists", "paper-flights", "chair-races", "office-cat"]) this.input("authorize-" + id).checked = this.input(id).checked;
    this.restoreDraft();
    this.draftSummary();
    this.sections("experiment");
    this.sections("evidence");
    this.show(readDesk(new URL(location.href)), false, false);
  }
  run;
  desk = "authorize";
  watch = byId("watch-view");
  mainLinks = document.querySelectorAll("[data-site-main-link]");
  stage = byId("mandate-output");
  policyIds = ["display-speed", "emoji-companions", "companion-strategy", "require-companion-roll-call", "executive-hovering", "stamp-heists", "paper-flights", "chair-races", "office-cat", "points-animations"];
  activeMandate = "";
  recent = new RecentAppointments();
  committed = false;
  applying = false;
  manualView = false;
  running = false;
  held = false;
  activity = "mandate";
  interruption = "";
  latestValue;
  bannerAnnouncement = "";
  preferredAuthority = new URL(location.href).searchParams.get("authority") || "";
  scroll = /* @__PURE__ */ new Map();
  flightView;
  drivingView;
  arrivalTimer;
  get observing() {
    return onDemoPage() && this.desk === "observe";
  }
  seenIncident = "";
  flightSpotlight() {
    const active = officeFlight.snapshot || officeHeist.snapshot || officeRace.snapshot, kind = officeFlight.snapshot ? "flight" : officeHeist.snapshot ? "heist" : "race";
    if (active) {
      const identity = kind + ":" + active.id;
      if (identity !== this.seenIncident) {
        this.seenIncident = identity;
        this.flightView = { id: active.id, kind };
        clearTimeout(this.arrivalTimer);
        byId("flight-arrival-notice").hidden = true;
      }
      return;
    }
    const saved = this.flightView;
    if (!saved) return;
    this.flightView = void 0;
    this.seenIncident = "";
    const flight = saved.kind === "flight" ? officeFlight.records.find((r) => r.id === saved.id) : void 0, heat = saved.kind === "race" ? officeRace.records.find((r) => r.id === saved.id) : void 0;
    const finding = flight && ["landed", "redirected", "expedited"].includes(flight.resolution) ? flight.plan.actors[0].emoji + " Flight " + flight.plan.ordinal + " arrived. " + flight.finding : heat?.finding;
    if (finding) {
      const notice = byId("flight-arrival-notice");
      notice.textContent = finding;
      notice.hidden = false;
      this.arrivalTimer = setTimeout(() => {
        notice.hidden = true;
      }, 6500);
    }
  }
  runActivity(active, paused6 = false, mode = "mandate", interruption = "") {
    const changed = this.running !== active, ending = this.running && !active;
    this.running = active;
    this.held = paused6;
    this.activity = mode;
    this.interruption = interruption;
    const settings = byId("watch-settings"), transport = byId("watch-settings-toggle");
    const focused = ending && (settings.contains(document.activeElement) || transport === document.activeElement || byId("resume-current") === document.activeElement);
    byId("resume-current").hidden = !active;
    transport.hidden = !active;
    for (const id of ["pause-reading", "stop-reading", "supervision-pause", "supervision-next"]) byId(id).hidden = !active;
    if (!active) this.settings(false);
    if (changed) document.dispatchEvent(new Event("demo-run-state"));
    if (focused) {
      const target = byId("desk-" + this.desk).querySelector("h1") || byId("run-status");
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    const warning = byId("mandate-collision-warning");
    if (warning.hidden !== !active) {
      warning.hidden = !active;
      byId("run-button").setAttribute("aria-describedby", active ? "mandate-collision-copy" : "authorization-summary");
    }
    this.updateRunBanner();
  }
  beginDisclosure() {
    this.latestValue = void 0;
    this.updateRunBanner();
  }
  updateRunBanner() {
    const banner = byId("active-run-banner"), visible3 = this.running && !this.observing, focused = banner.contains(document.activeElement);
    const state = this.held ? "Executive hold remains in force" : this.interruption || (this.activity === "replay" ? "Retained proceedings under review" : "Authorized production continues");
    const value = this.latestValue ? this.latestValue.text + " \xB7 certified ordinal " + this.latestValue.ordinal : "Awaiting the first certified value";
    for (const [id, text2] of [["active-run-state", state], ["active-run-value", value]]) if (byId(id).textContent !== text2) byId(id).textContent = text2;
    byId("active-run-value").title = value;
    banner.dataset.latestOrdinal = this.latestValue?.ordinal || "";
    banner.hidden = !visible3;
    const announcement2 = visible3 ? state + ". Use the running mandate bar to return to Observe." : "";
    if (announcement2 !== this.bannerAnnouncement) {
      this.bannerAnnouncement = announcement2;
      byId("active-run-announcement").textContent = announcement2;
    }
    if (!visible3 && focused) {
      const target = !onDemoPage() ? byId("main") : byId("office-fullscreen").open ? byId("office-fullscreen-exit") : byId("desk-" + this.desk).querySelector("h1");
      target?.focus({ preventScroll: true });
    }
  }
  input(id) {
    return byId(id);
  }
  select(id) {
    return byId(id);
  }
  policy(prefix2 = "") {
    return { cadence: this.select(prefix2 + "display-speed").value, companions: this.input(prefix2 + "emoji-companions").checked, authority: this.select(prefix2 + "companion-strategy").value, roll: this.input(prefix2 + "require-companion-roll-call").checked, hovering: this.input(prefix2 + "executive-hovering").checked, heists: this.input(prefix2 + "stamp-heists").checked, flights: this.input(prefix2 + "paper-flights").checked, races: this.input(prefix2 + "chair-races").checked, cat: this.input(prefix2 + "office-cat").checked, pointsAnimations: this.input(prefix2 + "points-animations").checked };
  }
  live() {
    return this.policy();
  }
  presentRun(mandate, policy) {
    this.activeMandate = mandate;
    this.committed = true;
    this.applying = true;
    document.body.dataset.runMode = policy.hovering ? "3d" : "text";
    document.dispatchEvent(new Event("demo-run-mode"));
    this.select("display-speed").value = policy.cadence;
    this.select("companion-strategy").value = policy.authority;
    for (const [id, value] of [["emoji-companions", policy.companions], ["require-companion-roll-call", policy.roll], ["executive-hovering", policy.hovering], ["stamp-heists", policy.heists], ["paper-flights", policy.flights], ["chair-races", policy.races ?? true], ["office-cat", policy.cat ?? true]]) {
      const input = this.input(id);
      if (input.checked !== value) {
        input.checked = value;
        input.dispatchEvent(new Event("change"));
      }
    }
    this.applying = false;
    byId("observed-mandate").textContent = "Mandate " + (mandate.length > 28 ? mandate.slice(0, 12) + "\u2026" : mandate) + (policy.hovering ? "" : " \xB7 Text-only \xB7 unscored");
    byId("observe-empty").hidden = true;
    this.stage.hidden = false;
    byId("resume-current").hidden = !this.running;
    this.layout();
  }
  copyLiveToDraft() {
    for (const id of this.policyIds) {
      const source = byId(id), draft = byId("authorize-" + id);
      if (source instanceof HTMLInputElement) draft.checked = source.checked;
      else draft.value = source.value;
    }
    this.draftSummary();
  }
  commitDraft(mandate) {
    const policy = this.policy("authorize-");
    this.applying = true;
    document.body.dataset.runMode = policy.hovering ? "3d" : "text";
    document.dispatchEvent(new Event("demo-run-mode"));
    const hover = this.input("executive-hovering");
    this.select("display-speed").value = policy.cadence;
    this.select("display-speed").dispatchEvent(new Event("change"));
    for (const [id, value] of [["emoji-companions", policy.companions], ["require-companion-roll-call", policy.roll], ["stamp-heists", policy.heists], ["paper-flights", policy.flights], ["chair-races", policy.races ?? true], ["office-cat", policy.cat ?? true], ["points-animations", policy.pointsAnimations ?? true]]) {
      const input = this.input(id);
      if (input.checked !== value) {
        input.checked = value;
        input.dispatchEvent(new Event("change"));
      }
    }
    const authority = this.select("companion-strategy");
    if (authority.value !== policy.authority) {
      authority.value = policy.authority;
      authority.dispatchEvent(new Event("change"));
    }
    if (hover.checked !== policy.hovering) {
      hover.checked = policy.hovering;
      hover.dispatchEvent(new Event("change"));
    }
    this.applying = false;
    this.activeMandate = mandate;
    this.recent.clear();
    this.committed = true;
    this.manualView = false;
    byId("watch-latest").textContent = "";
    this.beginDisclosure();
    this.watch.value = initialWatchView(matchMedia("(max-width: 700px), (max-height: 500px)").matches, policy.hovering);
    byId("observed-mandate").textContent = mandate.length > 28 ? mandate.slice(0, 12) + "\u2026 \xB7 " + mandate.length + "-digit mandate" : "Mandate " + mandate;
    byId("observe-empty").hidden = true;
    this.stage.hidden = false;
    byId("resume-current").hidden = false;
    this.clearCompanions();
    this.saveDraft();
    this.navigate("observe");
    this.layout();
  }
  navigate(desk) {
    this.show(desk, true);
  }
  retainDesk(desk) {
    if (!onDemoPage()) return;
    const entry = new URL(location.href);
    if (desk !== "authorize" && entry.searchParams.get("desk") !== desk) {
      entry.searchParams.set("desk", desk);
      history.replaceState(history.state, "", entry);
    }
    entry.hash = "main";
    for (const link of this.mainLinks) link.href = entry.href;
  }
  show(desk, push, focus = true) {
    if (!onDemoPage()) return;
    if (officeFullscreen().mode) officeFullscreen().close(false);
    const before = this.desk;
    if (before !== desk) this.scroll.set(before, scrollY);
    if (before === "observe" && desk !== "observe") this.placeChronicle(false);
    this.desk = desk;
    document.body.dataset.desk = desk;
    this.companyMenu(false);
    byId("company-menu").hidden = desk !== "observe";
    this.settings(false);
    for (const key5 of desks2) byId("desk-" + key5).hidden = key5 !== desk;
    this.updateRunBanner();
    const url = deskURL(new URL(location.href), desk);
    if (push && readDesk(new URL(location.href)) !== desk) history.pushState({ ...history.state }, "", url);
    this.retainDesk(desk);
    document.querySelectorAll("[data-desk-link]").forEach((link) => {
      const key5 = link.dataset.deskLink;
      link.href = deskURL(new URL(location.href), key5).href;
      if (key5 === desk) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    this.layout();
    if (focus) {
      const heading = byId("desk-" + desk).querySelector("h1");
      heading.focus({ preventScroll: true });
      const collision = desk === "authorize" && !byId("mandate-collision-warning").hidden;
      const warningTop = collision && matchMedia("(max-width:700px), (max-height:600px)").matches ? Math.max(0, (heading.closest(".desk-heading") || heading).getBoundingClientRect().top + scrollY - byId("active-run-banner").getBoundingClientRect().height - 12) : 0;
      window.scrollTo({ top: collision ? warningTop : desk === "observe" ? 0 : this.scroll.get(desk) || 0, behavior: "instant" });
    }
    document.dispatchEvent(new CustomEvent("demo-desk-change", { detail: { desk } }));
    requestAnimationFrame(() => this.fit());
  }
  evidence(record2) {
    this.select("evidence-view").value = record2;
    this.sections("evidence");
    this.navigate("evidence");
  }
  sections(kind) {
    const value = this.select(kind + "-view").value, attribute = kind === "experiment" ? "experiment" : "record";
    document.querySelectorAll("[data-" + attribute + "]").forEach((section) => section.hidden = section.dataset[attribute] !== value);
    if (kind === "evidence" && this.desk === "evidence") this.placeChronicle(false);
  }
  settings(open) {
    open &&= this.running;
    byId("watch-settings").hidden = !open;
    byId("watch-settings-toggle").setAttribute("aria-expanded", String(open));
  }
  placeChronicle(watch) {
    this.run.placeChronicle(byId(officeFullscreen().mode === "observe" ? "office-fullscreen-log-slot" : watch ? "watch-chronicle-slot" : "evidence-chronicle-slot"));
  }
  layout() {
    const driving = officeCustodial.driving;
    if (!this.committed) {
      this.stage.hidden = !driving;
      byId("observe-empty").hidden = driving;
    }
    if (driving && this.drivingView === void 0) this.drivingView = this.watch.value;
    if (!driving && this.drivingView !== void 0) {
      this.watch.value = this.drivingView;
      this.drivingView = void 0;
    }
    const policy = this.live(), office2 = policy.hovering || driving, view2 = driving ? "office" : watchView(this.watch.value, policy.hovering, policy.companions && policy.roll);
    this.watch.disabled = driving;
    this.watch.value = view2;
    this.stage.dataset.watchView = view2;
    this.stage.dataset.companions = String(policy.companions);
    this.stage.dataset.office = String(office2);
    const officeOption = this.watch.querySelector('[value="office"]'), companionOption = this.watch.querySelector('[value="companions"]');
    officeOption.disabled = !office2;
    officeOption.textContent = office2 ? "Office" : "Office \u2014 enable Executive Hovering";
    companionOption.disabled = !policy.companions || !policy.roll;
    companionOption.textContent = !policy.companions ? "Companions \u2014 commission appointments" : !policy.roll ? "Companions \u2014 enable Roll Call" : "Companions";
    this.placeChronicle(this.observing && view2 === "commentary");
    this.fit();
    document.dispatchEvent(new Event("demo-watch-layout"));
  }
  companyMenu(open) {
    document.body.dataset.companyMenu = open ? "open" : "closed";
    byId("company-menu").setAttribute("aria-expanded", String(open));
  }
  fit() {
    if (!onDemoPage()) return;
    document.body.dataset.expandedText = String(parseFloat(getComputedStyle(document.documentElement).fontSize) > 20);
    const style = document.documentElement.style;
    style.setProperty("--authorization-height", Math.ceil(document.querySelector(".authorization-actions").getBoundingClientRect().height) + "px");
    const bottom = Math.ceil(byId("discovery-register").getBoundingClientRect().height);
    style.setProperty("--discovery-height", bottom + "px");
    if (!this.observing) return;
    const top = Math.max(0, byId("desk-observe").getBoundingClientRect().top + scrollY), viewport = visualViewport?.height || innerHeight;
    byId("desk-observe").style.setProperty("--observe-height", Math.max(120, viewport - top - bottom - 8) + "px");
  }
  disclosed(folio) {
    if (!folio) return;
    this.latestValue = { ordinal: folio.ordinal, text: folio.text };
    this.updateRunBanner();
    const host = byId("watch-prose"), text2 = folio.narrative?.slice(0, 2) || folio.events.slice(0, 2).map((event) => event.office + ": " + event.finding);
    byId("watch-latest").textContent = " \xB7 " + folio.ordinal + ": " + folio.text;
    if (host.contains(document.activeElement) || host.scrollTop > 8) return;
    const title2 = document.createElement("strong");
    title2.textContent = "Ordinal " + folio.ordinal + " \xB7 " + folio.text;
    host.replaceChildren(title2, ...text2.map((text3) => {
      const p = document.createElement("p");
      p.textContent = text3;
      return p;
    }));
  }
  clearCompanions() {
    this.recent.clear();
  }
  remember(discovery) {
    if (discovery.mandate === this.activeMandate) this.recent.remember(discovery);
  }
  draftSummary() {
    const p = this.policy("authorize-");
    byId("authorization-summary").textContent = (this.input("limit").value || "Unspecified") + " numbers \xB7 " + (p.companions ? "companions commissioned" : "no companion appointments") + " \xB7 " + (p.hovering ? "executive supervision authorized" : "ordinary disclosure");
    this.select("authorize-display-speed").disabled = false;
    byId("authorize-pace-help").textContent = p.hovering ? "Full Board Ratification doubles each deliberation. Interdepartmental Sign-Off preserves established ceremony; Emergency Delegated Authority halves it. Executive Fiat uses the fastest pace the office can present smoothly." : "Choose the ceremonial reading pace. Executive Fiat introduces no delay.";
  }
  saveDraft() {
    try {
      sessionStorage.setItem("slopbuzz:authorization-draft:v3", JSON.stringify(this.policy("authorize-")));
    } catch {
    }
  }
  restoreDraft() {
    try {
      const current = sessionStorage.getItem("slopbuzz:authorization-draft:v3") || sessionStorage.getItem("slopbuzz:authorization-draft:v2");
      const p = JSON.parse(current || sessionStorage.getItem("slopbuzz:authorization-draft:v1") || "null");
      if (!p) return;
      for (const [id, value] of [["emoji-companions", p.companions], ["require-companion-roll-call", p.roll], ["executive-hovering", current ? p.hovering : true], ["stamp-heists", p.heists], ["paper-flights", p.flights], ["chair-races", p.races ?? true], ["office-cat", p.cat ?? true], ["points-animations", p.pointsAnimations ?? true]]) if (typeof value === "boolean") this.input("authorize-" + id).checked = value;
      if (["1800", "800", "225", "0"].includes(p.cadence)) this.select("authorize-display-speed").value = p.cadence;
      if (!this.preferredAuthority && typeof p.authority === "string") this.preferredAuthority = p.authority;
    } catch {
    }
  }
};

// web/personnel-experiment.ts
var PersonnelExperiment = class {
  view;
  serial = 0;
  reading = false;
  paused = false;
  stepping = false;
  saved;
  wake;
  constructor() {
    this.view = new PersonnelProceedings({ rehearse: (scenario) => void this.rehearse(scenario), replay: () => {
      if (this.saved) void this.play(this.saved, true);
    }, step: () => {
      this.serial++;
      this.reading = false;
      this.wake?.();
      if (!this.stepping || this.view.progress === 7) {
        this.view.startStepThrough();
        this.stepping = true;
      }
      this.view.step();
      this.controls();
    } }, "experiment-");
    byId("experiment-pause").addEventListener("click", () => {
      if (this.reading) {
        this.paused = !this.paused;
        this.wake?.();
        this.controls();
      }
    });
    byId("experiment-stop").addEventListener("click", () => {
      this.serial++;
      this.reading = false;
      this.wake?.();
      this.view.stopReading();
      this.status("Rehearsal adjourned. The numerical mandate and its production papers remain intact.");
      this.controls();
    });
    this.controls();
  }
  status(text2) {
    byId("experiment-status").textContent = text2;
  }
  controls() {
    for (const id of ["experiment-pause", "experiment-stop"]) byId(id).setAttribute("aria-disabled", String(!this.reading));
    byId("experiment-pause").textContent = this.paused ? "Resume rehearsal" : "Pause rehearsal";
  }
  wait(ms) {
    return new Promise((resolve) => {
      let timer;
      const finish = () => {
        clearTimeout(timer);
        if (this.wake === finish) this.wake = void 0;
        resolve();
      };
      this.wake = finish;
      if (ms !== void 0) timer = setTimeout(finish, ms);
    });
  }
  async rehearse(scenario) {
    const serial = ++this.serial;
    this.wake?.();
    this.reading = false;
    this.view.loading();
    this.status("Obtaining a read-only personnel specimen\u2026");
    this.controls();
    try {
      const reply = await request("/onboarding/rehearsal?scenario=" + encodeURIComponent(scenario));
      if (!reply.ok) throw new Error("Personnel desk returned " + reply.status + ".");
      const data = this.view.rehearsalRecord(await reply.json());
      if (serial !== this.serial) return;
      this.saved = data;
      this.view.setPlaybackAvailable(true);
      await this.play(data, false);
    } catch (error) {
      if (serial === this.serial) {
        this.view.clear("The specimen could not be obtained.");
        this.status("Personnel rehearsal failed: " + error.message + " No numerical mandate was submitted.");
      }
    }
  }
  async play(data, replay) {
    const serial = ++this.serial;
    this.wake?.();
    this.reading = true;
    this.stepping = false;
    this.paused = false;
    this.controls();
    this.status(replay ? "Replaying the retained specimen. No Java operation will be repeated." : "Reading completed personnel proceedings. Production output remains intact.");
    await this.view.read(data, { current: () => serial === this.serial, waitWhilePaused: async () => {
      while (this.paused && serial === this.serial) await this.wait();
    }, delay: async () => {
      const delay = Number(byId("experiment-speed").value);
      if (delay) await this.wait(delay);
    } }, replay ? "Replay of read-only rehearsal" : void 0);
    if (serial !== this.serial) return;
    this.reading = false;
    this.view.setBusy(false);
    this.status("Personnel " + (replay ? "replay complete" : data.status === "APPROVED" ? "rehearsal approved" : "rehearsal rejected") + ". Numerical output and production evidence are retained.");
    this.controls();
  }
};

// web/demo.ts
initializeSound();
var recognition;
var runForm = byId("run-form");
var limitInput = byId("limit");
var speedControl = byId("display-speed");
var runButton = byId("run-button");
var mandateSequence = 0;
var pauseButton = byId("pause-reading");
var stopButton = byId("stop-reading");
var streaming = false;
var followOutput = byId("follow-output");
var reading = false;
var productionActive = false;
var paused5 = false;
var wakeReading;
var activityMode = "mandate";
var manualStep = false;
var forecastSequence = 0;
var chronicle = new ExecutiveChronicle();
var precedent = new PrecedentView();
new PrecedentView("experiment-");
new PremisesDesk();
var workspace;
var heists;
var aviation;
var races;
if (liveConnection) attachLiveOffice(liveConnection);
var office = new OfficeTourDesk();
var supervision = new OfficeSupervisionDesk({ reading: () => reading, paused: () => paused5, pause: setReadingPaused, wake: () => {
  wakeReading?.();
  readingControls();
}, notice: (text2) => setText("run-status", text2), worked: (step) => {
  if (productionActive && activityMode === "mandate") portfolio.observeWork(step.event, step.id);
} });
officeEstate.subscribe((event) => {
  if (event.kind !== "progress") {
    wakeReading?.();
  }
});
var reorganizationPanels = [new ReorganizationPanel(byId("supervision-reorganization")), new ReorganizationPanel(byId("office-reorganization"))];
var companions = new CompanionDesk({ remember: (discovery) => {
  if (productionActive && supervision.enabled && activityMode === "mandate") recognition?.remember(discovery);
  office.remember(discovery);
  supervision.remember(discovery);
  workspace?.remember(discovery);
  aviation?.remember(discovery);
  heists?.remember(discovery);
}, clearCompanions: () => {
  office.clearCompanions();
  supervision.clearCompanions();
  workspace?.clearCompanions();
  heists?.clear();
  aviation?.clear();
  races?.clear();
}, authorityHeld: () => officeIncidents.active || officeEstate.moving, subscribeAuthority: (listener) => {
  officeIncidents.subscribe(listener);
  officeEstate.subscribe((event) => {
    if (event.kind !== "progress") listener();
  });
} });
var portfolio = new PortfolioDesk(!liveConnection);
var firedDesk = new FiredDesk((invoker) => portfolio.showFinal(invoker));
document.addEventListener("tablet-fired", () => {
  if (liveConnection || !productionActive) return;
  const run = portfolio.runId;
  portfolio.fire();
  ++mandateSequence;
  reading = false;
  supervision.interrupt(true);
  finishProduction("failed");
  readingControls();
  if (run) firedDesk.failLocal(run);
});
if (liveConnection) {
  portfolio.presenter((category, identity) => liveConnection.command({ kind: "inspect", category, identity }));
  if (liveConnection.joined) portfolio.present(liveConnection.joined.score);
}
recognition = new SoundRecognition(portfolio);
if (liveConnection) highScoreDesk().publicationAuthority(() => liveConnection.publisher);
highScoreDesk().attach(portfolio);
if (!liveConnection) new OfficeScoringAdapter(portfolio);
initializeCustodial(portfolio);
initializePutting(portfolio);
var scoreFeedback = new ScoreFeedbackView(portfolio);
var releasePointGains = portfolio.subscribePoints((event) => {
  recognition?.points(event);
  scoreFeedback.event(event);
  supervision.points(event);
  office.points(event);
});
window.addEventListener("pagehide", (event) => {
  if (!event.persisted) {
    releasePointGains();
    scoreFeedback.dispose();
  }
});
var pendingPortfolio = Promise.resolve();
var currentLimit = "15";
var receivedPacket;
var lastPlayback;
var inspection;
var personnel2 = new PersonnelProceedings({ rehearse: () => {
}, replay: () => void replayPersonnel(), step: stepPersonnel }, "");
new PersonnelExperiment();
heists = new StampHeistDesk(() => reading && productionActive && supervision.enabled, () => {
  wakeReading?.();
  readingControls();
});
aviation = new PaperAviationDesk(() => reading && productionActive && supervision.enabled);
races = new ChairRaceDesk(() => reading && productionActive && supervision.enabled);
workspace = new DemoWorkspace({ placeChronicle: (target) => chronicle.place(target) });
initializePointsPreference();
installFelineSettings();
installFelineSounds();
installOfficeSounds();
installCustodialSounds();
installPuttingSounds();
installTractionSounds();
installControlSounds();
officeIncidents.subscribe(() => {
  wakeReading?.();
  readingControls();
});
function discloseLines(start, lines2) {
  if (lines2.length === 1 && !immediate()) soundCue(lines2[0] === "Fizz" ? "output-fizz" : lines2[0] === "Buzz" ? "output-buzz" : lines2[0] === "FizzBuzz" ? "output-fizzbuzz" : "output-number", portfolio.runId + ":output:" + start, "output");
  const authority = companions.scoringAuthority(), mandate = currentLimit, owner = portfolio.runId;
  let finds = [];
  pendingPortfolio = (supervision.enabled ? portfolio.disclose(start, lines2, authority, async () => {
    finds = await companions.scoringEvidence(start, lines2, mandate, authority);
    return finds;
  }) : Promise.resolve()).then(() => {
    if (owner !== portfolio.runId || portfolio.partial) return;
    for (const d of finds) if (BigInt(d.assignment.ordinal) <= BigInt(portfolio.through)) races?.remember(d);
  });
  companions.disclose(start, lines2);
  const folios = chronicle.disclose(start, lines2);
  office.disclose(currentLimit, folios);
  workspace?.disclosed(folios.at(-1));
  lastPlayback = { kind: "mandate", folios: chronicle.records, limit: currentLimit, personnel: personnel2.record, packet: receivedPacket };
  personnel2.setPlaybackAvailable(true);
}
var immediate = () => !supervision.enabled && Number(speedControl.value) === 0;
async function observeLine(folio, sequence, publish) {
  let published = false;
  const release = () => {
    if (published || sequence !== mandateSequence) return;
    published = true;
    publish();
  };
  while (supervision.enabled) {
    const generation = supervision.generation;
    await supervision.observe(folio, () => sequence === mandateSequence, release);
    if (sequence !== mandateSequence) return false;
    if (generation === supervision.generation || !supervision.enabled) break;
  }
  if (sequence !== mandateSequence) return false;
  while ((officeEstate.moving || officeIncidents.active || paused5 && !supervision.enabled) && sequence === mandateSequence) await waitForPace();
  if (sequence !== mandateSequence) return false;
  release();
  await pendingPortfolio;
  if (sequence !== mandateSequence) return false;
  races?.boundary(folio.ordinal);
  while (officeIncidents.active && sequence === mandateSequence) await waitForPace();
  return sequence === mandateSequence;
}
function readingControls() {
  demoSound().setPaused(reading && paused5);
  workspace?.runActivity(productionActive || reading, reading && paused5, activityMode, officeIncidents.kind === "race" ? "Chair Grand Prix \xB7 proceedings held" : officeIncidents.kind === "flight" ? "Paperwork airborne \xB7 proceedings held" : officeIncidents.active ? "Approval stamp missing \xB7 proceedings held" : "");
  for (const panel of reorganizationPanels) panel.setReading(reading);
  stopButton.setAttribute("aria-disabled", String(!reading));
  pauseButton.setAttribute("aria-disabled", String(!reading));
  playbackIcon(pauseButton, paused5 ? "play" : "pause", paused5 ? "Resume run" : "Pause run");
  pauseButton.setAttribute("aria-pressed", String(paused5));
  supervision.syncControls();
}
function setReadingPaused(value) {
  if (liveConnection && liveRunning()) {
    liveConnection.command({ kind: "pause", value });
    return;
  }
  if (!reading) return;
  if (paused5 === value) return;
  paused5 = value;
  demoSound().setPaused(value);
  soundCue(value ? "mandate-paused" : "mandate-resumed", void 0, "ui");
  setHeistPaused(value);
  officeCustodial.pause(value);
  officePutting.pause(value);
  setRacePaused(value);
  setFlightPaused(value);
  const office2 = supervision.enabled ? byId("supervision-current").querySelector("strong")?.textContent : void 0;
  setText("run-status", office2 ? "Observation " + (paused5 ? "paused" : "resumed") + " \xB7 " + office2 : paused5 ? "Ceremonial reading paused. Resume when ready." : "Ceremonial reading resumed.");
  readingControls();
  wakeReading?.();
}
pauseButton.addEventListener("click", () => setReadingPaused(!paused5));
speedControl.addEventListener("change", () => wakeReading?.());
function followLatest() {
  if (followOutput.checked) byId("output").scrollTop = byId("output").scrollHeight;
}
followOutput.addEventListener("change", followLatest);
readingControls();
function finishProduction(status = "completed") {
  officePutting.pause(false);
  if (status !== "completed") officePutting.stop();
  officeCustodial.pause(false);
  if (status !== "completed") officeCustodial.stop();
  else officeCustodial.practice();
  const wasActive = productionActive;
  demoSound().stopRun();
  demoSound().setPaused(false);
  productionActive = false;
  if (wasActive && supervision.enabled && status === "completed") soundCue(currentLimit === "0" ? "mandate-zero-completed" : "mandate-completed", portfolio.runId + ":finish", "run-completion");
  portfolio.finish(status);
  companions.completeRun();
  heists?.complete();
  aviation?.complete();
  races?.complete();
}
var autocorrect = byId("numeric-autocorrect");
var warnedValue = "";
var warningIndex = -1;
function inspectMagnitude() {
  if (autocorrect.checked) {
    const before = limitInput.value;
    const caret = limitInput.selectionStart;
    limitInput.value = autocorrectMandate(before);
    if (caret !== null) {
      const position = autocorrectMandate(before.slice(0, caret)).length;
      limitInput.setSelectionRange(position, position);
    }
  }
  let limit;
  try {
    limit = parseMandate(limitInput.value);
  } catch {
    limit = null;
  }
  const warning = byId("magnitude-warning");
  warning.hidden = typeof limit !== "bigint";
  if (typeof limit === "bigint" && limitInput.value !== warnedValue) {
    const selected = chooseMagnitudeWarning(warningIndex);
    warningIndex = selected.index;
    warning.textContent = selected.text;
    warnedValue = limitInput.value;
  } else if (typeof limit !== "bigint") warnedValue = "";
  return limit;
}
var forecastTimer;
limitInput.addEventListener("input", () => {
  const limit = inspectMagnitude();
  limitInput.removeAttribute("aria-invalid");
  setText("limit-error", "");
  clearTimeout(forecastTimer);
  if (limit !== null) forecastTimer = setTimeout(() => void loadForecast(limit).catch(() => setText("forecast-units", "Unavailable")), 180);
});
autocorrect.addEventListener("change", () => {
  inspectMagnitude();
  limitInput.removeAttribute("aria-invalid");
  setText("limit-error", "");
});
function validateLimit() {
  const limit = inspectMagnitude();
  if (limit === null) {
    soundCue("mandate-rejected", void 0, "ui");
    limitInput.setAttribute("aria-invalid", "true");
    setText("limit-error", "Enter a non-negative whole number using digits 0\u20139.");
    limitInput.focus();
    return null;
  }
  limitInput.removeAttribute("aria-invalid");
  setText("limit-error", "");
  return limit;
}
stopButton.addEventListener("click", () => {
  if (liveConnection && liveRunning()) {
    demoSound().stopRun();
    liveConnection.command({ kind: "stop" });
    return;
  }
  if (!reading) return;
  heists?.cancel();
  aviation?.cancel();
  races?.cancel();
  officeEstate.finish(), ++mandateSequence;
  reading = false;
  streaming = false;
  paused5 = false;
  finishProduction("stopped");
  wakeReading?.();
  readingControls();
  supervision.interrupt();
  runButton.removeAttribute("aria-disabled");
  byId("output").removeAttribute("aria-busy");
  personnel2.stopReading();
  chronicle.note("The ceremonial disclosure was adjourned. Already printed numbers and their minutes remain available; this does not reverse completed business operations.", "Proceedings adjourned");
  setText("run-status", "Proceedings stopped. Already disclosed lines remain visible.");
});
function showForecast(forecast) {
  setText("forecast-numerals", forecast.numeralLines);
  setText("forecast-fizz", forecast.fizzLines);
  setText("forecast-buzz", forecast.buzzLines);
  setText("forecast-joint", forecast.fizzBuzzLines);
  setText("forecast-units", forecast.workloadUnits);
}
async function loadForecast(limit, _sequence = mandateSequence) {
  const sequence = ++forecastSequence;
  const desk = typeof limit === "number" && limit <= 1e3 ? "/capacity/forecast" : "/capacity/forecast/extended";
  const reply = await request(`${desk}?limit=${limit}`);
  if (!reply.ok) throw new Error(`Forecast desk returned ${reply.status}.`);
  const forecast = await reply.json();
  if (sequence === forecastSequence) showForecast(forecast);
}
function waitForPace(milliseconds) {
  return new Promise((resolve) => {
    let timer;
    const finish = () => {
      clearTimeout(timer);
      if (wakeReading === finish) wakeReading = void 0;
      resolve();
    };
    wakeReading = finish;
    if (milliseconds !== void 0) timer = setTimeout(finish, milliseconds);
  });
}
async function revealOutput(text2, sequence, serviceMillis) {
  readingControls();
  const lines2 = text2 ? text2.trimEnd().split(/\r?\n/) : [];
  const output = byId("output");
  output.textContent = lines2.length ? "" : "The zero-number mandate produces no lines.";
  setText("output-count", `0 of ${lines2.length} lines`);
  setText("run-status", supervision.enabled ? `Java answered in ${serviceMillis} ms. Executive observation now controls disclosure.` : `Service answered in ${serviceMillis} milliseconds. The ceremonial reading is in progress.`);
  if (supervision.enabled) await supervision.prelude(() => sequence === mandateSequence);
  for (let index = 0; index < lines2.length; index++) {
    if (sequence !== mandateSequence) return;
    while ((officeEstate.moving || officeIncidents.active || paused5 && !supervision.enabled) && sequence === mandateSequence) await waitForPace();
    if (sequence !== mandateSequence) return;
    if (immediate()) {
      discloseLines(String(index + 1), lines2.slice(index));
      output.append(document.createTextNode(`${lines2.slice(index).join("\n")}
`));
      followLatest();
      setText("output-count", `${lines2.length} ${lines2.length === 1 ? "line" : "lines"}`);
      await pendingPortfolio;
      if (sequence !== mandateSequence) return;
      break;
    }
    const ordinal = String(index + 1);
    if (!await observeLine(chronicle.folio(ordinal, lines2[index]), sequence, () => {
      output.append(document.createTextNode(`${lines2[index]}
`));
      discloseLines(ordinal, [lines2[index]]);
      followLatest();
      setText("output-count", `${index + 1} of ${lines2.length} lines`);
    })) return;
    if (index < lines2.length - 1 && !supervision.enabled) await waitForPace(Number(speedControl.value));
  }
  if (supervision.enabled) await supervision.finishPacket(() => sequence === mandateSequence);
  while (officeIncidents.active && sequence === mandateSequence) await waitForPace();
  if (sequence === mandateSequence) {
    setText("output-count", `${lines2.length} ${lines2.length === 1 ? "line" : "lines"}`);
    reading = false;
    finishProduction();
    readingControls();
    chronicle.finish(lines2.length === 0);
    office.complete(lines2.length === 0);
    supervision.complete();
    setText("run-status", `Mandate complete. The service answered in ${serviceMillis} milliseconds; ${serviceMillis < 1e3 ? "under" : "above"} the one-second target. All ${lines2.length} lines are visible.`);
  }
}
async function streamMandate(limit, sequence, started) {
  let next = typeof limit === "bigint" ? 1n : 1;
  let disclosed = typeof limit === "bigint" ? 0n : 0;
  let first = true;
  streaming = true;
  reading = true;
  paused5 = false;
  readingControls();
  const output = byId("output");
  output.textContent = "";
  function append(lines2) {
    discloseLines(String(addOrdinals(disclosed, 1)), lines2);
    const top = output.scrollTop;
    const height = parseFloat(getComputedStyle(output).lineHeight) || 20;
    const fragment = document.createDocumentFragment();
    for (const line of lines2) fragment.append(document.createTextNode(line + "\n"));
    output.append(fragment);
    let removed = 0;
    while (output.childNodes.length > 1e3) {
      output.firstChild.remove();
      removed++;
    }
    if (followOutput.checked) followLatest();
    else output.scrollTop = Math.max(0, top - removed * height);
    disclosed = addOrdinals(disclosed, lines2.length);
    const bound = supervision.enabled && String(limit).length > 24 ? String(limit).slice(0, 8) + "\u2026 (" + String(limit).length + " digits)" : String(limit);
    setText("output-count", `${disclosed} of ${bound} lines \xB7 latest ${Math.min(1e3, output.childNodes.length)} retained`);
  }
  while (sequence === mandateSequence) {
    while ((officeIncidents.active || officeEstate.moving || paused5 && (!supervision.enabled || !supervision.hasStepCredit)) && sequence === mandateSequence) await waitForPace();
    if (sequence !== mandateSequence) return;
    const count = windowCount(next, limit);
    const answer = await proclamation(`/fizzbuzz/window?start=${next}&count=${count}`);
    const packet = await readProclamation(answer);
    const text2 = packet.text;
    const lines2 = answer.ok ? text2.trimEnd().split("\n") : [];
    if (answer.ok && lines2.length !== count) throw new Error("The response did not contain the authorized number of lines.");
    if (sequence !== mandateSequence) return;
    receivedPacket = packet;
    if (supervision.enabled) portfolio.receive(scoringEvidence(packet.work, String(next), lines2.length, currentLimit));
    chronicle.receive(packet);
    office.receive(packet);
    supervision.receive(packet, String(next), lines2.length);
    setText("trace-result", answer.headers.get("X-SlopBuzz-Trace-Id") || "UNAVAILABLE");
    if (first) {
      first = false;
      const elapsed = Math.round(performance.now() - started);
      setText("latency", `${elapsed} ms \xB7 first batch`);
      setText("cache-result", "BYPASS");
      runButton.removeAttribute("aria-disabled");
      output.removeAttribute("aria-busy");
      if (answer.ok) trackUsage({ event: "slopbuzz_demo_run", outcome: "success", runtime_mode: config.mode, duration_ms: elapsed, cache_outcome: "BYPASS" });
      const record2 = personnel2.responseRecord(answer);
      if (record2) {
        personnel2.prepare(record2);
        personnel2.disclose(7);
      }
      if (sequence !== mandateSequence) return;
    }
    if (!answer.ok) throw new Error(`Extended proclamation desk returned ${answer.status}.`);
    for (let i = 0; i < lines2.length; ) {
      while ((officeIncidents.active || officeEstate.moving || paused5 && !supervision.enabled) && sequence === mandateSequence) await waitForPace();
      if (sequence !== mandateSequence) return;
      if (immediate()) {
        append(lines2.slice(i));
        i = lines2.length;
        await pendingPortfolio;
        if (sequence !== mandateSequence) return;
      } else {
        const ordinal = String(addOrdinals(disclosed, 1)), line = lines2[i];
        if (!await observeLine(chronicle.folio(ordinal, line), sequence, () => append([line]))) return;
        i++;
        if (disclosed !== limit && !supervision.enabled) await waitForPace(Number(speedControl.value));
      }
    }
    if (supervision.enabled) await supervision.finishPacket(() => sequence === mandateSequence);
    while (officeIncidents.active && sequence === mandateSequence) await waitForPace();
    if (sequence !== mandateSequence) return;
    if (disclosed === limit) break;
    next = addOrdinals(next, count);
    setText("run-status", `Extended proceedings in progress. ${disclosed} lines disclosed; use Stop proceedings to adjourn.`);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
  if (sequence === mandateSequence) {
    reading = false;
    streaming = false;
    finishProduction();
    readingControls();
    chronicle.finish();
    supervision.complete();
    setText("run-status", `Mandate complete. ${disclosed} lines disclosed; the latest ${output.childNodes.length} remain visible. Extended proceedings are transient.`);
  }
}
async function runMandate(event) {
  event.preventDefault();
  const limit = validateLimit();
  if (limit === null) return;
  if (liveConnection) {
    if (!liveConnection.snapshot?.run) officeEstate.finish();
    workspace.commitDraft(String(limit));
    demoSound().setRun("pending:" + crypto.randomUUID(), supervision.enabled, true);
    demoSound().begin();
    liveConnection.command({ kind: "start", mandate: String(limit), policy: { ...workspace.live(), runtime: config.mode, engine: config.engine || "auto" }, layout: officeEstate.current, design: officeDesign.approved });
    return;
  }
  const sequence = ++mandateSequence;
  demoSound().begin();
  heists?.cancel();
  aviation?.cancel();
  races?.cancel();
  officeEstate.finish();
  if (productionActive) companions.withdrawRun();
  workspace.commitDraft(String(limit));
  demoSound().setRun("pending:" + crypto.randomUUID(), supervision.enabled, true);
  officeCustodial.stop();
  officeCustodial.pause(false);
  portfolio.finish("replaced");
  if (supervision.enabled) portfolio.begin(String(limit), byId("companion-strategy").value || "factor-resonance-v1", { runtime: config.mode, engine: config.engine || "auto", companions: String(byId("emoji-companions").checked), flights: String(byId("paper-flights").checked), heists: String(byId("stamp-heists").checked), races: String(byId("chair-races").checked) });
  pendingPortfolio = Promise.resolve();
  setHeistPaused(false);
  setRacePaused(false);
  companions.beginRun(String(limit));
  productionActive = true;
  officeIncidents.begin(String(limit));
  heists?.begin(String(limit));
  aviation?.begin(String(limit));
  races?.begin(String(limit));
  wakeReading?.();
  reading = false;
  streaming = false;
  activityMode = "mandate";
  manualStep = false;
  inspection = void 0;
  lastPlayback = void 0;
  receivedPacket = void 0;
  currentLimit = String(limit);
  supervision.begin(currentLimit);
  readingControls();
  personnel2.setPlaybackAvailable(false);
  personnel2.loading();
  chronicle.begin(currentLimit);
  office.begin(currentLimit);
  soundCue("mandate-authorized", portfolio.runId + ":start", "ui");
  demoSound().preloadGroup("production");
  demoSound().preloadGroup("companions");
  demoSound().preloadGroup("recognition");
  precedent.waiting(typeof limit === "bigint" || limit > 1e3);
  byId("output").setAttribute("aria-busy", "true");
  setText("run-status", supervision.enabled && String(limit).length > 24 ? `The committee is considering a ${String(limit).length}-digit mandate\u2026` : `The committee is considering ${limit} numbers\u2026`);
  setText("trace-result", "Awaiting a receipt");
  byId("output").textContent = "Awaiting a duly authorized number.";
  setText("output-count", "0 lines");
  void loadForecast(limit, sequence).catch(() => {
    if (sequence === mandateSequence) setText("forecast-units", "Unavailable");
  });
  const started = performance.now();
  try {
    if (typeof limit === "bigint" || limit > 1e3) {
      await streamMandate(limit, sequence, started);
      return;
    }
    const answer = await proclamation(`/fizzbuzz?limit=${limit}`);
    const elapsed = performance.now() - started;
    const packet = await readProclamation(answer);
    const text2 = packet.text;
    if (answer.ok) trackUsage({ event: "slopbuzz_demo_run", outcome: "success", runtime_mode: config.mode, duration_ms: elapsed, cache_outcome: answer.headers.get("X-SlopBuzz-Cache") || "UNKNOWN" });
    if (sequence !== mandateSequence) return;
    receivedPacket = packet;
    if (supervision.enabled) portfolio.receive(scoringEvidence(packet.work, "1", text2 ? text2.trimEnd().split(/\r?\n/).length : 0, currentLimit));
    chronicle.receive(packet);
    office.receive(packet);
    supervision.receive(packet, "1", text2 ? text2.trimEnd().split(/\r?\n/).length : 0);
    precedent.mandate(packet.precedent, packet.cache);
    if (packet.cache === "HIT") soundCue("runtime-cache-hit", portfolio.runId + ":cache", "production");
    setText("latency", `${Math.round(elapsed)} ms`);
    setText("cache-result", answer.headers.get("X-SlopBuzz-Cache") || "UNKNOWN");
    setText("trace-result", answer.headers.get("X-SlopBuzz-Trace-Id") || "UNAVAILABLE");
    runButton.removeAttribute("aria-disabled");
    byId("output").removeAttribute("aria-busy");
    reading = true;
    paused5 = false;
    readingControls();
    const record2 = personnel2.responseRecord(answer);
    if (record2) {
      personnel2.prepare(record2);
      personnel2.disclose(7);
    }
    lastPlayback = { kind: "mandate", folios: [], limit: currentLimit, personnel: record2, packet };
    personnel2.setPlaybackAvailable(true);
    if (sequence !== mandateSequence) return;
    if (!answer.ok) throw new Error(`Proclamation desk returned ${answer.status}.`);
    await revealOutput(text2, sequence, Math.round(elapsed));
  } catch (error) {
    trackUsage({ event: "slopbuzz_demo_run", outcome: "failure", runtime_mode: config.mode, duration_ms: performance.now() - started });
    if (sequence === mandateSequence) {
      reading = false;
      streaming = false;
      finishProduction("interrupted");
      readingControls();
      supervision.interrupt();
      personnel2.setBusy(false);
      if (!personnel2.record) personnel2.clear("The request failed before any personnel record could be inspected.", "Evidence unavailable");
      chronicle.note(`The operation could not complete: ${error.message}. No automatic second mandate was submitted.`, "Exception management");
      setText("run-status", error.name === "AbortError" ? "The desk did not answer within eight seconds. Please try again." : `The mandate could not be completed: ${error.message}`);
    }
  } finally {
    if (sequence === mandateSequence) {
      runButton.removeAttribute("aria-disabled");
      byId("output").removeAttribute("aria-busy");
    }
  }
}
function beginPersonnelActivity(mode) {
  heists?.cancel();
  aviation?.cancel();
  races?.cancel();
  finishProduction("stopped");
  workspace?.beginDisclosure();
  const sequence = ++mandateSequence;
  wakeReading?.();
  supervision.interrupt();
  activityMode = mode;
  manualStep = mode === "inspection";
  reading = mode !== "inspection";
  streaming = false;
  paused5 = false;
  runButton.removeAttribute("aria-disabled");
  byId("output").removeAttribute("aria-busy");
  readingControls();
  if (supervision.enabled && mode !== "inspection") {
    byId("supervision-title").focus({ preventScroll: true });
    byId("mandate-output").scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  return sequence;
}
async function replayPersonnel() {
  const saved = lastPlayback;
  if (!saved) return;
  workspace.navigate("observe");
  const sequence = beginPersonnelActivity("replay");
  workspace.clearCompanions();
  companions.reset(saved.limit);
  chronicle.begin(saved.limit, "replay");
  office.begin(saved.limit, "replay");
  supervision.begin(saved.limit, "replay");
  setText("run-status", "Replaying the retained numerical output and its corporate minutes. No mandate was submitted.");
  const output = byId("output");
  output.textContent = "";
  if (!saved.folios.length && saved.packet) {
    supervision.receive(saved.packet, "1", 0);
    if (supervision.enabled) await supervision.prelude(() => sequence === mandateSequence);
  }
  for (let i = 0; i < saved.folios.length; ) {
    while ((officeIncidents.active || officeEstate.moving || paused5 && !supervision.enabled) && sequence === mandateSequence) await waitForPace();
    if (sequence !== mandateSequence) return;
    const batch = immediate() ? saved.folios.slice(i) : saved.folios.slice(i, i + 1), shown = i + batch.length;
    const publish = () => {
      for (const folio of batch) companions.disclose(folio.ordinal, [folio.text]);
      chronicle.discloseFolios(batch);
      workspace.disclosed(batch.at(-1));
      office.disclose(saved.limit, batch);
      output.append(document.createTextNode(batch.map((f) => f.text + "\n").join("")));
      followLatest();
      setText("output-count", shown + " of " + saved.folios.length + " retained lines");
    };
    if (batch.length === 1) {
      if (!await observeLine(batch[0], sequence, publish)) return;
    } else publish();
    i += batch.length;
    if (i < saved.folios.length && !supervision.enabled && Number(speedControl.value) > 0) await waitForPace(Number(speedControl.value));
  }
  if (supervision.enabled) await supervision.finishPacket(() => sequence === mandateSequence);
  if (sequence === mandateSequence) {
    if (!saved.folios.length) output.textContent = "The zero-number mandate produces no lines.";
    chronicle.finish(saved.limit === "0");
    office.complete(saved.limit === "0");
    reading = false;
    readingControls();
    supervision.complete();
    setText("run-status", "Execution replay complete. No business operation was executed again.");
  }
}
function stepPersonnel() {
  const saved = lastPlayback;
  if (!saved) return;
  if (!manualStep || !inspection || inspection.index >= inspection.folios.length) {
    beginPersonnelActivity("inspection");
    inspection = { folios: saved.folios, index: 0 };
    chronicle.begin(saved.limit, "replay");
  }
  const folio = inspection.folios[inspection.index++];
  if (folio) {
    chronicle.discloseFolios([folio]);
    office.inspect(folio);
  } else chronicle.finish(saved.limit === "0");
  setText("personnel-step", inspection.index < inspection.folios.length ? "Next ordinal" : "Step through");
  setText("run-status", "Inspecting completed execution: " + Math.min(inspection.index, inspection.folios.length) + " of " + inspection.folios.length + " retained ordinals. Numerical output is retained.");
}
var applyingLive = false;
function installLiveView() {
  const connection = liveConnection;
  if (!connection) return;
  let run, policyKey = "", lastState = "", lastSound = "", lastPaused, lastSnapshot;
  const showPacket = (packet, headers, latency) => {
    receivedPacket = packet;
    chronicle.receive(packet);
    office.receive(packet);
    precedent.mandate(packet.precedent, packet.cache);
    setText("cache-result", packet.cache);
    setText("trace-result", headers["x-slopbuzz-trace-id"] || "UNAVAILABLE");
    if (latency !== void 0) setText("latency", Math.round(latency) + " ms");
    const record2 = personnel2.responseRecord(new Response(packet.text, { headers }));
    if (record2) {
      personnel2.prepare(record2);
      personnel2.disclose(7);
    }
  };
  const showFolios = (folios, finds, resynchronize = false) => {
    if (!folios.length) return;
    folios = folios.map((folio) => folio.packet ? folio : { ...folio, packet: receivedPacket });
    const output = byId("output");
    if (output.dataset.liveRun !== run) {
      output.dataset.liveRun = run;
      output.textContent = "";
    }
    for (const f of folios) output.append(document.createTextNode(f.text + "\n"));
    while (output.childNodes.length > 1e3) output.firstChild.remove();
    if (resynchronize) {
      chronicle.resynchronize(folios);
      office.resynchronize(folios, finds);
    } else {
      chronicle.discloseFolios(folios);
      office.disclose(currentLimit, folios);
    }
    companions.present(folios, finds);
    workspace.disclosed(folios.at(-1));
    followLatest();
    const through = folios.at(-1).ordinal;
    setText("output-count", through + " of " + currentLimit + " lines");
    lastPlayback = { kind: "mandate", folios: chronicle.records, limit: currentLimit, packet: receivedPacket, personnel: personnel2.record };
    personnel2.setPlaybackAvailable(true);
  };
  const showSnapshot = (s, announceAudio = true, hydrate) => {
    lastSnapshot = s;
    document.body.dataset.liveSession = s.session;
    document.body.dataset.liveRun = s.run || "";
    document.body.dataset.liveSequence = String(s.sequence);
    document.body.dataset.liveThrough = s.through;
    document.body.dataset.liveStatus = s.status;
    if (!s.run) return;
    applyingLive = true;
    try {
      if (run !== s.run) {
        run = s.run;
        ++mandateSequence;
        wakeReading?.();
        currentLimit = s.mandate;
        activityMode = "mandate";
        lastPlayback = void 0;
        receivedPacket = void 0;
        chronicle.begin(currentLimit);
        office.begin(currentLimit);
        supervision.begin(currentLimit);
        companions.reset(currentLimit);
        byId("output").textContent = "";
        byId("output").dataset.liveRun = run;
        policyKey = "";
        lastState = "";
        lastSound = "";
        lastPaused = void 0;
        demoSound().setRun(run, s.policy.hovering, ["running", "requesting"].includes(s.status));
        if (announceAudio) {
          demoSound().begin();
          soundCue("mandate-authorized", run + ":start", "ui");
        }
      }
      const nextPolicy = JSON.stringify(s.policy);
      if (nextPolicy !== policyKey) {
        policyKey = nextPolicy;
        workspace.presentRun(s.mandate, s.policy);
      }
      hydrate?.();
      reading = productionActive = ["running", "requesting"].includes(s.status);
      demoSound().setRun(s.run, s.policy.hovering, reading);
      paused5 = s.paused;
      demoSound().setPaused(s.paused);
      streaming = BigInt(s.mandate) > 1000n;
      if (announceAudio && lastState !== s.status && s.status === "completed" && s.policy.hovering) soundCue(s.mandate === "0" ? "mandate-zero-completed" : "mandate-completed", s.run + ":finish", "run-completion");
      const stateChanged = lastState !== s.status, pauseChanged = lastPaused !== s.paused;
      if (stateChanged) {
        lastState = s.status;
        if (s.status === "completed") {
          chronicle.finish(s.mandate === "0");
          office.complete(s.mandate === "0");
          setText("run-status", "Mandate complete. " + (streaming ? s.through + " lines disclosed." : "All " + s.through + " lines are visible."));
          if (s.mandate === "0") byId("output").textContent = "The zero-number mandate produces no lines.";
        }
        if (s.status === "failed") setText("run-status", "GAME OVER \xB7 You\u2019ve been fired.");
        if (s.status === "stopped") setText("run-status", "Proceedings stopped. Already disclosed lines remain visible.");
        if (s.status === "interrupted") setText("run-status", s.error ? "The mandate could not be completed: " + s.error : "The live run was interrupted. Its saved evidence is retained.");
      }
      if (s.status === "completed" && s.mandate === "0") byId("output").textContent = "The zero-number mandate produces no lines.";
      office.presentLive(s);
      supervision.presentLive(s);
      readingControls();
      if (reading && (stateChanged || pauseChanged)) {
        const notice = s.paused ? "Proceedings paused. Resume when ready." : lastPaused === true ? "Proceedings resumed." : s.status === "requesting" ? "The company is considering your mandate." : "Mandate in progress.";
        const observation = s.policy.hovering && s.cue ? " \xB7 " + (s.stepIndex + 1) + " / " + s.stepCount + " \xB7 " + s.cue.step.event.office : "";
        setText("run-status", notice + observation);
      }
      lastPaused = s.paused;
      playbackIcon(pauseButton, s.paused ? "play" : "pause", s.paused ? "Resume run" : "Pause run");
      playbackIcon(stopButton, "stop", "Stop run");
      if (s.status !== "requesting") {
        runButton.removeAttribute("aria-disabled");
        byId("output").removeAttribute("aria-busy");
      }
      const cue = s.cue;
      if (reading && s.policy.hovering && cue && cue.work === 1 && lastSound !== cue.step.id) {
        lastSound = cue.step.id;
        if (announceAudio) soundCue(productionSound(cue.step), s.run + ":" + cue.step.id, "production");
      }
    } finally {
      applyingLive = false;
    }
  };
  let latestDiscoveries, presentedDiscoveryRun;
  const discoveryKey = provisionalDiscoveryPrefix + "live:" + encodeURIComponent(scope);
  const showDiscoveries = (state) => {
    latestDiscoveries = state;
    if (!connection.publisher) return;
    try {
      presentLiveDiscoveries(state, localStorage, discoveryStore(), discoveryKey, state.run !== presentedDiscoveryRun);
      presentedDiscoveryRun = state.run;
    } catch {
    }
  };
  const mirrorScore = () => {
    if (connection.publisher) try {
      const state = portfolio.snapshot();
      localStorage.setItem(scoringStorageKey, JSON.stringify({ current: state.current, saved: state.saved, equipment: state.equipment }));
      localStorage.setItem(cabinetStorageKey, JSON.stringify(state.cabinet));
    } catch {
    }
  };
  const publisher = () => {
    document.body.dataset.liveAudio = String(connection.audio);
    document.body.dataset.livePublisher = String(connection.publisher);
    highScoreDesk().publicationAuthority(() => connection.publisher);
    mirrorScore();
    if (latestDiscoveries) showDiscoveries(latestDiscoveries);
    document.dispatchEvent(new Event("live-audio-change"));
  };
  publisher();
  connection.subscribe((event) => {
    if (event.kind === "usage") {
      trackUsage(event.detail);
      return;
    }
    if (event.kind === "presenter") {
      publisher();
      return;
    }
    if (event.kind === "joined") {
      const sameRun = !!run && run === event.snapshot.run;
      if (sameRun) byId("output").textContent = "";
      const hydrate = () => {
        portfolio.present(event.score, [], BigInt(event.pending));
        showDiscoveries(event.discoveries);
        if (event.packet) showPacket(event.packet, event.headers);
        showFolios(event.folios, event.finds, sameRun);
      };
      if (event.snapshot.run) showSnapshot(event.snapshot, false, hydrate);
      else {
        showSnapshot(event.snapshot, false);
        hydrate();
      }
      mirrorScore();
      return;
    }
    if (event.kind === "discoveries") {
      showDiscoveries(event.state);
      return;
    }
    if (event.kind === "snapshot") {
      showSnapshot(event.snapshot);
      return;
    }
    if (event.kind === "score") {
      portfolio.present(event.state, lastSnapshot?.policy.hovering && ["running", "requesting"].includes(lastSnapshot.status) ? event.points : [], BigInt(event.pending));
      mirrorScore();
    } else if (event.kind === "packet" && event.run === run) {
      showPacket(event.packet, event.headers, event.latency);
      if (event.packet.cache === "HIT") soundCue("runtime-cache-hit", run + ":cache", "production");
    } else if (event.kind === "disclosed" && event.run === run) {
      showFolios(event.folios, event.finds);
      const last = event.folios.at(-1);
      if (last && event.folios.length === 1 && lastSnapshot?.policy.hovering) soundCue(last.text === "Fizz" ? "output-fizz" : last.text === "Buzz" ? "output-buzz" : last.text === "FizzBuzz" ? "output-fizzbuzz" : "output-number", run + ":output:" + last.ordinal, "output");
    } else if (event.kind === "rejected") setText("run-status", event.reason);
  });
  const updatePolicy = () => {
    if (!applyingLive && liveRunning()) connection.command({ kind: "policy", policy: workspace.live() });
  };
  for (const id of ["display-speed", "emoji-companions", "companion-strategy", "stamp-heists", "paper-flights", "chair-races", "office-cat"]) byId(id).addEventListener("change", updatePolicy);
  byId("supervision-next").addEventListener("click", () => {
    if (liveRunning()) connection.command({ kind: "step" });
  });
  let designKey = "";
  officeDesign.subscribe(() => {
    if (applyingLive || !connection.snapshot?.run) return;
    const key5 = JSON.stringify([officeDesign.approved, officeDesign.editing]);
    if (key5 === designKey) return;
    designKey = key5;
    connection.command({ kind: "design", design: officeDesign.approved, editing: officeDesign.editing });
  });
  connection.presenterReady();
}
installLiveView();
function liveTourControls() {
  const controls = document.createElement("div");
  controls.className = "live-tour-controls";
  const tour = document.createElement("button");
  tour.type = "button";
  tour.id = "tour-live-office";
  tour.addEventListener("click", () => {
    workspace.navigate("facilities");
    office.openLive();
  });
  const link = document.createElement("a");
  link.id = "tour-live-new-tab";
  link.target = "_blank";
  link.rel = "noopener";
  for (const [control, icon, label] of [[tour, "tour", "Tour live office"], [link, "external", "Open tour in new tab"]]) {
    playbackIcon(control, icon, label);
    const text2 = document.createElement("span");
    text2.className = "live-tour-label";
    text2.textContent = label;
    control.append(text2);
  }
  if (liveConnection) {
    const connection = liveConnection;
    const updateLink = () => {
      const url = new URL(location.href);
      url.search = "";
      url.hash = "";
      url.searchParams.set("desk", "facilities");
      url.searchParams.set("tour", "live");
      url.searchParams.set("session", connection.snapshot?.session || connection.session);
      link.href = url.href;
    };
    updateLink();
    connection.subscribe((event) => {
      if (event.kind === "joined") updateLink();
    });
  } else {
    link.setAttribute("aria-disabled", "true");
    link.title = "This browser does not allow a shared office session. Tour in this tab.";
  }
  controls.append(tour, link);
  byId("watch-view").parentElement.after(controls);
  const openActivity = async () => {
    const fullscreen = officeFullscreen(), immersive = !!fullscreen.mode;
    if (fullscreen.mode === "observe") await fullscreen.close(false);
    if (document.body.dataset.desk !== "facilities") workspace.navigate("facilities");
    await office.openDriving();
    if (immersive && !fullscreen.mode) fullscreen.open("facilities", byId("office-fullscreen-enter"));
  };
  new CustodialDesk(async () => {
    if (document.body.dataset.desk === "facilities") await office.openDriving();
  });
  new CameraFollowDesk();
  new PuttingDesk({ open: openActivity, point: (x, y) => office.puttingPoint(x, y), aim: (value) => office.puttingAim(value), zoom: (factor) => office.puttingZoom(factor), overview: () => office.puttingOverview(), gesture: (active) => office.puttingGesture(active) });
  const notice = liveConnection?.notice || document.documentElement.dataset.liveOfficeUnavailable;
  if (notice) {
    const message = document.createElement("p");
    message.className = "field-help";
    message.textContent = notice;
    controls.append(message);
  }
  if (new URL(location.href).searchParams.get("tour") === "live") {
    workspace.navigate("facilities");
    office.openLive();
  }
}
liveTourControls();
runForm.addEventListener("submit", runMandate);
document.querySelectorAll("[data-limit]").forEach((button2) => {
  button2.addEventListener("click", () => {
    limitInput.value = button2.dataset.limit || "15";
    limitInput.dispatchEvent(new Event("input"));
    runForm.requestSubmit();
  });
});
void loadForecast(15).catch(() => setText("forecast-units", "Unavailable"));
void request("/healthz").then((reply) => setText("health-value", reply.ok ? "LIVE" : "UNAVAILABLE")).catch(() => setText("health-value", "UNAVAILABLE"));
prepareSharedEncounter(limitInput);
for (const event of ["site-page-change", "site-page-ready"]) document.addEventListener(event, () => {
  if (onDemoPage()) prepareSharedEncounter(limitInput);
});
