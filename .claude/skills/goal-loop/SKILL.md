---
name: goal-loop
description: Improve something in small verified steps until a checkable finish condition holds. Use for /goal-loop, "keep going until X", or raising one metric.
---

# Goal loop

## Before the first change

1. Write the contract and show it to the user:
   - **Done means:** a condition a command can check.
   - **Check:** the exact command that decides it. Freeze it. Changing the check mid-run needs the user's approval.
   - **Budget:** the most attempts allowed. Default 8.
   - **Off limits:** files and actions this run must not touch. Deploys are always off limits.
2. Run the check now and record the baseline. If it already passes, or cannot tell good from bad, fix the check first.
3. Read `decisions.tsv` if it exists, so you do not retry a rejected idea.

## Each attempt

1. State one hypothesis that names a cause, not "try X".
2. Make the smallest change that tests it.
3. Run the check, then `npm run check`.
4. Better and green: commit only the files you changed. Otherwise undo only your own change.
5. Append a row to `decisions.tsv`: attempt, hypothesis, before, after, kept or reverted, evidence.

After two failures that share an assumption, write the assumption down and test it before another fix.

## Stop

Stop when the condition holds, the budget runs out, or the next step needs a product decision or an irreversible action. Never loosen the condition to finish.

Report the condition, baseline to final, attempts kept and reverted, and what remains unverified.
