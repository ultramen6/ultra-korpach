## What kind of change is this?

- [ ] Scenario pool (`community/<nick>/scenarios.md`)
- [ ] Skill improvement (templates / rubrics / wording) — evidence attached
- [ ] Platform adaptation (installer / harness support)
- [ ] Bench repo proposal
- [ ] Docs only

## Summary

<!-- 2–5 lines: what and why -->

## Evidence

<!-- For skill changes: paired shadow-run results.tsv excerpts or telemetry
     manifests (baseline vs candidate). For scenario pools: the probes plus one
     example answer each. For adaptations: installer output proving correct
     {{ULTRA_HOME}} resolution. -->

## Hard-rule checklist

- [ ] Frozen kernel untouched (testing-protocol floors, SKILL.md Hard rules)
- [ ] Scenarios append-only (no removals/softening)
- [ ] No hardcoded personal paths; `{{ULTRA_HOME}}` resolves via installer
- [ ] Tested with fresh-context agents, not just self-review
