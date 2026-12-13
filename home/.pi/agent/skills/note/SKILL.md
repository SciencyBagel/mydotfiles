---
name: note
description: >
  Explain something from the current conversation and save the explanation to
  the session's notes file. Trigger on: "/note", "explain that and write it
  down", "add this to my notes", or "save that explanation". For an explanation
  that shouldn't be saved, use the `explain` skill.
---

# Explain and Save

1. Explain the topic by following the `explain` skill. If it was already
   explained in this conversation, don't repeat it; go straight to saving.
2. Save it under "Notes" in the session's notes file. Read `session-file.md`,
   next to this file, for where it is and its format.
3. Say where it was saved, in one line.

`/note` with no text saves the last thing explained. `/note list` shows the
topics saved so far.

Write each note so it makes sense months later, without this conversation:

- Start with a one-sentence answer, then the key points.
- Include the real command or snippet, with its options explained.
- If the topic is already there, improve that note instead of adding another.
