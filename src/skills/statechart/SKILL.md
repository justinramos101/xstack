---
name: statechart
description: "Use $statechart to check a TLA+ model and show paths to broken rules, or explain a Lean 4 theorem with a dependency graph, proof tree and audit of gaps and assumptions."
---

# Statechart

Choose the workflow for the input. Use the operator’s words for labels. Keep specs, views and output under `.agents/state/xstack/<run-id>/statechart/` unless the user names another scratch directory. Keep these files out of Git. Give each check a new or empty `--out` directory.

The POSIX launcher selects Node 22.18–22.x or 23.6+, Bun 1.1.5+, or Deno 2+. On native Windows replace the launcher with `node --disable-warning=ExperimentalWarning "<this skill directory>/scripts/statechart.ts"` using supported Node. View modules execute code. Inspect them before running.

## Check a TLA+ model

Read [TLA+ models](references/tla.md) to write the spec, label transitions and interpret the report. Write the agreed rules as invariants. Use small bounds and state what the model leaves out.

```sh
"<this skill directory>/scripts/statechart" SPEC.tla [--config FILE] [--view FILE] --out DIR
```

Set `TLA2TOOLS` to the TLC jar and `JAVA` to the Java executable, or let mise install them with network access. The config defaults to `SPEC.cfg`. Exit 0 means the rules hold within the model. Exit 1 means a rule broke. Check `report.md` for rules left unchecked on reruns.

Show `chart.mmd` and the numbered path to each broken rule in the operator’s words. Disclose steps hidden by the view. Above 500 states the chart only shows bug paths, so a passing run may have no chart. Replay each bug path against the application before reporting a defect. If it fails to reproduce, check the model first.

## Explain a Lean 4 proof

Read [Lean 4 proofs](references/lean.md) for chart labels, view exports and trust rules. Use a full theorem name or a unique dotted suffix in the file. Lean elaborates project code. Run only trusted inputs. For Lake projects, use a temporary copy that preserves relative dependencies, outside any parent Lake project. `lake setup-file` can write `.lake/` and `lake-manifest.json`.

```sh
"<this skill directory>/scripts/statechart" FILE.lean THEOREM [--view FILE] [--tactics] --out DIR
```

Use Lean v4.34.1. The command checks `LEAN_SYSROOT`, then Lean and Lake on `PATH`, then a checksummed mise download on supported Linux and macOS hosts. Standalone files need no project pin. Keep existing project pins intact. Use `--tactics` for raw tactic lines in the proof tree.

Lead with the verdict in `report.md`. Exit 0 means the named proof closes with at most the standard axioms. Exit 1 flags a gap, failing step, open goal, native computation or custom axiom. Show `lemmas.mmd` first, then `proof.mmd` if present and useful. List the shortest paths to gaps, assumptions and any supporting lemmas hidden by the view. Verify the project build separately.

## Hand off

Read the report on exits 0 and 1. Exit 2 means the check failed to run or finish. Exits 130 and 143 mean interruption. Never treat those as evidence about the model or proof.

Show charts in Mermaid blocks and give the command to regenerate them with a fresh output path. For a requested image or a chart too large to read as text, [render an SVG with Pele](references/render.md) unless the operator requested another renderer.
