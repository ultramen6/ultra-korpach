# Telemetry manifests (derived, read-only toward combat projects)

Combat cells never write for you and never know about you. You derive
manifests yourself from their standardized traces, which live under the
WORKERS ROOT (see `config.local.md`, key `ULTRA_WORKERS`):

- `<workers-root>/<project-slug>/<tag>-ar/results.tsv`
- `<workers-root>/<project-slug>/<tag>-ar/tasks/` statuses
- git history of the run branch `autoresearch/<tag>` (in the project's `.git`)

Write one manifest per reviewed combat run to `telemetry/<project>-<tag>.json`:

```json
{
  "project": "C:/path/to/combat-project",
  "tag": "jun12",
  "reviewed_at": "2026-07-01T12:00:00Z",
  "window_hours": 9.5,
  "keeps": 23,
  "discards": 31,
  "crashes": 6,
  "integration_crash_rate": 0.167,
  "post_integration_regressions": 1,
  "keeps_per_hour": 2.42,
  "cost_note": "worker-minutes only; token counts unavailable",
  "notes": "3 crashes from oversized tasks in wave 4"
}
```

Rules:

- `post_integration_regressions`: kept commits that later required a guard fix
  — check later runs' logs referencing earlier tags.
- Derivation is read-only: never edit anything inside a combat project.
- Re-deriving an existing manifest overwrites it only with fresher data for
  the same project+tag; append `supersedes` if materially different.
