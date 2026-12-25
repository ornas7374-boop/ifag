#!/usr/bin/env bash
# Starts the official Chrome DevTools MCP server (ChromeDevTools/chrome-devtools-mcp).
# Usage statistics, CrUX lookups and npm update checks are turned off.
# In Claude Code cloud sessions there is no Chrome stable, so use the
# preinstalled Playwright Chromium, headless and isolated.
export CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS=1
args=(-y chrome-devtools-mcp@1.17.0 --no-usage-statistics --no-performance-crux)
if [ -x /opt/pw-browsers/chromium ]; then
  args+=(--executablePath=/opt/pw-browsers/chromium --headless --isolated --chrome-arg=--no-sandbox)
fi
exec npx "${args[@]}"
