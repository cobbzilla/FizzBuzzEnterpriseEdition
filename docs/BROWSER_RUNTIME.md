# Sovereign Browser Residency Charter

The default showcase is a static site. Java business code is compiled by
TeaVM 0.16.0 into WebAssembly GC and, separately, JavaScript. TypeScript
supplies the host adapters and interface. There is no TypeScript FizzBuzz
implementation. The JVM implementation remains available through Spring.

## Ratification commands

Requirements: Java 17, Maven, Node 22.18+ (or Node 24+), pnpm 10.

```
pnpm install --frozen-lockfile
pnpm exec playwright install chromium firefox webkit
pnpm build
pnpm typecheck
pnpm test:parity
pnpm test:e2e
node scripts/build.ts --assets-only
pnpm preview
```

Browser commands run through `scripts/browser-guard.ts`. It admits one guarded
run per checkout, cleans verified orphaned automation browsers, watches owned
browser processes and memory every two seconds, and removes its process tree on
success, failure or interruption. Ordinary user browser sessions are excluded.
Playwright uses one worker and stops after the first failure. For focused tests,
use `pnpm test:browser tests/aviation.spec.ts --project=chromium-auto`; do not start
an overlapping direct Playwright run. A resource-limit stop requires inspection
and cleanup before retrying. `pnpm test:browser-guard` checks process ownership,
resource admission and cleanup behavior.

On macOS the guard stops on the kernel's warning or critical memory-pressure
signal, even with low compressed-memory usage. Compressed inactive pages can
remain while memory pressure is normal, so compression alone does not veto an
otherwise healthy host. Missing or unrecognized pressure readings stop the run.
Browser process/RSS ceilings and the remote container's 1.5 GiB cap still apply.
See [Apple's memory-pressure implementation](https://github.com/apple-oss-distributions/xnu/blob/main/bsd/kern/kern_memorystatus_notify.c).

For an isolated local browser server, set `SLOPBUZZ_BROWSER_WS_ENDPOINT` to its
loopback WebSocket endpoint. Parity, Playwright tests, public checks and analytics
checks then use that server; only loopback traffic is forwarded to local preview
servers. Match the server's Playwright version to `package.json`. Run the server
with one client, `--init`, a 1,536 MiB memory limit, equal memory-plus-swap limit,
two CPUs and a process limit. Monitor its container separately and stop/remove
that exact container after completion or failure; the host guard owns only its
local process tree. This also avoids stale macOS GUI sessions after a desktop
restart. Do not remove unrelated containers or browser sessions.

The audio gate needs a functioning output device, and Firefox's 3D checks need
a display. `deploy/Dockerfile.browser-test` adds PulseAudio to the matching
Playwright image; build it with an empty build context:

```sh
docker build -t slopbuzz-browser-audio:v1.64.1 - < deploy/Dockerfile.browser-test
```

Mount the checkout read-only at `/work` when starting the bounded container,
then run `node scripts/browser-server.ts`. That TypeScript entry point starts
a virtual audio sink and Xvfb before the browser server, including after each
container restart. Keep the existing memory, swap, CPU, process and loopback-port
limits. The sink lets the real AudioContext advance without playing through host
speakers. Audio checks retain the browser's normal user-gesture and autoplay rules.
For the 1.5 GiB software-rendering container, also pass
`-e MALLOC_ARENA_MAX=2 -e MALLOC_TRIM_THRESHOLD_=65536 -e LP_NUM_THREADS=1`.
These bound allocator retention and Mesa rendering threads; the repeated-layout
and reload check otherwise exceeded WebKit's container budget. Keep the memory
cap and all graphics assertions in place. See the
[glibc allocator controls](https://sourceware.org/glibc/manual/latest/html_node/Memory-Allocation-Tunables.html)
and [Mesa environment variables](https://docs.mesa3d.org/envvars.html).

The 3,200-row appointment register keeps every row present during accessibility
audits. Its axe checks run eight rules at a time, using the single-document
execution path after asserting that no frames exist. This avoids transporting
large intermediate node records through the browser server. Every rule matching
the existing WCAG and best-practice tags still runs at both viewport sizes;
passing-node details are summarized while violations remain complete. Each
rule batch has its own test context and, under the isolated gate, its own browser
process. This retires the full axe tree before the next batch starts. Separate
checks retain navigation, keyboard focus and enlarged-text reflow at both widths.
Contrast runs separately over page chrome and eight disjoint groups of 400 rows,
with all 3,200 rows still rendered in each case. Every text node remains covered;
only the inspected node set is bounded to limit retained contrast geometry.

Open http://localhost:18090/. Publish `dist/` on any static HTTP(S) host.
Directory indexes, relative links, and assets support a hosting subdirectory.
`file://` is not supported. IndexedDB, Web Locks, Web Crypto, workers, and
service workers require a compatible browser and a secure context (localhost
is allowed). WebAssembly GC failure selects JavaScript compiled from the
same Java; it never selects a server. The runtime API identifies the engine.

`mvn clean verify` builds core/server and runs JVM tests. `mvn -Pbrowser
install` also compiles both browser targets. Historical sources stay in
`src/`; module compiler boundaries select portable core and JVM adapters.
Spring annotations are compile-time metadata for the core. H2, Redis sockets,
HTTP listeners, environment-based audit configuration, and JCA hashing belong
to the server artifact. Browser hashing uses Web Crypto through `AuditDigest`.

## Optional server deployment

The demo's Personnel proceedings show decisions captured from the actual Java
initializer that hired literal 1. Read-only Management intervention rehearsals
exercise the same seven offices and do not add numerical audit entries. Their
current-release transient worker also works beside an older journal owner. See
[the onboarding decision](ADR-0024-first-ordinal-onboarding.md) for custody,
cache-hit behavior and the difference between execution and ceremonial reading.

The Executive Chronicle now narrates the complete observed execution as each
line becomes visible. Its fixed-height viewport follows recent entries at the
bottom. HR documents open as case papers; they no longer precede numerical output.
Opt-in explained endpoints execute the mandate once and return structured Java
observations. A capability probe selects the established operation for older
owners, whose missing records receive clearly labeled procedure context. See
[the chronicle decision](ADR-0025-executive-execution-chronicle.md) for custody,
finite history, inspection and presentation behavior.

Static pages select immutable release-addressed scripts, runtime configuration,
API charter and validation evidence. This keeps new markup coherent even while
an older offline service worker controls the tab. Stable file aliases support
older clients; optional JVM pages use the server's existing asset fingerprints.

The interactive mandate desk lives at `/demo/`. Five addressable departments—
Authorize, Observe, Experiment, Facilities and Evidence—share one retained run.
Observe adapts its output, office, companions and commentary to the available
screen. The home page retains Operations and the company profile. All pages use
the same runtime namespace, journal and cache, and internal navigation retains
the current proceedings.

Companion stamp heists can temporarily hold the visible proceedings during
Executive Hovering. The underlying Java operation is already complete; the chase
does not change its output, companion appointments or audit records. Facilities
offers an isolated rehearsal. See [ADR 0042](ADR-0042-companion-stamp-heists.md).

Paper airplane flights share the same exclusive presentation hold with heists.
They carry illustrated copies of disclosed paperwork, use supplied companions,
and never repeat a numerical operation. Flights have no lifetime quota: the first
opportunity is ordinal 30, with deterministic gaps of 60–100 numbers afterward.
Heists retain their separate three-per-mandate allowance; room moves freeze either
incident. Authorize and live settings expose matching permissions. Natural flights
automatically select the office view, frame the aircraft and pilot, and restore
the prior view after landing. There is no public manual flight launcher.
The optional graphics bundle consumes snapshots from the single demo owner;
named controls and a readable route also work without WebGL. The installed office
pack includes the aircraft offline. See [ADR 0044](ADR-0044-natural-flight-cadence.md).

```
SLOPBUZZ_RUNTIME=server SLOPBUZZ_API_BASE_URL=/java-api pnpm build
```

This writes `runtime-config.json` with server mode and the chosen API prefix.
The supplied nginx configuration proxies `/java-api/` to the JVM on port
18089. Alternatively host the generated assets beside the Java API under a
same-origin reverse proxy. Cross-origin deployments need explicit CORS and
CSP configuration on the host. Browser mode is the default and has no public
mode selector. The Java server's bundled UI uses server mode automatically.

`docker compose up --build -d` still starts the JVM, Redis, and H2 stack.
The merged-preview deployment script builds and validates the static release,
then serves it at http://localhost:18088/ and keeps the existing JVM/H2 stack
at http://localhost:18089/. Its original named audit volume is retained.

## Custody and limitations

Each origin and site base path owns an IndexedDB database. An exclusive Web
Lock appoints one dedicated worker. Other tabs forward requests over a
BroadcastChannel; the owner serializes them. Audit appends use `add`, never
an overwrite, and await transaction completion before acknowledging success.
A lost owner releases its lock. The successor reopens and verifies the chain,
rehydrates the queue, and begins fresh transient scorecard/rehearsal state.
The persistent cache survives and retains the shared 24-hour policy, bounded
to the 1001 accepted limits. Cache failure bypasses caching; audit failure
cannot be represented as a successful proclamation. Existing per-line
transaction semantics remain: a failed mandate may have committed earlier
lines. Unknown outcomes are never automatically retried.

Browser persistence is subject to user deletion, quota, private-mode rules,
and browser eviction. It is neither a backup nor shared corporate storage.
Audit chains detect changes; they are not authentication against a person
who controls the browser. ISO 9000 and SOC 2 remain OPEN. No certificates are
invented by relocating the enterprise.

The offline worker installs the entire release, including both compiled
engines, documentation, fixtures, and the validation report, before declaring
it available offline. Failed installation does not replace the active release.
New service workers wait for old tabs to close; no `skipWaiting` or mid-request
takeover. A hard refresh can load a newer page while another tab still owns the
audit runtime. The client probes that owner's `/operations/runtime` read-only
report and accepts protocol 1 with its existing IndexedDB schema. Retained
operations use the owner's actual revision and its serialized queue. Responses
identify the executor in `X-SlopBuzz-Executing-Revision`; release custody continues
to describe the executing runtime, rather than relabeling old code as new.

During this overlap, current-release read-only desks (`/fizzbuzz/window`,
`/capacity/forecast/extended`, and `/procurement/dossier`) run in a separate,
release-local Java worker. It opens no database, cannot append audit entries or
populate the cache, and refuses all other operations. The existing audit owner
continues uninterrupted. When its tab closes, the queued current worker acquires
the original lock, verifies the journal, and restores the same cache. No request
is replayed. Unknown protocols are refused before any mandate is submitted.
Protocol 1 must change if the journal schema or retained operation contracts
become incompatible. Closing all site tabs still permits an installed offline
release to activate, but is no longer required to use compatible demo updates.

Static HTML references release-specific stylesheet paths under its asset directory.
The offline worker caches by pathname, so query-string revisions alone cannot
prevent older styling from being applied to newly fetched HTML. Both common and
API stylesheets are uploaded before pages, included in offline installation, and
served as immutable assets. Stable CSS aliases remain available for older pages.

TeaVM's generated WebAssembly JSO wrappers use dynamic JavaScript functions.
The supplied hosts allow `unsafe-eval` **only in the runtime worker's response
CSP**. The HTML document retains its stricter policy. A host that forbids those
wrappers selects the JavaScript fallback. Serve `.wasm` as `application/wasm`.
Runtime scripts and fonts are bundled, and business operations stay local.
Optional cookieless analytics is forwarded to PostHog through the first-party
intake proxy; it is not required for offline operation.

## Evidence

`pnpm test:parity` obtains output from the real Spring graph for every limit
0–1000, checks an independent mathematical oracle, then compares actual
Chromium, Firefox, and WebKit execution in both compiler targets. Stateful
fixtures use the shared dispatcher with a fixed clock and an isolated H2
repository. Their bodies, statuses, and contract headers are compared exactly;
trace identity propagation and fresh span shape are checked separately.
Production time is never replaced by the fixed tribunal clock.

`pnpm test:e2e` checks the actual UI, cache, tab coordination, recovery,
corruption refusal, an actually stopped origin, subdirectory hosting, safe
release updates, append rejection, and IndexedDB transaction rollback. A
portable fault tribunal also exercises queue retries, dead letters, duplicate
delivery, notarial rejection, Unicode hashing, and cache bypass in all six
browser/compiler combinations.
JVM tests continue to cover queue retry/dead-letter behavior, notarial
rejection, storage failures, and the HTTP adapter. Temporary databases and
fresh browser contexts isolate verification from the deployed audit volume.

`/validation/` publishes release-specific results. Its button runs a separate
browser database against bundled JVM fixtures. That local rehearsal is not a
new JVM execution or a CI certification. A missing or mismatched report is
shown as NOT_RUN, never inherited as a pass from another release.

## Extended numerical mandates

The main demo has no upper magnitude cap. It uses Number through the safe integer
boundary and native BigInt beyond it, with optional numeric-character correction.
Extended runs use the shared Java BigInteger window and forecast bureaus; they
work offline and in server mode. These windows are transient and do not grow the
retained audit/cache repository. Output retains the latest 1000 displayed lines,
with pause, expedited disclosure and Stop controls. See
[ADR 0023](ADR-0023-unbounded-mandates.md) for contracts and precision guarantees.

## Prior work ratification

The shared Java cache authority validates every offered prior body through five
offices before returning HIT. Existing raw cache records and expiry remain
compatible. Rejected candidates count as misses before one fresh production
invocation; infrastructure failures retain the bypass policy. Current court
papers travel in an optional bounded header and explained JSON envelope, never
in the numerical cache or audit journal. Extended windows bypass this court.

The read-only /precedent/rehearsal desk uses fixed specimens and is whitelisted
for current-release transient execution beside an older journal owner. It
opens no database and cannot poison the actual cache. Older owners may omit
court papers; the UI explains provenance without reconstructing approvals.
See [ADR 0026](ADR-0026-prior-work-ratification.md).

## Browser case isolation

For a resource-capped remote Playwright server, set `SLOPBUZZ_BROWSER_CONTAINER`
to its explicitly owned container name alongside `SLOPBUZZ_BROWSER_WS_ENDPOINT`
and run the usual guarded `pnpm test:e2e` or publication command. The container
must carry `slopbuzz.task=paper-aviation` and a memory limit no higher than 1.5 GiB.
The gate starts a fresh browser process for each case, verifies its exit before
continuing, monitors container pressure, and stops after any failure. A failure
also removes that verified container; unrelated containers remain untouched.
Publish explicit loopback host ports, rather than dynamically assigned ports.
Between successful cases the gate restarts its verified container. This retires server/display state
and charged file cache; the fixed endpoints and 1.5 GiB cap remain unchanged.
It never restarts a failed test automatically.

Concurrent live-view checks use standard pixel density and explicitly deliver
tab visibility changes (automation pages otherwise behave as separate visible
windows). In the capped container, they request garbage collection after hiding
the default view so its disposed scene is reclaimed before constructing the
second real WebGL view. They still verify rendered activity, shared controls,
walking and restoration of the original display.

Atrium and breakroom reload checks are separate cases. Each still renders its
chosen layout, reloads it, and compares the full estate before and after. This
lets the browser exit between independent amenities instead of retaining four
large scene initializations in one process.
Public verification also closes its online office/aviation browser before
installing the offline building pack in a fresh browser. Installation and the
offline checks share that new browser's real service-worker and cache state.

Completed case reports can be resumed only with identical source and artifact
digests. Every collected test ID must have a passing result or an explicit skip
before the aggregate release evidence is written. Reports and checkpoints stay
under ignored `validation/isolated-*` directories. Trace recording is disabled
for these isolated qualification runs to bound memory and disk usage.

## Enterprise Points receipts

The browser scoring service consumes the optional `trace.work` envelope with
schema `slopbuzz-work/v1`. Java emits price-free quantities keyed by ordinal (or
`global`) through `ExecutionWorkObserver`; these counters remain complete when
the human-readable trace reaches its retention limit. The browser does not parse
narration to manufacture scoring events. Missing or invalid counters produce a
partial score while preserving valid numerical output.

Scoring formulas, temporary boosts, badge criteria and heist custody share one
typed manifest. The static build generates the public scoring guide and retained
versioned editions from that source; these routes are included in offline
installation. Score and badge storage are separate from numerical audit evidence.
See [ADR 0045](ADR-0045-enterprise-scoring.md) and `pnpm test:scoring`.
