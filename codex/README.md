# xstack

xstack is a skill library for Codex, with an optional plugin install. It gives the agent a set of working habits: understand the code before editing it, design before building, prove the change on the real app, and ship small reviewable pull requests. You describe a goal in plain words. The agent picks a playbook for it, runs the steps, and reports back with evidence.

xstack is a port of [pstack](https://github.com/cursor/plugins/tree/main/pstack), a Cursor plugin by Lauren Tan. xstack adapts its skills, playbooks, and principles for Codex.

## What you get

- **`$poteto-mode` routes the task.** Give it a task and it matches one of 23 playbooks, such as bug fix, feature, refactoring, investigation, or opening a PR. It then runs the other skills as the steps need them. The name comes from Lauren Tan's GitHub handle, poteto. The skill captures her working style, and you can [generate your own](docs/guide/09-make-it-yours.md).
- **Skills you call directly.** `$how` and `$why` explain code and its history. `$architect`, `$arena`, and `$interrogate` design and stress-test a change. `$tdd`, `$unslop`, and `$no-comments` build and clean it. `$benchmark-checklist` vets a measured speedup or regression before you report it. `$create-formal-verification-skill` proves a key property, such as "a job never runs twice at once", in every case within a stated scope, where tests rarely reach. `$statechart` draws a TLA+ model or a Lean 4 proof and points out broken rules or gaps. There are 60 skills in total.
- **Skills that help you steer.** `$poteto-help` finds the skill, playbook, or principle that fits what you're trying to do and hands you a prompt to type. `$in-your-own-words` has the agent play back your goal and the problem before it starts. `$reframe` helps you name a problem in your own files and rewrites your request using terms it verifies against real sources. `$sharpen` aims a task at what you're really after, the way a top expert would approach it. `$ketchup` sums up what changed in a long chat since your last message, and `$ketchup-video` shows the same catch-up as a short subtitled video. `$correct` mines your history for mistakes you keep correcting and fixes each one where it can be enforced, such as types, lint, CI, or tests, before falling back to docs. `$no-prose` starts with existing agent instructions, replaces enforceable rules with checks, and tests which guidance is worth keeping.
- **24 named principles.** Rules such as Prove It Works, Subtract Before You Add, and Explain the Number. The agent applies them on its own and you can steer it by naming one.
- **Benny, an optional Slack bot.** It triages issue reports and tries to reproduce them. It is dormant until you [set it up](https://github.com/justinramos101/xstack/blob/main/automations/benny/README.md). Installing xstack turns on no automation.

## Install

### Skills (recommended)

With git and Node.js installed, clone xstack somewhere permanent, then link its rendered skills into Codex's user skills directory:

```sh
git clone https://github.com/justinramos101/xstack.git ~/.local/share/xstack
node ~/.local/share/xstack/scripts/install.mjs --user
```

Start a new Codex session and invoke `$setup-xstack`. Update with `git -C ~/.local/share/xstack pull --ff-only`, then rerun the installer to link any newly added skills. The installer preserves existing skills and reports conflicts before changing anything. For one project, run the installer with `--project` from that project's root. Keep the checkout: the skills are symlinks to it.

### Codex plugin (optional)

```sh
codex plugin marketplace add justinramos101/xstack
codex plugin add xstack@xstack
```

Or install xstack from the Plugins interface. **Already installed? Keep it.** The marketplace name, plugin identity, `codex/` source path, and skill names stay the same. Refresh with `codex plugin marketplace upgrade xstack`. Both methods provide the same workflows and helper prompts; the plugin is a convenient distribution option, not a runtime requirement. Use one method at a time to avoid duplicate skills. See [Manual install](docs/guide/01-setup.md#manual-install) for individual skills and switching methods.

## First task

1. Run `$setup-xstack`. It reads the models the Codex subagent tool offers, asks for a reasoning budget, and writes the roles into a marked xstack block in `~/.codex/AGENTS.md` for new sessions.
2. Run `$poteto-mode` with a concrete task and a way to tell when it's done:

```text
$poteto-mode the export writes duplicate rows when a retry lands mid-run. repro first, then fix and verify.
```

In Codex CLI or the IDE extension, type `$` to select a skill, or use `/skills`. In the desktop app, use the skill picker. Put the task in the same message. This guide uses `$skill-name` for skill invocations. Native commands such as `/goal` and `/plan` keep their slash syntax. See [Codex skill invocation](https://learn.chatgpt.com/docs/build-skills#how-codex-uses-skills).

Stuck, or unsure which skill fits? Run `$poteto-help`. The [guide](docs/guide/README.md) walks through a first task, verification, and overnight runs, and has a [glossary](docs/guide/README.md#glossary) for the terms the workflows use.

## What each workflow needs

Most of xstack needs nothing beyond git and Codex. A few workflows need other tools.

| You want to | You need |
| --- | --- |
| Open pull requests | The host’s PR tools, or an authenticated GitHub CLI (`gh`) or [Origin](https://cursor.com/docs/origin) CLI for the repository. |
| Babysit or ship pull requests | The host’s PR tools when available. The bundled GitHub watcher needs `gh` and [Bun](https://bun.sh). Origin’s CLI can watch checks directly. |
| Run the Orchestrate playbook, a multi-day program with many stacked PRs | `gh`, or the `origin` CLI on Origin, plus Bun. Orchestrate reads the order of a PR stack by walking the PR base chain through the forge, and keeps its bookkeeping with a bundled Bun script. No workflow needs Graphite. |
| Leave a task running overnight | Native Goal mode for ongoing work, or a scheduled task for later checks. An active-session watcher cannot resume an ended session. See [overnight work](docs/guide/07-overnight.md) for client and persistence limits. |
| Verify a change in a UI | A way to drive the app: a browser, a native-app driver, or a CLI. `$create-verification-skill` writes one for your project. |
| Formally verify a property | A verifier the project's developers can install, such as TLA+ for ordering bugs. `$create-formal-verification-skill` picks one and says why. |
| Check a TLA+ model and draw its statechart | On POSIX, Node 22.18–22.x or 23.6+, Bun 1.1.5+, or Deno 2+. On Windows, use supported Node. The compiler needs Java and TLC, supplied through `JAVA` and `TLA2TOOLS` or installed with [mise](https://mise.jdx.dev) on first use. [Statechart usage and migration](docs/guide/06-verify-and-ship.md#show-the-behavior-as-a-statechart). |
| Explain a Lean 4 proof | The same Statechart runtime and [Lean 4.34.1](https://github.com/leanprover/lean4/releases/tag/v4.34.1) with Lake. Set `LEAN_SYSROOT`, put both binaries on `PATH`, or use the automatic mise download on macOS or Linux. [Lean workflow](docs/guide/06-verify-and-ship.md#explain-a-lean-4-proof). |
| Run Benny | A Slack app, an event runner, credentials, and your explicit authorization. See the [Benny README](https://github.com/justinramos101/xstack/blob/main/automations/benny/README.md). |

When a bundled helper agent or model is missing, the workflow says so and uses what the Codex session offers. A missing app driver is different. UI verification then reports blocked, never a pass.

## Contributing

xstack tracks pstack release by release. The pinned upstream revision is in [docs/upstream.json](https://github.com/justinramos101/xstack/blob/main/docs/upstream.json). Edit skills and agents under `src/`, and Codex-specific data under `hosts/`. Skill invocation policy belongs in each source skill's `agents/openai.yaml`. Optional display metadata belongs there too. Keep `SKILL.md` descriptions focused on when the skill applies, with detailed instructions in the body and linked references. Then render the Codex distribution in `codex/`, commit it with the source change, and run the tests before opening a PR:

```sh
node scripts/build.mjs
npm ci
npm test
cd src/skills/poteto-mode/scripts && bun install --frozen-lockfile && bun run test && bun run typecheck
```

For the live model-checking tests, set `TLA2TOOLS` to the pinned TLC jar and make Java available on `PATH` or through `JAVA`. For live Lean tests, set `LEAN_SYSROOT` to the Lean 4.34.1 directory containing `bin/lean` and `bin/lake`. Linux CI downloads and checksums both toolchains.

A release is a version bump in `src/plugin.json`, the only place the version lives. The build copies it into the Codex manifests, and merging the bump to `main` tags and publishes a GitHub release. [Releasing](https://github.com/justinramos101/xstack/blob/main/docs/releasing.md) covers that and how to try a change before it ships.

Maintainers can opt into a [Codex Stop hook](https://github.com/justinramos101/xstack/blob/main/docs/codex-hooks.md) that checks generated output before a turn ends. Installing xstack does not enable it.

## License

xstack is MIT licensed. The original pstack work is by Lauren Tan. See [LICENSE](LICENSE).
