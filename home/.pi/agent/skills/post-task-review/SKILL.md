---
name: post-task-review
description: Toggle automatic post-task subagent reviews with /post-task-review, on, off, or status. Load for explicit review requests or before wrapping up substantial changes to check whether automatic reviews are enabled.
---

# Post-Task Review

## Toggle automatic reviews

Automatic reviews are off unless `~/.local/state/agents/post-task-review-on`
exists. Pi's `/agent-settings` panel and Claude Code's `/post-task-review`
skill share this setting across sessions and repositories.

- `on`: `mkdir -p ~/.local/state/agents && touch ~/.local/state/agents/post-task-review-on`
- `off`: `rm -f ~/.local/state/agents/post-task-review-on`
- `status`: check whether the file exists.
- Explicit toggle command with no argument: switch to the opposite setting.

For toggle commands, reply with the current setting; don't start a review.
For an unrecognized argument, show the valid arguments without changing anything.
When loaded for a task rather than a toggle command, check the setting without
changing it.

## Run a review

Start a review only for an explicit request or for a substantial completed change when automatic reviews are enabled. The agent responsible for the task delegates the review. If you are the delegated reviewer, review the changes yourself; do not delegate again.

- Once the implementation is ready, give a fresh subagent the task's requirements, the changed files or diff range, and any constraints. Ask for a read-only review, not another implementation pass.
- Ask it to identify missed edge cases, logic that can be simplified, obsolete code or docs, and gaps in checks for important behavior. Request file locations and concrete consequences. Skip style nits and speculative refactors.
- Verify the findings yourself. If the task includes implementation, fix worthwhile issues within scope and rerun the affected checks before committing. For review-only requests, report findings without making changes. If a subagent is unavailable, do the pass yourself and note that it wasn't independent.
