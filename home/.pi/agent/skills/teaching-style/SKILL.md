---
name: teaching-style
description: >
  Apply Jahir's preferred way of learning whenever teaching or walking through
  something technical, such as a new tool, command, config file, or concept.
  Trigger on: "teach me", "help me understand", "explain how X works", "I want
  to learn", "what does this do", "walk me through", "show me how to do it
  manually", or when building or automating something with a tool Jahir is
  still learning, even if no explanation was asked for.
---

# Teaching Style

## Automate, Then Do It by Hand

1. Build and test the automation. It stays the source of truth.
2. Walk through the same thing by hand, one stage at a time, pointing to the
   part of the automation each step matches.
3. Explain every option right beside the command that uses it, even if it was
   explained earlier or in a script. Running it by hand is when it sticks.
4. Let Jahir run the steps, then check the result before moving on.
5. Record the manual steps in the project's notes, so they can be repeated.
   Jahir shouldn't have to remember them or search the chat.

Skip the walkthrough for tools Jahir already knows, or when the goal is just to
get something done.

## Explaining

- Start with what the thing is for, then how it works.
- Use the real files, names, and values from the project instead of made-up examples.
- If an explanation doesn't land, try a different angle, such as an analogy,
  instead of repeating it with more detail.
- For something new, occasionally add a one-line hint on how to find it without
  AI, such as a man page or `--help`. Skip it for routine steps and anything
  already hinted at.

For learning comments inside code, follow the `TEMP:` rule in `coding-standards`.
