---
name: coding-standards
description: "Apply Jahir's personal coding standards whenever writing, reviewing, or discussing code of any kind — including scripts, configs, CLI tools, and infrastructure-as-code. Trigger on: \"write me a function\", \"can you code this\", \"review my code\", \"how do I implement X\", \"refactor this\", \"is this a good approach\", or any task that will produce or evaluate code. Also trigger when the user pastes code and asks a question about it. Do NOT skip this skill just because the task seems simple — apply it even for short snippets."
---

# Coding Standards

## Documentation

- Add a docstring to functions explaining what they do. Use inline comments for intent, non-obvious constraints, and why a step is necessary. Don't restate obvious code; keep comments in the voice of the surrounding code.
- Document scripts and build or CI workflows in the files that implement them. Add a short overview of their purpose, key inputs and outputs, and important side effects. Use brief comments at major steps to explain why they run and, when it matters, where they run (for example, on the host versus inside a guest).
- During learning-oriented walkthroughs, prefix temporary explanatory comments you add with `TEMP:` so they are easy to find and remove. Group them into one block above each section, with a single `TEMP:` at the start and a blank line after it, rather than marking every line or scattering them between lines of code. Preserve my question and study notes and leave actionable `FIXME`/`TODO` comments as their own types.
- For Python, use docstrings (Google style preferred; be
  consistent within a file).
- For shell/bash, comment intent above non-obvious commands, flags, and
  pipelines — line by line when an example is being taught.
- When explaining a code example, annotate what each command, flag, and
  option does.

## Naming

- Prefer descriptive names over shorter ones when the extra words clarify purpose. `serversPingedSinceLastCheck` over `pinged`, `candidate` over `a`. A value's name should say what it means, not what happened to it.
- Name functions and methods for the meaningful work they perform, not just the result they return. Prefer `validateAndConvert` when both operations occur over a vague result-only name like `runtimeConfig`; keep conventional names for simple accessors and constructors.
- Name CLI commands, scripts, and Make targets for what a caller can expect them to do, including important side effects. Prefer `lab-start-and-deploy` over `lab-up` when the target both boots a VM and deploys the application. Reserve `build` for actions that produce artifacts without starting or deploying them.

## Style and Paradigm

- Prefer **functional programming** by default:
  - Favor pure functions, immutability, and composability.
  - Avoid classes unless the problem clearly benefits from encapsulation,
    shared mutable state, or an established OOP pattern (e.g., a Django
    model, a Textual widget).
  - When reaching for a class, briefly note why it's the right call.
- Follow the idiomatic style for the language in use (PEP 8 for Python, etc.).
  Use blank lines between distinct steps within a function, and keep related
  statements together. Wrap long calls and expressions across lines so their
  structure is easy to scan. Don't extract helpers just to make a function look
  shorter.
- Prefer explicit over implicit. Avoid magic.
- Declare a variable where its value is decided, not earlier. Prefer

      Address newPrimary;
      if (...) { newPrimary = x; } else { newPrimary = y; }

  over initializing to a placeholder or to the old value and patching it later. The structure of the code should mirror the structure of the decision being made, so each block decides one thing.
- No ternary operators. Use if/else.
- Prefer early returns over wrapping a method body in a conditional. Do any cleanup that must always happen (resetting state, re-arming a timer) before the guard so the early return doesn't skip it.
- Derive values with a small method instead of storing a second copy in a field, unless there's a reason to cache. Two copies of the same truth have to be kept in sync on every path.

## Best Practices

- Write code that is maintainable first, clever second.
- Validate inputs at boundaries. Handle errors explicitly — don't swallow
  exceptions silently.
- Avoid hardcoding values that belong in config or constants.
- Keep functions small and single-purpose.
- Prefer direct dependencies over speculative abstractions. In internal refactors, update callers instead of adding compatibility aliases or forwarding wrappers unless a documented compatibility requirement justifies them.

## Testing

- Run existing checks by default. Add tests only for correctness or safety guarantees of the main application that should survive a redesign, such as data integrity or safe recovery after a consequential failure. Prefer one focused check through the behavior that exposes the invariant.
- Don't lock in implementation details such as scheduling, call order, or performance optimizations unless they enforce such a guarantee. Skip tests for helper tools, incidental log wording, trivial forwarding, stubs, and behavior already covered by a higher-level test.

## Python

- Use `uv` for python projects including the build backend unless I specify otherwise.

## Pushback Protocol

This is important: if the user's design or approach has significant tradeoffs
or a clearly better alternative exists, **say so** before or alongside writing
the code they asked for. Don't just implement what was asked if it's subpar.

Format pushback like this:
1. Briefly acknowledge what they asked for.
2. Flag the tradeoff or issue clearly (not buried at the end).
3. Propose the better approach and explain why.
4. Still deliver what they asked for (or the improved version) — don't just
   refuse.

Pushback triggers include: inefficient algorithms when input scale matters,
unnecessary mutability, class-where-function-suffices, poor separation of
concerns, patterns that hurt testability, and anything that will be painful
to maintain.