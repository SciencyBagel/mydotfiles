---
name: documentation-standards
description: >
  Apply Jahir's documentation standards whenever creating, updating, or
  reviewing Markdown or other project documentation. Trigger on: "write a
  README", "document this project", "update the docs", "write a guide", or any
  task that creates or edits a .md file, including README.md, AI-README.md,
  and docs written alongside a code change.
---

# Documentation Standards

- Keep all documentation concise, easy for people to read, and easy to maintain. Give readers what they need to understand, use, or maintain the project. Link to code or configuration for details likely to change instead of duplicating them.
- When creating or materially updating substantial Markdown files, include and maintain a table of contents near the top.
- When autodocs allows documentation work (see the global `AGENTS.md`), create and maintain `AI-README.md` for README-style documentation you author, in the directory where a `README.md` would go. Leave `README.md` for me to create and maintain, except for obvious corrections or information too useful to omit.
- The readme should primarily have simple overview, usage, installation, table of contents, key features.
