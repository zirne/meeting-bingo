# AGENTS.md

Basic bingo board app in vanilla JS + jQuery. The core is intentionally small;
the whole point is that a bingo core can be customized and embedded into any
site however the user prefers. No backend; all deps load from CDN. Hold this
"customizable + embeddable" intent when weighing changes.

## No build/test/lint tooling
No package.json, lockfile, bundler, test, lint, or CI. Do NOT run npm/build/test.
Run by opening src/index.html in a modern browser. Verify manually (no test suite).

## Source of truth = code, not README
README is outdated. Real entrypoint is src/index.html -> `new BingoApp()` + `new
Menu()`. BingoApp's constructor (src/app.js:70) is POSITIONAL and these args are
the customization hooks (points, element, layout, debug, seed, win_callback,
disclaimer content/force):

    BingoApp(input_points, parent_element, layout, debug, seed,
             win_callback, disclaimer_content, force_disclaimer)

Do NOT mimic `key=value` args in variations/*/index.html (e.g.
`parent_element=null, layout=5`) - not real JS, runs by sloppy-mode accident.

## Layout
- src/app.js  -> BingoApp core: gen, persistence, render, win, dialogs.
- src/menu.js -> Menu: navbar dialogs (thin wrapper over app + jQuery UI dialog).
- src/index.html -> standalone page + init with DEFAULT config.
- src/style.css -> grid via --grid-size custom prop (set by render()); CSS only.
- variations/<site>/ -> the integration example: its own index.html + Menu that
  pass custom points/disclaimer/win_callback to BingoApp. NOT self-contained:
  index.html references app.js + style.css that must be copied in from src/, and
  its <script src> (menu-regering.js) does not match the tracked file (menu.js).
- tools/checksummer -> prints sha256-... SRI for a CDN url.

## Integration model (the headliner)
Customize a board by NOT editing the core: pass constructor args (points, layout,
seed, win_callback, disclaimer) and/or supply your own Menu/index.html, as
variations/ demonstrates. Keep app.js/style.css reusable/embeddable rather than
forking them per site.

## CDN deps use SRI integrity hashes
If you change a CDN tag (or version) in any index.html, regenerate its integrity
attr or the browser blocks it:

    ./tools/checksummer <full-url>

## State / persistence
Board lives in localStorage keyed by a hex `seed`, mirrored to URL ?board=<hex>.
"Generate new board" strips the query via location.replace(pathname). Reset = drop
the query param (or clear localStorage).

## Conventions / gotchas
- ES2022 (class fields, #private). Modern browsers only; no transpile.
- Keep all user-facing strings/dialogs in Swedish.
- render_old(), #load_points_in_order(), and seed_to_int() are DEAD code (unused
  in 3.0.0); live render path is render().
- Board = layout*layout cells; layout clamped 4-7 (default 5). Win = full row OR
  column only, no diagonals (check_rows()/check_cols()).
- Dialog bug: OK handlers call $("#dialogue") but the element id is "dialog".
- Git: default branch master; active work on branch 3.0.0; history uses PRs.
