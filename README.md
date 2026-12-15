# Reading Week · Autumn Term

A browser game (WebGL 2) plus an independent Steam-style store preview page.

**Play:** https://alexqmcdonnell.github.io/reading-week/
**Store page:** https://alexqmcdonnell.github.io/reading-week/store/

Imported from `Reading-Week-Full-Project.zip` (game build 7, 14 Dec 2026). The commit tagged `import-build-7` is that zip exactly; from there on, this repo is the source of truth.

## Layout

| Path | What it is |
|---|---|
| `site/` | The deployed static site. `site/game/` is the game, `site/store/` the store page, `site/index.html` redirects to the game. |
| `game-source/` | Game source (`src/`) and esbuild bundler. `npm install && npm run build` → `dist/`, then copy into `site/game/`. |
| `store-source/` | Store page templates, copy and inventory generator. `pip install -r requirements.txt && python3 build.py` → `dist/`, then copy into `site/store/`. |
| `GAME.md`, `STORE.md` | Original build and hosting notes from the export. |
| `verify.py`, `*.sha256` | Checksums of the original import. After edits they will report changed files; that's expected. |

## Deploying

Pushing to `main` with changes under `site/` runs `.github/workflows/pages.yml`, which republishes `site/` as the `gh-pages` branch. GitHub Pages serves that branch. The URL stays the same, so browser saves (stored per origin) carry across updates.

One-time setting: **Settings → Pages → Build and deployment → Deploy from a branch → `gh-pages` / `(root)`**.
