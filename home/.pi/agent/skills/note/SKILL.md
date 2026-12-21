---
name: note
description: >
  Answer a question or explain a topic and save the answer in the session's
  notes. Trigger on: "/note", "explain that and write it down", "add this to
  my notes", or "save that explanation". For an explanation that shouldn't be
  saved, use the `explain` skill.
---

# Explain and Save

In Pi, use `/skill:note <question or topic>` to answer and save it, or
`/skill:note` to save the last answer or explanation. Read `session-file.md`,
next to this file, for the location and format. If asked to list notes
(`/skill:note list`), show saved topics without changing anything.

1. Answer or explain by following the `explain` skill. If the answer is already
   in the conversation, go straight to saving.
2. Save the answer under "Notes" in the session's notes file.
3. Say where it was saved, in one line.

Write each note so it makes sense months later, without this conversation:

- Start with a one-sentence answer, then the key points.
- Include the real command or snippet, with its options explained.
- If the topic is already there, improve that note instead of adding another.
