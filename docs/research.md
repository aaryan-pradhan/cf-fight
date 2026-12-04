# cf-fight research

Research done before the design session. Each Codeforces problem is an
opponent; real reasoning steps deal damage; hints drain the player's HP; an
Accepted verdict is the finisher. Claims marked (unverified) were not checked
against a primary source.

## 1. Psychology of gamified learning

- Expected rewards tied to doing a task lower intrinsic motivation
  (Deci, Koestner & Ryan 1999: d = -0.28 to -0.40). Specific positive
  feedback raises it (+0.33).
- Points raise how much people do, not how well (Mekler et al. 2017).
- Badges and leaderboards lowered motivation and exam scores in a class
  study (Hanus & Fox 2015).
- Game fiction and challenge matched to skill are the elements that work
  (Sailer & Homner 2020 meta-analysis).
- The novelty effect fades after about 4 weeks.
- Broken streaks hurt; weekly goals with reserve days help. Duolingo's
  Streak Wager raised day-7 retention by 14% in an A/B test.
  https://blog.duolingo.com/how-duolingo-streak-builds-habit
- Goal-gradient effect: effort rises as the goal gets close.
- Unrestricted AI help: +48% in practice, -17% on unaided exams
  (Bastani et al. 2025). Hints must cost something.
- Step-level feedback beats answer-only feedback: effect size 0.76 vs 0.31
  against no tutoring (VanLehn 2011). https://eric.ed.gov/?id=EJ946764
  This is the evidence for "steps deal damage".

Decision taken: every hook is allowed, but every reward fires only on real
progress (a checked reasoning step or a real AC), never on time spent or
problems opened.

## 2. Prior art

Nothing found does "problem = opponent, steps = damage, hints = HP".

- bash-rpg: a terminal RPG where typing a correct Bash command deals
  damage. Closest mechanic. https://github.com/MatPomGit/bash-rpg
- TLE Discord bot (`;gitgud`), Lockout-Bot, FlowerBot: assign a Codeforces
  problem and check AC through `user.status`. No game around it.
  https://github.com/cheran-senthil/TLE
- Codewars: unlocking a kata's solutions forfeits its honor and rank.
  Precedent for help costing reward.
  https://docs.codewars.com/concepts/kata/solutions/
- Habitica: real tasks damage the boss; missed dailies drain HP; death
  costs a level, gold and gear. Called "more stressful than motivating".
  Lesson: soft death. https://habitica.fandom.com/wiki/Death
- Typing of the Dead, Epistory: an outside skill is the weapon; feedback on
  every keystroke, not only the kill.
- Gidget: a personable robot that takes the blame; players finished
  significantly more levels (n = 116).
  https://faculty.washington.edu/ajko/papers/Lee2011Gidget.pdf
- Zachtronics, Opus Magnum: each solution shown on histograms of cost,
  cycles and area against everyone, so nobody feels last.
  https://www.pcgamer.com/perfectly-solving-opus-magnums-puzzles-is-impossible-but-thats-ok
- CodinGame Clash of Code: short PvP sprints; complaints that Shortest mode
  favours Python and Reverse mode is guesswork.
  https://forum.codingame.com/t/clash-of-code-bugs-improvement/833
- Ruby Warrior: terminal ASCII tower; "epic mode" replays your script.
  https://github.com/ryanb/ruby-warrior
- CS50 Duck: hint-only AI; 94% found it helpful (survey only); still leaks
  code up to a quarter of the time.
- Hack 'n' Slash: warning case, "ends up feeling like homework" (PC Gamer
  60). https://www.pcgamer.com/review/hack-n-slash-review/
- JediCode (arXiv 2311.10244): a 4-page system description, no users, no
  evaluation, no numbers. Not evidence of anything.
- Serious programming games are rarely evaluated: engagement measured in
  11 of 49 (Miljanovic & Bradbury).

Risk: if an AI judges free-form reasoning, players learn to farm it. A hit
needs evidence: the step follows from the statement and earlier steps, or
Claude checks it on a small case.

## 3. Codeforces access

- API is read-only. `user.status` needs no auth; limit 1 call per 2 s,
  over it returns "Call limit exceeded". https://codeforces.com/apiHelp
- No submit API. xalanq/cf-tool archived 2024 and hangs on Cloudflare;
  `oj login` fails on Codeforces. cph-submit fills the form inside a
  logged-in browser tab (Cloudflare behaviour unverified).
- Problem pages return a Cloudflare 403 to scripts.
- AI rule (blog 133941): applies only inside contests; free for practice.
  https://codeforces.com/blog/entry/133941
- Decision taken: Claude drops the final code; the player pastes and
  submits it. Practice only, never during a contest.

## 4. Stack options (open)

The game can be any kind of game. What is fixed: Claude Code drives it
(judges steps, gives hints, writes the code), and the player stays in one
cohesive experience without juggling apps. Options found:

- Browser game, Phaser 4 (stable April 2026): scenes, tweens, particles,
  audio, camera shake and flash built in. A small local server bridges it
  to the Claude Code session, as deck-studio already does (local server,
  one tab reloaded in place, an `.inbox` file watched by Claude). Kaplay
  suits jams; PixiJS only renders.
  https://phaser.io/news/2026/04/phaser-vs-kaplay-vs-excalibur-2d-web-game-framework
- Desktop app: Tauri (as Mr. Mak Workspace does: agent chat beside a
  rendered view), or Godot (web export bundles are large; calling a local
  server adds friction).
- Claude Code mod: a pane beside the chat inside the terminal.
  `$.ui.open` plus a `ui.render` hook; `Raster` is a grid of character
  cells (24-bit colour, up to 512x256) repainted with `$.ui.blit` at about
  60 fps; `$.audio.play` through `afplay`; `$.tool.register` for a `strike`
  tool; `$.command.register` for `/fight`. Character graphics only. Needs
  a one-time "Turn on the mods" approval or `claude --plugin-dir <repo>`.
- Status line: about 1 fps, one line, no animation.

## 5. Look and feel

- Game feel: hit-stop 80-150 ms, flash, shake, particles, slow-motion on
  the kill, a lasting mark (Nijman, "The Art of Screenshake"; Jonasson &
  Purho, "Juice it or lose it"; Swink, "Game Feel").
  https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects
- Low-cost styles that read as polished: one grid, one font, a small
  palette, motion used sparingly.
  - Silhouette fighters (Shadow Fight): few assets, strong read.
  - Cogmind: polished ASCII; particles stay on the grid.
    https://www.moddb.com/news/ascii-particle-effects
  - Zachtronics: 2-3 colours plus one accent; UI that belongs to the world.
- Assets: Kenney.nl (CC0 art and audio), itch.io and OpenGameArt (check
  each licence), jsfxr.

## 6. AI game-dev tools (from Stefan 3D's video)

The video names Claude Code, Tripo and Hunyuan3D (3D models), Nano Banana
Pro and GPT image (images), fal.ai and Higgsfield (model aggregators),
Blender MCP, Unity CLI, Unreal Engine 5.9 (Unreal MCP, an Assistant panel
hosting Claude Code), NVIDIA Kimodo (text to motion, needs about 17 GB
VRAM) and OpenCode. Which apply depends on the stack chosen: 2D sprites and
images fit a browser game; 3D tools fit only a 3D game.

- Tripo: text or image to 3D mesh; paid API, free tier non-commercial.
  https://www.tripo3d.ai
- fal.ai: pay-per-call aggregator with HTTP API and MCP (images, audio,
  3D). https://fal.ai
- Blender MCP (GPL-3.0): https://github.com/ahujasid/blender-mcp
- Mr. Mak Workspace (MIT): a Tauri desktop app with agent chats beside HTML
  reports; ships skills including `game-audio-workflow`,
  `fal-ai-generation`, `img2threejs`.
  https://github.com/witnesstodark/mr-mak-workspace
- Workflow advice kept: prototype the riskiest mechanic first; make it fun
  before adding art; the human owns the ideas; review every stage; remove
  ambiguity from design docs, because an agent picks one reading at random.

Sound and effects, any stack:

- jsfxr / sfxr.me (MIT; `sfxr-to-wav` CLI from the `sfxr.js` npm package)
  for retro effects owned outright. `sox` (brew) to trim, pitch or
  synthesise. Kenney audio packs (CC0). ElevenLabs Sound Effects has an
  MCP; the free tier needs attribution. Stable Audio Open Small runs
  locally.
- Character-art extras, if a text style is chosen: `chafa` converts images
  to coloured symbols; `figlet` / `toilet` for banners;
  TerminalTextEffects for explode and decrypt effects.

## 7. Layout: embedding the terminal, linking windows

- Prior art for an agent CLI inside a UI:
  - Mr. Mak Workspace runs the real CLI in a pty: `node-pty` plus
    `@xterm/xterm` over a websocket. Voice is its own Whisper dictation,
    not Claude's `/voice`.
  - siteboon/claudecodeui (about 15k stars) rebuilds the chat on the Agent
    SDK and adds a `node-pty` shell tab.
  - ttyd (12.7k stars, brew 1.7.7) serves any command as a terminal web
    page.
- `/voice` records through a native module from the mic of the machine
  running `claude`, so it should work in a local ttyd page (unverified). A
  held key is detected from key-repeat events, which browsers send
  (unverified).
  https://code.claude.com/docs/en/voice-dictation
- ttyd: `ttyd -i lo0 -p 7681 -W -O -c user:pass claude`. Anyone who
  reaches the port gets a shell running as the user, so bind to loopback
  and set credentials.
- Codeforces cannot be framed: `x-frame-options: SAMEORIGIN`, plus a
  Cloudflare challenge. It must be its own tab or window.
- One command can open and tile Chrome, Terminal and the game with
  `osascript` (`set bounds of front window`), with nothing to install.

## 8. Engine and forkable fighting games

- Phaser 4.2.1 (MIT, 41k stars) ships 28 official agent skills:
  `npx -y skills add phaserjs/phaser --agent claude-code`. KaTeX renders
  statements (CF's `$$$` becomes `$`). Hit-stop via `time.timeScale` and
  `anims.globalTimeScale`.
- Godot 4: community MCP servers only (Coding-Solo/godot-mcp); godot-xterm
  is tested mainly on Linux; no LaTeX.
- Terminal: `@xterm/xterm` 6 with fit and webgl addons, `node-pty` 1.1.0,
  one Node server that also takes `POST /event` from Claude. References:
  vultuk/claude-code-web, zbc0315/cc-web. Bind to 127.0.0.1.
- No clean fork exists:
  - chriscourses/fighting-game: vanilla JS canvas, about 13 KB, driven by
    plain `attack()` / `takeHit()` calls; no code licence, so rewrite the
    pattern instead of forking.
  - AndreaJens/rakugaki-rumble: Godot 4.2, MIT code, art all rights
    reserved. https://dermondhase.itch.io/rakugaki-rumble
  - Fxll3n/FightEngine: Godot 4.5 hitbox plugin, MIT, demo depth.
  - Castagne (Godot 3), Sakuga-Engine (C#), Ikemen GO, OpenBOR: too heavy or
    hard to drive by events.
- Art: LuizMelo Martial Hero 1 and 2, CC0 (idle, run, jump, two attacks,
  take hit, death; no block). Oak Woods background forbids redistribution,
  so not in a public repo.

## 9. Voice and mobs

- `/voice` persists across sessions: `{"voice": {"enabled": true}}` in user
  settings, so `claude` starts with voice on. Hold mode (default) records
  while Space is held, detected from key-repeat; `/voice tap` toggles.
  Keybinding `voice:pushToTalk`, context Chat. No hook fires on recording
  start or stop; a submitted dictation is a normal prompt.
  https://code.claude.com/docs/en/voice-dictation
- The page sees the Space key before xterm.js forwards it, so the game can
  start a swing on keydown.
- Free CC0 LuizMelo mobs: Martial Hero 2, Fantasy Warrior, Hero Knight,
  Medieval Warrior Pack (a buyer reports missing animations; check).
  Dark Knight and Ghost Warrior are CC0 but $8. None has block or taunt.
- More free mobs that may live in a public repo:
  - LuizMelo, CC0 ("Credits are not required"): Martial Hero 3, Evil
    Wizard 1/2/3, Medieval King 1/2, Huntress 1, Monsters Creatures Fantasy
    (skeleton, goblin, mushroom, flying eye), Medieval Warrior Pack 2/3,
    Hero Knight 2, Wizard Pack. Huntress 2 is 30x30, too small.
  - chierit Elementals, free tier, CC-BY 4.0 (credit "chierit"): Fire
    Knight, Wind Hashashin, Metal Bladekeeper, Ground Monk, Water Priestess,
    Leaf Ranger, Crystal Mauler. Include a `defend` animation.
  - Not redistributable: aamatniekss Fantasy Knight, clembod Bringer of
    Death, LuizMelo Knight Pack; xzany packs are a grey area.
  - nastanliev (Goblins, Skeletons, Ninja, Samurai; free): edits of
    LuizMelo's Monsters Creatures Fantasy and Martial Hero. No licence on
    the pages; CC0 is claimed only in the uploader's comments, and a
    commenter disputes it.
- Credit both LuizMelo and chierit in the repo, though only chierit's
  CC-BY requires it.
