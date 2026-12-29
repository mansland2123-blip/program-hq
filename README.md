<p align="center"><img src="docs/banner.jpg" alt="Program HQ: the coaching career NCAA Football 14 never gave you" width="100%"></p>

<p align="center">
  <a href="https://github.com/mansland2123-blip/program-hq/releases/latest/download/ProgramHQ-Windows.zip"><img src="https://img.shields.io/badge/Download_for_Windows-d8bd6c?style=for-the-badge" alt="Download for Windows"></a>
  <a href="#get-started"><img src="https://img.shields.io/badge/Get_started-182027?style=for-the-badge" alt="Get started"></a>
  <a href="https://github.com/mansland2123-blip/program-hq/issues"><img src="https://img.shields.io/badge/Report_a_problem-182027?style=for-the-badge" alt="Report a problem"></a>
</p>

**You win by 32. You save the game. Your phone buzzes: the press is waiting.**

Program HQ sits next to RPCS3 while you play your NCAA Football 14 dynasty. It reads your save and builds the world around it: reporters who saw the box score, recruits who text you back, headlines about your quarterback, and a legacy that follows you from season to season.

You never type in a result. Play or sim, save, and it's all there.

## What you get

### Your school, front and center
The whole app takes on your team's colors, with logos, jerseys and a big matchup screen for whoever is next.

![Today](docs/desk.jpg)

### Every player, broken down
Skill charts against the average at his position, how he could end up, the fight for his job, and his numbers next to the record holders in your dynasty's record book.

![Player page](docs/player.jpg)

<table><tr>
<td width="50%"><img src="docs/breakdown.jpg" alt="Skill breakdown"></td>
<td width="50%"><img src="docs/greats.jpg" alt="Against the all-time greats"></td>
</tr></table>

### Coaches against history
Put any coach next to Bear Bryant, Nick Saban or Knute Rockne. See who's on pace to pass them, and how long it would take you. Compare any two players or coaches, and map every team by how it scores and defends.

<table><tr>
<td width="50%"><img src="docs/legends-chart.jpg" alt="Head coaches against the legends"></td>
<td width="50%"><img src="docs/teammap.jpg" alt="Team map"></td>
</tr></table>

### Hire your own coordinators
In the offseason, a head coach picks the staff. Scout every coordinator in the country, call the ones you like, and win them over. Apply the hire and they're on your staff in the game.

![Hiring](docs/hiring.jpg)

### A transfer portal that changes your real dynasty
During portal week, text players at other schools, find out what they care about and earn a yes. Apply the move, load your dynasty, and they're on the roster. Your save is backed up before every change.

![Transfer portal](docs/portal.jpg)

### Recruits you can talk to
See your whole board, who leads for each recruit and how soon he'd play at every school after him. Then text him. After signing day, keep track of how each one was recruited and what he became.

<table><tr>
<td width="50%"><img src="docs/recruiting.jpg" alt="Recruiting board"></td>
<td width="50%"><img src="docs/recruit.jpg" alt="Recruit page"></td>
</tr></table>

![Texting a recruit](docs/messages.jpg)

### Press conferences about what actually happened
Up to four questions drawn from your real game. Your answers move the locker room, the fans, the media and your boss. Guarantee a win, and it comes back after the game either way.

![Press room](docs/press.jpg)

### A world that talks back
Fans, analysts and next week's rival all react to your season. Every account is made up; the games they argue about are yours.

![Social feed](docs/social.jpg)

### Players you never lose touch with
Award winners, All-Americans and record holders become legends. Look up anyone who played for you, see what he did and where he is now, and text him.

![Legends](docs/legends.jpg)

**Also inside:** a first day on campus when you take a new job, coaches you can follow for years, staff and old colleagues in your phone, scouting reports, box scores, polls, the Heisman race, and search for anyone in the country. It works for head coaches and coordinators.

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
Only two things change a save: the Transfer portal and Hiring, and only when you apply them. Your save is backed up first, the result is checked, and you can restore a backup from the portal's **Moves you made** tab. Everything else only reads, so texting a recruit won't change his interest in the game.

Both are new and have been tested in the game on one Revamped dynasty. Try them on a copy of your dynasty first.

**How do I use the transfer portal?**
It opens for one week, the first week after the season. Save in the game and go back to the **main menu**, apply your moves in Program HQ, then load the dynasty. If you stay in the dynasty, the game's next save wipes out the moves. Transfers use up roster spots, so the game may cut some recruits if you go over.

**How do I hire a coordinator?**
You need to be the head coach, in the offseason, after other schools have filled their jobs. Go to the **main menu**, apply the hire, then load the dynasty. If you take a coach from another school, your old coordinator goes there in his place.

**What's real and what's made up?**
Scores, stats, ratings, rankings and recruiting interest come from your save. The legends' coaching records come from the NCAA record book. Projections, personalities, trust, what each recruit cares about and everything anyone says to you are made up. Coaches are characters in your game, not the real people.

**What leaves my PC?**
Your save file never does. If you connect an AI, your messages, coach name and facts about your dynasty go to the one you picked. Keys are encrypted on your PC. The app also checks this page for updates and downloads team logos from ESPN the first time it needs them.

**How do updates work?**
The app finds new versions by itself and shows an **Update** button. If an update won't open, it goes back to the version you downloaded.

**Does it work with my setup?**
It was built with an NCAA Football 14 Revamped dynasty on RPCS3. It's early, so other mods and setups may have surprises. If something looks wrong, [open an issue](https://github.com/mansland2123-blip/program-hq/issues) with a screenshot.

## For tinkerers

It's an Electron app in plain JavaScript. The code is in [`app/`](app), the save reader is in [`app/engine.js`](app/engine.js), and the code that changes saves is in [`app/portal.js`](app/portal.js).

```
cd app && npm ci
cd ../tool && npm ci
PUBLIC=1 node pack.mjs win32
```

---

<sub>Program HQ is an unofficial fan project. It isn't affiliated with or endorsed by EA, the NCAA, any school or RPCS3, and it includes no game files. Team names and logos belong to their schools. Font: Archivo, under the SIL Open Font License.</sub>
