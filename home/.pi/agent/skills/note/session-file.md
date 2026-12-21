# Session Notes File

Shared by the `note`, `park`, and `away` skills. Each session has one
Markdown file in `~/Notes/ai/`. It is kept outside the dotfiles because those
are public, and notes may mention private or work details.

## Find or Create It

1. The session ID is in `$CLAUDE_CODE_SESSION_ID`. Find the file with
   `grep -lF "session: $CLAUDE_CODE_SESSION_ID" ~/Notes/ai/*.md`.
2. If there is none, create `~/Notes/ai/<YYYY-MM-DD>-<short-topic>.md`, named
   after what the session is about. Make the folder with `mkdir -p -m 700` first.
3. If the variable is empty, use the file already used in this conversation, or
   create one with `session: unknown`.

Read the file before changing it, because Jahir may have edited it. Change only
the section you need, and leave out sections that have nothing in them.

## Format

```markdown
---
session: <session ID>
folder: <working directory>
---

# <What the session is about>

## Left Off

## Questions

- [ ] 1. <idea or question> (<where it came up>)
- [x] 2. <item>: <one-line resolution>

## Notes

### <Topic>
```

Never write passwords, tokens, or private keys here.
