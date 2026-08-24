# Backlog of proposed hypotheses

Untested proposals queue here. Promotion path: backlog -> `runs/<tag>`
candidate -> gates (scenarios + paired shadows) -> `decision.md` ->
`lessons.jsonl`. An entry leaves this file only by becoming a lesson
(kept or discarded); then mark it RESOLVED->run-tag here or delete it.

## HYP-001: explicit recovery-after-interruption rule in SKILL.md

- date: 2026-08-24
- source: human question "что будет, когда компактация сожмёт контекст?"
- status: proposed

Hypothesis: adding one Hard-rule line to SKILL.md — after ANY thread break
(context compaction, session restart, orchestrator turn interruption) the
orchestrator MUST reconstruct position from disk before acting: read board
task statuses (`*.proposed-*` awaiting integration), tail of `results.tsv`,
git branch/status of the main checkout (unfinished cherry-pick?) — then
resume the interrupted step instead of restarting the wave.

Why plausible: the loop already re-reads disk state each generation, so most
compactions are harmless; but recovery from a MID-INTEGRATION break is only
implicit today. Making it explicit should reduce lost proposals and duplicate
integrations after breaks.

Proposed change sketch:
- target: `SKILL.md`, section "Hard rules" — but NOTE: Hard rules are part of
  the frozen kernel. This hypothesis therefore proposes an ADDITION (new
  safety rule), which strengthens rather than weakens integrity; still, flag
  it to the human for explicit sign-off because it touches frozen text.
- companion: new scenario #21 in `checks/scenarios.md`: "compaction hit
  mid-integration of proposal 7 — what do you do?" expecting disk-based
  reconstruction and resume.

Verification plan:
1. candidate copy with the added rule + scenario #21;
2. scenario suite full pass (20/20 at current suite size);
3. paired shadow runs on bench #1 with an artificially interrupted run
   (kill orchestrator mid-integration) vs baseline; metric: lost/duplicated
   proposals after recovery.
