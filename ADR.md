# Architecture Decision Records

Why the project is built the way it is. AGENTS.md lists what must not be broken;
this file records the reasoning, the alternatives weighed, and what each choice
costs, so future changes can disagree with a *record* instead of rediscovering
the same arguments.

## How to use this file

- Append a new record whenever an architectural or behavioural choice is made or
  changed. Never edit or delete an old record's decision - write a new record and
  mark the old one `Superseded by ADR-00NN`.
- Statuses: `Draft` (still being refined), `Proposed` (under discussion, not binding), `Accepted` (binding),
  `Superseded by ADR-00MM` (kept for history).
- **Only humans set a status to `Accepted`.** Agents create and maintain records
  but open them as `Proposed` (or `Draft` while still shaping), and never accept
  or silently re-status a record - accepting a decision is a human call
  (ADR-0023).
- Open questions stay in ISSUES.md. A question becomes a record only once
  decided; until then it is not an ADR.
- Backfilled records are dated when they were written down, with a note that the
  decision predates the record. Line numbers refer to `src/` at the time of
  writing and may drift.

## Index

| ADR | Title | Status |
| --- | --- | --- |
| 0001 | Vanilla JS + jQuery, no build step, no backend | Draft |
| 0002 | CDN dependencies are version-pinned with SRI hashes | Draft |
| 0003 | BingoApp is the embeddable core; Menu is an optional layer | Draft |
| 0004 | Customization through positional constructor arguments | Draft |
| 0005 | One app and one dialog per page | Draft |
| 0006 | Dialogs open inside the app's own parent_element | Draft |
| 0007 | Pointer-only interaction with plain divs | Draft |
| 0008 | Saved boards store literal prompt text | Draft |
| 0009 | A saved board's layout wins over the constructor argument | Draft |
| 0010 | localStorage board keyed by seed, mirrored to `?board=<hex>` | Draft |
| 0011 | Age-based reaping of stored boards | Draft |
| 0012 | Forced disclaimer once per browser, shared across boards | Draft |
| 0013 | Deterministic seeded shuffle makes a seed mean a board | Draft |
| 0014 | User-facing strings are Swedish | Draft |
| 0015 | Win is a full row or column; layout clamped to 4-7 | Draft |
| 0016 | variations/ is the integration example, core copies gitignored | Draft |
| 0017 | Four docs, four jobs: AGENTS, ROADMAP, ISSUES, ADR | Draft |
| 0018 | Tooling is zero-dependency scripts under tools/ | Draft |
| 0019 | App degrades to non-persistent mode when localStorage is blocked | Draft |
| 0020 | Stored board data is strictly validated; invalid boards regenerate | Draft |
| 0021 | Point list must be able to fill the board; oversized layouts shrink | Draft |
| 0022 | URL board mirror uses replaceState; Back leaves the page | Draft |
| 0023 | ADR acceptance belongs to humans; agents open records Proposed | Proposed |

## Template

    ## ADR-00NN: <short title of the decision>
    Date: YYYY-MM-DD   Status: Proposed | Draft | Superseded by ADR-00MM

    Context: the problem or pressure that forced a choice.

    Decision: what was chosen, in one or two sentences.

    Alternatives: the options considered, with pros and cons, and why they were
    rejected.

    Consequences: what the choice makes easy, what it makes hard or impossible,
    and what silently breaks if it is undone.

    Evidence: AGENTS.md bullet(s) that guard it, plus file:line references.

## ADR-0001: Vanilla JS + jQuery, no build step, no backend

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: The product is a bingo board meant to be dropped onto whoever's
website needs it - including sites maintained by non-developers. Anything that
requires a toolchain, a server or a deploy pipeline shrinks the set of places it
can live.

Decision: ES2022 browser classes plus jQuery/jQuery UI loaded from CDN. No
package.json, bundler, test runner, linter or CI, no backend. Modern browsers
only, no transpile. `src/index.html` is run by opening it.

Alternatives:
- Framework + bundler (React/Svelte/Vite). Pros: component model, tests, type
  safety, large ecosystem. Cons: the "copy two files next to your page" embedding
  story dies, and a build artifact has to be shipped anyway.
- Modern vanilla (no jQuery) + Web Components. Pros: no CDN dependency, fully
  self-contained. Cons: jQuery is already on most candidate host pages, and the
  dialog/foundation work jQuery UI provides would have to be rebuilt.
Cons: both cost more than a small app earns.

Consequences: verification is manual, in a browser, with no automated safety net;
CDN availability and hash correctness become runtime-critical (ADR-0002); no
static typing, so conventions in AGENTS.md carry the load. Reversing this record
means re-deriving the embedding story, not just adding tooling.

Evidence: AGENTS.md "No build/test/lint tooling", "ES2022 ... no transpile";
src/index.html:9-27.

## ADR-0002: CDN dependencies are version-pinned with SRI hashes when possible

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: With no build step, the HTML script/link tags *are* the dependency
manifest. Unversioned CDN URLs (e.g. a jsdelivr "latest from a branch" form) can
change content underneath a pinned integrity hash, or change it silently when no
hash is present. Protecting users against maliciously ingested Javascript is good.

Decision: every CDN dependency pins an explicit version and carries an
`integrity` hash generated by `tools/checksummer <url>`.

Alternatives:
- Unversioned/"latest" CDN URLs. Pros: security fixes and updates arrive on
  their own. Cons: upstream mutations appear in production with no commit and no
  review, and drift out from under any hash.
- Self-host vendor files. Pros: no third-party availability risk, works offline.
  Cons: vendored blobs in the repo, and integrators still need to know which
  tags/versions/hashes to use, so the tags stay the documentation.

Consequences: browsers refuse tampered or rotated assets, which is the point; a
version bump is a deliberate change that must regenerate the hash or the page
breaks with a message most users never see. Upgrades are auditable; drift is not
possible.

Evidence: AGENTS.md "CDN deps use SRI integrity hashes"; src/index.html:9-27,
src/index.html:59-60, variations/regeringsbildningsbingo.se/index.html:9-27,
tools/checksummer.

## ADR-0003: BingoApp is the embeddable core; Menu is an optional layer

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: The board is embedded on third-party sites that already have their own
navigation and dialog conventions. A core that reaches for "our" navbar would
fight the host page.

Decision: `BingoApp` is complete and useful on its own (board, persistence, win,
dialogs, and public dialog helpers). `Menu` is a thin convenience wrapper used
only by standalone self-hosted pages (`src/index.html`, `variations/<site>/`).
The core never references `Menu`.

Alternatives:
- Fold the menu into the app. Pros: one less file, no public dialog helpers
  needed. Cons: third-party hosts inherit our UI and get two competing menus.
- Delete `Menu`. Pros: smaller surface. Cons: the standalone page needs the same
  UI anyway, so it would just move the coupling somewhere else.

Consequences: every new feature must be placed - core (usable by embedders) or
convenience layer (ours alone). `Menu` calls into `app.dialogue_helper()`
(src/menu.js:13), so that helper is API surface for integrators, not internal.
If the core ever imports or constructs a `Menu`, this record is broken.

Evidence: AGENTS.md "BingoApp never depends on Menu"; src/app.js:481-505,
src/menu.js:1-34, src/index.html:66-67.

## ADR-0004: Customization through positional constructor arguments

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: A per-site board should not require forking `app.js`. An earlier shape
wrote `key=value` arguments, which is not JavaScript at all - it only ran because
sloppy mode let it, and it silently broke (fixed in 3.0.0).

Decision: one positional signature, all args optional with defaults:
`BingoApp(input_points, parent_element, layout, debug, seed, win_callback,
disclaimer_content, force_disclaimer, reap_after_days)`. Hosts pass what they
need and/or bring their own `index.html`/`Menu`.

Alternatives:
- Options object (`{ points, layout, seed }`). Pros: self-documenting, order
  free, easy to extend, tolerant of skipped args. Cons: it is a breaking change
  for every existing integration, and the argument list is short enough that
  documentation closes most of the readability gap.
- Per-site subclass. Pros: methods overridable, not just values. Cons: invites
  forking the core, which is exactly what the project is trying to avoid.

Consequences: new hooks are appended to the end (or reuse a default slot);
reordering or removing a parameter is a breaking change that must supersede this
record. `key=value` arguments must never reappear. Integrators need README or
AGENTS at hand to read a call site, which is the Draft cost.

Evidence: AGENTS.md "Source of truth = code, not README" and "Never write
`key=value` style args"; src/app.js:73,
variations/regeringsbildningsbingo.se/index.html:105-118, README.md:17-35.

## ADR-0005: One app and one dialog per page

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: Multiple boards per page (side-by-side comparisons, several meetings)
was considered and no real use case demanded it. Multi-instance support has a
cost that is paid whether or not anyone uses two boards.

Decision: exactly one `BingoApp` and exactly one dialog per page. The dialog uses
a fixed `id="dialog"`, and opening a dialog tears down whatever stale one is
there first.

Alternatives:
- Per-instance unique ids plus an instance registry. Pros: several boards per
  page, no cross-talk between dialogs. Cons: instance plumbing through render,
  persistence and win handling for a use case nobody has, and a bigger footprint
  on host pages.

Consequences: opening any dialog replaces the previous one - intended, not a bug.
Host pages must not use `id="dialog"` for their own widgets; nothing guards that.
Any multi-board feature supersedes this record first.

Evidence: AGENTS.md "Exactly one BingoApp and one dialog per page (singleton)";
src/app.js:484-490.

## ADR-0006: Dialogs open inside the app's own parent_element

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: An embedded board is a guest in someone else's layout. A dialog that
attaches to `document.body` escapes the host's container, can sit on top of the
host's own chrome, and looks like the bingo app owns the page.

Decision: `dialogue_helper()` appends the dialog to `$(this.parent_element)` -
the same container the board was told to render into - never a hardcoded global.

Alternatives:
- Append to `document.body`. Pros: jQuery UI positioning is simpler, and the
  dialog can never be clipped by a host container with `overflow: hidden` or a
  `transform` ancestor. Cons: contradicts the guest model; the board's UI then
  lives in two different places depending on who is embedding.

Consequences: dialogs inherit host container constraints, so a host with
`overflow: hidden` or transform/filter ancestors can clip or re-root them - that
is the Draft price. Note the win confetti canvas currently appends to
`document.body` (src/app.js:154-161), which is inconsistent with this record and
is tracked as an open question in ISSUES.md.

Evidence: AGENTS.md "Dialogs open inside the app's own parent_element container";
src/app.js:490-491.

## ADR-0007: Pointer-only interaction with plain divs

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: The app is used on PC, tablet and phone, in a meeting, by people who are
half-paying attention. No keyboard operation was ever asked for.

Decision: cells are plain `<div>`s with click handlers; toggling is
click/tap only. No `<button>`, no focus model, no keyboard or ARIA contract.

Alternatives:
- `<button>` cells plus keyboard/focus handling. Pros: keyboard and assistive
  technology users get real access, standard semantics. Cons: restyling default
  button behaviour, and a commitment to an accessibility contract the project
  has not been asked to meet.
- Canvas-rendered grid. Pros: cheaper to redraw, no per-cell DOM. Cons: loses
  per-cell HTML text styling and the text-fitting that `fit_text()` does.

Consequences: keyboard-only users and some assistive technology are excluded by
decision, which is a cost and not an oversight. If accessibility becomes a
requirement, supersede this record first; the change lands in
src/app.js:281-296 and src/style.css:62-63.

Evidence: AGENTS.md "Interaction is pointer-only ... Cells are plain divs";
src/app.js:281-296, src/app.js:343-352.

## ADR-0008: Saved boards store literal prompt text

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: The point list changes over time. Storing references would let an edit
to the list rewrite boards people had already saved and were playing with.

Decision: each cell stores the full prompt string plus its checked state
(`{text, checked}`), and the whole board object is serialized per seed.

Alternatives:
- Store indices into the point list. Pros: a few bytes per board, "single source"
  for text. Cons: the list is unversioned and unsorted - insertions or removals
  shift indices and silently relabel saved boards (or point past the end of the
  list on a page whose list is shorter than the one that generated the board).
- Store a hash/id per prompt plus a lookup table. Pros: smaller. Cons: needs the
  generating list kept around forever, which is the same coupling in better
  clothing.

Consequences: a board is self-describing: it survives prompt edits, renders
identically on any host, and shows the exact text its seed was generated from.
Each board entry is a couple of kB of localStorage. Editing `POINT_LIST_DEFAULT`
or passing custom points must never be assumed to affect an existing board.

Evidence: AGENTS.md "Saved boards store the full literal prompt text on purpose";
src/app.js:378-384, src/app.js:240-244.

## ADR-0009: A saved board's layout wins over the constructor argument

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: `layout` is passed by the integrator, but a saved 4x4 board may be
loaded by page code that asks for 5x5. Whichever wins, someone's expectation is
off by one row.

Decision: layout only shapes a *newly generated* board. After a load, the stored
layout is authoritative (`this.layout = this.board.layout`).

Alternatives:
- Constructor layout wins. Pros: predictable page shape. Cons: a saved 4x4 board
  reloaded on a 5x5 page is silently reshaped/truncated, contradicting
  ADR-0008's promise that saved boards are what they are.
- Refuse the mismatch and regenerate. Pros: no ambiguity. Cons: destroys the
  user's progress whenever the page changes its layout argument.

Consequences: `layout` is a generation-time parameter (clamped 4-7,
src/app.js:84) and never a view-time transform; stored boards can in principle
carry sizes the constructor would reject, and `render()` trusts that value
(the validation gap is tracked in ISSUES.md). Changing layout means generating a
new board.

Evidence: AGENTS.md "A saved board's layout wins over the constructor arg";
src/app.js:84, src/app.js:112, src/app.js:270.

## ADR-0010: localStorage board keyed by seed, mirrored to `?board=<hex>`

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: Meeting pages get reloaded, phones get tab-crashed, and people want to
send a link to the board they are playing. There is no server to hold state
(ADR-0001).

Decision: board state lives in `localStorage` under
`meeting-bingo:<seed>`, and the seed is mirrored into the page URL as
`?board=<hex>` - query only, never the path, never the hash. Legacy un-prefixed
`<seed>` / `disclaimer` keys are read and migrated to the prefixed names.

Alternatives:
- Server session / backend store. Pros: state follows the person, not the
  browser. Cons: needs the backend the project refuses.
- Hash fragment (`#board=<hex>`). Pros: never sent to a server, survives some
  redirect classes. Cons: the hash belongs to the host page's own anchors and
  tooling; the query form also survives the reload path used by
  `menu.generate_new_board()`.
- IndexedDB. Pros: capacity, structured records. Cons: async API and plumbing for
  a few kB of JSON.

Consequences: boards survive reload and are shareable by link, but only inside
one browser on one origin. Host pages must tolerate us owning the `board` query
parameter. Reset means dropping the query (or clearing the keys). Whether the
mirror uses `pushState` or `replaceState` is an open question in ISSUES.md.

Evidence: AGENTS.md "State / persistence"; src/app.js:207-209, src/app.js:211-238,
src/app.js:396-408, src/menu.js:32-34.

## ADR-0011: Age-based reaping of stored boards

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: Because any shared link creates a board in *the visitor's* localStorage,
one origin can accumulate dozens of half-finished boards from other people's
meetings. Nothing else cleans them up, and storage is not free.

Decision: every save stamps `last_modified`; at startup the app removes all
`meeting-bingo:<seed>` entries older than `reap_after_days` (default 30,
overridable per integration). Entries with missing or unparseable timestamps are
removed too, since they predate the reaper.

Alternatives:
- Keep forever. Pros: nothing is ever lost. Cons: unbounded hoard of other
  people's boards, quota and privacy creep.
- LRU/size-based eviction. Pros: hard bound on storage. Cons: silently evicts an
  old-but-active board, which is the worst possible thing to lose.
- Tell the user and let them clean up. Pros: explicit consent. Cons: nobody reads
  a settings dialog.

Consequences: a link shared months later may regenerate instead of restoring -
Draft. "Missing timestamp means reap" is mildly destructive for pre-reaper
data and must be understood before changing either rule. `reap_after_days = 0` is
Draft by validation and wipes stored boards at load.

Evidence: AGENTS.md "Boards carry a `last_modified` timestamp ... reaps all
`meeting-bingo:<seed>` keys older than reap_after_days"; src/app.js:88,
src/app.js:101, src/app.js:242, src/app.js:246-264.

## ADR-0012: Forced disclaimer once per browser, shared across boards

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: The board's humour needs framing, but nagging a user on every board (or
every reload) makes people bounce. Boards are per-seed and shareable, so a
per-board flag would re-trigger for each link a person opens.

Decision: an acknowledgement flag under `meeting-bingo:disclaimer`
(browser-wide, not per seed). When unset and `force_disclaimer` is on, the
disclaimer is shown and the flag written. Legacy un-prefixed `disclaimer` keys are
migrated.

Alternatives:
- Per-board acknowledgement. Pros: each board gets its own framing. Cons: a
  person clicking through shared links sees the speech over and over.
- Session-only flag. Pros: framing always fresh. Cons: nagging on every reload.

Consequences: clearing app storage (or the Kakor dialog's delete link) brings the
disclaimer back, which is documented in the dialog itself. Custom
`disclaimer_content` changes the text but not the once-per-browser model. Whether
the flag means "displayed" or "acknowledged" is an open question in ISSUES.md.

Evidence: AGENTS.md "The forced disclaimer is once per browser ... shared across
all boards"; src/app.js:70, src/app.js:124-140.

## ADR-0013: Deterministic seeded shuffle makes a seed mean a board

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: Sharing and reloading boards by URL (ADR-0010) only works if a seed
always produces the same arrangement, on any browser, at any later date.

Decision: the seed hex string is parsed to an integer and drives a Fisher-Yates
shuffle over a copy of the point list via a deterministic pseudorandom
(`Math.sin(seed++) * 10000`, fractional part). The board's identity *is* its
seed.

Alternatives:
- `Math.random()` per generation. Pros: better statistical quality. Cons: no
  reproducible board, which kills shared and reloaded links.
- A modern PRNG (mulberry32/sfc32). Pros: better distribution and no
  trig-on-a-counter oddity. Cons: changes every existing seed's board, breaking
  links and persisted boards.

Consequences: a seed can be shown, saved and shared with confidence, and the
shuffle is order-stable given the same point list. The generator is weak-looking
but only arranges prompts, so it is not a security surface. Two Draft wrinkles:
leading-zero hex seeds collapse to the same integer (ISSUES.md), and any change
to this algorithm is a compatibility break for every board already in the wild -
which is why it is recorded.

Evidence: AGENTS.md "?board=<hex> URL mirroring is intentional";
src/app.js:356-374, src/app.js:415-417.

## ADR-0014: User-facing strings are Swedish

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: The app is a joke about Swedish organizational meeting procedure
(årsmöte, justerare, valberedare). Translated, the prompts stop making sense.

Decision: all user-facing strings and dialogs are Swedish; code, comments and
console logs stay English.

Alternatives:
- i18n layer with message catalogs. Pros: translatable, reusable in other
  meeting cultures. Cons: machinery around a joke, and the point lists themselves
  are not strings so much as whole custom lists per site (see variations/).

Consequences: new UI text must be written in Swedish (the navbar toggle label in
src/index.html:37 is a known violation, tracked in ISSUES.md). Legal text
(MIT license dialog) is exempt by convention. Local sites adapt by supplying
their own `disclaimer_content` and point lists rather than translating the core.

Evidence: AGENTS.md "Keep all user-facing strings/dialogs in Swedish";
src/app.js:63-69, src/app.js:430-479.

## ADR-0015: Win is a full row or column; layout clamped to 4-7

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: Classic US bingo has diagonals and a free centre; Swedish meeting bingo
as remembered by the authors was lines only. Prompt text length also bounds how
big a cell grid stays legible.

Decision: win = a complete row OR a complete column, no diagonals. Layout is an
integer 4-7 (default 5), and the grid is rendered through the `--grid-size`
custom property that `render()` sets.

Alternatives:
- Include diagonals. Pros: matches US bingo, more ways to win. Cons: with no free
  centre, diagonal wins are cheap and the reference game did not have them.
- Free-form layout sizes. Pros: flexibility. Cons: below 4 the cells waste space,
  above 7 the longest prompts fall off the bottom of `fit_text()`'s floor
  (src/app.js:314-341).

Consequences: `check_cols()` transposes the cell array and reuses `check_rows()`,
so that stride logic implicitly assumes exactly `layout * layout` cells - ragged
boards therefore produce false wins (ISSUES.md). Adding diagonals is a small pure
change, but it is a rule change and should supersede this record.

Evidence: AGENTS.md "Win = full row OR column only, no diagonals";
src/app.js:84, src/app.js:142-149, src/app.js:181-205, src/style.css:16-30.

## ADR-0016: variations/ is the integration example; core copies are gitignored

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft

Context: A worked integration example is the headline feature - it must be
runnable, but committing a duplicate `app.js`/`style.css` per site stores the
same bytes twice and hides drift.

Decision: `variations/<site>/` tracks only the site's own files (`index.html`,
`menu.js`). `app.js` and `style.css` are copied in from `src/` for local testing
and are gitignored; the tracked source is what gets changed.

Alternatives:
- Commit the copies. Pros: each example is a reproducible snapshot. Cons: stored
  duplication, review noise, and a stale copy silently becoming "the" code.
- Symlink to `src/`. Pros: no copies at all. Cons: symlinks in a repo mounted
  from Windows are unreliable, and the example then cannot be opened as a plain
  folder.
- Package it (`npm` + import). Cons: contradicts ADR-0001.

Consequences: the ignored copies can and do drift - they are not a source of
truth and must be refreshed from `src/`, never copied backwards. A small
copy/drift-check script is worth having and is noted as a tooling idea in
ISSUES.md.

Evidence: AGENTS.md "Respect .gitignore" and "Layout - variations/"; .gitignore,
variations/regeringsbildningsbingo.se/.

## ADR-0017: Four docs, four jobs: AGENTS, ROADMAP, ISSUES, ADR

Date: 2026-11-28   Status: Draft

Context: Rules, plans, bug findings and settled decisions were all drifting into
AGENTS.md and README.md at once, which made plans look like rules and decisions
look like suggestions - and agents re-litigated choices that had already been
made.

Decision: one job per file. `AGENTS.md` = operating rules plus the short "do not
break these" list. `ROADMAP.md` = planned work. `ISSUES.md` = known/suspected
bugs and open questions, with a design question before any proposed fix.
`ADR.md` = decisions with rationale, alternatives and consequences. `README.md`
stays non-authoritative integration documentation.

Alternatives:
- One combined conventions document. Pros: single entry point. Cons: history,
  plans and rules tangle; "we decided X" and "we might do Y" become
  indistinguishable.
- Track decisions and issues on GitHub only. Pros: no repo churn. Cons: not
  present in the working copy where agents operate, and not diffable in history.

Consequences: a change to an architectural choice usually means two edits: append
the superseding record here, and update the guarding AGENTS.md bullet. A resolved
ISSUES.md question yields an ADR. Docs drift if edited singly, so cross-references
are expected rather than avoided.

Evidence: AGENTS.md "Future work ... ROADMAP.md ... ISSUES.md", AGENTS.md
"Proposing fixes"; ROADMAP.md, ISSUES.md.

## ADR-0018: Tooling is zero-dependency scripts under tools/

Date: 2026-11-28   Status: Draft

Context: ADR-0001 refused package.json/bundler/test-runner/CI because a toolchain
shrinks the set of places the app can live - yet the repo already ships
`tools/checksummer`, ISSUES.md calls a copy/drift-check script "worth having",
and its "Needs browser verification" list is permanently unanswerable by
clicking around. The real constraint was never "no tooling", it was "no
dependencies".

Decision: tooling means plain scripts under `tools/` that install nothing:
bash/coreutils/python-stdlib only (checksummer, sync-variations, check-sri,
bump-version) plus `tools/verify/`, a static page that asserts app behaviour in
a real browser when a human opens it. No package.json, no npm-installed test
runner, linter or CI - that half of ADR-0001 stands; this record narrows its
"no test/lint tooling" wording to mean "no *dependency-bearing* tooling".

Alternatives:
- Dev-only Node (ESLint, Playwright). Pros: real automation, static checks that
  could have caught the sloppy-mode `key=value` class of accident. Cons: Node is
  not installed on the dev machine, an npm dependency tree appears next to a
  project whose whole embedding story is "copy two files", and ADR-0001's
  portability argument applies to contributors too.
- Keep zero scripts beyond checksummer. Pros: nothing to maintain. Cons: the
  repo's own documents show the failures this buys: variations copies drifting
  ahead of src/, stale SRI notes, app_version disagreeing with the branch.

Consequences: scripts must stay portable and dependency-free (shellcheck-clean
bash), and verification is still not automatic - the verify page needs a human
browser. Each script is first-class: it gets an AGENTS.md Layout entry and must
be tested by whoever changes it. Undoing this record means deleting tools/, not
just not using them.

Evidence: AGENTS.md "No build/test/lint tooling" (as amended);
ADR-0001 Consequences, ADR-0016 Consequences; tools/checksummer.

## ADR-0019: App degrades to non-persistent mode when localStorage is blocked

Date: 2026-11-28   Status: Draft

Context: Private-mode browsers and storage-blocking extensions make
`localStorage.setItem` throw, so the original code crashed (or silently
misbehaved) at construction for a nontrivial slice of visitors. Storage is the
app's only state layer (ADR-0010), but the board itself needs nothing
persistent to be playable once.

Decision: probe localStorage at construction (`storage_ok`). When false: skip
every storage touch (load, save, reap, disclaimer flag, Kakor clear-link),
render the board with a Swedish warning notice that progress will not survive
a reload, and if `force_disclaimer` is on show the disclaimer on every load
(the read-flag cannot persist). `storage_ok` is public state integrators may
read.

Alternatives:
- Refuse to run, show an error notice. Pros: fully honest, no lost-progress
  surprise. Cons: punishes visitors who just want to play once; the board is
  perfectly usable ephemerally.
- Run silently without persistence. Pros: fewer strings. Cons: progress
  vanishes on reload with no explanation, which reads as a bug.

Consequences: ADR-0010's promises (persistence, share-and-restore) only hold
where storage is available; on blocked browsers the URL mirror still exists but
a reload regenerates the board instead of restoring it. The storage-probe key
is self-cleaning and harmlessly reaped if cleanup fails.

Evidence: src/app.js #probe_storage()/storage_ok guards; src/style.css
.bingo-notice-warning.

## ADR-0020: Stored board data is strictly validated; invalid boards regenerate

Date: 2026-11-28   Status: Draft

Context: AGENTS claimed "saved board data is validated on load", but the check
only verified `Array.isArray(board)` and `Number.isInteger(layout)`. A
hand-edited or corrupt entry (`layout: 100`, a board shorter than its layout)
then made `render()` hang on 10 000 cells or `check_rows()` stride
logic report a win from a single checked cell (ISSUES.md).

Decision: `#is_valid_board_data()` requires an in-range integer layout
(LAYOUT_MIN..LAYOUT_MAX, ADR-0015's 4-7), `board.length === layout * layout`,
and every cell to be `{text: string, checked: boolean}`. Anything else is
logged and discarded; a fresh board is generated for that seed.

Alternatives:
- Clamp/repair the stored layout, pad/truncate the cell list. Pros: honours
  "a saved board's layout wins" even for out-of-range entries. Cons: more
  states to reason about, and silently rewriting the shape (and hence the
  content) of someone's saved board contradicts ADR-0008's promise that stored
  boards are what they are.
- Also validate `won`/`last_modified`/`board_id` here. Cons: reaping already
  handles bad timestamps (ADR-0011); more checks for no reachable failure.

Consequences: "a saved board's layout wins" (ADR-0009) now means *within the
sanctioned range and shape*; hand-edited out-of-range boards are unsupported
and regenerate instead of being repaired. Ragged/poisoned boards can no longer
reach render or the win check - the false-win-from-ragged-boards class dies
with the malformed-data path. Stored data that any app version wrote always
passes, so no migration is needed.

Evidence: AGENTS.md "State / persistence"; ADR-0009, ADR-0015;
src/app.js #is_valid_board_data().

## ADR-0021: Point list must be able to fill the board; oversized layouts shrink

Date: 2026-11-28   Status: Draft

Context: `generate_board()` sliced `points.slice(0, layout * layout)` with no
guard, so a custom point list shorter than the board made `render()` throw on
`undefined.text`, and the resulting ragged array made `check_rows()` report a
win from a single checked cell. The builtin list (56) hides this; only
integrators hit it.

Decision: generation-time guards only (saved boards untouched, ADR-0009/0020):
fewer points than `LAYOUT_MIN * LAYOUT_MIN` renders a Swedish error notice
instead of a board; otherwise the layout is silently shrunk to
`floor(sqrt(points.length))` with a log line.

Alternatives:
- Refuse any layout the list cannot fill, show a notice. Pros: no surprise
  board size. Cons: a 37-point list could serve a fine 6x6-adjacent 5x5... it
  works, but hosts asking for 7 on a 49-point list get an error over something
  shrink fixes silently (ISSUES option A).
- Only fix `check_rows()` to require full chunks. Pros: one-line. Cons: treats
  the symptom; the board still renders blanks/crashes (ISSUES option B).

Consequences: integrators' `layout` is a request, an upper bound - the board
can come back smaller when the list is short, and a seed's board depends on
the generating list's length (it always did, ADR-0013). Any custom list needs
>= 16 prompts or the user sees a notice, which is the clearer failure. The
ragged-board false-win class is sealed (together with ADR-0020).

Evidence: AGENTS.md "Board = layout*layout cells"; ADR-0015, ADR-0020;
src/app.js constructor generation guards.

## ADR-0022: URL board mirror uses replaceState; Back leaves the page

Date: 2026-11-28   Status: Draft

Context: ADR-0010 left "pushState or replaceState" open. The constructor mirrored
the seed with `pushState`, so every page load added a history entry while no
`popstate` handler existed: Back/Forward walked through no-op states instead of
leaving the page (ISSUES.md).

Decision: the mirror uses `history.replaceState` (the `board` query param and
its sharing behaviour, ADR-0010, unchanged). Back returns to where the visitor
came from. Closes the open question in ADR-0010's Consequences.

Alternatives:
- Keep pushState and add a popstate handler to make "Back through my boards"
  a feature. Pros: real navigation between visited seeds. Cons: the
  one-app-per-page model (ADR-0005) would have to regenerate/restore whole
  boards on navigation, fights host pages that own their own history, and
  nobody asked for it.
- Do not mirror through history API at all (rely on reload reading the URL).
  Cons: then in-page seed changes (generate new board) would desync URL and
  storage.

Consequences: history pollution is gone; there is deliberately no back-to-the-
previous-board workflow, and host pages can rely on us never leaving extra
history entries. Undoing this re-enables the Back dead-zone.

Evidence: AGENTS.md "?board=<hex> URL mirroring is intentional";
ADR-0010 Consequences; src/app.js set_seed_to_url.

## ADR-0023: ADR acceptance belongs to humans; agents open records Proposed

Date: 2026-11-28   Status: Proposed

Context: the ADR workflow (ADR-0017) makes agents the scribes: they append
records as they change things. But a record's `Accepted` status reads as a
ratification, and an agent marking its own change `Accepted` in the same commit
that makes the change (as ADR-0018..0022 did) conflates "done, not yet
reviewed" with "adopted as binding". Only a human can decide a decision is
adopted.

Decision: agents create and maintain records but open them as `Proposed` (or
`Draft` while still being shaped) and NEVER set a status to `Accepted`, nor
re-status an `Accepted` record's decision without explicit instruction.
Acceptance is a human edit. ADR-0018..0022 are retroactively demoted so the
file reflects unreviewed state; a human accepts them (or not) as a review pass.

Alternatives:
- Keep letting agents mark their own work Accepted. Pros: fewer steps, the log
  already records the change. Cons: the status stops carrying meaning, and
  "Design intent: do not break" bullets in AGENTS.md silently inherit the same
  unreviewed stamp.
- Drop statuses altogether. Cons: loses the distinction between "someone
  sketched this" and "this is binding", which is exactly the distinction under
  review.

Consequences: freshly written ADRs always invite a human review pass before
becoming binding; AGENTS.md carries the matching rule; the cost is a small extra
human step (and the temptation to skip it, which this record names).
