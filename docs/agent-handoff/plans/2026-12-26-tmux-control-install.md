# Put tmux-control on PATH

> **STATUS 2026-12-27 — DONE.** Installed on gmac at 01:52 AEDT. The launchd
> check failed (the wrapper needs `node` on PATH), so it stopped there. wm-stack
> then made wmd call the command with node and tmux on the child's PATH, live
> about 02:00 AEDT (its 6dc261d). Item: `tmux-control-global-install`.

**Why:** its two callers build a path into this checkout by hand
(`~/dotfiles/scripts/claude-notify-focus.sh:81`, wm-stack
`apps/wmd/src/border_signals/inputs.rs:255`), so moving or renaming the repo
breaks both, silently: wmd then reports no terminal map. The dotfiles script
already prefers `command -v tmux-control`. Agents need the command too, now that
the skill names it.

## Steps, in the main checkout on main

0. Record main's commit before the merge, and `browser-tab --version`.
1. `pnpm install --frozen-lockfile && pnpm build`
2. `cd ~ && pnpm add -g ~/repos/browser-tab-mcp/apps/tmux-control-mcp`, from
   outside the repo: inside it, the pinned pnpm 10 writes to a different global
   store and links nothing. pnpm links the package, so later builds are live.
3. Verify from another directory:
   - `command -v tmux-control` is under `~/Library/pnpm`.
   - `tmux-control --version` ends in main's commit.
   - `tmux-control list --human` lists his sessions (read-only).
   - `browser-tab --version` and `browser-tab list --human` still answer: the
     control, since step 2 rewrites the same global directory.
   - A call with launchd's short PATH works, or stop here
     and leave wmd on its current path.
4. Ask fleet-stack for the `external.conf` row
   `browser-tab-mcp/skills/tmux-control`.
5. Ask wm-stack to prefer the command over the path.

Steps 4 and 5 are their owners' to accept. Send the executive DONE with step 3's
output.

After that, the post-merge hook rebuilds it when a merge changes it.

**Undo:** `pnpm rm -g @george43g/tmux-control-mcp`; both callers fall back to
the path they use today. For browser-tab, revert the merge on main and rebuild.

**Risk:** `browser-tab` is already linked to this checkout, so step 1's build
puts the merged browser-tab code live for every agent. No caller of tmux-control
changes until step 5.
