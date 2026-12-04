# Web game in Phaser 4 with Claude Code embedded in the page

The game is a browser page built on Phaser 4, with the player's real
`claude` CLI running in an embedded terminal (xterm.js over node-pty) beside
the arena, all served by one local Node server on 127.0.0.1. The player
talks to Claude Code with `/voice`, which they trust for their accent, and
never leaves the one window. The web was chosen over Godot because the
three things on screen besides the fight are web-native: a real terminal,
the statement's LaTeX (KaTeX), and events from Claude (WebSocket). Phaser
also ships official agent skills, so Claude builds it reliably.

## Considered Options

- Godot 4: stronger native engine, but godot-xterm is tested mainly on
  Linux, there is no LaTeX rendering, and agent tooling is community MCP
  only.
- Claude Code mod pane: everything in the terminal, but character graphics
  only.
- Three tiled windows (Chrome, Terminal, game): no embedding risk, but the
  player asked for one window.

## Consequences

The server exposes a shell, so it binds to loopback only. Push-to-talk
`/voice` through xterm.js key-repeat is unverified; fallbacks are
`/voice tap` or rebinding `voice:pushToTalk`.
