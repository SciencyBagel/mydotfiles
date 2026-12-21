# Session Notes File

Shared by the `note` and `away` skills. Each session has one
Markdown file in `~/Notes/ai/`. It is kept outside the dotfiles because those
are public, and notes may mention private or work details.

## Find or Create It

1. Reuse the notes file if one has already been used in this conversation.
2. Otherwise, use `$PI_SESSION_ID` in Pi or `$CLAUDE_CODE_SESSION_ID` in Claude
   Code to find the file whose `session:` field matches the current ID.
3. If there is none, create `~/Notes/ai/<YYYY-MM-DD>-<short-topic>.md` with the
   current ID, or `session: unknown` if no ID is available. If the filename is
   taken, pick another rather than overwriting it. Use `mkdir -p -m 700` to
   create the notes directory if needed.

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

## Notes

### <Topic>
```

Never write passwords, tokens, or private keys here.
