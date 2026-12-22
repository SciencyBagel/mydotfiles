---
name: autodocs
description: >
  Turn automatic documentation upkeep by the agent on or off, or check the
  current setting. Trigger on: "/autodocs", "/autodocs on", "/autodocs off",
  "stop updating the docs", "start maintaining docs again", or "is autodocs on".
---

# Toggle Autodocs

Autodocs is off unless `~/.local/state/agents/autodocs-on` exists. The setting
lasts across sessions and applies to every repository on this machine. Pi's
`/agent-settings` panel and Claude Code's `/autodocs` skill change the same
setting. The documentation rules themselves are in Pi's global `AGENTS.md`.

- `on`: `mkdir -p ~/.local/state/agents && touch ~/.local/state/agents/autodocs-on`
- `off`: `rm -f ~/.local/state/agents/autodocs-on`
- `status`: check whether the file exists.
- Bare `/autodocs`: switch to the opposite setting.

Only change the setting on an explicit request. For an unrecognized argument,
show the valid arguments without changing anything. Reply with the current
setting. Turning it on does not update docs that are already stale.
