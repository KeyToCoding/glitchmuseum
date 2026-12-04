#!/usr/bin/env bash
set -euo pipefail

# The caller controls only the two JSON paths. Never source project scripts.
case "$GM_BUNDLE" in *.json) ;; *) echo "Expected a bundle JSON path."; exit 2 ;; esac
case "$GM_OBSERVED" in *.json) ;; *) echo "Expected an observed JSON path."; exit 2 ;; esac
tool="$(mktemp -d "$RUNNER_TEMP/glitchmuseum.XXXXXXXX")"
cp "$GITHUB_ACTION_PATH/action/package.json" "$GITHUB_ACTION_PATH/action/package-lock.json" "$tool/"
(cd "$tool" && npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org/)
cd "$GITHUB_WORKSPACE"
status=0
node "$tool/node_modules/glitchmuseum/dist/index.js" verify --json --observed="$GM_OBSERVED" -- "$GM_BUNDLE" >"$tool/report.json" 2>"$tool/error.json" || status=$?
if [[ "$status" == 0 || "$status" == 1 ]]; then
  node "$GITHUB_ACTION_PATH/action/report.mjs" "$tool/report.json" "$tool/junit.xml"
  printf 'junit=%s\n' "$tool/junit.xml" >> "$GITHUB_OUTPUT"
  printf 'report=%s\n' "$tool/report.json" >> "$GITHUB_OUTPUT"
fi
case "$status" in
  0) echo "Observed evidence passed." ;;
  1) echo "A regression was observed. See the JSON report." ;;
  *) echo "GlitchMuseum could not validate the input. Check both JSON paths and the exhibit ID." ;;
esac
exit "$status"
