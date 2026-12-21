---
name: park
description: >
  Save an idea, question, or topic for later, or list and revisit parked items.
  Trigger on: "/park", "park this idea", "park this question", "save that for
  later", "remind me to ask about", or "what did I park". Do not use it for
  work Jahir wants done now.
---

# Park Ideas and Questions

Parked items live in the "Questions" section of the session's notes file in
`~/Notes/ai/`, outside the worktree. Read `../note/session-file.md` for the
format.

- `/skill:park <text>`: save it with the next number and a few words on where it
  came up. Don't answer the question or act on the idea. Confirm in one line,
  then carry on with what we were doing.
- `/skill:park` or `/skill:park list`: show the open items, numbered.
- `/skill:park all`: show the open items from every file in `~/Notes/ai/`,
  grouped by session.
- `/skill:park <number>`: bring that item back. Answer questions using the
  `explain` skill, then tick them off with a one-line answer. For ideas, show
  the saved context and leave them open unless Jahir says they're resolved.
  Say what we were doing before so it's easy to return to.
- `/skill:park drop <number>`: remove it without acting on it.

Numbers never change or get reused within a file.

When we finish a piece of work and items are still parked, mention how many in
one line. Don't bring it up at other times.
