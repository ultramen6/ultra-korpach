# Board, tasks, and results file formats

## Directory layout per run

Everything a run writes lives under the WORKERS ROOT (injected as
`{{ULTRA_WORKERS}}` by the installer) — never next to the target project.
Git branches stay in the project's own `.git`; only folders move out.

```
{{ULTRA_WORKERS}}/<project-slug>/
  <tag>-ar/               # everything this research writes
    program.md            # filled copy of program-template.md (human-approved)
    tasks/                # one file per task; status lives in the FILENAME
      <id>.queued.md
      <id>.claimed-<worker>.md
      <id>.proposed-<worker>.md
      <id>.integrated.md | <id>.discarded.md | <id>.crashed.md
    results.tsv           # karpathy-format ledger (never committed)
  <tag>-wt-1/ ... <tag>-wt-N/   # worker worktrees (git worktree add)
```

## Task file

Filename carries status, so claiming needs no shared-file edits and no locks:
claim = rename `7.queued.md` -> `7.claimed-w3.md` (`Move-Item`). If the move
fails because the source is gone, another worker took it — pick the next one.

```markdown
---
id: 7
wave: 2
type: bugfix        # bugfix | refactor | feature | test-gap | test-change | chore
area: lib/math-stats.js
---
# Fix median for even-length arrays
median() returns the upper middle for even-length input instead of the average
of the two middle values.
## Acceptance
- median([1,2,3,4]) === 2.5
- odd-length behavior unchanged
- regression test added (bugfix: failing test FIRST, then fix)
- existing tests still pass
## Verify
npm test
```

Rules: one task = one reviewable diff = 2–5 minutes of worker work. Every task
MUST carry acceptance criteria and a verify command. A task without a verify
command is invalid; send it back to the orchestrator. `type:` selects the
extra rules in testing-protocol.md (bugfix = red-green, refactor = untouched
green tests).

## Worker protocol

1. `Move-Item` the next `.queued.md` you can take (respect your area lock from
   the orchestrator) to `.claimed-<you>.md`.
2. Work in YOUR worktree only: `git worktree add
   {{ULTRA_WORKERS}}/<project-slug>/<tag>-wt-<worker>` once,
   then branch `ar/<tag>/<taskid>` per task. Never touch the main checkout.
3. Make the change, run Verify until green, commit on the branch.
4. Rename to `.proposed-<you>.md` and report via send_message:
   `PROPOSED <taskid> branch=ar/<tag>/<taskid> evidence=<one line>`.
5. Immediately claim the next queued task. If none remain in your area, take
   any queued task the orchestrator marked `free`; if the board is empty,
   ask the orchestrator for refill work (cross-review / scouting).

## Orchestrator integration (serial, never parallel)

For each proposal in arrival order:
1. In the MAIN checkout on branch `autoresearch/<tag>`:
   `git cherry-pick` (or apply the diff of) the worker's branch.
2. Run guard + metric commands.
3. Improved? `git commit` stands -> task -> `.integrated.md`, append results.tsv
   with status `keep`. Then deliver at once: marker
   `[korpach <tag>] primary=<score> | guard=green` into the commit body, then
   `git push origin autoresearch/<tag>:refs/heads/korpach/<tag>`
   (fast-forward; failure -> journal it, retry after the next keep, never
   force). Else: `git reset --hard` back -> `.discarded.md`, log status
   `discard`. Crashed and not trivially fixable -> `.crashed.md`.
4. Report keep/discard to the worker so it stops re-proposing that idea.

## Turbo-mode extras (`mode: turbo`)

- Saturation accounting: the orchestrator tracks per-worker busy/idle state
  every reload cycle. Idle worker time is treated as an orchestrator BUG and
  fixed the same cycle: deeper backlog, task split, helpers. The pool grows
  beyond 30 only while the serial integrator still drains proposals without
  a growing queue — more workers behind a choked integrator just adds waste.
- Queue depth stays above the active worker count at all times; when it
  thins, the orchestrator refills BEFORE integrating the next proposal.
- Reload-on-free: a worker that just reported PROPOSED claims the next
  queued task immediately; verdicts catch up asynchronously.
- Helpers for heavy tasks: a task estimated at >3 minutes gets helper
  subagents on disjoint sub-pieces (failing test, bench, call-site map).
  Helpers needing runnable code add their own `<tag>-h<k>` worktree under
  the same workers root; they never enter another agent's worktree or touch
  the board, report to the owning worker, and the owner merges their output
  and remains the single PROPOSED author.

## results.tsv (inherited verbatim from karpathy/autoresearch)

Tab-separated, header row, NOT committed to git:

```
commit	score	secondary	status	description
a1b2c3d	2.50	guard:ok	keep	baseline
b2c3d4e	2.30	guard:ok	keep	median even-length fix + tests
c3d4e5f	2.31	guard:ok	discard	rewrite slugify with regex cache
d4e5f6g	0.00	guard:fail	crash	introduce memoization, broke API
```

- `score`: primary metric AFTER integrating this candidate (0 / guard:fail for crashes)
- baseline row first, always status `keep`
- this file is untracked; it is the human's morning newspaper
