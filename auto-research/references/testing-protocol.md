# Testing protocol (the safety net)

Nothing in the loop is allowed to break the project. Tests are the ground
truth that makes keep/discard decisions objective — the val_bpb analog.

## Wave 0 — build the safety net FIRST

Before any behavior-changing task is claimed:

1. Run the guard suite on a clean checkout. It MUST be green. Record the
   baseline row in results.tsv (`status=keep`, description=`baseline`).
   Red baseline -> stop, report to human, no research starts.
2. Audit the in-scope area: list public behaviors with NO test coverage.
3. If the suite is missing entirely or does not cover the goal area:
   the first wave is characterization tests ONLY — pin current behavior
   (even suspicious behavior) with passing tests. Bugs spotted while writing
   them become board tasks; do NOT fix them inside the test wave.
4. Behavior-changing tasks unlock only after the human-named goal area has
   at least smoke coverage, or the human explicitly waived it in program.md.

## Worker-side rules (every task)

- `type: bugfix` -> failing test FIRST (RED), then the fix (GREEN). A bugfix
  whose diff contains no regression test is incomplete: the orchestrator
  rejects it outright.
- `type: refactor` -> tests untouched and green. Any intended behavior change
  belongs to a separate task.
- `type: feature` -> tests written in the SAME diff.
- NEVER delete, skip (`.skip`, `.todo`, `@Ignore`), or weaken assertions of
  existing tests to make a suite pass. If a test looks wrong, open a
  `type: test-change` task with rationale; only the orchestrator integrates
  test changes, separately from code changes.
- Flaky test found -> report it, do not retry-loop locally to force green.
- Required sub-skill for writing any test: follow `test-driven-development`.

## Orchestrator-side gate (integration)

- Worker-local greens do not count by themselves. After applying a proposal
  to the main run branch, run the guard suite IN FULL plus the metric
  command. Only `guard green AND metric improved (or documented simplicity
  win)` earns a `keep` commit. Everything else resets.
- Watch guard runtime: if it exceeds the budget in program.md, split the
  suite (fast subset per task, full suite at integration) and record that
  policy in program.md. Never skip the integration run itself.

## Failure handling

- Suite red after apply and cause obvious within one look -> fix forward once;
  second failure -> reset, mark `.crashed.md`, move on.
- Candidate needs a test change to land -> integrate the code and its NEW
  tests together; modifications to EXISTING tests always ride as their own
  reviewed commit.
