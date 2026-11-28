# Issues

Known and suspected problems from the 3.2.1 code review. Several are now
**RESOLVED** (marked per entry, fixed on the 3.2.1 branch); the rest are open,
most blocked on a design decision. Per AGENTS.md: settle the intended
behaviour first, then fix - and weigh the listed options' pros/cons.

Line numbers refer to `src/` at the tip of the `3.2.1` branch. The gitignored
`variations/*/app.js` and `variations/*/style.css` are kept in sync with `src/`
by `tools/sync-variations` (see "Process / tooling" at the bottom) - `src/` is
still the only reference.

## Crash and broken-hook class

### `force_disclaimer` cannot be turned off - src/app.js:86
`this.force_disclaimer = force_disclaimer || this.DISCLAIMER_FORCE_READ` turns
any falsy argument (including an explicit `false`) into `true`. The documented
integration hook is therefore dead: no host can opt out of the disclaimer.

Design question: is "the disclaimer is unavoidable" the intent, or should hosts
be able to disable it? (Related to the "forced disclaimer is once per browser,
shared across all boards" entry in AGENTS.md, which is about *frequency*, not
about whether it can be disabled at all.)

Options: `force_disclaimer ?? this.DISCLAIMER_FORCE_READ` (or an explicit
`typeof force_disclaimer === 'boolean'` check).
- Pros: hook works as documented, one-line change, no storage/board migration.
- Cons: gives hosts a way to strip the humour framing, which may itself be the
  point of the forced disclaimer.

### Stored board validation is too shallow vs how the layout is trusted - src/app.js:224, 112
**RESOLVED (ADR-0022):** `#is_valid_board_data()` now requires an in-range
integer layout, `board.length === layout * layout` and `{text, checked}` cells;
anything else logs and regenerates. Chosen over clamp/repair per ADR-0022.

Original finding: `get_local_board()` only checked `Array.isArray(data.board)` and
`Number.isInteger(data.layout)`. It does not check the AGENTS-sanctioned layout
range (4-7), that `board.length === layout * layout`, or the cell shape
(`{text, checked}`). The constructor then does `this.layout = this.board.layout`
(src/app.js:112), and `render()` loops `layout * layout` cells
(src/app.js:270-288), so a hand-edited or corrupt entry (`layout: 100` -> 10 000
cells; `layout: 0`/`-1`; a `board` shorter than the layout) hangs, renders an
empty board, or throws. AGENTS.md states saved board data is validated on load,
so this is also a non-conformity.

Options:
- Strict validation, reject and regenerate (pros: simple, matches the existing
  malformed-data path, hard to get wrong; cons: an out-of-range stored board is
  silently recreated, which contradicts "a saved board's layout wins").
- Clamp/repair the stored layout and truncate/pad the cell list (pros: honours
  "stored layout wins"; cons: more states to reason about, silently rewrites the
  user's board shape).

### Point list shorter than the board: TypeError, and false wins - src/app.js:377, 282, 187
**RESOLVED (ADR-0013):** generation-time guards - too few points for the
smallest board shows an error notice instead of a board; oversized layouts
shrink to `floor(sqrt(points.length))`. Combined with ADR-0022, ragged boards
can no longer reach render or the win check.

Original finding: `generate_board()` sliced `points.slice(0, this.layout * this.layout)` with no
guard. With fewer points than cells, `render()` reads `square.text` of
`undefined` and throws. Related: `check_rows()` (src/app.js:187-193) strides by
`this.board.layout` over whatever array it gets, so a ragged board yields short
trailing chunks and `[].every`-style logic reports a win from a *single* checked
cell (verified in simulation: 26 cells, layout 5, last cell checked -> win).

Only reachable through custom point lists: the builtin list has 56 prompts
(enough for 7x7 = 49) and the bundled variation has 37 (safe at 5x5, would break
if its layout were raised).

Options:
- Guard at construction: refuse a layout the point list cannot fill, or shrink
  the layout to `floor(sqrt(points.length))`, and/or show a notice instead of a
  board. (pros: never crashes, boards are always complete; cons: overrides the
  integrator's chosen layout and changes which prompts a given seed yields.)
- Fix `check_rows()` to require `chunk.length === layout`. (pros: cheap, removes
  the false win on already-saved ragged boards; cons: treats the symptom, the
  short board still renders badly.)

## Behaviour that needs an intent decision

Deciding one of these means appending an `Accepted` record to ADR.md (with the
alternatives weighed there) and updating the matching AGENTS.md design-intent
bullet if the conclusion is a "do not break" one. Until then the question lives
only here.

### Win celebration: placement, stacking, lifecycle - src/app.js:154-172
The `#rain` canvas is appended to `document.body` (a global append, against the
"dialogs and UI live inside `parent_element`, do not interfere with the host
page" intent) and styled `z-index: -1`. Bootstrap 5 paints an opaque `body`
background and the board cells are opaque white, so the confetti is plausibly
painted *behind* the page and mostly invisible - see "Needs browser
verification". It is also never stopped or removed: the canvas keeps animating
after the win (and after unchecking the winning square), and reloads re-add it
because `won` persists in storage.

Design questions: should the celebration be scoped to `parent_element`, painted
above the board, and torn down when the winning state ends (or on reset)?
Options: canvas inside `wrapper` with a normal z-index and removal in
`render()`/`evaluate_state()` (pros: contained, no runaway animation, plays well
with third-party hosts; cons: confetti is visually smaller/behind cells, needs a
browser check to look right).

### Dialog wrappers are hoisted to body by jQuery UI 1.14 (confirmed 2026-11-28 by tools/verify harness)
`dialogue_helper()` appends `#dialog` to `parent_element` (ADR-0006), but
`diag.dialog()` re-parents the widget wrapper *and content* to `document.body`
as of the pinned jQuery UI 1.14.1 (harness: 0 `.ui-dialog` inside the
container, 1 in body). So the containment promise only holds at insertion
time: on host pages that clip/transform their container, dialog *painting*
escapes it (our own pages looked fine because jQuery UI centers on the window
anyway). `$("#dialog")` teardown still works (global lookup), and hoisted
dialogs/overlays simply live on `body` across app re-renders - `root.empty()`
no longer touches them (probe: modal + overlay survive a full `render()`).
Design question: accept body-level rendering (amend ADR-0006's claim to "we
insert inside parent_element; the library paints at body level"), or fight
the library.
- Accept: pros - one doc change plus a small teardown line, matches the
  library's actual model; cons - the guest model was softer than advertised.
- Fight: pros - keeps ADR-0006 literally; cons - CSS/containment hacks against
  a library that does not want to be contained.

### "Delete my data" link does not delete - src/app.js:456-461
The Kakor dialog's link removes the `meeting-bingo:*` keys but leaves the
in-memory board and the rendered board intact, so the next click on any square
re-saves the board; there is no re-render and no feedback. The dialog text
promises "click this and close the tab", i.e. it may be intentional.

Design question: real reset (regenerate + re-render + strip the query), or keep
the close-the-tab contract and make the dialog honest about it?
- Real reset: pros - does what it says; cons - destroys progress with one misclick
  in a text-only dialog, needs a confirm step to be safe.
- Clarify wording only: pros - one string change, no new destructive path;
  cons - still a half-measure that a subsequent click undoes.

### History entries per page load - src/app.js:401-408
**RESOLVED (ADR-0020):** the mirror now uses `replaceState`; Back leaves the
page. Chosen over pushState+popstate per ADR-0020 (nav links' `href="#"` hash
churn is still open).

Original finding: `set_seed_to_url()` uses `pushState`, so the constructor's mirror push adds a
history entry on every load; there is no `popstate` handler, so Back/Forward step
through no-op states instead of leaving the page (and nav links use `href="#"`,
adding hash churn).

Design question: is Back-through-board-URLs a feature? If not, `replaceState` is
the smaller, more predictable behaviour (pros: no history pollution, Back leaves
the page; cons: loses any "back to the previous board" workflow - which the
single-seed-per-page model does not really support today anyway).

### Seed validation and URL sharing - src/app.js:410-413, 415-417
- `validate_seed()` uses `/^[\da-f]*$/`, which rejects uppercase hex: a shared
  `?board=AB12` link silently produces a brand new board (and rewrites the URL).
- The `*` quantifier accepts the empty string, rescued only by the separate
  `this.seed !== ''` check; `+` would express it directly.
- `Math.random().toString(16).split(".")[1]` can be short, and leading zeros make
  different seeds map to the same PRNG seed (`parseInt("0a", 16) ===
  parseInt("a", 16)`), so distinct URLs can yield identical boards.

Options: lowercase the seed on input and use `+`. Pros: fewer silent surprises,
no storage migration needed. Cons: uppercase links shared before the fix were
already regenerated - nothing to migrate, but the change is cosmetic enough that
it can be mistaken for a no-op.

### `won` flag bookkeeping - src/app.js:112-118, 142-148, 173-177
`board.won` stays `true` in storage once a board has won, so reloading a finished
board replays the confetti but skips `win_callback()`/the win dialog.
`evaluate_state()` sets `won = false` in memory only, without saving.

Design question: is "win dialog once per board" intended? If yes, document it in
AGENTS.md; if no, clear `won` when the state stops being winning and save it.

### Disclaimer flag is set on display, not on acknowledgement - src/app.js:135-139
`DISCLAIMER_FORCE_READ = true` implies the user must acknowledge, but the flag is
written immediately when the dialog is shown: reload without clicking OK and the
disclaimer never returns.

Design question: "force seen once" (current) or "force acknowledged"?
- Acknowledge on OK: pros - matches the name, guarantees the user dismissed it;
  cons - needs an OK-handler hook through `dialogue_helper`, and a user who
  closes the tab mid-dialog sees it again every time.

## Conformity with AGENTS.md

### Magic numbers in the core
**RESOLVED:** the layout clamp uses `LAYOUT_MIN`/`LAYOUT_MAX`; the win delay,
`fit_text` ceiling/step and `board_info` height divisor are now class fields
(`WIN_DELAY_MS`, `FIT_TEXT_MAX_FONT_SIZE`, `FIT_TEXT_FONT_STEP`,
`BOARD_INFO_HEIGHT_DIVISOR`).

Original finding: the no-magic-numbers rule asks for named class fields. Still inline:
`4`/`7` in the layout clamp (src/app.js:84 - the untracked variation copy
already introduces `LAYOUT_MIN`/`LAYOUT_MAX`), the `500` win delay
(src/app.js:178), `fit_text`'s `22` ceiling and `0.5` step (src/app.js:318-338;
`minFontSize` is named but the others are not), and `window.innerHeight / 2`
(src/app.js:472). Pros: conforms, one place to tune. Cons: touches lines the
untracked copy also touches, so expect merge noise.

### Swedish strings / accessibility - src/index.html:37, variations/regeringsbildningsbingo.se/index.html:37
`<span class="sr-only">Toggle navigation</span>` is English on a `lang="sv"` page
(AGENTS: keep user-facing strings in Swedish), and Bootstrap 5 renamed
`sr-only` to `visually-hidden`, so the navbar toggler currently has no accessible
name at all. Low-risk fix.

### Menu dialog duplication - variations/regeringsbildningsbingo.se/menu.js:42-66
`src/menu.js` was deliberately converted to delegate to
`app.dialogue_helper()` (commit `f4aa0ee`), but the variation's `Menu` carries a
near-copy of it (including the fixed `id="dialog"` singleton assumption) and
silently swallows destroy errors instead of logging in debug mode.

Design question: is the variation meant to demo "bring your own dialogs", or is
this drift? Delegation keeps it thin and consistent; duplication keeps the demo
self-contained but invites divergence.

### Housekeeping
- `app_version = '3.2.0'` (src/app.js:76) on the `3.2.1` branch: shown in the Om
  dialog title and every console log line. Use `tools/bump-version <X.Y.Z>` at
  release time (it warns when branch and version disagree).
- README.md:51 still says "Bootstrap 3" while both pages load Bootstrap 5.3.9.
  README is declared non-authoritative, and the "Bootstrap 3's font stack"
  comment in src/style.css:10 is intentional; only the README line is stale.
- `POINT_LIST_DEFAULT` and `DISCLAIMER_CONTENT_ELEMENTS_DEFAULT` are instance
  class fields, so a 56-entry array plus five jQuery elements are rebuilt per
  instance (harmless with the singleton-per-page model, noting it only because
  it looks like a bug).
- Missing semicolons after some class fields (src/app.js:61-71) - style only.

## Performance and text fitting

`toggle_square()` does a full `render()` every click (src/app.js:343-352), which
rebuilds all cells, re-runs `fit_text()` (up to ~31 passes, each with synchronous
`offsetHeight`/`clientHeight` reads over every cell) and reconnects a
`ResizeObserver`. At 7x7 on a low-end tablet this can visibly stutter.

`fit_text()` (src/app.js:314-341) also measures an inline `<span>` (browser
dependent) and compares against `clientHeight`/`clientWidth`, which include the
cell's `4px 6px` padding, so text can sit inside the padding and the fit check is
approximate.

Options: re-fit only on wrapper resize (already the case) and toggle classes
instead of re-rendering; cache the fitted size per (wrapper width, layout); or
leave as is (pros: simple, produces correct final sizes; cons: click jank,
occasional near-miss fitting).

## Needs browser verification

`tools/verify/index.html` now automates much of this (ADR-0009): run
`python3 -m http.server` in the repo root and open `/tools/verify/`. Results
below recorded 2026-11-28 on the 3.2.1 branch (headless Chrome 158).

1. Recorded structure: `#rain` is `z-index: -1`, `position: fixed`; body
   background `rgb(255, 255, 255)` and highlighted cells opaque `rgb(0, 128,
   0)` - the "confetti painted behind an opaque page" hypothesis holds
   structurally; final visibility is pending the open win-celebration decision.
   (src/app.js:154-161)
2. RESOLVED: dialogs open, stay modal and tear down correctly with jQuery
   4.1.0 + jQuery UI 1.14.1 as pinned (harness PASS) - but UI 1.14 hoists the
   dialog wrapper to `body`, see the newly confirmed entry above.
3. Half recorded: `fit_text` leaves 0 overflowing cells at 5x5 (settles at
   18.5px); the ResizeObserver feedback loop stays an eyeball check (resize
   the window in the harness). (src/app.js:302-309)
4. Measured, but headless virtual time froze `performance.now` (~0.0 ms/click
   at 7x7 is not trustworthy); the low-end tablet judgment stays manual via
   the harness's own list.

## Process / tooling

**RESOLVED:** the untracked WIP that had accumulated in the ignored
`variations/*/app.js` + `style.css` copies (LAYOUT_MIN/MAX, storage probe,
strict board-data validation, too-few-points notice + layout shrinking,
notice rendering, replaceState, cookies guard) was ported into `src/` on the
3.2.1 branch (ADRs 0019-0022) and the copies refreshed. `tools/sync-variations`
now refreshes the copies from `src/` (copy mode) or reports drift (`--check`,
exit 1) - run it before releases; if copies ever lead src again, port into
`src/` first.
