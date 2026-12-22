---
name: autodocs
description: >
  Show or set how much documentation the agent may write: strict, isolated,
  fix, or full. Trigger on: "/autodocs", "/autodocs strict", "/autodocs fix",
  "stop touching the docs", "what's the autodocs mode", or a request to change
  how the agent handles documentation.
---

# Set Autodocs

The mode is the word in `~/.local/state/agents/autodocs`; it is `fix` when the
file is missing. The setting lasts across sessions and applies to every
repository on this machine. Pi's `/agent-settings` panel and Claude Code's
`/autodocs` skill change the same setting. What each mode allows is defined in
Pi's global `AGENTS.md`.

- `strict`, `isolated`, `fix`, or `full`: `mkdir -p ~/.local/state/agents && echo <mode> > ~/.local/state/agents/autodocs`
- Bare `/autodocs` or `status`: report the current mode without changing it.

Only change the setting on an explicit request. For an unrecognized argument,
show the valid arguments without changing anything. Reply with the current
mode. Changing the mode does not go back and update or remove existing docs.
