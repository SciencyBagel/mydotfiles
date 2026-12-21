# mydotfiles

Personal dotfiles for macOS and Linux. [`home/`](home/) mirrors `$HOME` and holds
configs for Zsh, Git, Neovim, tmux, Yazi, and coding agents.

- [Setup](#setup)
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
