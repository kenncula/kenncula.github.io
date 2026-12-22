# Working with AI agents: a playbook

Based mainly on Lauren Tan's (@poteto) published agent setup, [pstack](https://github.com/cursor/plugins/tree/main/pstack), read at commit `0e62c98`. Claude Code details come from its official docs. This repo is the worked example.

## The idea in one paragraph

An agent is only as good as the check it can run on itself. Give it a real pass/fail signal, and it can iterate without you. Turn each repeated mistake into code that blocks it, and it improves over time. Add more agents last, because a weak loop run ten times makes ten times the mess.

## Her principles worth learning first

| Principle | What it means | Here |
|---|---|---|
| Prove it works | Check the real thing. "It compiles" and "the agent said so" do not count. | `npm run verify` |
| Encode lessons in structure | Writing an instruction a second time means it should be code. | Rule table in `CLAUDE.md` |
| Sequence verifiable units | One small change, one check, then the next. | `/goal-loop` |
| Laziness protocol | Smallest change that solves the problem. Prefer deleting. | `CLAUDE.md` |
| Attack the premise | Two fixes failed on the same assumption? Test the assumption. | `/goal-loop` |
| Never block on the human | Agents proceed on reversible work and stop for irreversible work. | `ask` rules |

When an agent repeats a mistake, her `/correct` skill fixes it at the highest level that works:

1. Architecture: make the mistake impossible.
2. Types, lint or CI: make it fail, with an error that names the fix.
3. Tests: catch the broken behavior.
4. Docs: last, for judgment calls. "Nothing fails when an agent skips them."

## The loop

1. Check the finish condition.
2. Make the smallest justified change.
3. Verify against the real artifact.
4. Commit if it helped. Discard it if it did not.
5. Log one row. Repeat.

Every loop needs these five parts:

| Part | Question | Weak | Strong |
|---|---|---|---|
| Goal | What does done mean? | "Make the site faster" | "Total image weight under 3 MB, `npm run verify` passes" |
| Check | Which command decides? | "Looks good" | One frozen command |
| Budget | When does it give up? | None | "Stop after 8 attempts" |
| Memory | What was tried? | Chat history | `decisions.tsv` |
| Fence | What can it not touch? | "Be careful" | Permission rules, a separate branch |

An agent under pressure to pass can weaken the check instead of fixing the work. Freeze the check, and read any change to it yourself.

## Which tool when

| Situation | Use |
|---|---|
| A fact about the project the code does not show | `CLAUDE.md`, kept short |
| A rule that must always hold | Hook, permission rule, lint or test |
| A procedure you keep retyping | A skill in `.claude/skills/` |
| Keep working until a condition holds | `/goal <condition>, or stop after 10 turns` |
| Watch something that changes outside the session | `/loop` |
| Bulky research, or a reviewer who has not seen the reasoning | A subagent |
| Several independent tasks | Parallel sessions, one worktree each: `claude -w <name>` |

`/goal` is judged by a model that reads the conversation and runs nothing itself. Phrase the condition so the check's output has to appear, such as "`npm run verify` prints PASS".

## Learn it in five levels

Move up when you can do the exit test, not when a week has passed.

**1. One task, watched.** Ask for a restatement first, then one small change, then evidence.

> Restate the problem in your own words. Don't change code yet.

Exit test: you can say what the agent verified and what it did not.

**2. A real check.** Get `npm run check` green, then use `npm run verify`. Break something on purpose and confirm the check fails.
Exit test: you trust a PASS enough not to re-test by hand.

**3. A bounded loop.** Run one while you watch:

> /goal-loop Reduce the total size of images in public/. Done means under 3 MB and npm run verify prints PASS. Budget 6. Images must still look right in the screenshots.

Exit test: `decisions.tsv` explains each kept and reverted attempt.

**4. Compounding.** After each session, ask which correction you made twice, and turn it into a check.
Exit test: a rule moved from "Nothing" to a real enforcer in the table.

**5. Unattended and parallel.** Her bar before leaving a loop alone:

- You have done the task once, or watched it done.
- The agent has the tools and signals you would use.
- Every stage proves its work and can stop the line.
- You have read transcripts and turned repeated failures into checks.

Exit test: you audit the log in the morning instead of redoing the work.

## Start another project this way

1. `CLAUDE.md`: commands, facts the code does not show, and the rule table. Under a page.
2. One `check` command: lint, types, tests, build.
3. One `verify` command that uses the product as a user would: a browser for a site, a real invocation for a CLI, requests for an API.
4. `.claude/settings.json`: ask before irreversible actions, and a bounded Stop hook that runs `check`.
5. Run the same `check` in CI.
6. Copy `.claude/skills/goal-loop/`.

Add nothing else until a repeated mistake asks for it.

## Using pstack itself

It installs in Claude Code:

```
/plugin marketplace add cursor/plugins
/plugin install pstack@cursor-plugins
```

Start with `/pstack:poteto-help`, `/pstack:correct` and `/pstack:create-verification-skill`. Hold off on the parallel and autopilot workflows until level 5. They run several agents, which costs more, and her defaults favor acting without asking, including on team chat and tickets.

## Sources

- [pstack](https://github.com/cursor/plugins/tree/main/pstack): README, guide, principles and playbooks, read directly.
- Claude Code docs, read directly: [best practices](https://code.claude.com/docs/en/best-practices), [hooks](https://code.claude.com/docs/en/hooks), [goal](https://code.claude.com/docs/en/goal).
- Worth your time, seen only as search summaries here: her talk [All Code Is Slop (Except Mine)](https://ai.engineer/talks/O_zcc6Xl12g-all-code-is-slop-except-mine), the [Syntax #1064 interview](https://syntax.fm/show/1064/stop-writing-markdown-for-your-ai/transcript), her article [How I Use Cursor](https://x.com/poteto/article/2058975157503570132), and Addy Osmani's [Practical Loop Engineering](https://addyosmani.com/blog/practical-loop-engineering/).
