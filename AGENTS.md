# AGENTS.md

Basic bingo board app in vanilla JS + jQuery. The core is intentionally small;
the whole point is that a bingo core can be customized and embedded into any
site however the user prefers. No backend; all deps load from CDN. Hold this
"customizable + embeddable" intent when weighing changes.

## No npm/build/CI; tools/ holds zero-dependency scripts only
No package.json, lockfile, bundler, npm test runner, npm linter, or CI. Do NOT
run npm/build/test. Exception (ADR-0009): dependency-free helper scripts under
tools/ (bash/coreutils/python stdlib only) and the manual verification page
under tools/verify/ - they install nothing. Run by opening src/index.html in a
modern browser, or `python3 -m http.server -d src` (a real origin; file://
breaks replaceState/localStorage semantics; serve the repo root instead of
-d src when using tools/verify/). Verify manually with
tools/verify/index.html - still no automated test suite.

## Source of truth = code, not README
README is outdated. Real entrypoint is src/index.html -> `new BingoApp()` + `new
Menu(app)`. BingoApp's constructor (src/app.js:73) is POSITIONAL and these args are
the customization hooks (points, element, layout, debug, seed, win_callback,
disclaimer content/force, reap age):

    BingoApp(input_points, parent_element, layout, debug, seed,
             win_callback, disclaimer_content, force_disclaimer, reap_after_days)

Args are POSITIONAL. Never write `key=value` style args (variations/ used to do
this and was fixed in 3.0.0) - it is not real JS, it only ran by sloppy-mode
accident.

## Scope: ADRs and rules govern the core, integrations are example code
The core is src/app.js + style.css plus the embedding contract (constructor
args, ?board= and localStorage semantics, CSS hooks). src/menu.js,
src/index.html and variations/<site>/ are example integrations: sample code
showing how to build UI atop the core. They run in production (the standalone
site and regeringsbildningsbingo.se), so they must work - keep them synced
(tools/sync-variations) and covered by tools/verify/ - but their internal shape
is not decision-frozen: refactor or rewrite them freely. ADRs, the Design
intent list and AGENTS rules bind the core and its embedding contract;
integration internals need no records unless a change touches that contract.

## Design intent (do not "fix" these)
Short list of guarded conclusions; the rationale, alternatives and costs behind
each are recorded in ADR.md.
- Exactly one BingoApp and one dialog per page (singleton). The fixed id="dialog"
  and the single-dialog teardown are intentional; do not design for multiple
  embedded instances.
- Dialogs open inside the app's own parent_element container, never a hardcoded
  global one. (Insertion, not paint: jQuery UI 1.14 hoists the dialog widget to
  body - accepted, ADR-0028. Keep the #dialog teardown + .ui-widget-overlay
  sweep in dialogue_helper, they are what the singleton model leans on.)
- Win confetti is a page-wide celebration BEHIND the board (canvas z-index 0 vs
  .bingo-embed-wrapper z-index 1 - they layer together), torn down when the
  winning state ends. No confetti config knobs on purpose: custom celebration =
  your own win_callback (ADR-0027).
- Stored `won` mirrors the current winning state, not "has ever won": a board
  that IS winning celebrates again on load (dialog + confetti); one-celebration
  filtering belongs in the integrator's win_callback (ADR-0029).
- Interaction is pointer-only (click/tap, PC+tablet+phone). Cells are plain divs;
  no <button>/keyboard model is required.
- Saved boards store the full literal prompt text on purpose. Changing
  input_points or POINT_LIST_DEFAULT must NOT alter already-generated boards;
  do not "optimize" storage to point indices.
- A saved board's layout wins over the constructor arg; layout only shapes a
  newly generated board. Stored data must be in range and well-shaped to win;
  out-of-range/corrupt stored boards are discarded and regenerated (ADR-0022),
  never repaired.
- The ?board=<hex> URL mirroring is intentional (survives reloads, shareable
  boards) and stays minimal: query only, never path or hash. It rewrites via
  replaceState, never pushState - Back must leave the page (ADR-0020).
- The forced disclaimer is once per browser (meeting-bingo:disclaimer), shared
  across all boards - intended.
- When localStorage is blocked, the app runs on purpose: non-persistent mode
  with a warning notice (disclaimer reshown each load if forced). Do not
  "fix" it back into a crash or into silent persistence loss.
- BingoApp never depends on Menu. Menu is an optional convenience layer used on
  standalone self-hosted sites (the variations pattern); the bingo core must
  stay usable and silent on third-party sites that have their own UI, without
  interfering with it.

## Proposing fixes
- Before proposing a fix, ask what the intended design/behaviour is. Do not
  assume a behaviour is wrong; if intent is unclear, ask first, then propose.
- When proposing a fix, include pros and cons of the option(s) you suggest.

## Layout
- src/app.js  -> BingoApp core: gen, persistence, render, win, dialogs.
- src/menu.js -> Menu: navbar dialogs (thin wrapper over app + jQuery UI dialog).
- src/index.html -> standalone page + init with DEFAULT config.
- src/style.css -> grid via --grid-size custom prop (set by render()); CSS only.
- variations/<site>/ -> the integration example: its own index.html + Menu that
  pass custom points/disclaimer/win_callback to BingoApp. NOT self-contained:
  index.html references app.js + style.css that must be copied in from src/.
  Those copies are gitignored on purpose (local test convenience, no stored
  duplicates) - refresh them from src/ when testing, and prefer changing src/.
- tools/checksummer -> prints sha256-... SRI for a CDN url.
- tools/sync-variations -> copies the gitignored variations/<site>/ app.js +
  style.css from src/ (--check mode reports drift and exits 1). src/ always
  wins; never port changes from the copies back by hand.
- tools/check-sri -> re-downloads every pinned CDN url in any index.html and
  verifies its integrity hash (exit 1 on mismatch; run after CDN changes).
- tools/bump-version -> sets app_version in src/app.js and warns when the
  branch name disagrees with the version.
- tools/verify/ -> manual in-browser verification harness (serve the repo root
  and open /tools/verify/); its CDN tags are covered by tools/check-sri.
- ADR.md -> architecture decision records: why a choice was made, what it bought
  and cost, which record supersedes it. AGENTS.md only carries the conclusions.

## Integration model (the headliner)
Customize a board by NOT editing the core: pass constructor args (points, layout,
seed, win_callback, disclaimer) and/or supply your own Menu/index.html, as
variations/ demonstrates. Keep app.js/style.css reusable/embeddable rather than
forking them per site.

## CDN deps use SRI integrity hashes
All CDN deps are pinned to explicit versions (never reference unversioned
upstream URLs, they can drift out from under the hash).
If you change a CDN tag (or version) in any index.html, regenerate its integrity
attr or the browser blocks it:

    ./tools/checksummer <full-url>

Verify all hashes with `./tools/check-sri` (re-downloads every pinned url,
exit 1 on drift).

## State / persistence
Board lives in localStorage under `meeting-bingo:<seed>` (saved board data is
strictly validated on load - in-range layout, layout*layout well-formed cells;
invalid data regenerates; legacy un-prefixed `<seed>`/`disclaimer` keys are
migrated), mirrored to URL ?board=<hex>.
Boards carry a `last_modified` timestamp (stamped on every save); on startup
BingoApp reaps all `meeting-bingo:<seed>` keys older than reap_after_days
(default 30). Valid boards without a timestamp are not reaped: they get stamped
with the current time and age out in a later cycle (ADR-0024); corrupt/unparseable
entries are removed outright.
"Generate new board" strips the query via location.replace(pathname). Reset = drop
the query param (or clear localStorage).

## Conventions / gotchas
- Respect .gitignore: ignored files exist locally for a reason (see variations
  copies above). Never force-add them, never assume a local copy matches its
  src/ source (refresh instead), and prefer fixing the tracked source over the
  ignored copies.
- ES2022 (class fields, #private). Modern browsers only; no transpile.
- No magic numbers - extract named constants (BingoApp class fields when the
  core uses them, e.g. MILLISECONDS_PER_DAY, REAP_AFTER_DAYS_DEFAULT).
- Comments explain the WHY, not the WHAT: algorithms/behaviours that aren't
  obvious at a glance (the seeded shuffle, text fitting), workarounds,
  invariants, and why code is shaped the way it is (history semantics,
  storage guards). Point at the ADR/ISSUES entry when one exists.
- Never narrate what self-evident code does (`// flip checked when pressed`)
  and never leave commented-out code. Update or delete a stale comment in the
  same commit that changes the code it describes.
- Comments and identifiers in English; user-facing strings/dialogs stay Swedish.
- Console output goes through the core's this.log()/this.debug() (debug is the
  flag-gated one) - no bare console.log outside log() itself.
- Guard/validate at the public boundary (constructor args, stored board data),
  then trust the values internally.
- Board = layout*layout cells; layout clamped 4-7 (default 5), and a generated
  layout shrinks to what the point list can fill (ADR-0013). Win = full row OR
  column only, no diagonals (check_rows()/check_cols()).
- Git: default branch master; NEVER commit directly to master/main - ask the
  user to create a branch first. Active work lives on a version branch (e.g.
  3.0.1) or a feature branch; history uses PRs.
- Git: split work into small commits, one change each; readable history beats
  big omnibus commits.
- Git: leave branches completely alone unless explicitly asked - never create,
  rename, delete or switch branches on your own initiative.
- Future work (not implemented): see ROADMAP.md; keep it updated instead of
  duplicating plans here. Known/suspected bugs and open design questions belong
  in ISSUES.md (ROADMAP = plans only); read ISSUES.md before re-reviewing the
  same ground. Decided choices belong in ADR.md.
- Architecture/behaviour choices: append a record to ADR.md (append-only -
  supersede an old record, never rewrite it) and keep the Design intent bullets
  here as the short "do not break" list. Changing a choice means a new ADR plus
  the matching bullet update. Agents open records as Proposed and NEVER set a
  status to Accepted - accepting a decision is a human call (ADR-0001).
- Git identity: use the repo's existing git user (`git config user.name/email`);
  never set/assume another identity. A placeholder config misattributed a batch
  of commits in 3.0.0 and had to be rewritten + force-pushed.
