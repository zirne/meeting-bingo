# Roadmap

## Persistence
- Idle reaper: prune saved boards not updated in ~30 days. Requires
  created/updated timestamps in board data when it's built. localStorage is
  cheap; occasional manual cache clearing remains acceptable in the meantime.

## Dependencies (bump in a later version, regenerate SRI with tools/checksummer)
- jQuery 3.6.0 -> 3.7.1; jQuery UI 1.13.2 -> 1.14.1; Bootstrap 3.3.7 -> 3.4.1
  (last 3.x release, EOL). Also evaluate larger moves: dropping Bootstrap for
  the standalone page, or jQuery UI alternatives.
