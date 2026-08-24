# Candidate runs

One folder per meta-generation, named by tag (`runs/<tag>/`):

```
runs/<tag>/
  skill-copy/          # full copy of the skill at generation start
  shadow-baseline.tsv  # results.tsv from baseline-skill shadow run
  shadow-candidate.tsv # same program, candidate skill
  decision.md          # KEPT or DISCARDED + evidence one-pager
```

Old run folders are never edited after decision.md is written.
The current best skill = last KEPT candidate (or installed v1 if none).
