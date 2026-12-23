---
name: task-review
description: Run a subagent review of completed work. Load for explicit review requests or before wrapping up substantial changes to check whether automatic reviews are enabled.
---

# Task Review

Automatic reviews are off unless `~/.local/state/agents/post-task-review-on`
exists. The `/post-task-review` command and the `/agent-settings` panel change
it, in Pi and in Claude Code; check it here without changing it.

Start a review only for an explicit request or for a substantial completed change when automatic reviews are enabled. The agent responsible for the task delegates the review. If you are the delegated reviewer, review the changes yourself; do not delegate again.

- Once the implementation is ready, give a fresh subagent the task's requirements, the changed files or diff range, and any constraints. Ask for a read-only review, not another implementation pass.
- Ask it to identify missed edge cases, logic that can be simplified, obsolete code or docs, and gaps in checks for important behavior. Request file locations and concrete consequences. Skip style nits and speculative refactors.
- Verify the findings yourself. If the task includes implementation, fix worthwhile issues within scope and rerun the affected checks before committing. For review-only requests, report findings without making changes. If a subagent is unavailable, do the pass yourself and note that it wasn't independent.
