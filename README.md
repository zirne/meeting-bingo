# meeting-bingo
This is a bingo board app in Javascript and CSS. It's pretty simple and you could argue that every function being public is messy, but it's solid and it works. The core is deliberately easy to customize: pass constructor arguments and/or bring your own page and menu, rather than forking the app.

Live demo can be found at [avgaalla.nu](https://avgaalla.nu)

# Running locally
Open [src/index.html](./src/index.html) in a modern browser, or serve it from a real origin (recommended - `file://` breaks the app's replaceState/localStorage origin semantics):

    python3 -m http.server -d src

No build step and no backend; all dependencies load from CDN.

# Deployment
Deploy by placing the files from [src/](./src) into a directory served by a web server.

# Integration (third-party sites)
Copy `app.js` and `style.css` from [src/](./src) next to your page, load them, and load jQuery and jQuery UI from CDN (see [src/index.html](./src/index.html) for the exact tags, versions and SRI integrity hashes - if you change a CDN dependency, regenerate its hash with `tools/checksummer <url>` or the browser will block it).

Initiate the app from your own script:

```js
$(document).ready(function () {
    app = new BingoApp(input_points, parent_element, layout, debug, seed, win_callback, disclaimer_content, force_disclaimer, reap_after_days);
});
```

All arguments are positional and optional (defaults in parentheses):

- `input_points`: array of strings for the squares (builtin list, see [app.js](./src/app.js))
- `parent_element`: jQuery-compatible selector, e.g. `"#div-id"`, `".container-class"` or `"body"` (`"#bingo-container"`)
- `layout`: board size, cells and prompts per row/column, clamped to 4-7 (`5`)
- `debug`: `true` enables verbose console logging (`false`)
- `seed`: hexadecimal integer controlling which squares end up on the board (generated randomly)
- `win_callback`: function called when the player gets bingo (builtin dialog)
- `disclaimer_content`: list/string/jQuery elements shown in the disclaimer dialog (builtin)
- `force_disclaimer`: show the disclaimer once on first visit (`true`)
- `reap_after_days`: boards untouched for this many days are deleted from local
  storage on startup; invalid values fall back to the default (`30`); pass a
  huge number to effectively never reap

A worked example of a customized site (own points, disclaimer, win callback and menu) lives in [variations/regeringsbildningsbingo.se](./variations/regeringsbildningsbingo.se).

# Features
Stores board data in local storage (keys namespaced as `meeting-bingo:<seed>`) so it can be "accidental reloading"-proof. Multiple boards can be stored at once, keyed by the board seed, which is also mirrored in the page URL as `?board=<hex>` (so boards can be shared/reloaded by link). Win requires a full row or column; diagonals don't count.

Completely rewritten to support integration in third-party sites if desired.

# Dependencies
jQuery (https://jquery.com/) - required

jQuery UI (https://jqueryui.com/) - required (dialogs)

confetti-js (https://www.npmjs.com/package/confetti-js) - optional, win celebration only

Bootstrap 5 (https://getbootstrap.com/) - only used by the standalone page layout, not required for integration

# Tooling
No build step. [tools/](./tools) holds dependency-free helper scripts:

- `tools/checksummer <url>` - print the SRI hash for a CDN url.
- `tools/check-sri` - re-download every pinned CDN url and verify its integrity hash.
- `tools/sync-variations` - refresh (or `--check`) the gitignored `app.js`/`style.css` copies in `variations/<site>/` from `src/`.
- `tools/bump-version <X.Y.Z>` - set `app_version` in `src/app.js`, warn on branch mismatch.
- `tools/verify/index.html` - manual browser checks against the core; serve the repo root (`python3 -m http.server`) and open `/tools/verify/`.

# Roadmap
Ideas and planned work are tracked in [ROADMAP.md](./ROADMAP.md).

# Bugs
Report bugs and other issues here on github.
