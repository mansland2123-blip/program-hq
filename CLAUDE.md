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

## RTG HQ (separate app)
- `rtg/` is its own app for Road to Glory careers, with its own version, settings folder and `rtg-update.json`. It started as a copy of `app/`, and changes to one do not reach the other
- `rtg/rtg.js` is the player side. It only reads saves
- `rtg/rtgphone.js` coach texts, the schools list and the numbers read from `LGPL`: `LPLV` coach trust (max 1000), `LPRP` skill points, `LMTR` legend score (all confirmed on screen by the user). `LTRP` is recorded in state but not identified
- High school saves: the player's team has `CGID` 24, week is `SGNM`, opponents come from `HSTM`/`HSPG`, and `RCPR` rows for his `PGID` hold the real schools and points (`PTCM` is his commitment). No high school coach exists in the save, so that name is made up
- High school results: `HSPG.HSPW` is -1 until played, then `HSAS`/`HSHS` hold the scores. Which one is the player's school is unconfirmed, so `HSCORE` in `rtg/engine.js` is null and results stay hidden. Set it to `side` or `mine` once a known result is seen
- High school players are minors: football, school, family and recruiting talk only
- Transfer portal, not built yet: it opens only in the offseason, never mid-season. A test swap (player, `LGPL`, `DEID`, `STTM`, `TMCO`) loaded, played and saved in the game. An offseason RTG save is needed first
- Release: `APP=rtg node tool/release.mjs "..."`. New exe: `cd tool && APP=rtg node pack.mjs win32`

## Rules
- This repository is public. Never commit saves, `starter.gz`, keys or personal details.
- Only `app/portal.js` may change a save: portal week only, backup first, checks before and after. Everything else only reads.
- Results come from the save. Never ask the user to type in results.
- Anything invented (personalities, trust, priorities) is labelled as Program HQ's own.
