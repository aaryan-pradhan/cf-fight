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

## 4. Stack: a Claude Code mod

A mod runs inside the Claude Code terminal, so the game needs no second
app.

- Layout: `<mod>/.claude-plugin/plugin.json`, `hooks/hooks.json`
  (`{"modules":["./register.tsx"]}`), `hooks/register.tsx` exporting
  `register(on, options)`.
- Pane beside the chat: `$.ui.open({ id, title })` plus a `ui.render` hook.
  Components: `Box`, `Text`, `Progress`, `Raster`, `Markdown`.
- `Raster`: a grid of cells (character, 24-bit fg and bg), up to 512x256,
  repainted with `$.ui.blit` at about 60 fps via `$.clock.every`.
- Sound: `$.audio.play({ asset })` through `afplay`; `$.audio.speak`.
- `$.tool.register`: a `strike` tool Claude calls after judging a step.
- `$.command.register`: `/fight <topic>`.
- Needs a one-time "Turn on the mods" approval, or
  `claude --plugin-dir <repo>`.
- Status line alone: about 1 fps, no animation. Fallback only.
- Not installed: `rich`, `textual`, `blessed`, `tmux`.

## 5. Look and feel

- Game feel: hit-stop 80-150 ms, flash, shake, particles, slow-motion on
  the kill, a lasting mark (Nijman, "The Art of Screenshake"; Jonasson &
  Purho, "Juice it or lose it").
  https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog/451576/quick-breakdown-of-all-the-effects
- Cogmind: polished ASCII; particles stay on the grid; broken parts fly off
  as punctuation. https://www.moddb.com/news/ascii-particle-effects
- Zachtronics: one font, 2-3 colours plus one accent, little motion, UI
  that belongs to the world.
- Why cheap styles read as polished: one grid, one font, a small palette,
  motion used sparingly.
- Assets: Kenney.nl (CC0), jsfxr; macOS system sounds in
  `/System/Library/Sounds` (personal use only).

## 6. AI game-dev tools (from Stefan 3D's video)

The video names Claude Code, Tripo, Hunyuan3D, Nano Banana Pro, GPT image,
fal.ai, Higgsfield, Blender MCP, Unity CLI, Unreal Engine 5.9 (Unreal MCP,
an Assistant panel hosting Claude Code), NVIDIA Kimodo and OpenCode. The
3D and animation tools do not help a terminal ASCII game.

- Mr. Mak Workspace (MIT): a Tauri desktop app with agent chats beside HTML
  reports; ships skills including `game-audio-workflow` and
  `fal-ai-generation`. Worth reading for its audio skill.
  https://github.com/witnesstodark/mr-mak-workspace
- Workflow advice kept: prototype the riskiest mechanic first; make it fun
  before adding art; the human owns the ideas; review every stage; remove
  ambiguity from design docs, because an agent picks one reading at random.

Tools that fit this game:

- Enemy art: draw sprites by hand (Claude), or convert an image with
  `chafa --format symbols --colors full -s 40x20 img.png` (brew, LGPL).
  Hand-made sprites are often cleaner at small sizes.
- Sound: jsfxr / sfxr.me (MIT; `sfxr-to-wav` CLI from the `sfxr.js` npm
  package) for retro blips owned outright. `sox` (brew) to trim and pitch,
  or to synthesise: `sox -n hit.wav synth 0.08 square 220 fade 0 0.08 0.05`.
  Kenney audio packs (CC0) by hand. ElevenLabs Sound Effects has an MCP,
  but the free tier needs attribution. Stable Audio Open Small runs
  locally.
- Text effects: `figlet` / `toilet` (brew) for KO banners;
  TerminalTextEffects (MIT, pipx) for explode and decrypt effects.
- In code: shake by row offset, hit-flash by inverting colours for 1-2
  frames, hit-stop pauses, `afplay -v` in the background.
