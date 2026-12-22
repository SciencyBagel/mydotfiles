---
name: park
description: >
  Save a bookmark for later, or browse, resolve, or drop parked bookmarks.
  Trigger on: "/park", "park this", "save that for later", or "what did I
  park". Do not use it for work Jahir wants done now.
---

# Park Bookmarks

Pi's `/park` extension command (`extensions/park.ts`) does this without a model
turn. This skill covers agents without it, such as Claude Code, and uses the
same files, so bookmarks show up in both.

Each bookmark is one JSON file in `$XDG_DATA_HOME/pi/park/` (only when that
variable is absolute) or `~/.local/share/pi/park/`: `<uuid>.open.json` while
open, renamed to `<uuid>.resolved.json` when resolved. Fields: `text`,
`createdAt` (ISO time), `cwd`, `sessionId`, and optional `sessionName`. Keep
this format in step with the extension.

- `/park <text>`: save the text exactly as given with `save.sh` in this skill's
  directory, passing it in a quoted heredoc so nothing is expanded. Don't act on
  it. Confirm in one line, then carry on with what we were doing.
- `/park`: list open bookmarks, newest first, as `N. [<cwd folder>] <first 100
  characters>`. Ask which one and whether to view, discuss, resolve, or drop it.
- `/park --history`: the same for resolved bookmarks: view, discuss, or drop.

Actions on a chosen bookmark:

- **View**: show the full text, when it was parked, the directory, and the
  session (name, else ID).
- **Discuss**: bring it into the conversation. Don't make changes until asked.
- **Resolve**: rename `.open.json` to `.resolved.json`.
- **Drop**: confirm first, then delete the file.

List numbers are positions, not IDs; re-read the directory before acting, since
another session may have changed it.
