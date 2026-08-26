# Program template (the human-editable file)

This is the `program.md` analog from karpathy/autoresearch: the ONLY file the
human edits to steer a research run. The orchestrator fills it with the human
at activation, then obeys it. Copy it to
`{{ULTRA_WORKERS}}/<project-slug>/<tag>-ar/program.md`.

```markdown
# autoresearch program: <short goal phrase>

## Run
- tag: <e.g. jun12>          # branch: autoresearch/<tag>, must not exist yet
- repo root: <absolute path>
- workers root: {{ULTRA_WORKERS}}   # resolved by installer; -ar/-wt folders live here

## Goal
<One paragraph: what "better" means for this run. Examples: fewer bugs,
faster hot path, higher coverage, cleaner modules.>

## Scope
- in-scope paths: <globs/dirs>
- read-only (the prepare.py analog): <files the loop may NEVER modify —
  tests fixtures, eval scripts, generated code>

## Metric (ground truth)
- primary: <deterministic, lower/higher-is-better> measured by: <exact command>
- guard: <exact command that must stay green, e.g. npm test>
- tie-breaker (simplicity criterion): all else equal, simpler wins.
  A tiny gain that adds ugly complexity -> discard. Equal result with less
  code -> keep.

## Budget & pool
- mode: <simple | turbo>      # simple = 10 workers, wave rhythm; turbo =
                              # 30 workers kept busy nonstop, freed worker
                              # reloads instantly, tasks estimated >3 min
                              # get helpers
- workers: <N>                # durable subagents; simple default 10,
                              # turbo default 30
- task size target: <2-5 min each>
- max waves: <K or "until stopped">   # in turbo this counts checkpoints
                              # (integration rounds); there are no phases
- stop if: <K_waves> consecutive waves with zero keeps (plateau)

## Judge policy
- allowed only for: <subjective dims, e.g. readability>
- votes required: <1 or 2-of-3>

## Safety net (mandatory)
- wave 0: guard suite green + baseline row in results.tsv before ANY
  behavior-changing task; see testing-protocol.md
- min coverage to unlock change waves: <e.g. "smoke tests over in-scope
  public API" or "waived by human">
- bugfix rule: failing test first, fix second — no test, no integrate

## Safety
- local commits on the run branch: yes, autonomous
- delivery: EVERY keep commit is pushed ALONE and IMMEDIATELY to
  refs/heads/korpach/<tag> (fast-forward only, marker `[korpach <tag>] ...`
  in the commit body); no batching, no squashing; other branches and --force:
  NEVER; a failed push is logged and retried after the next keep — the loop
  never blocks
- if target IS the running harness process: kept work accumulates as commits,
  switching the live install stays a manual human step
```

Fill every field before starting. A program with an empty metric command is
invalid — refuse to start the loop until the human supplies one.
