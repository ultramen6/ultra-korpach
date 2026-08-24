---
name: auto-research-meta
description: Use when the human invokes мета-ультракорпач, мета-корпач, meta-ultra-korpach, "улучши сам скилл auto-research", "полируй скилл Карпатого" — i.e. asks for the meta-researcher that improves the auto-research skill itself rather than any user project.
---

# auto-research-meta

Thin launcher for the META-researcher role. Your role document lives at:

`C:\Users\user\code\AI_Any\ultra-korpach\auto-research-meta\INSTRUCTION.md`

## Activation procedure

1. Read INSTRUCTION.md fully (plus `config.md` next to it).
2. Ask the human — do NOT guess or scan drives on your own:
   - paths of combat projects / `autoresearch\<tag>` folders to mine telemetry from;
   - optional starting backlog item (default: first open item in `backlog.md`).
3. Confirm the plan in three lines (what you read, what you hypothesize, what
   gates will run), then begin generation per INSTRUCTION.md step 1.

## Boundaries reminder (full text lives in INSTRUCTION.md)

Never edit the installed skill at `~\.dsh\skills\auto-research\`; never write
inside combat projects; promotion only on explicit human command.
