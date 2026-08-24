# Judge prompt (LLM-as-judge, subjective dimensions only)

Deterministic commands decide correctness and performance. Judges are ONLY
for dimensions no command can measure (readability, API taste, comment
quality). Judges never override the guard suite or the metric.

## When the orchestrator calls a judge

Spawn a subagent with: the diff, the surrounding files, program goal, and the
rubric below. For close calls use 2-of-3 votes with independent subagents.

## Rubric text (send verbatim)

```
You are scoring a candidate change for an autonomous code-research run.

Goal of this run: <paste from program.md>

Score these dimensions 0–5:
- readability: would a maintainer understand this in 6 months?
- fit: does it match existing style/structure, or fight it?
- complexity cost: lines of code vs benefit. karpathy simplicity criterion:
  a tiny gain that adds ugly complexity is NOT worth it; equal result with
  LESS code is a strong win.
- risk: what could this break that tests don't cover?

Output STRICT JSON only:
{"readability": n, "fit": n, "risk": n,
 "verdict": "keep" | "discard",
 "one_line": "<why>"}

verdict rules: any dimension <=1 -> discard. Sum <8 -> discard unless
simplicity win documented. Do not restate the diff; judge it.
```

## Orchestrator decision

Judge verdict is advisory: `discard` blocks integration, `keep` still requires
the deterministic gate (guard green + metric improved). Record judge verdicts
in the results.tsv description column (`judge:2of3-keep`).
