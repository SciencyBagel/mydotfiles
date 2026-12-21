---
name: autocommit
description: >
  Turn automatic Git commits by the agent on or off, or check the current
  setting. Trigger on: "/autocommit", "/autocommit on", "/autocommit off",
  "stop committing for me", "start committing again", or "is autocommit on".
---

# Toggle Autocommit

Autocommit is on unless `~/.local/state/agents/autocommit-off` exists. The
setting lasts across sessions and applies to every repository on this machine.
Pi's `/agent-settings` panel and Claude Code's `/autocommit` skill change the
same setting. The commit rules themselves are in Pi's global `AGENTS.md`.

- `off`: `mkdir -p ~/.local/state/agents && touch ~/.local/state/agents/autocommit-off`
- `on`: `rm -f ~/.local/state/agents/autocommit-off`
- `status`: check whether the file exists.
- Bare `/autocommit`: switch to the opposite setting.

Only change the setting on an explicit request. For an unrecognized argument,
show the valid arguments without changing anything. Reply with the current
setting. Turning it on does not commit changes that are already waiting.
