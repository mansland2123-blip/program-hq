<p align="center"><img src="docs/banner.png" alt="Program HQ: the coaching career NCAA Football 14 never gave you" width="100%"></p>

<p align="center">
  <a href="https://github.com/mansland2123-blip/program-hq/releases/latest/download/ProgramHQ-Windows.zip"><img src="https://img.shields.io/badge/Download_for_Windows-d8bd6c?style=for-the-badge" alt="Download for Windows"></a>
  <a href="#get-started"><img src="https://img.shields.io/badge/Get_started-182027?style=for-the-badge" alt="Get started"></a>
  <a href="https://github.com/mansland2123-blip/program-hq/issues"><img src="https://img.shields.io/badge/Report_a_problem-182027?style=for-the-badge" alt="Report a problem"></a>
</p>

**You win by 32. You save the game. Your phone buzzes: the press is waiting.**

Program HQ sits next to RPCS3 while you play your NCAA Football 14 dynasty. It reads your save and builds the world around it: reporters who saw the box score, recruits who text you back, headlines about your quarterback, and a legacy that follows you from season to season.

You never type in a result. Play or sim, save, and it's all there.

## What you get

### A desk that knows what matters today
Your next opponent, who's waiting on you, where your offense ranks, and which recruits are within reach.

![Coach's desk](docs/desk.png)

### Press conferences about what actually happened
Up to four questions drawn from your real game. Your answers move the locker room, the fans, the media and your boss. Guarantee a win, and it comes back after the game either way.

![Press room](docs/press.png)

### Recruits you can talk to
See your whole board, who leads for each recruit and what your roster needs. Then text them. Some want playing time, some want to win, some have heard every pitch.

<table><tr>
<td width="50%"><img src="docs/recruiting.png" alt="Recruiting board"></td>
<td width="50%"><img src="docs/messages.png" alt="Texting a recruit"></td>
</tr></table>

### A transfer portal that changes your real dynasty
During portal week, right after the season, bring in any player in the country who fits an open roster spot, or send your own guys out. Apply it, load your dynasty, and they're on the roster in the game. Your save is backed up before every change.

![Transfer portal](docs/portal.png)

### Your team on the field, and theirs on film
Starters laid out in formation, a personality for every player, and a scouting report on whoever is next.

<table><tr>
<td width="50%"><img src="docs/lineup.png" alt="Starting offense"></td>
<td width="50%"><img src="docs/scouting.png" alt="Scouting report"></td>
</tr></table>

### Coaches you can follow for years
The coach who brought you in takes a bigger job. You find out, and you can keep up with him from then on. Follow anyone in the country and see where they end up. Text the coaches on your staff, and keep everyone you've worked with in your phone.

<table><tr>
<td width="50%"><img src="docs/coaches.png" alt="Coaches you follow"></td>
<td width="50%"><img src="docs/news.png" alt="National news"></td>
</tr></table>

### A first day on campus
Take a new job and everybody knows it. Meet the press, sit down with your staff, call the players and recruits you inherited. Last season stays with the last staff.

![First day on campus](docs/firstday.png)

### A timeline full of opinions
The superfan, the worried season ticket holder, the stats account, the retired coach and next week's rival all react to your season. Reply if you dare. Every account is made up; the games they argue about are yours.

![Social feed](docs/social.png)

### A program with a past
Award winners, All-Americans and record holders become Dynasty legends. History keeps every season, champion and school record, and tells you who's about to break one. Bookmark anything you want to come back to.

<table><tr>
<td width="50%"><img src="docs/legends.png" alt="Dynasty legends"></td>
<td width="50%"><img src="docs/history.png" alt="School record book"></td>
</tr></table>

**Also inside:** every score in order, box scores, polls, the Heisman race, conference standings, coaches on the hot seat, and a record of your climb. It works for head coaches and coordinators, in your team's colors.

## Playing Road to Glory?

**[RTG HQ](rtg/README.md)** is a separate app for your player's career: press conferences, coaches who text you, campus life and a transfer portal that really moves you.

## Get started

You need a Windows PC, RPCS3 and an NCAA Football 14 dynasty saved at least once.

1. **[Download Program HQ](https://github.com/mansland2123-blip/program-hq/releases/latest/download/ProgramHQ-Windows.zip)** and extract the whole zip somewhere permanent.
2. Open **Program HQ.exe**. Windows may warn you because the app isn't signed. Choose **More info**, then **Run anyway**.
3. Enter your coach's name. That's it.

It looks for your saves by itself. If it can't find them, choose your `savedata` folder, usually `dev_hdd0\home\00000001\savedata` inside RPCS3.

Leave it open while you play and it picks up each new save. Press **F5** to refresh, or **Open save** to switch dynasties.

## Bring your own AI (optional)

Everything above works without AI. Connect a key in **Settings** and it writes fresh press questions, in-character texts, newspaper columns and scouting memos. You can also answer reporters in your own words.

Works with **Claude, OpenAI, Gemini, OpenRouter**, or a local server such as **Ollama** or **LM Studio**. The AI company bills your account directly.

## Good questions

**Will it mess up my save?**
The Transfer portal is the only part that changes a save, and only when you apply moves. It backs up your save first, checks the result, and lets you restore a backup from the portal's **Moves you made** tab. Everything else only reads, so texting a recruit won't change his interest in the game.

The portal is new and has been tested in the game on one Revamped dynasty. Try it on a copy of your dynasty first.

**How do I use the transfer portal?**
It opens for one week, the first week after the season. Save in the game and go back to the **main menu**, apply your moves in Program HQ, then load the dynasty. If you stay in the dynasty, the game's next save wipes out the moves. Transfers use up roster spots, so the game may cut some recruits if you go over.

**What's real and what's made up?**
Scores, stats, ratings, rankings and recruiting interest come from your save. Personalities, trust, what each recruit cares about and everything anyone says to you are made up. Coaches are characters in your game, not the real people.

**What leaves my PC?**
Your save file never does. If you connect an AI, your messages, coach name and facts about your dynasty go to the one you picked. Keys are encrypted on your PC. The app also checks this page for updates.

**How do updates work?**
The app finds new versions by itself and shows an **Update** button. If an update won't open, it goes back to the version you downloaded.

**Does it work with my setup?**
It was built with an NCAA Football 14 Revamped dynasty on RPCS3. It's early, so other mods and setups may have surprises. If something looks wrong, [open an issue](https://github.com/mansland2123-blip/program-hq/issues) with a screenshot.

## For tinkerers

It's an Electron app in plain JavaScript. The code is in [`app/`](app), the save reader is in [`app/engine.js`](app/engine.js), and the transfer code is in [`app/portal.js`](app/portal.js).

```
cd app && npm ci
cd ../tool && npm ci
PUBLIC=1 node pack.mjs win32
```

---

<sub>Program HQ is an unofficial fan project. It isn't affiliated with or endorsed by EA, the NCAA, any school or RPCS3, and it includes no game files. Fonts: Barlow, under the SIL Open Font License.</sub>
