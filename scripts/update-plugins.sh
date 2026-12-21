#!/usr/bin/env bash
# update-plugins.sh — pull the latest version of each oh-my-zsh plugin submodule.
#
# Plugin submodules track upstream HEAD. Review and commit any updated plugin
# pointers; other submodules are left alone.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PLUGINS_DIR=home/.oh-my-zsh/custom/plugins
cd "$REPO_ROOT"

echo "Fetching upstream HEAD for each plugin submodule…"
git submodule update --init --remote --merge -- "$PLUGINS_DIR"

echo
echo "Plugin submodule status after update:"
git submodule status -- "$PLUGINS_DIR"

echo
echo "Pointer changes (if any):"
if git diff --quiet --submodule=log -- "$PLUGINS_DIR"; then
  echo "  (no changes — plugins already at latest)"
else
  git diff --submodule=log -- "$PLUGINS_DIR"
  echo
  echo "To commit these updates:"
  echo "  git add $PLUGINS_DIR"
  echo "  git commit -m 'chore: update oh-my-zsh plugin submodules'"
  echo "  git push"
fi
