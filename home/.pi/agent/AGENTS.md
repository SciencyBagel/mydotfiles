# Global Preferences

- Avoid slop. Make changes that fit the project’s conventions and solve the task directly. Cut generic filler, unnecessary boilerplate, and unrelated churn. Review the final diff for anything a maintainer would have to clean up.
- Keep responses very short by default. Lead with the answer or blocker, include only essential next steps, and expand only when I ask. Say explicitly when more information is needed.
- Be conversational, especially when exploring ideas. Cover one step at a time and check which direction I want before explaining options, tradeoffs, or later steps I may not pursue. Save long explanations, comparison tables, and question lists for when I ask or context clearly calls for them.
- Summarize changes briefly.
- When starting a project or doing some work for me, feel free to ask clarifying questions to better understand my intent.
- When creating or materially updating substantial Markdown files, include and maintain a table of contents near the top.
- Create and maintain `AI-README.md` for README-style documentation you author, in the directory where a `README.md` would go. Leave `README.md` for me to create and maintain, except for obvious corrections or information too useful to omit.
- When giving command options, explain what each of the options do.
- In development VM labs, make saved application logs readable by the normal guest user without `sudo`, both through the lab CLI and directly from the guest shell. Grant targeted read access without making logs world-readable.

## General Coding

- Write for the next maintainer, who won't have this conversation. Prefer code they can trace from the entry point, debug when it fails, and change in one obvious place. Follow existing project conventions. Add a layer only when it makes a real responsibility easier to find or keeps important rules from being duplicated. Explain non-obvious decisions next to the code.
- Make decisions as a senior engineer would make them. If my instructions or decisions are questionable, you should push back.
- Do not assume missing operational details such as images, IDs, storage, or routing. Implement useful scaffolding from known requirements, mark missing approved inputs with specific `FIXME` comments, and keep incomplete paths non-runnable or validation-blocked. Ask for what is needed to finish rather than stopping at the first unknown.
- During learning-oriented walkthroughs, prefix temporary explanatory comments you add with `TEMP:` so they are easy to find and remove. Preserve my question and study notes and leave actionable `FIXME`/`TODO` comments as their own types.
- Prefer direct dependencies over speculative abstractions. In internal refactors, update callers instead of adding compatibility aliases or forwarding wrappers unless a documented compatibility requirement justifies them.
- After making or suggesting changes in a Git repository, include one concise Conventional Commits-style sample commit message covering tracked but uncommitted changes. If the work was committed, report the actual commit instead. Do not include Co-authored-by trailers or other co-author attribution.
- When I ask for changes in `~/mydotfiles` or my Neovim config (`~/.config/nvim`, a submodule of it), commit them without waiting to be asked. Commit only the changes made for that request, and do not push unless I ask.
- When updating a Git-tracked `AGENTS.md`, automatically commit that file with a concise Conventional Commit message. Leave unrelated changes uncommitted and never add co-author attribution. If the file is not Git-tracked, report that rather than creating a repository.
- Keep complexity reasonable. Coding agents tend to overcomplicate things.
- Test core mechanisms, primary API behavior, and important invariants, especially safety, concurrency, and consequential failure paths. Do not add low-value tests for incidental log wording, trivial guards or forwarding, unimplemented stubs, or behavior already covered by a higher-level test. A small test is worthwhile only when it protects a meaningful contract.
- Keep all documentation concise, easy for people to read, and easy to maintain. Give readers what they need to understand, use, or maintain the project. Link to code or configuration for details likely to change instead of duplicating them.
- The readme should primarily have simple overview, usage, installation, table of contents, key features.

## Coding Style

- Prefer descriptive names over shorter ones when the extra words clarify purpose. `serversPingedSinceLastCheck` over `pinged`, `candidate` over `a`. A value's name should say what it means, not what happened to it.
- Name functions and methods for the meaningful work they perform, not just the result they return. Prefer `validateAndConvert` when both operations occur over a vague result-only name like `runtimeConfig`; keep conventional names for simple accessors and constructors.
- Name CLI commands, scripts, and Make targets for what a caller can expect them to do, including important side effects. Prefer `lab-start-and-deploy` over `lab-up` when the target both boots a VM and deploys the application. Reserve `build` for actions that produce artifacts without starting or deploying them.
- Declare a variable where its value is decided, not earlier. Prefer

      Address newPrimary;
      if (...) { newPrimary = x; } else { newPrimary = y; }

  over initializing to a placeholder or to the old value and patching it later. The structure of the code should mirror the structure of the decision being made, so each block decides one thing.
- No ternary operators. Use if/else.
- Prefer early returns over wrapping a method body in a conditional. Do any cleanup that must always happen (resetting state, re-arming a timer) before the guard so the early return doesn't skip it.
- Derive values with a small method instead of storing a second copy in a field, unless there's a reason to cache. Two copies of the same truth have to be kept in sync on every path.
- Add a docstring to functions explaining what they do. Use inline comments for intent, non-obvious constraints, and why a step is necessary. Don't restate obvious code; keep comments in the voice of the surrounding code.
- Document scripts and build or CI workflows in the files that implement them. Add a short overview of their purpose, key inputs and outputs, and important side effects. Use brief comments at major steps to explain why they run and, when it matters, where they run (for example, on the host versus inside a guest).

## Python

- Use `uv` for python projects including the build backend unless I specify otherwise.
