#!/usr/bin/env bash
# Blocks the end of a turn once if site code changed and `npm run check` fails.
# If the retry still fails, it lets Claude stop and warns the person instead of looping.
set -u
input=$(cat)
cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

site=(src public index.html package.json package-lock.json '*.config.js')
if [ -z "$(git status --porcelain -- "${site[@]}")" ] &&
  git diff --quiet origin/main HEAD -- "${site[@]}" 2>/dev/null; then
  exit 0
fi

if [ ! -f node_modules/.package-lock.json ]; then
  echo '{"systemMessage": "Stop gate skipped: dependencies are not fully installed, so nothing was checked. Run npm ci."}'
  exit 0
fi

if output=$(npm run -s check 2>&1); then
  exit 0
fi

if grep -Eq '"stop_hook_active": *true' <<<"$input"; then
  echo '{"systemMessage": "npm run check STILL FAILS after one retry. This work is not done."}'
  exit 0
fi

{
  echo "npm run check failed. Fix the cause; do not disable rules or delete checks."
  tail -n 40 <<<"$output"
} >&2
exit 2
