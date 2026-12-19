---
name: post-task-review
description: Ask a fresh subagent to review the results of a substantial implementation task for correctness and worthwhile cleanup. Use before wrapping up substantial changes or whenever Jahir requests an independent review.
---

# Post-Task Review

The agent responsible for the task delegates the review. If you are the delegated reviewer, review the changes yourself; do not delegate again.

- Once the implementation is ready, give a fresh subagent the task's requirements, the changed files or diff range, and any constraints. Ask for a read-only review, not another implementation pass.
- Ask it to identify missed edge cases, logic that can be simplified, obsolete code or docs, and gaps in checks for important behavior. Request file locations and concrete consequences. Skip style nits and speculative refactors.
- Verify the findings yourself. If the task includes implementation, fix worthwhile issues within scope and rerun the affected checks before committing. For review-only requests, report findings without making changes. If a subagent is unavailable, do the pass yourself and note that it wasn't independent.
