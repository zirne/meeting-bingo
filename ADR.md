# Architecture Decision Records

**Why this file exists:** so future readers - human and agent - can see why the
system is shaped the way it is and what not to break or re-argue. AGENTS.md
carries the short "do not break these" rules; each record here holds the
reasoning, the alternatives weighed and what the choice costs, so a future
change can disagree with a *record* instead of rediscovering the argument.

## How to use this file

- **Agents are scribes, humans are ratifiers.** Agents create and maintain
  records, open them `Proposed` (or `Draft` while still shaping), and never set
  a status to `Accepted` - acceptance is a human decision (ADR-0001).
- Append a new record whenever an architectural or behavioural choice is made
  or changed. Never edit or delete an old record's decision - write a new
  record and mark the old one `Superseded by ADR-00NN` (a `Related:` line with
  "(part: ...)" when only part of a decision is superseded).
- Statuses: `Draft` (still being refined), `Proposed` (under discussion, not
  binding), `Accepted` (binding; human-set only), `Superseded by ADR-00MM`,
  `Withdrawn` (retired by human decision; body kept for history).
- Numbering: a record keeps its number for life; the number freezes when the
  record is `Accepted`. Reordering/renumbering is a human editorial pass, only
  over not-yet-Accepted records - the 2026-11-28 formalization pass reset the
  numbering (nothing was accepted at the time).
- Open questions stay in ISSUES.md. A question becomes a record only once
  decided; until then it is not an ADR.
- Backfilled records are dated when they were written down, with a note that
  the decision predates the record. Line numbers refer to `src/` at the time
  of writing and may drift.
- **Scope:** records bind the core (`src/app.js` + `src/style.css` + the
  embedding contract). Example integrations (`src/menu.js`, `src/index.html`,
  `variations/`) are kept working but are not themselves decision subjects
  (ADR-0026).

## Index

| ADR | Category | Title | Status |
| --- | --- | --- | --- |
| 0001 | Governance | ADR acceptance is a human decision; agents draft | Proposed |
| 0002 | Governance | Four docs, four jobs: AGENTS, ROADMAP, ISSUES, ADR | Draft |
| 0026 | Governance | Governance binds the core; integrations are example code | Proposed |
| 0003 | Architecture | Vanilla JS + jQuery, no build step, no backend | Draft |
| 0004 | Architecture | BingoApp is the embeddable core; Menu is an optional layer | Draft |
| 0005 | Architecture | One app and one dialog per page | Draft |
| 0006 | Architecture | Dialogs open inside the app's own parent_element | Draft |
| 0007 | Integration | variations/ is the integration example, core copies gitignored | Draft |
| 0008 | Integration | CDN dependencies are version-pinned with SRI hashes | Draft |
| 0028 | Integration | jQuery UI 1.14 hoists dialogs to body; accepted | Proposed |
| 0009 | Tooling | Tooling is zero-dependency scripts under tools/ | Draft |
| 0010 | API | Customization through positional constructor arguments | Withdrawn |
| 0011 | Behaviour | Deterministic seeded shuffle makes a seed mean a board | Draft |
| 0012 | Behaviour | Win is a full row or column; layout clamped to 4-7 | Draft |
| 0013 | Behaviour | Point list must be able to fill the board; oversized layouts shrink | Draft |
| 0014 | Behaviour | Pointer-only interaction with plain divs | Draft |
| 0015 | Behaviour | User-facing strings are Swedish | Draft |
| 0027 | Behaviour | Win confetti: page-wide layer behind the board, no config | Proposed |
| 0031 | Behaviour | Seeds lowercased at the boundary; non-empty hex regex | Proposed |
| 0016 | Persistence | Forced disclaimer once per browser, shared across boards | Draft |
| 0017 | Persistence | Saved boards store literal prompt text | Draft |
| 0018 | Persistence | A saved board's layout wins over the constructor argument | Draft |
| 0019 | Persistence | localStorage board keyed by seed, mirrored to `?board=<hex>` | Draft |
| 0020 | Persistence | URL board mirror uses replaceState; Back leaves the page | Draft |
| 0021 | Persistence | App degrades to non-persistent mode when localStorage is blocked | Draft |
| 0022 | Persistence | Stored board data is strictly validated; invalid boards regenerate | Draft |
| 0023 | Persistence | Age-based reaping of stored boards | Draft |
| 0024 | Persistence | Timestamp-less stored boards get stamped, not reaped | Proposed |
| 0025 | Persistence | Kakor clear-link is a convenience, not a safe reset | Proposed |
| 0029 | Persistence | Stored `won` mirrors the current winning state | Proposed |
| 0030 | Persistence | Disclaimer flag marks acknowledgement, not display | Proposed |

## Template

    ## ADR-00NN: <short title of the decision>
    Date: YYYY-MM-DD   Status: Draft | Proposed | Accepted | Superseded by ADR-00MM | Withdrawn   Category: Governance | Architecture | Integration | Tooling | API | Behaviour | Persistence

    Context: the problem or pressure that forced a choice.

    Decision: what was chosen, in one or two sentences - normative.

    Alternatives: the options considered, with pros and cons, and why they were
    rejected.

    Consequences: what the choice makes easy, what it makes hard or impossible,
    and what silently breaks if it is undone.

    Related: Supersedes: ADR-NNNN (part: ...) / Superseded by: ADR-NNNN (part:
    ...) / see also ADR-NNNN.

    Evidence: the AGENTS.md bullet(s) that guard it, plus file:line references.

## ADR-0001: ADR acceptance is a human decision; agents draft

Date: 2026-11-28   Status: Proposed   Category: Governance

Context: the ADR workflow (ADR-0002) makes agents the scribes: they append
records as they change things. But a record's `Accepted` status reads as a
ratification, and an agent marking its own change `Accepted` in the same commit
that makes the change (as the five records written alongside the tooling work
originally did) conflates "done, not yet reviewed" with "adopted as binding".
Only a human can decide a decision is adopted.

Decision: agents create and maintain records but open them as `Proposed` (or
`Draft` while still being shaped) and NEVER set a status to `Accepted`, nor
re-status an `Accepted` record's decision without explicit instruction.
Acceptance is a human edit. The tooling-era records were retroactively demoted
to Draft so the file reflects unreviewed state; a human accepts them (or not)
as a review pass.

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

Related: ADR-0002 (the doc job split that gave agents the scribe role).

## ADR-0002: Four docs, four jobs: AGENTS, ROADMAP, ISSUES, ADR

Date: 2026-11-28   Status: Draft   Category: Governance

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

Consequences: a change to an architectural choice usually means two edits:
append the superseding record here, and update the guarding AGENTS.md bullet. A
resolved ISSUES.md question yields an ADR. Docs drift if edited singly, so
cross-references are expected rather than avoided.

Related: ADR-0001 (who may accept what this file records).

## ADR-0026: Governance binds the core; integration code is example code

Date: 2026-11-28   Status: Proposed   Category: Governance

Context: AGENTS rules and ADRs read as if they freeze every tracked file, but
the repo deliberately ships example integrations (src/menu.js, src/index.html,
variations/<site>/) that also run in production - the standalone site and
regeringsbildningsbingo.se. Unclear scope risks either freezing sample code or
excusing real breakage.

Decision: ADRs, the AGENTS Design intent list and the AGENTS rules bind the
core: src/app.js, src/style.css and the embedding contract (constructor args,
?board= and localStorage semantics, CSS hooks). Integration code is example
code: its internal shape is freely refactorable without records, while still
being production-expectation code that must work - kept in sync via
tools/sync-variations and exercised by tools/verify/. An integration change
needs a record only when it touches the embedding contract (then the contract
is what the record governs).

Alternatives:
- Govern integrations like the core. Cons: freezes sample code against the
  "customizable + embeddable" intent; every menu tweak would demand a record.
- Treat integrations as disposable demos. Cons: they really serve production
  sites; a broken variation is a real user-facing bug, not demo noise.

Consequences: integration bugs are ordinary fixes with no ADR ceremony; core
contract changes keep requiring records plus AGENTS bullet updates; verify
harness coverage of integration paths stays mandatory as a working guarantee,
not a design constraint.

Evidence: AGENTS.md "Scope" section; ADR.md Governance scope bullet;
tools/sync-variations; tools/verify/ runs through Menu.

Related: ADR-0001 (governance), ADR-0004 (BingoApp core vs optional Menu),
ADR-0007 (variations as integration example).

## ADR-0003: Vanilla JS + jQuery, no build step, no backend

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Architecture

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
Both cost more than a small app earns.

Consequences: verification is manual, in a browser, with no automated safety
net; CDN availability and hash correctness become runtime-critical (ADR-0008);
no static typing, so conventions in AGENTS.md carry the load. Reversing this
record means re-deriving the embedding story, not just adding tooling.

Related: ADR-0009 (the no-tooling wording, as narrowed to no-*dependencies*).

Evidence: AGENTS.md "No npm/build/CI; tools/ holds zero-dependency scripts
only"; src/index.html:9-27.

## ADR-0004: BingoApp is the embeddable core; Menu is an optional layer

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Architecture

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

## ADR-0005: One app and one dialog per page

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Architecture

Context: Multiple boards per page (side-by-side comparisons, several meetings)
was considered and no real use case demanded it. Multi-instance support has a
cost that is paid whether or not anyone uses two boards.

Decision: exactly one `BingoApp` and exactly one dialog per page. The dialog
uses a fixed `id="dialog"`, and opening a dialog tears down whatever stale one
is there first.

Alternatives:
- Per-instance unique ids plus an instance registry. Pros: several boards per
  page, no cross-talk between dialogs. Cons: instance plumbing through render,
  persistence and win handling for a use case nobody has, and a bigger footprint
  on host pages.

Consequences: opening any dialog replaces the previous one - intended, not a
bug. Host pages must not use `id="dialog"` for their own widgets; nothing
guards that. Any multi-board feature supersedes this record first.

Evidence: AGENTS.md "Exactly one BingoApp and one dialog per page (singleton)";
src/app.js:484-490.

## ADR-0006: Dialogs open inside the app's own parent_element

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Architecture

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
`overflow: hidden` or transform/filter ancestors can clip or re-root them -
that is the Draft price. Since jQuery UI 1.14 hoists `.ui-dialog` to
`document.body` at paint time, this guarantee is about *insertion* into
parent_element, not paint containment; the hoisting was accepted as the
library's model in ADR-0028. The win confetti canvas deliberately lives on
`document.body` behind the board per ADR-0027.

Evidence: AGENTS.md "Dialogs open inside the app's own parent_element container";
src/app.js:490-491.

## ADR-0007: variations/ is the integration example; core copies are gitignored

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Integration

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
- Package it (`npm` + import). Cons: contradicts ADR-0003.

Consequences: the ignored copies can and do drift - they are not a source of
truth and must be refreshed from `src/`, never copied backwards. The
drift-check idea from ISSUES.md was implemented as `tools/sync-variations`
(ADR-0009).

Evidence: AGENTS.md "Respect .gitignore" and "Layout - variations/"; .gitignore,
variations/regeringsbildningsbingo.se/, tools/sync-variations.

## ADR-0008: CDN dependencies are version-pinned with SRI hashes when possible

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Integration

Context: With no build step, the HTML script/link tags *are* the dependency
manifest. Unversioned CDN URLs (e.g. a jsdelivr "latest from a branch" form) can
change content underneath a pinned integrity hash, or change it silently when no
hash is present. Protecting users against maliciously ingested Javascript is
good.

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
tools/checksummer, tools/check-sri.

## ADR-0028: jQuery UI hoists dialogs to body at paint time; accepted as library model

Date: 2026-11-28   Status: Proposed   Category: Integration

Context: `dialogue_helper()` inserts `#dialog` into the app's `parent_element`
(ADR-0006), but jQuery UI 1.14.1 re-parents the widget wrapper - and with it
the painting - to `document.body` (confirmed by the tools/verify harness: no
`.ui-dialog` inside the container, one in body). The containment promise only
holds at insertion time, and `root.empty()` in `render()` can no longer reach
an open dialog (ISSUES.md).

Decision: accept body-level painting as the library's model. ADR-0006's guarantee
is read as *insertion* into `parent_element`, not paint containment; the core
instead guarantees what the singleton model needs: exactly one `#dialog` at a
time, teardown reachable globally via `$("#dialog")`, and a
`.ui-widget-overlay` sweep on dialog replacement/close so hoisted orphans can
never leave a page-blocking overlay behind.

Alternatives:
- Fight the library with `appendTo`/containment CSS hacks to keep ADR-0006
  literally. Cons: jQuery UI re-hoists on its own terms; hacks couple us to
  internal widget behavior and break on upgrades - the very drift pattern ADR
  records exist to avoid.
- Replace jQuery UI with a hand-rolled or different dialog. Cons: larger
  dependency rework (already on the ROADMAP as an option to weigh, not decided).

Consequences: on third-party hosts that clip/transform their container, a
dialog escapes the container visually (centered on the window) - an accepted
limit alongside ADR-0027's confetti layering note. Teardown lines in
`dialogue_helper()` are load-bearing and must keep the overlay sweep. Dialog
positioning cannot rely on styles scoped to `parent_element`.

Evidence: harness check (`.ui-dialog` in body) and 5d (one dialog + one overlay
after replacement); src/app.js `dialogue_helper()`.

Related: ADR-0006 (part: paint level - its insertion guarantee stands);
ADR-0005 (one dialog per page); ADR-0027 (body-level confetti, same layering
reality).

## ADR-0009: Tooling is zero-dependency scripts under tools/

Date: 2026-11-28   Status: Draft   Category: Tooling

Context: ADR-0003 refused package.json/bundler/test-runner/CI because a toolchain
shrinks the set of places the app can live - yet the repo already ships
`tools/checksummer`, ISSUES.md called a copy/drift-check script "worth having",
and its "Needs browser verification" list is permanently unanswerable by
clicking around. The real constraint was never "no tooling", it was "no
dependencies".

Decision: tooling means plain scripts under `tools/` that install nothing:
bash/coreutils/python-stdlib only (checksummer, sync-variations, check-sri,
bump-version) plus `tools/verify/`, a static page that asserts app behaviour in
a real browser when a human opens it. No package.json, no npm-installed test
runner, linter or CI - that half of ADR-0003 stands; this record narrows its
"no test/lint tooling" wording to mean "no *dependency-bearing* tooling".

Alternatives:
- Dev-only Node (ESLint, Playwright). Pros: real automation, static checks that
  could have caught the sloppy-mode `key=value` class of accident. Cons: Node is
  not installed on the dev machine, an npm dependency tree appears next to a
  project whose whole embedding story is "copy two files", and ADR-0003's
  portability argument applies to contributors too.
- Keep zero scripts beyond checksummer. Pros: nothing to maintain. Cons: the
  repo's own documents show the failures this buys: variations copies drifting
  ahead of src/, stale SRI notes, app_version disagreeing with the branch.

Consequences: scripts must stay portable and dependency-free (shellcheck-clean
bash), and verification is still not automatic - the verify page needs a human
browser. Each script is first-class: it gets an AGENTS.md Layout entry and must
be tested by whoever changes it. Undoing this record means deleting tools/, not
just not using them.

Related: Supersedes: ADR-0003 (part: the "no tooling" wording - the ban is on
dependencies, not on scripts).

Evidence: AGENTS.md "No npm/build/CI; tools/ holds zero-dependency scripts
only"; ADR-0003 Consequences, ADR-0007 Consequences; tools/.

## ADR-0010: Customization through positional constructor arguments

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Withdrawn   Category: API

Withdrawn 2026-11-28 by human decision: the constructor argument shape is
subject to change (an options-object migration is plausible); the record is
kept for history and context, not as a binding rule. The signature below is
still what the code uses as of this writing.

Context: A per-site board should not require forking `app.js`. An earlier shape
wrote `key=value` arguments, which is not JavaScript at all - it only ran because
sloppy mode let it, and it silently broke (fixed in 3.0.0).

Decision: one positional signature, all args optional with defaults:
`BingoApp(input_points, parent_element, layout, debug, seed, win_callback,
disclaimer_content, force_disclaimer, reap_after_days)`. Hosts pass what they
need and/or bring their own `index.html`/`Menu`.

Alternatives:
- Options object (`{ points, layout, seed }`). Pros: self-documenting, order
  free, easy to extend, tolerant of skipped args. Cons (as decided *then*): a
  breaking change for every existing integration; the argument list was short
  enough that documentation closed most of the readability gap.
- Per-site subclass. Pros: methods overridable, not just values. Cons: invites
  forking the core, which is exactly what the project is trying to avoid.

Consequences (historical): new hooks were appended at the end; `key=value`
arguments never reappeared; integrators still need README or AGENTS to read a
call site. Whatever replaces this shape needs a new record.

Evidence: src/app.js constructor signature,
variations/regeringsbildningsbingo.se/index.html:105-118, README.md:17-35.

## ADR-0011: Deterministic seeded shuffle makes a seed mean a board

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Behaviour

Context: Sharing and reloading boards by URL (ADR-0019) only works if a seed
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
src/app.js generate_board(), generate_seed().

## ADR-0012: Win is a full row or column; layout clamped to 4-7

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Behaviour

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
  above 7 the longest prompts fall off the bottom of `fit_text()`'s floor.

Consequences: `check_cols()` transposes the cell array and reuses `check_rows()`,
so that stride logic implicitly assumes exactly `layout * layout` cells - ragged
boards therefore produce false wins; ADR-0022 seals that path. Adding diagonals
is a small pure change, but it is a rule change and should supersede this
record.

Evidence: AGENTS.md "Win = full row OR column only, no diagonals";
check_rows()/check_cols() in src/app.js, src/style.css:16-30.

## ADR-0013: Point list must be able to fill the board; oversized layouts shrink

Date: 2026-11-28   Status: Draft   Category: Behaviour

Context: `generate_board()` sliced `points.slice(0, layout * layout)` with no
guard, so a custom point list shorter than the board made `render()` throw on
`undefined.text`, and the resulting ragged array made `check_rows()` report a
win from a single checked cell. The builtin list (56) hides this; only
integrators hit it.

Decision: generation-time guards only (saved boards untouched, ADR-0018/0022):
fewer points than `LAYOUT_MIN * LAYOUT_MIN` renders a Swedish error notice
instead of a board; otherwise the layout is silently shrunk to
`floor(sqrt(points.length))` with a log line.

Alternatives:
- Refuse any layout the list cannot fill, show a notice. Pros: no surprise
  board size. Cons: hosts asking for 7 on a 49-point list get an error over
  something shrink fixes silently (ISSUES option A).
- Only fix `check_rows()` to require full chunks. Pros: one-line. Cons: treats
  the symptom; the board still renders blanks/crashes (ISSUES option B).

Consequences: integrators' `layout` is a request, an upper bound - the board
can come back smaller when the list is short, and a seed's board depends on
the generating list's length (it always did, ADR-0011). Any custom list needs
>= 16 prompts or the user sees a notice, which is the clearer failure. The
ragged-board false-win class is sealed (together with ADR-0022).

Related: see also ADR-0012 (layout range), ADR-0022 (stored-data validation).

Evidence: AGENTS.md "Board = layout*layout cells"; src/app.js constructor
generation guards.

## ADR-0014: Pointer-only interaction with plain divs

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Behaviour

Context: The app is used on PC, tablet and phone, in a meeting, by people who
are half-paying attention. No keyboard operation was ever asked for.

Decision: cells are plain `<div>`s with click handlers; toggling is click/tap
only. No `<button>`, no focus model, no keyboard or ARIA contract.

Alternatives:
- `<button>` cells plus keyboard/focus handling. Pros: keyboard and assistive
  technology users get real access, standard semantics. Cons: restyling default
  button behaviour, and a commitment to an accessibility contract the project
  has not been asked to meet.
- Canvas-rendered grid. Pros: cheaper to redraw, no per-cell DOM. Cons: loses
  per-cell HTML text styling and the text-fitting that `fit_text()` does.

Consequences: keyboard-only users and some assistive technology are excluded by
decision, which is a cost and not an oversight. If accessibility becomes a
requirement, supersede this record first; the change lands in the cell
rendering and toggle handler in src/app.js and src/style.css.

Evidence: AGENTS.md "Interaction is pointer-only ... Cells are plain divs";
src/app.js toggle_square(), render().

## ADR-0015: User-facing strings are Swedish

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Behaviour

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

Evidence: AGENTS.md "Comments and identifiers in English; user-facing strings/
dialogs stay Swedish"; src/app.js builtin strings, dialog content.

## ADR-0027: Win confetti is a page-wide layer behind the board, with no config surface

Date: 2026-11-28   Status: Proposed   Category: Behaviour

Context: The win celebration (`#rain` canvas) appended to `document.body` with
`z-index: -1` was meant to be an easy-to-adopt celebration while keeping the
board readable and the menu clickable. In practice it painted under the opaque
`body` background (mostly invisible), and it was never stopped or removed -
animating forever after the win, surviving unchecks and reloads (ISSUES.md).

Decision: keep the celebration page-wide and *behind* the board - that is the
intent the `-1` was reaching for - and fix it to actually work:
- canvas at `z-index: 0` with `pointer-events: none` (never intercepts input),
  while `.bingo-embed-wrapper` is `position: relative; z-index: 1`
  (style.css), layering: page background < confetti < board.
- it is torn down (`ConfettiGenerator.clear()` + canvas removal) when the
  winning state ends, and replays when the state is re-entered.
- there is deliberately **no** confetti configuration surface. Integrators who
  want a different celebration (placement, style, none at all) supply their own
  `win_callback` instead - the core's default stays a zero-knob one-liner to
  adopt.

Alternatives:
- Scope the canvas inside `parent_element`. Cons: a smaller celebration and
  containment edge cases (transform/filter ancestors anchor `position: fixed`)
  for a feature whose point is a page-wide moment; the dialog containment intent
  (ADR-0006) does not need to extend to a decorative one-shot overlay.
- Paint above the board. Cons: hides the board it is celebrating and requires
  dismissal interaction the core deliberately avoids.

Consequences: visual layering is now a contract between the canvas z-index and
the wrapper's z-index in style.css - both sides must move together. A
third-party host with an opaque `body` background can still hide the default
celebration; that is accepted under the same reasoning as ADR-0006's accepted
paint limits (ADR-0028), and such hosts opt out via `win_callback`.

Evidence: src/app.js `#start_confetti()`/`#stop_confetti()`/`evaluate_state()`;
src/style.css `.bingo-embed-wrapper`; harness checks 4b-4e.

Related: ADR-0012 (win definition); ADR-0028 (accepted body-level paint limits);
see also ADR-0029 (`won` mirrors the winning state, so replays are on purpose).

## ADR-0016: Forced disclaimer once per browser, shared across boards

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Persistence

Context: The board's humour needs framing, but nagging a user on every board (or
every reload) makes people bounce. Boards are per-seed and shareable, so a
per-board flag would re-trigger for each link a person opens.

Decision: an acknowledgement flag under `meeting-bingo:disclaimer`
(browser-wide, not per seed). When unset and `force_disclaimer` is on, the
disclaimer is shown and the flag written. Legacy un-prefixed `disclaimer` keys
are migrated.

Alternatives:
- Per-board acknowledgement. Pros: each board gets its own framing. Cons: a
  person clicking through shared links sees the speech over and over.
- Session-only flag. Pros: framing always fresh. Cons: nagging on every reload.

Consequences: clearing app storage (or the Kakor dialog's delete link) brings
the disclaimer back, which is documented in the dialog itself. Custom
`disclaimer_content` changes the text but not the once-per-browser model.
Whether the flag means "displayed" or "acknowledged" is an open question in
ISSUES.md; when localStorage is blocked it reshows every load (ADR-0021).

Evidence: AGENTS.md "The forced disclaimer is once per browser ... shared across
all boards"; src/app.js `DISCLAIMER_KEY` handling, view_disclaimer().

## ADR-0017: Saved boards store literal prompt text

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Persistence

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

Evidence: AGENTS.md "Saved boards store the full literal prompt text on
purpose"; src/app.js board data shape, get_local_board()/set_local_board().

## ADR-0018: A saved board's layout wins over the constructor argument

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Persistence

Context: `layout` is passed by the integrator, but a saved 4x4 board may be
loaded by page code that asks for 5x5. Whichever wins, someone's expectation is
off by one row.

Decision: layout only shapes a *newly generated* board. After a load, the stored
layout is authoritative (`this.layout = this.board.layout`).

Alternatives:
- Constructor layout wins. Pros: predictable page shape. Cons: a saved 4x4 board
  reloaded on a 5x5 page is silently reshaped/truncated, contradicting
  ADR-0017's promise that saved boards are what they are.
- Refuse the mismatch and regenerate. Pros: no ambiguity. Cons: destroys the
  user's progress whenever the page changes its layout argument.

Consequences: `layout` is a generation-time parameter (clamped 4-7) and never a
view-time transform. ADR-0022 put the real limit on this promise: a stored
layout "wins" only within the sanctioned range and shape - out-of-range stored
boards are discarded, not honoured. Changing layout means generating a new
board.

Evidence: AGENTS.md "A saved board's layout wins over the constructor arg" (as
qualified by ADR-0022); src/app.js constructor read-back.

## ADR-0019: localStorage board keyed by seed, mirrored to `?board=<hex>`

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Persistence

Context: Meeting pages get reloaded, phones get tab-crashed, and people want to
send a link to the board they are playing. There is no server to hold state
(ADR-0003).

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
- IndexedDB. Pros: capacity, structured records. Cons: async API and plumbing
  for a few kB of JSON.

Consequences: boards survive reload and are shareable by link, but only inside
one browser on one origin. Host pages must tolerate us owning the `board` query
parameter. Reset means dropping the query (or clearing the keys). The open
push-vs-replaceState question was closed after the record was written, see
ADR-0020; corruption handling was closed by ADR-0022.

Related: Superseded by: ADR-0020 (part: history mechanism), ADR-0022 (part:
corruption handling).

Evidence: AGENTS.md "State / persistence"; src/app.js board_storage_key(),
get/set_seed_from_url, set_local_board().

## ADR-0020: URL board mirror uses replaceState; Back leaves the page

Date: 2026-11-28   Status: Draft   Category: Persistence

Context: ADR-0019 left "pushState or replaceState" open. The constructor
mirrored the seed with `pushState`, so every page load added a history entry
while no `popstate` handler existed: Back/Forward walked through no-op states
instead of leaving the page (ISSUES.md).

Decision: the mirror uses `history.replaceState` (the `board` query param and
its sharing behaviour, ADR-0019, unchanged). Back returns to where the visitor
came from. Closes the open question in ADR-0019's Consequences.

Alternatives:
- Keep pushState and add a popstate handler to make "Back through my boards"
  a feature. Pros: real navigation between visited seeds. Cons: the
  one-app-per-page model (ADR-0005) would have to regenerate/restore whole
  boards on navigation, fights host pages that own their own history, and
  nobody asked for it.
- Do not mirror through history API at all (rely on reload reading the URL).
  Cons: then in-page seed changes (generate new board) would desync URL and
  storage.

Consequences: history pollution is gone; there is deliberately no
back-to-the-previous-board workflow, and host pages can rely on us never
leaving extra history entries. Undoing this re-enables the Back dead-zone.

Related: Supersedes: ADR-0019 (part: history mechanism).

Evidence: AGENTS.md "?board=<hex> URL mirroring is intentional ... rewrites via
replaceState, never pushState"; src/app.js set_seed_to_url.

## ADR-0021: App degrades to non-persistent mode when localStorage is blocked

Date: 2026-11-28   Status: Draft   Category: Persistence

Context: Private-mode browsers and storage-blocking extensions make
`localStorage.setItem` throw, so the original code crashed (or silently
misbehaved) at construction for a nontrivial slice of visitors. Storage is the
app's only state layer (ADR-0019), but the board itself needs nothing
persistent to be playable once.

Decision: probe localStorage at construction (`storage_ok`). When false: skip
every storage touch (load, save, reap, disclaimer flag, Kakor clear-link),
render the board with a Swedish warning notice that progress will not survive a
reload, and if `force_disclaimer` is on show the disclaimer on every load (the
read-flag cannot persist). `storage_ok` is public state integrators may read.

Alternatives:
- Refuse to run, show an error notice. Pros: fully honest, no lost-progress
  surprise. Cons: punishes visitors who just want to play once; the board is
  perfectly usable ephemerally.
- Run silently without persistence. Pros: fewer strings. Cons: progress vanishes
  on reload with no explanation, which reads as a bug.

Consequences: ADR-0019's promises (persistence, share-and-restore) only hold
where storage is available; on blocked browsers the URL mirror still exists but
a reload regenerates the board instead of restoring it. The storage-probe key is
self-cleaning and harmlessly reaped if cleanup fails.

Related: Supersedes: ADR-0003 (part: storage availability was assumed; blocked
storage now degrades instead of crashing).

Evidence: AGENTS.md "When localStorage is blocked, the app runs on purpose";
src/app.js #probe_storage()/storage_ok guards; src/style.css
.bingo-notice-warning.

## ADR-0022: Stored board data is strictly validated; invalid boards regenerate

Date: 2026-11-28   Status: Draft   Category: Persistence

Context: AGENTS claimed "saved board data is validated on load", but the check
only verified `Array.isArray(board)` and `Number.isInteger(layout)`. A
hand-edited or corrupt entry (`layout: 100`, a board shorter than its layout)
then made `render()` hang on 10 000 cells or `check_rows()` stride logic report
a win from a single checked cell (ISSUES.md).

Decision: `#is_valid_board_data()` requires an in-range integer layout
(LAYOUT_MIN..LAYOUT_MAX, ADR-0012's 4-7), `board.length === layout * layout`,
and every cell to be `{text: string, checked: boolean}`. Anything else is
logged and discarded; a fresh board is generated for that seed.

Alternatives:
- Clamp/repair the stored layout, pad/truncate the cell list. Pros: honours
  "a saved board's layout wins" even for out-of-range entries. Cons: more
  states to reason about, and silently rewriting the shape (and hence the
  content) of someone's saved board contradicts ADR-0017's promise that stored
  boards are what they are.
- Also validate `won`/`last_modified`/`board_id` here. Cons: reaping already
  handles bad timestamps (ADR-0023/0024); more checks for no reachable failure.

Consequences: "a saved board's layout wins" (ADR-0018) now means *within the
sanctioned range and shape*; hand-edited out-of-range boards are unsupported and
regenerate instead of being repaired. Ragged/poisoned boards can no longer reach
render or the win check - the false-win-from-ragged-boards class dies with the
malformed-data path. Stored data that any app version wrote always passes, so
no migration is needed.

Related: Supersedes: ADR-0019 (part: corruption handling - stored data is
validated, unvalidated data is never trusted).

Evidence: AGENTS.md "Stored data must be in range and well-shaped to win;
out-of-range/corrupt stored boards are discarded and regenerated, never
repaired"; src/app.js #is_valid_board_data().

## ADR-0023: Age-based reaping of stored boards

Date: 2026-11-28 (backfilled; decision predates the record)   Status: Draft   Category: Persistence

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
- Tell the user and let them clean up. Pros: explicit consent. Cons: nobody
  reads a settings dialog.

Consequences: a link shared months later may regenerate instead of restoring -
Draft. "Missing timestamp means reap" is mildly destructive for pre-reaper data
and must be understood before changing either rule. `reap_after_days = 0` is
Draft by validation and wipes stored boards at load.

Related: Superseded by: ADR-0024 (part: timestamp-less-but-valid entries are
stamped and kept, not removed).

Evidence: AGENTS.md "Boards carry a `last_modified` timestamp ... reaps all
`meeting-bingo:<seed>` keys older than reap_after_days"; src/app.js
#reap_boards().

## ADR-0024: Timestamp-less stored boards get stamped, not reaped

Date: 2026-11-28   Status: Proposed   Category: Persistence

Context: ADR-0023 reaps entries whose `last_modified` is missing or unparseable.
That clause silently destroys playable boards: data predating the reaper, or
migrated from legacy un-prefixed keys, carries no timestamp through no fault of
its own, and a returning visitor loses their board on first sight of the new
rule.

Decision: in the reap pass, an entry that parses to strictly valid board data
(ADR-0022's `#is_valid_board_data`) but has no integer `last_modified` is
stamped with the current time and written back; it ages from then on and reaps
normally at the next expiry. Entries that fail to parse or fail validation are
removed outright, never repaired.

Alternatives:
- Status quo (missing timestamp means reap, per ADR-0023). Cons: valid boards
  vanish purely for predating the timestamp feature, inconsistent with
  ADR-0022, which regenerates data only when it is genuinely unusable.
- Stamp at load time instead. Cons: reap runs before load and would still kill
  the board on the very visit it protects; unvisited-but-valid entries would
  never be stamped.
- Stamp invalid entries too. Cons: keeps garbage for another `reap_after_days`
  and contradicts the discard-don't-repair stance (ADR-0022).

Consequences: pre-reaper and migrated boards survive one extra reap cycle from
the first startup that sees them; worst-case storage growth is one extra cycle
of stale entries. The user-visible rule stays simple: a valid board is never
silently deleted - it either persists or expires. Since the reap pass uses the
same validity check, an out-of-range stored board is now removed at reap (it
would have regenerated on load anyway).

Evidence: AGENTS.md "State / persistence"; src/app.js #reap_boards(),
#is_valid_board_data().

Related: Supersedes: ADR-0023 (part: missing/unparseable timestamp handling).

## ADR-0025: Kakor clear-link is a convenience, not a safe reset

Date: 2026-11-28   Status: Proposed   Category: Persistence

Context: The Kakor dialog offers a link that removes all `meeting-bingo:*`
storage keys. It does not touch the in-memory board, so continuing to play
after clicking simply re-saves it (ISSUES.md asked whether this is a bug).

Decision: the link is a convenience affordance for visitors who are
"principiellt emot" having their data stored at all - the dialog frames it as
"click here *and close the tab*". Using the page after the cleanup, and thereby
re-saving the board, is the visitor's responsibility; the core does not add
destructive in-page reset behaviour (regenerate, rerender, strip the query) for
this dialog.

Alternatives:
- Real reset (clear + regenerate + rerender + strip `?board=`). Cons: a new
  destructive path in a plain-text dialog; safe use needs a confirm step, which
  is more machinery than an informational convenience deserves.
- Rewording to remove the promise. Cons: the promise was already conditional on
  closing the tab; the current text plus this record states the contract.

Consequences: no confirm dialogs, no destructive core behaviour tied to the
Kakor dialog, and the known quirk (click a square after clearing -> board
survives in storage again) is documented intent, not a bug to fix.

Evidence: src/app.js cookies().

Related: see also ADR-0016 (disclaimer flag, also cleared by the link),
ADR-0019 (what the keys are).

## ADR-0029: Stored `won` mirrors the current winning state

Date: 2026-11-28   Status: Proposed   Category: Persistence

Context: `board.won` was write-once, "has ever won" state: it stayed `true`
forever in storage, so reloading a finished board replayed the confetti but
silently skipped `win_callback()`/the win dialog, and `evaluate_state()` cleared
it in memory without saving (ISSUES.md). Neither "once per board ever" nor
"celebrate forever" was coherent once the celebration gained real teardown.

Decision: `won` is state, not history. It is saved `true` when a win is handled
and saved `false` when the board leaves the winning state; the constructor
resets it in memory after loading, so a saved board that *is* currently winning
celebrates (confetti + `win_callback`) again on every load, and a board that
stopped winning can win anew. A win detected during the celebration delay is
re-verified before firing.

Alternatives:
- Keep fire-once-per-board: pros - no repeat celebration on reload; cons - the
  "once" memory lives in storage while its counterpart (celebration state) does
  not, producing the confetti-without-dialog asymmetry; needs extra bookkeeping
  to reset correctly.

Consequences: reloading a finished board replays the win dialog and confetti
until the user unchecks a square - accepted as the state model's cost; hosts
that want one-shot behavior filter inside their own `win_callback`. Stored shape
is unchanged (`won` kept, same field, so no migration).

Evidence: src/app.js constructor reset, `evaluate_state()`, `#handle_winning()`;
harness checks 5b/5c.

Related: ADR-0012 (win definition), ADR-0027 (celebration lifecycle),
ADR-0019 (board storage).

## ADR-0030: Disclaimer flag marks acknowledgement, not display

Date: 2026-11-28   Status: Proposed   Category: Persistence

Context: `DISCLAIMER_FORCE_READ` implies the visitor must read/acknowledge the
humour disclaimer once per browser, but the `meeting-bingo:disclaimer` flag was
written the instant the dialog was *shown*: reload without clicking OK and the
disclaimer was gone forever (ISSUES.md).

Decision: the flag is written from a `close` callback passed through
`dialogue_helper()` - OK, X, or teardown-replacement all count as
acknowledgement; simply being shown does not. A visitor who closes the tab
mid-dialog sees it on the next load. Non-persistent mode (ADR-0021) is
unchanged: no storage, reshown every load while forced.

Alternatives:
- Keep flag-on-display ("force seen once"): pros - zero clicks needed; cons -
  the value of `force_disclaimer` is mostly a joke-framing guarantee, and one
  accidental reload erases it; the name promises acknowledgement.
- Acknowledge only on the OK button (not X/teardown): pros - strictest; cons -
  X-closing traps the visitor in a disclaimer loop, hostile for a humor app.

Consequences: `disclaimer()` and `dialogue_helper()` gained an optional
`close_callback` (third positional arg, default null) - part of the embedding
surface now; Kakor's clear-link still resets the flag (ADR-0016 unchanged).

Evidence: src/app.js `#view_disclaimer_if_necessary()`, `disclaimer()`,
`dialogue_helper()`; harness check 14.

Related: ADR-0016 (once per browser, shared; also flag reset), ADR-0006 and
ADR-0028 (dialog machinery), ADR-0021 (no-storage path).

## ADR-0031: Seeds are lowercased at the boundary; regex requires non-empty hex

Date: 2026-11-28   Status: Proposed   Category: Behaviour

Context: `?board=AB12` links failed `validate_seed()`, so a shared link
silently produced a *new* board while rewriting the URL, and the `*` quantifier
accepted the empty string rescued only by a separate check (ISSUES.md).

Decision: normalize at the public boundary: the constructor lowercases whatever
seed it picks up (URL, caller, generated) before validating, then validates
with `/^[\da-f]+$/`; invalid seeds regenerate as before. Storage keys therefore
always see lowercase seeds, and `set_seed_to_url()` rewrites uppercase links to
their canonical lowercase form.

Alternatives:
- Accept uppercase in the regex instead of normalizing. Cons: `AB12` and `ab12`
  become distinct storage keys for the same board - two histories for one seed.
- Also fix leading-zero collisions (`0a` vs `a` mapping to one PRNG seed).
  Cons: needs a seed->PRNG input change that breaks every existing board's
  mapping; disproportionate for a hand-typed edge, so it is left as a known
  quirk.

Consequences: no migration - uppercase links used to regenerate anyway, so
nothing uppercase ever reached storage. Generated seeds were already lowercase.
Board identity is now canonical per seed value, not per link casing.

Evidence: src/app.js constructor normalization, `validate_seed()`; harness
check 15.

Related: ADR-0011 (seeded shuffle), ADR-0019 (key + URL mirror).
