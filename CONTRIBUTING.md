# Contributing to ultra-korpach

> **TL;DR (RU):** форкни → внеси правку в СВОЕЙ копии → приложи доказательства
> (парные прогоны/манифесты) → PR. Замороженное ядро не трогать, сценарии
> только добавлять. Хорошие идеи владелец забирает в апстрим через мета-цикл.

This repo is a *methodology*, so the most valuable contributions are not code
but **better research protocols**: new check pools, sharper judge rubrics,
platform adaptations. Everything lands through pull requests reviewed by the
maintainer.

## What you can contribute

| Type | Where it goes | Evidence required |
|---|---|---|
| **Scenario pool** — your own compliance probes for the skill | `community/<your-nick>/scenarios.md` (append-only table like `checks/scenarios.md`) | the scenarios themselves + one example answer each |
| **Skill improvement** — wording, templates, rubrics, granularity defaults | a diff against `auto-research/SKILL.md` or its references | paired shadow-run results (results.tsv excerpts or telemetry manifests) showing improvement on YOUR bench |
| **Platform adaptation** — installer support for another harness/runtime | `install.sh` / `install.ps1` additions + notes in `docs/adaptations.md` | proof it installs and resolves `{{ULTRA_HOME}}` correctly |
| **Bench repos** — new small benchmark with frozen program | propose in an issue first; accepted ones land under `community/<nick>/bench-*` | repo ≤ few files, guard suite < 1 min |

## Hard rules for every PR

These mirror the skill's frozen kernel. Violating any of them = close without
review:

1. **Never weaken** `auto-research/references/testing-protocol.md` floors or
   the "Hard rules" section of SKILL.md.
2. **Scenarios are append-only.** Removing or softening existing probes is
   forbidden; add new ones instead.
3. **No hardcoded personal paths** (`C:\Users\you\...`). Use `{{ULTRA_HOME}}`
   and relative paths; run the installer to verify.
4. **Evidence beats opinion.** A skill-text change without paired-run data is
   a hypothesis — post it as an issue labeled `optimization-proposal`, not a PR.

## How to submit

```bash
fork -> git clone your-fork
git checkout -b feat/<short-name>
# make changes in YOUR clone, adapt paths via ./install.ps1 or ./install.sh
# test: run checks/scenarios.md probes against your candidate with fresh agents
git commit -m "feat: ..." && git push origin feat/<short-name>
# open a Pull Request against this repo using the template
```

The maintainer reviews PRs, studies promising pools (a different check pool
from your setup is exactly the cross-pollination wanted), and merges accepted
ideas upstream — often via the maintainer's own meta-cell, so merged
contributions get the same scenario+shadow gating as everything else.

## Issues

- label `optimization-proposal` — hypothesis without evidence yet; discussion space
- label `adaptation` — "made it work on X harness"
- label `bench-proposal` — new benchmark repo candidates
