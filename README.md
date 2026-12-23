# mydotfiles

Personal dotfiles for macOS and Linux. [`home/`](home/) mirrors `$HOME` and holds
configs for Zsh, Git, Neovim, tmux, Yazi, and coding agents.

- [Setup](#setup)
- [Agent settings](#agent-settings)
- [Parked bookmarks](#parked-bookmarks)
- [Managing dotfiles](#managing-dotfiles)

## Setup

Install Zsh and [Oh My Zsh](https://ohmyz.sh/) first. Clone to `~/mydotfiles`,
the path used by [`.zshrc`](home/.zshrc). `--recurse-submodules` also checks out
Neovim and the Zsh plugins; you'll need GitHub SSH access.

```sh
git clone --recurse-submodules git@github.com:SciencyBagel/mydotfiles.git ~/mydotfiles
```

Move any existing files or directories out of the way before linking the configs
you want. For example:

```sh
ln -s ~/mydotfiles/home/.zshrc ~/.zshrc
ln -s ~/mydotfiles/home/.gitconfig ~/.gitconfig
ln -s ~/mydotfiles/home/.gitignore_global ~/.gitignore_global
```

`.zshrc` uses the repo's Oh My Zsh custom directory directly. If you link the
shared `.gitconfig`, keep your `[user]` name and email in `~/.gitconfig_local`.

## Agent settings

Link the Pi extension and the `task-review` skill, and install the matching
Claude Code mod. `mkdir -p` creates missing parent directories; `ln -s` creates
a symbolic link; `claude plugin marketplace add` registers the repo's mods
folder as a plugin source, and `claude plugin install` turns the mod on.

```sh
mkdir -p ~/.pi/agent/extensions ~/.claude/skills
ln -s ~/mydotfiles/home/.pi/agent/extensions/agent-settings.ts ~/.pi/agent/extensions/agent-settings.ts
ln -s ~/mydotfiles/home/.claude/skills/task-review ~/.claude/skills/task-review
claude plugin marketplace add ~/mydotfiles/home/.claude/mods
claude plugin install agent-settings@mydotfiles
```

In Pi, run `/reload`, then `/agent-settings`; changes save as you toggle them.
In either agent, `/post-task-review` toggles the setting when used without
arguments; add `on`, `off`, or `status` to set or inspect it. `/autocommit` and
`/autodocs` show their mode; add a mode to set it, such as `/autocommit push`.
Both agents edit the same local settings. Linking the skill does not install
Pi's automatic commit or review instructions in Claude Code.

## Parked bookmarks

Link the [Pi extension](home/.pi/agent/extensions/park.ts) and run `/reload`.
`mkdir -p` creates the extension directory if needed; `ln -s` links the tracked
file.

```sh
mkdir -p ~/.pi/agent/extensions
ln -s ~/mydotfiles/home/.pi/agent/extensions/park.ts ~/.pi/agent/extensions/park.ts
```

- `/park <idea>` saves the text with its originating session and directory.
- `/park` opens bookmarks from all sessions. **Discuss** drafts a prompt for
  you to review before sending; **Resolve** keeps the item in history; **Drop**
  deletes it after confirmation.
- `/park --history` opens resolved bookmarks.

Bookmarks stay out of Git, in `$XDG_DATA_HOME/pi/park/` (default:
`~/.local/share/pi/park/`). Saving and browsing don't call the model. Use the
separate `note` skill (`/skill:note` in Pi) for answers and explanations you
want to keep in `~/Notes/ai/`.

## Managing dotfiles

Edit existing configs in `home/`. To bring another file into the repo, run
[`scripts/track.sh`](scripts/track.sh) from the repo root, for example:

```sh
./scripts/track.sh ~/.toolrc
```

This moves the file into `home/` and leaves a symlink in its place. Review it
for secrets before committing.

Put machine-specific Zsh settings in
[`hosts/<hostname>.zsh`](home/.oh-my-zsh/custom/hosts/), or in `hosts/early/`
if they need to load before Oh My Zsh.

Commit Neovim edits in its own repo, then commit the updated submodule pointer
here. [`scripts/update-plugins.sh`](scripts/update-plugins.sh) updates only the
Zsh plugin submodules; review their changes before committing.

### Useful git submodule commands

See what's checked out for the Neovim submodule:

```sh
git submodule status
git diff HEAD --submodule=log -- home/.config/nvim
```

Restore pinned versions after pulling `mydotfiles`:

```sh
git submodule update --init --recursive
```

Fetch newer Neovim revision:

```sh
git submodule update --remote -- home/.config/nvim
```
