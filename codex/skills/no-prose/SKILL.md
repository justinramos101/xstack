---
name: no-prose
description: "Use $no-prose to audit agent instructions, replace enforceable rules with code or checks, and test which remaining guidance agents need."
---

# No Prose

Work within the files or directories the user names, defaulting to the repository. For an audit-only request, report findings and proposed checks without editing files or launching trials. Leave personal Codex settings and installed skills alone.

## Find what the agent reads

Inventory agent-facing Markdown in scope, including `AGENTS.md`, `AGENTS.override.md`, `.agents/skills/`, project rules, other agents’ instructions, and relevant specs and architecture docs. Trace generated files to their source. Count bytes per file and in total for multi-file changes. Classify each claim separately.

1. **Already enforced.** Confirm the code, types, scripts or checks cover the same scope. Remove redundant instructions at their source.
2. **Enforceable.** Apply [Encode Lessons in Structure](../principle-encode-lessons-in-structure/SKILL.md). Put the rule in a type, API, lint with an actionable message, or test. Show the check rejecting a real violation and accepting the intended behavior before removing the claim.
3. **Judgment.** Keep shared guidance short. Move task-specific advice into the skill or scoped instructions that need it.

Preserve operational, security, authorization and policy requirements until verified enforcement covers them. Exclude those requirements from pruning trials. If nothing remains to test, or a short file only needs essential guardrails, finish with the changes and evidence.

## Test what remains

Follow the [Eval playbook](../poteto-mode/playbooks/eval.md). Pick one or two representative repository tasks with automated probes. Before trials, record the rule for keeping more text, such as a median improvement of at least two rubric points with no probe regressions.

For each task and model, run three fresh isolated trials per condition using the same source snapshot and settings. Vary only the eligible guidance.

- **Full** includes the remaining instructions, docs and skills.
- **Domain** keeps only domain guidance.
- **Minimal** keeps only essential root instructions, with no optional skills or extra docs.

Check the effective instructions and skill catalog in each environment. A fresh checkout can still inherit global instructions, user skills or conversation history. Preserve mandatory rules in every condition. If isolation, permission or transcript evidence is missing, report the limitation and leave affected text in place.

## Decide

Compare blinded diffs and built artifacts. Report bytes before and after, median scores and ranges, probe results, unopened docs and skills, leaks, and where extra text helped or hurt. Separate automatically loaded instructions from observed file opens. If a group changes the result, isolate the responsible text before attributing an effect to one file.

Apply the recorded rule to the tested text in scope. Keep inconclusive cases. Turn recurring failures into checks where possible, regenerate derived copies, and verify the result.
