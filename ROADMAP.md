# Roadmap

## Persistence
- Idle reaper: prune saved boards not updated in ~30 days. Requires
  created/updated timestamps in board data when it's built. localStorage is
  cheap; occasional manual cache clearing remains acceptable in the meantime.

## Dependencies
- Evaluate larger moves: dropping Bootstrap for the standalone page, or jQuery
  UI alternatives.
