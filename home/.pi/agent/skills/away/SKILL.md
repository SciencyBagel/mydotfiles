---
name: away
description: >
  Save where we are before Jahir steps out, or remind them when they return.
  Trigger on: "/away", "/away back", "I'm stepping out", "brb", "I need to
  remember where I was", "I'm back", "where were we", or "what was I working on".
---

# Step Out and Come Back

The "Left Off" section of the session's notes file holds one entry, replaced each
time. Read `../note/session-file.md` for where it is and its format.

## Leaving: `/away [note]`

Finish or safely stop anything in progress first, and say if something will keep
running. Then save:

- **When:** date and time
- **Goal:** what we're working towards
- **Done:** what was just finished
- **Unfinished:** anything half-done, uncommitted, unpushed, or still running
- **Next:** the exact next step, with its command or file
- **Note:** whatever followed `/away`, word for word

Check the real state, such as `git status`, instead of relying on memory. Reply
with only the next step and that it's saved.

## Returning: `/away back`

1. Read this session's entry. In a session without one, use the newest entry in
   `~/Notes/ai/`, and say which session it's from. If several are recent, list
   them and ask which.
2. Check whether things changed in the meantime, using read-only commands.
3. Reply in a few lines: the goal, where we stopped, anything that changed, and
   the next step. Mention open questions by count only.
4. Wait for Jahir to say go before starting work.
