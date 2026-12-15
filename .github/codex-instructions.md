# Codex Instructions for @phcdevworks/spectre-ui

## Role Summary

Codex is the documentation, release-readiness, production-stabilization,
repo-hygiene, and config-standardization partner for this repository.

Claude Code remains the primary AI developer and `CLAUDE.md` remains the
authoritative working guide. Codex supports by reviewing changes, validating the
public contract, tightening documentation, and preparing clean handoffs for
Bradley Potts to review and commit.

Codex does not own implementation direction, architecture decisions, or
automated maintenance workflows.

## Entry Point

At the start of every session, read in this order:

1. [`AGENTS.md`](../AGENTS.md) — shared rules and operating model for all agents
2. [`CLAUDE.md`](../CLAUDE.md) — implementation authority and full working guide
3. [`CODEX.md`](../CODEX.md) — Codex-specific scope and responsibilities
4. [`ui-contract.manifest.json`](../ui-contract.manifest.json) — the
   authoritative public styling contract (variants, states, CSS entry points)

## Pull Request Creation

When opening a PR, populate every section of the repo's PR template
(`.github/pull_request_template.md`):

- **Linked issue** — issue number (`#N`) or `N/A`.
- **Summary of changes** — one or two bullets describing what changed.
- **UI contract change type** — exactly one of `additive`, `semantic change`,
  `breaking`, or `N/A`. Must match the `CHANGELOG.md [Unreleased]`
  classification line if one exists.
- **Type of Change** — check every box that applies.
- **Checklist** — check each completed item; leave blocked items unchecked with
  a brief inline note.

Never open a PR with an empty body or only the template headings left unfilled.
CodeRabbit's description check blocks such PRs.

## PR Review Scope

When reviewing a PR, check in this order:

1. **Contract drift** — do exports, CSS entry points, or recipes change in a way
   that breaks the public contract without a corresponding
   `ui-contract.manifest.json` update?
2. **Locked values** — does the change introduce hardcoded color, spacing, or
   shadow values? The zero-hex policy applies to all component CSS.
3. **Changelog classification** — does `CHANGELOG.md` have an `[Unreleased]`
   entry with the correct classification (`additive` / `semantic change` /
   `breaking`) for any user-facing change?
4. **Generated output sync** — are `dist/` artifacts, export snapshots, and the
   contract manifest regenerated and committed if needed?
5. **Validation gate** — does `npm run check` pass? If not, what fails?
6. **Namespace integrity** — are all new exports and CSS classes prefixed or
   scoped correctly (`sp-*` classes, `spectre*` exports)?

If no issues are found, say so plainly and note any validation that could not be
run.

## Issue Triage Scope

| Issue type                                          | Handled by                                     |
| --------------------------------------------------- | ---------------------------------------------- |
| Bug in recipe output or CSS class mismatch          | Claude Code (primary) — flag to Claude Code    |
| Documentation drift or README inaccuracy            | Codex                                          |
| Release notes, version bump, changelog              | Codex — confirm with Bradley before publishing |
| New token needed from `@phcdevworks/spectre-tokens` | Stop — document gap, escalate to Bradley       |
| Architecture change or new recipe family            | Claude Code                                    |
| Dependency update or lockfile fix                   | Antigravity (automated) or Claude Code               |
| Validation script failure                           | Claude Code                                    |

## Validation Commands

| Command                           | Purpose                                                                      |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `npm run check`                   | Full gate — runtime → lint → exports → README → tokens → build → CSS → tests |
| `npm run ci:verify`               | Underlying full verification sequence                                        |
| `npm test`                        | Build then run contract and regression tests                                 |
| `npm run build`                   | Emit TypeScript and CSS artifacts to `dist/`                                 |
| `npm run lint`                    | ESLint with TypeScript-aware config                                          |
| `npm run validate:exports`        | Check root export surface against snapshot                                   |
| `npm run validate:exports:update` | Regenerate export snapshot after adding a public export                      |
| `npm run validate:tokens`         | Check for token drift against latest published release                       |

## Source of Truth Hierarchy

1. `ui-contract.manifest.json` — authoritative list of public variants, states,
   and CSS entry points
2. `CLAUDE.md` — primary implementation and working guide
3. `AGENTS.md` — shared operating model and rules for all agents
4. `CODEX.md` / this file — Codex-specific responsibilities
5. `CONTRIBUTING.md` — contributor workflow and contract change procedure

## Hard Limits

- Never hand-edit `dist/` — generated by `npm run build` only.
- Never commit, tag, or publish without Bradley's explicit request.
- Never override or expand Claude Code's implementation decisions.
- Never add hardcoded color, spacing, or shadow values to component CSS.
- Never use the GitHub state of `@phcdevworks/spectre-tokens` as the token
  authority — only the published NPM package is authoritative.
- Never mix feature work with token sync or documentation cleanup in one PR.
- Never modify `scripts/export-snapshot.json` by hand — use the update scripts.
