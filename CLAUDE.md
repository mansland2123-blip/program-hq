# Program HQ

Electron app. Installed copies check `update.json` on `main` at launch and every 30 minutes, so pushing that file ships to the user.

## Ship an update
1. Edit files in `app/`, raise `version` in `app/package.json`.
2. Test first. The app must open and call `HQ.ready()`, or installed copies roll back.
3. `node tool/release.mjs "What changed, in plain words"` rebuilds `update.json`.
4. Commit and push to `main`.

A new exe is only needed when `app/boot.js`, Electron or `node_modules` changes: those are not in `update.json`.

## Layout
- `app/boot.js` permanent launcher, picks the newest good copy and rolls back bad ones
- `app/main.js` windows, files, settings, keys. `app/updater.js` updates. `app/ai.js` AI providers
- `app/engine.js` reads the save (TDB database) and builds stories and questions
- `app/talk.js` conversations and AI prompts. `app/ui.js`, `style.css` screens
- `build.py` makes the optional `app/starter.gz` sample from `save/USR-DATA`. Public builds must not contain it: `PUBLIC=1 node pack.mjs win32`, then attach the zip to a GitHub release

## RTG HQ
The Road to Glory app is a separate project in `mansland2123-blip/rtg-hq`. Don't add Road to Glory work here.

## Rules
- This repository is public. Never commit saves, `starter.gz`, keys or personal details.
- Only `app/portal.js` may change a save (transfers and coordinator hires): offseason only, backup first, checks before and after. Everything else only reads.
- Results come from the save. Never ask the user to type in results.
- Anything invented (personalities, trust, priorities) is labelled as Program HQ's own.
