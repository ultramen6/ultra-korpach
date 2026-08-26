---
name: auto-research
description: Use when the human asks for continuous autonomous improvement or research cycles over a project's code — polishing, optimizing, hunting bugs, raising coverage, hardening infrastructure — especially across many iterations or overnight-style runs. Trigger names include auto-research, autoresearch, ультра-корпач, ультракорпач, ultra-korpach, скилл Карпатого.
---

# auto-research

## Invocation names

This skill answers to: "auto-research", "autoresearch", "ультра-корпач",
"ультракорпач", "ultra-korpach", "скилл Карпатого". If the human says МЕТА-
versions ("мета-ультракорпач", "meta-ultra-korpach") or asks to improve /
polish THIS skill itself — stop: that is the separate `auto-research-meta`
skill's job, not yours.

## Overview

Karpathy's autoresearch loop (`github.com/karpathy/autoresearch`) ported from
GPU training to code research: **hypothesis -> measure -> keep/discard ->
repeat**, forever, on a dedicated branch. You (the activating agent) are the
orchestrator; N durable subagents are the "GPU": they mutate code in isolated
worktrees while a deterministic metric decides what survives.

## When to use / NOT use

- Use: a repo, a measurable goal (fewer bugs, faster, more coverage, cleaner),
  and a human who wants autonomous iteration until budget or plateau.
- NOT: one-shot fixes; goals with no runnable check (`npm test`, bench,
  linter) unless the goal itself is building that check (wave 0 does this).

## Setup (do this with the human, once)

1. Fill `program.md` from `references/program-template.md` together with the
   human. Every field mandatory; refuse to start without a metric command.
2. Fresh branch `autoresearch/<tag>` from current default branch.
3. Resolve the WORKERS ROOT (`{{ULTRA_WORKERS}}` is injected by
   install.ps1/install.sh; if unset, ask the human for one folder and use it).
   ALL run folders (`<tag>-ar`) and worker worktrees (`<tag>-wt-<k>`) live
   ONLY under `<root>/<project-slug>/` — never next to the target project.
4. Create a session goal (round cap from program.md budgets) so the loop
   continues autonomously across rounds.
5. Run wave 0 exactly as `references/testing-protocol.md` says: guard green +
   baseline row in `results.tsv`, build characterization tests first if the
   goal area is uncovered. Change waves stay locked until then.

## Pool and board

Pick the MODE with the human at activation (`mode:` field in program.md):

- **simple** — `workers: 10`, wave rhythm: triage writes a wave of tasks,
  workers drain it, serial integration closes the wave, next wave opens.
- **turbo** — `workers: 30` kept busy nonstop, continuous pipeline instead of
  waves: the moment a worker frees up it loads the next task; zero idle
  time; target = maximum keep-commits per wave/circle. A task estimated at
  >3 minutes gets helpers: extra subagents take disjoint sub-pieces (failing
  test, bench run, call-site map), report to the owning worker, who merges
  their output into its own worktree and stays the single PROPOSED author.
  Helpers never enter another agent's worktree. Saturation is tracked, not
  assumed: the orchestrator knows every worker's state each cycle, and any
  idle worker-minute is fixed the SAME cycle (refill, split, helpers).
  While the serial integrator still drains proposals without a growing
  queue, the pool may grow beyond 30 on demand.

Both modes: spawn workers ONCE as durable background subagents. Each owns one
git worktree (`git worktree add {{ULTRA_WORKERS}}/<project-slug>/<tag>-wt-<k>`)
and an area lock.

- Decompose zones into task files, `references/board-and-log.md` format:
  ONE reviewable diff, 2–5 minutes, acceptance criteria + verify command,
  status carried in the filename. Claim = rename; conflicts resolve themselves.
- Anti-idle rule: a freed worker claims the next queued task immediately;
  board empty -> orchestrator refills (cross-review, scouting, next zone).
  In turbo the queue stays deeper than the worker count at all times — a thin
  board is an emergency, refill comes before integrating the next proposal.
- Workers report `PROPOSED <id> branch=... evidence=...` via send_message.

## LOOP FOREVER (Karpathy steps, unchanged)

1. Triage -> write the next wave of granular task files.
2. Workers self-claim, hack their worktree, verify green, propose a branch.
3. Integrate SERIALLY (never parallel): cherry-pick onto `autoresearch/<tag>`,
   run FULL guard suite + metric command. Improved -> keep commit, delivered
   ALONE immediately (see Delivery); equal/worse -> `git reset --hard`;
   unfixable crash -> log and move on.
4. Append one `results.tsv` row per experiment (commit/score/status/description).
5. Stop ONLY on program.md conditions: budgets exhausted or plateau
   (`stop-if` waves without keeps). Between waves spawn judges per
   `references/judge-prompt.md` for purely subjective dimensions.

If stuck: re-read scope files, combine near-misses, try radical angles —
never pause to ask the human "continue?".

## Delivery — every keep ships alone

No collecting keeps into batches, no squashing them into one patch. The
moment a keep commit passes the gate:

1. Its message body carries the marker line:
   `[korpach <tag>] primary=<score> | guard=green`
2. Push immediately, fast-forward only:
   `git push origin autoresearch/<tag>:refs/heads/korpach/<tag>`
   (first keep creates the remote branch; later keeps advance it).
3. Allowed surface: create/update `refs/heads/korpach/*` ONLY. dev, prod,
   foreign branches, `--force`, divergence-rewriting retries — NEVER.
   `korpach/<tag>` is the delivery shelf for the human integrator: they
   review the granular keeps and merge them onward (`--no-ff`) into dev/prod
   or route urgent fixes to `hotfix/*`; the loop itself never touches those.
4. Discards and crashes are never pushed: resets mean those commits do not
   exist anywhere.
5. Push failed (network/creds/diverged remote)? Log it in the journal, keep
   integrating locally, retry on the next keep. The loop never blocks on
   delivery.

## Hard rules

**Violating the letter of these is violating the spirit.**

- Read-only files (the prepare.py analog) are untouchable.
- Nothing is ever created beside the target project: run folders
  (`<tag>-ar`) and worktrees (`<tag>-wt-<k>`) live only under the workers
  root, grouped per project slug.
- Existing tests are never deleted, skipped, or weakened; test changes ride
  as separate reviewed commits. Bugfix = failing test FIRST, then fix
  (**REQUIRED SUB-SKILL:** use `test-driven-development` when writing tests).
- All mutation happens in worker worktrees; the main checkout receives only
  integration commits. Deterministic gate beats any judge opinion.
- `results.tsv` is never committed. Pushing IS automatic but strictly scoped:
  a lone fast-forward of `refs/heads/korpach/<tag>` right after each keep
  commit, nothing else (see Delivery).
- Target IS a live harness process -> kept commits accumulate normally, but
  switching the live install remains a manual human step.

## Common mistakes

| Mistake | Fix |
|---|---|
| One 30-minute mega-task | Split until it is 2–5 minutes with its own verify |
| Editing the main checkout directly | Worktree only; integrate by cherry-pick |
| Trusting worker-local green tests | Full guard suite at integration, always |
| Pausing to ask permission | Autonomy is the product; stop conditions live in program.md |
| Judge scored well, metric didn't move | Metric wins; judge is advisory |
| Keeps collected into one batch push or patch | Every keep pushes alone, the moment it passes the gate |

Full formats and protocols: `references/testing-protocol.md`,
`references/board-and-log.md`, `references/judge-prompt.md`.
