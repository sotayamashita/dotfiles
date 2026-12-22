# AGENTS.md

Project-specific instructions for this dotfiles repository. User-level defaults
live in `.agents/AGENTS.md` and are symlinked into Claude/Codex homes.

## Purpose

- This repository manages personal dotfiles and coding-agent configuration.
- Keep machine-specific values out of tracked files.
- Prefer exact commands and deterministic checks over prose-only guidance.

## How These Dotfiles Are Used

- The repo is the source of truth for the user's `$HOME` environment, which only holds symlinks back into it.
- Tracked files live at repo paths that mirror their `$HOME` destination (e.g. `.gitconfig` -> `~/.gitconfig`, `.config/foo/` -> `~/.config/foo/`).
- `.symlinks` + `scripts/symlink.py` create those links, so editing a tracked file here changes the live config directly (no copy step).
- A newly added file stays inactive until it is listed in `.symlinks` and linked.

## Commands

- Run `./scripts/symlink.py --dry-run` to preview symlinks without changes.
- Run `./scripts/symlink.py` to create symlinks defined in .symlinks.
- Validate changes by spot-checking created links in $HOME.
- Run `./scripts/mcp.py --dry-run` to preview MCP server registration, then `./scripts/mcp.py` to apply it.
- Run `./scripts/herdr.py --dry-run` to preview Herdr plugin and agent integration registration, then `./scripts/herdr.py` to apply it.
- Run each `python3 scripts/test_*.py` after changing the script beside it.
- After a fresh clone, run `mise trust`, `mise install`, then `mise x -- hk install` to enable the pre-commit hook for this repository only.
- For installers, run the specific script and confirm the tool/version installs cleanly.

## Symlink Workflow

- Review `.symlinks` before changing which files are linked into `$HOME`.
- Use `./scripts/symlink.py --dry-run` after editing `.symlinks` or linked paths.
- Do not add machine-specific files to `.symlinks`.
- Keep `!.gitconfig.user` in `.symlinks` so the `.gitconfig.*` glob skips the tracked `.gitconfig.user`.
- Prefer repo-local config paths first, then let `scripts/symlink.py` place links under `$HOME`.

## Project Structure

- Root contains dotfiles and config assets (.gitconfig, Brewfile, .config/, .claude/, .codex/).
- scripts/ holds automation, each with a test_*.py beside it: symlink.py manages symlinks from repo into $HOME via .symlinks; mcp.py and herdr.py re-create registrations that live in untracked machine state (Claude/Codex MCP config, Herdr's plugins.json, Herdr's per-agent herdr-agent-state.sh) rather than in symlinkable files, and herdr.py additionally rewrites the SessionStart hook Herdr appends to tracked agent configs back to its portable form.
- scripts/find_broken_symlinks.py lists broken symlinks under a directory, and scripts/remove_broken_symlinks.py previews them or removes them with `--delete`.
- .agents/ contains vendor-neutral global coding-agent defaults and local skills.
- .claude/ and .codex/ contain tool-specific config that may symlink to .agents/.
- Root `AGENTS.md` is project-specific and should not be symlinked into $HOME.

## Coding Conventions

- Start Bash scripts with `#!/usr/bin/env bash` and `set -euo pipefail`.
- Follow the Google Shell Style Guide for Bash.
- Keep tool configs close to their tool names under .config/.
- Keep edits minimal and consistent with existing style.

## Commits

- Use Conventional Commits with scopes: `feat(fish): add gh CLI completion script`.
- Keep commits small, focused, and scoped to one tool or area.

## Boundaries

- Never modify .symlinks without reviewing what it links into $HOME.
- Keep the Git user identity in .gitconfig.user, not in .gitconfig.
- Never add tool configs directly to $HOME; place them under .config/.
