---
name: question
description: >
  Set a question or topic aside to revisit later, without answering it now, or
  list and bring back the ones already saved. Trigger on: "/question", "park
  this question", "save that for later", "remind me to ask about", "what
  questions did I save", or "go back to question 2". Do not use it for a
  question Jahir wants answered now.
---

# Parked Questions

Questions live in the "Questions" section of the session's notes file. Read
`../note/session-file.md` for where it is and its format.

- `/question <text>`: add it with the next number and a few words on where it
  came up, so it makes sense later. **Do not answer it.** Confirm in one line,
  then carry on with what we were doing.
- `/question` or `/question list`: show the open ones, numbered.
- `/question all`: show the open ones from every file in `~/Notes/ai/`, grouped
  by session.
- `/question <number>`: bring that one back and answer it, following the
  `explain` skill. Then tick it off with a one-line answer, and say what we were
  doing before, so it's easy to return to.
- `/question drop <number>`: remove it without answering.

Numbers never change or get reused within a file.

When we finish a piece of work and questions are still open, mention how many in
one line. Don't bring it up at other times.
