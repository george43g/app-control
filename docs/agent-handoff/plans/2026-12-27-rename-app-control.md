# Rename the repo to app-control

> **STATUS 2026-12-30 — DONE.** The old-path links are gone. The old inbox is read
> until 2027-01-12 (`old-inbox-alias-drop`). The link did not protect the browser
> extension: PR 244 gave it a fixed id. George chose the name (`repo-new-name`). Item:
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
| `~/Library/pnpm/browser-tab`, a July wrapper that comes before `~/Library/pnpm/bin` on the PATH | `browser-tab` stops working once the link goes; `pnpm add -g` does not touch it | done 2026-12-29: its four paths edited in place |
| `external.conf`, `external-repos.conf`, `skills-lock.json` | the global `browser-tab` skill link dangles | fleet-stack |
| `agent-launch/browser-tab-mcp.toml`; `scripts/claude-notify-focus.sh:81` | this agent cannot launch; click-to-focus loses its fallback | dotfiles |
| `com.george.fleet-ledger-refresh.plist` names the old folder | none: paused, not loaded | fleet-stack regenerates it if it returns |
| wm-stack `config/card-feed.json`, `inputs.rs` fallback | missing cards | wm-stack |
| secretary's inbox list | mail to the new name is not shown | executive, secretary |
| `codex-agent-dev/cloud/files/install-cloud.sh` | GitHub redirects the clone | leave until its release |

## Order

All four owners said ready on 2026-12-27 (fleet-stack, dotfiles, executive,
wm-stack). George's go: `rename-cutover-go`.

1. Warn dotfiles a few minutes ahead (it asked). Checkpoint; commit the ledger;
   nothing else running in the repo.
2. `gh repo rename app-control`; `git remote set-url origin` in every clone.
   Never create a new repo called browser-tab-mcp: that ends the redirect.
3. Move `~/repos/browser-tab-mcp` to `~/repos/app-control`, then link the old
   path to it. Move `~/worktrees/browser-tab-mcp` and run `git worktree repair`.
   `core.hooksPath` is `.githooks`, relative, so it needs nothing.
4. From the new folder: `daemon install` with the same node binary; from `~`,
   `pnpm add -g` both apps with the machine's pnpm; trust the path in mise and
   Codex.
5. Copy this repo's Claude memory to the new project folder. Keep the original.
6. Add `app-control:browser-tab-mcp` to `inbox_aliases`, keeping the two pairs
   already there: `g-fleet set` replaces the whole value.
7. Post CUTOVER to the four owners. dotfiles asks George for the new bus key,
   and he certifies it.
8. With this session idle, run `bus-mail-migrate --from browser-tab-mcp --to
   app-control`, before the new name's first prompt.
9. George types `/cd ~/repos/app-control`, then `/rename app-control`. `/cd`
   carries the transcript.
10. Move `Owner` on open ledger items. Change `owner:` in both skills and tell
    fleet-stack, which refreshes its lock.
11. Check: `browser-tab doctor`, both extensions connected, a window's
    `cgWindowId`, `tmux-control` through wmd, `git push`, one signed bus post,
    and that a Release run on main does its work rather than skipping.
12. Tell `ag-all`, with the date the old name ends. Drop the link once dotfiles
    says DONE and nothing opens the old path.

**Undo:** remove the link, move the folder back, rename the repo back, then run
the two install commands again. GitHub redirects both ways while no new repo
takes the old name.
