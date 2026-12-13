# pstack 0.15.51 adoption review

Reviewed December 13, 2026 against xstack 0.10.0 at `12c6fd9`. Three commits touched [pstack since 0.15.48](https://github.com/cursor/plugins/compare/9e278fe4d4ecd8bfe98b1b79bf4be662efb338cc...aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb). The [new pin](upstream.json) and upstream main at `67f6abc` have the same pstack tree, `defc489`.

## Statechart

Adopted the [Lean 4 compiler](https://github.com/cursor/plugins/commit/4d5593ed7f5d978ab643800443aad3d8c131d289) and [workflow revision](https://github.com/cursor/plugins/commit/eb55343ae3a4756eb49fee9367d1e870992414b4). Codex loads the relevant model or proof reference on demand. Both paths use one output writer and keep xstack’s run-local scratch directory.

**A replay could appear to prove the wrong theorem.** At the upstream pin, setting `STATECHART_LEAN_REPLAY` to the Clean fixture and asking for `Wrong.main` in a missing `Clean.lean` produced a clean report for `Clean.main`. The [upstream extractor](https://github.com/cursor/plugins/blob/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb/pstack/skills/statechart/scripts/lean/run.ts) accepted matching short names. We moved replay and simulated processes into a test toolchain and check the returned file and qualified theorem against each request. The [CLI tests](../src/skills/statechart/scripts/test/lean-cli.test.ts) cover both mismatches.

The renderer tests use the repository lockfile. Linux CI uses the same checksummed [Lean 4.34.1 release](https://github.com/leanprover/lean4/releases/tag/v4.34.1) as the compiler so live extraction runs alongside fixture tests.

## No Prose, Eval and Reframe

Adopted the [December 3 change](https://github.com/cursor/plugins/commit/aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb), including both help recipes. [Codex invocation policy](https://learn.chatgpt.com/docs/build-skills#optional-metadata) makes `$no-prose` explicit. An audit leaves files untouched. Pruning requires evidence for the affected text and preserves mandatory guardrails.

A separate checkout can still inherit instructions and skills. The [Eval playbook](../src/skills/poteto-mode/playbooks/eval.md) checks actual context and exposure, uses session-scoped history, and discloses missing independent judgments. The existing coding and judgment defaults were both available in the Codex model list at review time, so this sync keeps user role settings intact.
