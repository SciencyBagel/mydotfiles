# Dotfiles Agent Rules

- Keep Pi extensions and Claude Code mods in pairs. When adding or changing a Pi extension in `home/.pi/agent/extensions/`, build or update the matching Claude Code mod in this repository too, and the reverse, so the same commands behave the same in both agents. They can't share code, so share state through files instead, such as `~/.local/state/agents/` and the park bookmark directory. If one agent can't support a feature, say so rather than skipping it silently.
