---
name: deslop
description: >
  Make a focused cleanup pass on code so names, docs, and behavior agree and
  the implementation solves the task directly. Use for "/deslop", "deslop
  this", "remove the AI slop", or a request to make code do what it says.
---

# Deslop

Load `coding-standards` and follow the project's conventions. Edit by default;
if asked for a review only, report findings without making changes.

1. **Scope the pass.** Use the requested files or diff. Otherwise inspect the
   staged and unstaged changes and relevant new files. If there's no clear
   target, ask instead of sweeping the repository.
2. **Check what the code promises.** Trace from the entry point through callers
   to actual inputs, outputs, errors, and side effects. Compare those with what
   names, flags, and docs lead a caller to expect. If `loadConfig` also writes
   defaults to disk, don't make the write disappear just to fit the name. Give
   the internal operation an honest name or make the write explicit at the
   call site without changing when it happens. Use the task, callers, and tests
   to establish intent, not the name alone.
3. **Cut what doesn't earn its keep.** Inline wrappers that only hide the work.
   Remove dead paths, unneeded fallbacks, speculative options, duplicate state,
   and comments that restate the code. Fix or remove stale docs and references.
   Keep validation, useful errors, comments that explain why, and compatibility
   that real callers depend on.
4. **Keep the diff focused.** Update internal callers together rather than
   adding aliases. Preserve public contracts and intentional behavior unless
   the user asked to change them. Flag mismatches that need a decision rather
   than guessing. Leave unrelated changes alone; skip formatting churn and
   broad redesigns.
5. **Verify and stop.** Run the relevant existing checks and re-read the diff
   for leftover references and accidental behavior changes. Summarize what
   changed and what was checked. If nothing earns an edit, say so.
