# Roadmap

## Persistence
- Idle reaper: prune saved boards not updated in ~30 days. Requires
  created/updated timestamps in board data when it's built. localStorage is
  cheap; occasional manual cache clearing remains acceptable in the meantime.

## Codebase cleanup
- De-fork Menu: parameterize/extend src/menu.js so variation menus only supply
  their own copy (about/win text, title) instead of copying the whole class.
- Remove implicit globals: pass `new Menu(app)` instead of reaching for
  window-global `app`; replace inline `onclick="menu.x()"` handlers with one
  delegated listener; avoid leaking an undeclared `points` global in
  variations.
- Scope the Kakor dialog's "clear data" action to `meeting-bingo:*` keys
  instead of `localStorage.clear()`, which would nuke the embedder's data.

## Dependencies (bump in a later version, regenerate SRI with tools/checksummer)
- jQuery 3.6.0 -> 3.7.1; jQuery UI 1.13.2 -> 1.14.1; Bootstrap 3.3.7 -> 3.4.1
  (last 3.x release, EOL). Also evaluate larger moves: dropping Bootstrap for
  the standalone page, or jQuery UI alternatives.

## Nice to have
- `<html lang="sv">` on the standalone page and variations; improves screen
  reader pronunciation, browser translate detection and search indexing. The
  wrapper-level lang set by render() does not cover the navbar or dialogs.
