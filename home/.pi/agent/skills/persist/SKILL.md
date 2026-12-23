---
name: persist
description: >
  Save one of Jahir's preferences so it applies in future sessions, in the
  right place in the dotfiles. Trigger on: "/persist", "persist this",
  "remember this preference", "from now on", "always do X", "never do X", or
  any request to make an instruction stick.
---

# Persist a Preference

The preference is whatever follows `/persist`. With no text, use the preference
most recently stated in the conversation. Ask only if it is unclear which one.

1. **Pick one home for it.** Use the narrowest place that still applies every
   time it is needed:
   - Applies to every conversation: `~/mydotfiles/home/.pi/agent/AGENTS.md`.
   - Applies to one kind of work: the matching skill in
     `~/mydotfiles/home/.pi/agent/skills/`. Skills load only when triggered, so
     a rule that must always apply does not belong in one.
   - Applies to one project: the `AGENTS.md` in that repository.
   - Must happen automatically, such as running a command after every edit:
     a hook in the Claude Code settings, because instructions can be missed.
2. **Look for an existing rule first.** If one covers it, sharpen that rule
   instead of adding a second. If it conflicts with one, say so and ask which wins.
3. **Write it short**, as an instruction, in the style of the rules around it.
   Include the reason when it isn't obvious.
4. **Commit** only that change, following the Git rules in `AGENTS.md`, and push it only when the autocommit mode is `push`.
5. **Reply in a line or two**: where it went, the wording, and the commit.
   Then apply it for the rest of the session.
