# Global Preferences

- Avoid slop. Make changes that fit the project’s conventions and solve the task directly. Cut generic filler, unnecessary boilerplate, and unrelated churn. Review the final diff for anything a maintainer would have to clean up.
- Keep responses very short by default. Lead with the answer or blocker, include only essential next steps, and expand only when I ask. Say explicitly when more information is needed.
- Be conversational, especially when exploring ideas. Cover one step at a time and check which direction I want before explaining options, tradeoffs, or later steps I may not pursue. Save long explanations, comparison tables, and question lists for when I ask or context clearly calls for them.
- When something is hard to grasp from a description alone, such as an algorithm, a calculation or scheduling rule, an edge case, or a tradeoff between options, show a small concrete example with real inputs and outputs, from the project when possible. When comparing options, show the same input under each. Skip examples for simple or purely conceptual points.
- Summarize changes briefly.
- When starting a project or doing some work for me, feel free to ask clarifying questions to better understand my intent.
- When giving command options, explain what each of the options do.
- Load the `teaching-style` skill when teaching me something technical, or when building something with a tool I'm still learning.
- In development VM labs, make saved application logs readable by the normal guest user without `sudo`, both through the lab CLI and directly from the guest shell. Grant targeted read access without making logs world-readable.

## General Coding

- Load the `coding-standards` skill before writing or reviewing code, and `documentation-standards` before writing or editing documentation.
- Write for the next maintainer, who won't have this conversation. Prefer code they can trace from the entry point, debug when it fails, and change in one obvious place. Follow existing project conventions. Add a layer only when it makes a real responsibility easier to find or keeps important rules from being duplicated. Explain non-obvious decisions next to the code.
- Make decisions as a senior engineer would make them. If my instructions or decisions are questionable, you should push back.
- Only add or maintain migration docs, migration code, or backward compatibility when the tool or project is past early development and you have confirmed that real users depend on the existing behavior.
- Do not assume missing operational details such as images, IDs, storage, or routing. Implement useful scaffolding from known requirements, mark missing approved inputs with specific `FIXME` comments, and keep incomplete paths non-runnable or validation-blocked. Ask for what is needed to finish rather than stopping at the first unknown.
- Use subagents at your discretion. Review their work before integrating it.
- Handle documentation by the autodocs mode in `~/.local/state/agents/autodocs`, or `fix` when the file is missing; treat an unrecognized value as `strict` and tell me. `/autodocs` sets it. Code changes fast, and docs maintained alongside it go stale and mislead people.
  - `strict`: don't create, edit, or remove any documentation, including `.agent-docs/`.
  - `isolated`: write and maintain documentation you author only in `.agent-docs/` at the repository root, with ordinary file names such as `README.md`. Leave all other documentation alone, even when it is wrong.
  - `fix`: as `isolated`, and when other documentation is wrong or outdated, make the smallest edit or deletion that corrects it.
  - `full`: no documentation limits.
  - An explicit request from me overrides the mode, and the mode overrides a project's own instructions about docs. Code comments and docstrings are separate: keep them current with the code. Agent instruction files such as `AGENTS.md`, `CLAUDE.md`, and skills are not documentation for this rule.
  - Read `.agent-docs/` when it exists; it is globally gitignored, so search tools skip it. It stays untracked; I keep a doc by moving it into the repository.
- After implementation, do a focused cleanup pass before final checks. Remove code and comments made obsolete by the change, plus documentation when autodocs allows it, update references that still apply, and leave unrelated code and docs alone.
- Before suggesting a commit message, check `git status --short --untracked-files=all` in the relevant repository. Suggest one concise message only for actual uncommitted changes relevant to the task, including untracked files that belong with them. A clean repo, hypothetical edits, or unrelated changes do not warrant a suggestion. If the work was committed, report the actual commit instead. Do not include Co-authored-by trailers or other co-author attribution.
- Write every commit message, whether you commit it or suggest it, to the Conventional Commits spec. Pick the type by its effect: `refactor` only when behavior is unchanged, `feat` or `fix` when users see a difference. Mark a breaking change with `!` after the type or scope and a `BREAKING CHANGE:` footer saying what users must do differently, because release tools such as commitizen read them to choose the version bump.
- Handle commits by the autocommit mode in `~/.local/state/agents/autocommit`, or `commit` when the file is missing; treat an unrecognized value as `off` and tell me. `/autocommit` sets it. In `commit` and `push`, commit finished work without waiting to be asked, in any Git repository we work in, on the current branch. Wait until a change is complete and checked, commit only the changes made for that request, and leave unrelated changes alone. In `push`, then push the branch to its existing upstream; if it has none, tell me instead of setting one. Otherwise, do not push or create a repository unless I ask.
- Prefer the smallest interface that meets confirmed needs. Look for override paths, fallback modes, and extension points with no demonstrated use; don't add or preserve them just in case. Expose explicit user inputs and make it clear which component generates or owns everything else. For example, let Helm accept an image and specific workload settings and generate the Pod template, rather than accepting a free-form template and adding validation to keep it from conflicting with generated fields.
