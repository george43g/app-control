# Rename the repo to app-control

> **STATUS 2026-12-27 — LIVE.** George chose the name (`repo-new-name`). Item:
> `repo-rename`. Follow the fleet skill `renaming-agents-and-repos`; this page
> holds only what is specific to this repo.

**Changes:** the GitHub repo, the folder `~/repos/browser-tab-mcp`, this agent's
name. **Stays:** npm package names, the commands `browser-tab` and
`tmux-control`, bundle ids, log prefixes (so dotfiles' Vector config stays),
`~/.browser-tab`, tags.

Checked 2026-12-27: `app-control` is unused as a GitHub repo, a folder in
`~/repos`, a glossary term and an agent name.

## Things that break if forgotten

| What | Effect | Do |
|---|---|---|
| `release.yml` guards on the repo name | every release job is skipped, silently | done: it checks the owner now |
| Chrome loads the extension from `~/repos/browser-tab-mcp/apps/chrome-extension/dist`; the manifest has no `key`, so its id comes from the path | the extension unloads | leave a link at the old path, check the extension reconnects; else George loads it from the new folder and pairs it again |
| ChatGPT's browser: load path not found in its preferences | probably the same | same |
| `~/Library/LaunchAgents/com.george43g.browser-tab.plist` | daemon does not start | run `daemon install` from the new folder with the same node binary, `~/.local/share/mise/installs/node/24.15.0/bin/node` |
| pnpm global links for both commands | commands vanish; wmd loses its map | `cd ~ && pnpm add -g` both new paths, with the machine's pnpm |
| `external.conf`, `external-repos.conf`, `skills-lock.json` | the global `browser-tab` skill link dangles | fleet-stack |
| `agent-launch/browser-tab-mcp.toml`; `scripts/claude-notify-focus.sh:81` | this agent cannot launch; click-to-focus loses its fallback | dotfiles |
| `com.george.fleet-ledger-refresh.plist` names the old folder | not known | ask its owner |
| wm-stack `config/card-feed.json`, `inputs.rs` fallback | missing cards | wm-stack |
| secretary's inbox list | mail to the new name is not shown | executive, secretary |
| `codex-agent-dev/cloud/files/install-cloud.sh` | GitHub redirects the clone | leave until its release |

## Order

1. Merge the prep PR and both release PRs. Deploy.
2. Ask the owners above. They prepare; nothing lands yet.
3. New bus key; George certifies it.
4. George present, about five minutes: checkpoint, `gh repo rename`, move the
   folder and the worktrees, link the old path, reinstall the daemon and both
   commands. The owners land their changes. George relaunches this agent.
5. Check: `browser-tab doctor`, both extensions connected, a window's
   `cgWindowId`, `tmux-control` from launchd's PATH, `git push`, and that a
   Release run on main does its work rather than skipping.
6. Drop the link once nothing opens the old path.

**Undo:** remove the link, move the folder back, rename the repo back, then run
the two install commands again. GitHub redirects both ways while no new repo
takes the old name.
