# Verify the result and open a PR

"It compiles" is not evidence. The [Prove It Works principle](../../src/skills/principle-prove-it-works/SKILL.md) makes the agent check the real artifact before it reports success, and your job is to make "the real artifact" checkable. This page covers stating a finish condition, vetting a measured number, generating a verification skill for your app, formally verifying a property tests rarely reach, opening the PR, and driving it to merged.

Verification is the slowest step in most agent work, because it's the step that usually waits on a human. Make the agent able to do it, and you stop being the bottleneck. Skip it, and running more agents only gets you more unchecked work to review.

![A prototype plane flies a real test course while she times it with a stopwatch and robots film and checklist the run; the terminal reads verify: pass, evidence: captured.](./images/verification.jpg)

## State the finish condition up front

Put what done means in the first prompt, in whatever words fit:

```text
$poteto-mode add json output to this command. text output stays byte-identical, the json parses, both run against the sample project. show me the evidence.
```

Now the agent has three checks it can run. When the reply comes back, it should carry the exact commands and outputs. If a check couldn't run, a good reply says "inconclusive". Treat a confident reply without evidence as a warning.

Match the check to the change:

- A CLI change runs the real command.
- A UI change walks the changed flow in the running app. When it must match a reference pixel for pixel, the [Visual parity playbook](../../src/skills/poteto-mode/playbooks/visual-parity.md) diffs screenshots against a frozen baseline instead of judging by eye.
- A parser or migration replays a saved input.
- A perf change compares before and after profiles.
- A storage change reads back the written value.

Ask for the proof as an artifact you can inspect yourself: the failing test and then the passing one, a before-and-after video, the trace, the screenshot. If the fix already merged, ask for the same check again on main. An artifact beats a plausible explanation, because you can challenge it without replaying the whole run.

For a small diff you don't fully trust, [`$blast-radius`](../../src/skills/blast-radius/SKILL.md) finds what it could break elsewhere. It finds the one fact that makes the change safe and proves that fact by running code, not by arguing for it.

## Vet a measured number with `$benchmark-checklist`

A before-and-after number is the easiest evidence to get wrong by accident. A warm cache, a debug build on one side, or work that never ran inside the timed region can each produce a convincing speedup. Before measuring, write down the decision, the size of the effect that would change it, and how much the baseline varies. To vet the result, run the checklist.

```text
$benchmark-checklist vet the export speedup before it goes in the pr
```

[`$benchmark-checklist`](../../src/skills/benchmark-checklist/SKILL.md) asks seven questions and wants evidence from a run for each:

1. What limits the number, and why isn't it double?
2. Did every side run tuned the way production runs?
3. Does the result break a physical limit, like disk bandwidth or core count?
4. Did anything error or return wrong output?
5. Does it reproduce over alternating runs, with a median and a range?
6. Does it matter end to end, on the path a user waits on?
7. Did the work actually happen inside the timed region?

The verdict comes back as faster, slower, no measurable difference, or inconclusive, with the run count, range, and limiter. It says inconclusive when it can't name the limiter or a side ran untuned. `$poteto-mode` already runs the checklist inside the Perf issue and Hillclimb playbooks, so you type it yourself when you measured something outside them, or when someone else's number looks too good. It's the working form of the [Explain the Number principle](../../src/skills/principle-explain-the-number/SKILL.md).

## Create a project verification skill

The UI bullet above hides a real requirement. The agent needs a scripted way to drive your app. If your project already has one, skip this section. If not, run:

```text
$create-verification-skill
```

[`$create-verification-skill`](../../src/skills/create-verification-skill/SKILL.md) interviews the repository, not you. It works out what a user touches, how the app launches locally, what can drive it (an existing harness first, otherwise browser and CDP, a PTY, or plain HTTP), what evidence proves behavior, and whether two instances can run side by side. It asks you only what the code can't answer.

It writes `.agents/skills/verify-<app>/`. That directory holds agent-facing instructions with exact Launch, Doctor, Drive, Evidence, and Cleanup sections, a Helpers section for any script it ships, plus a feature map under `features/`. The feature map indexes what the app does and what result proves each feature works. The skill ships a [worked feature-map example](../../src/skills/create-verification-skill/references/feature-map-example/) with a README index and one file per feature. Each feature file has the same four sections: sub-features, how to reach it, how to drive it, and gotchas. Before handing it over, the generator proves the skill once end to end: launch, doctor check, drive one feature, capture evidence, clean up, then confirm the evidence survived the cleanup. If that proof fails, don't use the output.

From then on, "verify it in the app" is a step any agent can execute, in this repo, with no setup conversation. Name it in the prompt when you want the proof in a specific form:

```text
$poteto-mode build the bulk-archive action. use $verify-<app> to verify your changes and show me a video and screenshots as proof.
```

```text
$poteto-mode repro this with $verify-<app>. if it repros on main, fix it and show me a video as proof.
```

Once the verify skill works, a [`$swarm`](../../src/skills/swarm/SKILL.md) can split a full pass by feature-map entry and aggregate the results. A swarm of verifiers also confirms a perf win over a big enough sample, or fuzzes the app for regressions before a PR ships.

Treat the verification skill as infrastructure, not a one-off. Commit it, so every person and every agent on the team drives the app the same way. Then [build the lever](../../src/skills/principle-build-the-lever/SKILL.md). When agents keep writing throwaway scripts to click through the app, ask for a small control CLI that the skill calls instead. Agents spend fewer tokens, and every run becomes repeatable. A CLI that agents use well has these traits:

- A few composable commands, each doing real work, rather than many thin ones.
- A `--dry-run` option on anything destructive.
- Subcommands that reveal features gradually instead of all at once.
- Error messages that say what to do instead.
- Rich `--help` text.
- Machine-readable output, such as JSON.

While you're there, make the dev setup repeatable too: seeded data, test users, and one command that brings the environment up the same way every time.

## Keep the verification skill honest

Apps change, and feature maps go out of date. Run this daily during active development. A [scheduled task](./07-overnight.md#schedule-a-follow-up-in-the-same-chat) can run the check when its required project and tools are available:

```text
$maintain-verification-skill
```

[`$maintain-verification-skill`](../../src/skills/maintain-verification-skill/SKILL.md) audits the generated skill: one read-only source reader per feature in parallel, then one live pass that drives every mapped feature. It ends in exactly one of three outcomes. `clean` means full coverage and nothing to ship. `changed` means one PR of proven corrections, confined to the verification skill's own directory. `blocked` names the blocker. It never edits product code. If the live pass catches a product regression, it reports the regression instead of editing the docs to match.

## Prove a property with a formal verification skill

A verification skill proves the paths you drive. Some bugs live on paths nobody drives: two retries that overlap, a lock that expires mid-write, a state change that arrives out of order. Tests rarely reach those cases. For code where such a bug is costly, run:

```text
$create-formal-verification-skill
```

[`$create-formal-verification-skill`](../../src/skills/create-formal-verification-skill/SKILL.md) picks the target from the code: a promise the code makes, where a break harms users and tests rarely reach the case that breaks it. It picks the strongest target, not the easiest to verify. Name an area or a bug to start there instead:

```text
$create-formal-verification-skill the job lease and retry logic. a job must never run twice at once.
```

The question picks the tool. Whether events can happen in a bad order suits a model checker over a small model of the design, and TLA+ is the default for that in any language. Whether the code behaves for every input suits a verifier that runs on the code. If no verifier runs on your language, the agent says so and tests the real code with generated inputs, not a hand-written model of the function. A property that must hold at every size can need a proof. The agent tells you which tool it chose and why.

It verifies one property and shows that property failing on a broken variant of the code, because a check you've never seen fail proves nothing. When the current code already breaks the property, you get the counterexample as a short sequence of steps in your code's terms. The property stays as stated, so the finding stays a finding. Product code doesn't change unless you ask.

It writes a project-local skill under `.agents/skills/` that tells the next agent whether a change touches the verified code, how to run the check with one command, and how to tell a real bug from a modeling error. Before handing it over, the generator follows that skill once on a scratch change that breaks the property, and the check must catch it. The handoff says what was verified, with which tool and bounds, what the check found, and what it doesn't cover. A pass covers the model or the bound, not the whole system.

The skill also records which code each check covers and the commit where the check last matched it. Merges and refactors that skip the skill can leave the check passing on a description of code that's gone. After them, run [`$maintain-formal-verification-skill`](../../src/skills/maintain-formal-verification-skill/SKILL.md). It updates the verification from the code, reruns it, shows that each updated check can still fail, and tells you whether each failure is drift in the verification or a bug in the code.

## Show the behavior as a statechart

A counterexample in model terms convinces you. The PM or designer who owns the behavior needs to see it in their terms. Run:

```text
$statechart what the user sees when they edit a note offline
```

[`$statechart`](../../src/skills/statechart/SKILL.md) checks a TLA+ model with TLC and draws the result in Mermaid. Write the reader’s rules as invariants. The report gives a path to each violation and names any rules TLC could not finish checking. Replay a reported bug against the real application before presenting it as an application defect.

From the installed skill directory, run `scripts/statechart SPEC.tla --out RUN_DIR` on POSIX. On Windows, use `node scripts/statechart.ts SPEC.tla --out RUN_DIR`. Pick a new or empty output directory for each run. Read `report.md` and the TLC output there. When the model exceeds 500 states, the chart covers only counterexamples, so a passing model above that size produces a report alone.

**Migrating from xstack 0.8.** Replace `from-spec` with the spec path and use `--view` for reader-facing labels. The compiler writes `report.md` in place of `stories.md` and `summary.json`. For an old `--fixed` or `--against` comparison, check both specs in separate directories and compare their reports. For a `from-chart` design, write its agreed behavior as a TLA+ spec first. To reproduce an old `--expect-broken` reachability check, keep the named invariant and inspect its counterexample. Exit status 1 means a rule broke. For an image, follow the [SVG rendering instructions](../../src/skills/statechart/references/render.md).

## Explain a Lean 4 proof

```text
$statechart explain Ledger.balance_ok in Ledger.lean. Which assumptions does it depend on?
```

For a trusted Lean 4.34.1 project, run `scripts/statechart /path/to/Ledger.lean Ledger.balance_ok --out RUN_DIR` from the installed skill directory, or use `node scripts/statechart.ts` with the same arguments on Windows. Use a temporary copy of a Lake package because setup can change the checkout. Add `--tactics` to see the raw proof steps.

Start with `lemmas.mmd` to see dependencies. For tactic proofs, open `proof.mmd` to follow the branches. The [Lean report](../../src/skills/statechart/references/lean.md) explains gaps, failed steps, native computation and custom axioms. Exit 1 flags a finding worth reviewing. A clean result covers only the named theorem. Run the project build separately.

## Open the PR

```text
$poteto-mode open the pr. small ordered commits, evidence in the description.
```

The [Opening a PR playbook](../../src/skills/poteto-mode/playbooks/opening-a-pr.md) organizes the work into small commits, cleans the diff, and opens a PR with a short explanation and verification evidence. Independent PRs target trunk. Each dependent PR targets the branch it builds on.

The playbook talks to GitHub through the `gh` CLI. If you use [Origin](https://cursor.com/docs/origin), Cursor's git host, and its `origin` CLI is installed and can resolve the repository, the playbook uses that instead. No workflow needs Graphite.

## Drive the PR to merge-ready with Babysit

An open PR starts collecting blockers immediately. Checks fail, reviewers comment, trunk moves. Hand that churn to the [Babysit playbook](../../src/skills/poteto-mode/playbooks/babysit.md):

```text
$poteto-mode babysit this pr. get it green.
```

Babysit checks the lowest unmerged PR first. On GitHub it uses the bundled [Bun](https://bun.sh) watcher. On Origin it uses the Origin CLI. It checks conflicts, review threads, then CI. A conflict or stale base goes to the branch owner for a rebase. For a review comment it verifies the claim against the code and replies with the fix or the evidence for dismissal. You can ask for a single status check.

```text
$poteto-mode check on pr 123. anything outstanding?
```

Babysit stops at merge-ready. It never merges, even with everything green, because merging is a different decision.

## Land the stack with Shipping

Green is not the same as safe. When you're ready to land a stack, or a single PR, say so:

```text
$poteto-mode land the stack.
```

The [Shipping playbook](../../src/skills/poteto-mode/playbooks/shipping.md) verifies each PR independently before it merges anything. One fresh agent per PR proves the behavior live, and the agent that judges a change is never the one that wrote it. Then Shipping lands only the contiguous verified run from the bottom, one PR at a time through whichever forge the PRs live on, and reports the first PR that breaks the chain. The lowest unmerged PR is called the frontier. Shipping keeps it green before it looks at anything above it. A verified PR above an unverified one waits, because merging it would pull the gap in underneath.

Next: [Run work while you sleep](./07-overnight.md).
