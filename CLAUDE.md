# Working on Reading Week

- `site/` is what ships. Never edit it by hand when the change belongs in source: change `game-source/src/` and rebuild (`cd game-source && npm install && npm run build`, Node 22.13+), then replace `site/game/` contents with `game-source/dist/`. Same for the store via `store-source/build.py` → `site/store/`.
- Keep `site/game/isle.land` byte-identical unless the terrain is deliberately rebuilt. Keep licence/credit files (`type/`, `vendor/`, `audio/CREDITS.txt`, `site/store/text/`).
- Keep `site/.nojekyll`.
- Bump the build number and changelog line in `GAME.md` when shipping a new game build.
- Test locally before pushing: `python3 -m http.server 8000 --bind 127.0.0.1 --directory site`, then load `/game/` (cold start and reload) and `/store/`.
- Deploy = push to `main`. The Pages workflow publishes `site/` to `gh-pages`. Don't push to `gh-pages` directly except to repair it.
- The `*.sha256` manifests describe the original import (commit `c3e450f`), not the current tree.
- When a change is done and shipped, the only user-facing message is a 1–2 sentence description of the change plus the live game link (https://alexqmcdonnell.github.io/reading-week/game/). No other user-facing messages except critical blocking decisions or actions needed.
