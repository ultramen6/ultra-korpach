# Benchmark policy

Paired shadow runs need stable ground. Use small repos with fast guards.

- Bench #1: `ultra-korpach/testbed/` (already exists; own git repo).
- Add Bench #2/#3 when meta-loop starts producing keeps: pick repos with
  DIFFERENT shapes (e.g. one CLI tool, one tiny web package) so skill changes
  generalize instead of overfitting one codebase.
- Each bench repo gets ONE frozen program file (stored here as
  `bench/<name>.program.md`) reused verbatim across paired runs; changing a
  bench program invalidates historical comparisons — log it in lessons.jsonl.
