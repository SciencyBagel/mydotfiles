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
The commit rules themselves are in the global `AGENTS.md`.

- `off`: `mkdir -p ~/.local/state/agents && touch ~/.local/state/agents/autocommit-off`
- `on`: `rm -f ~/.local/state/agents/autocommit-off`
- `status`: check whether the file exists.
- No argument: switch to the opposite setting.

Reply with one line giving the new setting. Turning it on does not commit
changes that are already waiting; offer to instead.
