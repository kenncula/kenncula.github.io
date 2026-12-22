# kenncula.github.io

Personal site: React 18, Vite, Tailwind 3. One scrolling page (`src/pages/Home.jsx`) built from Intro, Education and Projects.

## Commands

- `npm run check`: lint and build. Must pass before work is done.
- `npm run verify`: build, open the site in a browser at desktop and phone width, save screenshots to `.verify/`. Run it for any visible change and look at the screenshots.
- `npm run deploy`: publishes the live site. Only when the user asks.

## Working here

- Before editing, restate the goal and the smallest change that meets it.
- Report what you ran and what it showed. Say plainly what you did not check.
- Resume facts (employers, dates, numbers) come from the user. Never invent or embellish them.
- About, Blog and Contact in `src/pages/` are not routed. Changing them changes nothing on the site.

## Rules and what enforces them

When the user corrects a mistake a second time, enforce it with code and update this table.

| Rule | Enforced by |
|---|---|
| Lint and build pass before finishing | Stop hook, `.claude/hooks/stop-gate.sh` |
| Nav links resolve, no uncaught errors, no sideways scroll | `npm run verify` |
| Deploys and force pushes need approval | `ask` rules in `.claude/settings.json` |
| Resume facts are never invented | Nothing. Needs human review |
