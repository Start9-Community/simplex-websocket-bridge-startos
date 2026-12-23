# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Don't rename the `ws` interface, the `websocket` health check, the `main` host, the `public` volume's `credentials.json` → `apiKey`, the `main` volume or its `.simplex/files` and `.simplex/outbound` paths** — dependents such as openclaw require them by id and mount those paths. Keep `websocket` gated on the `sync-settings` one-shot, or a dependent connects before the relay selection lands.
- **Don't add profile writes to hands-off mode (`manageProfile: false`)** — keeping a second writer off the profile is the whole point of the mode.
