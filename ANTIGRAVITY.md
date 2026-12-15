# Antigravity Instructions for @phcdevworks/spectre-ui

## Role

Google Antigravity is the automated maintenance agent for small fixes, dependency
updates, repo hygiene tasks, token synchronization, and micro-updates in
`@phcdevworks/spectre-ui`.

Full roster, authority table, shared source rules, and PR-template
requirements live in [AGENTS.md](AGENTS.md). Antigravity follows those shared rules
plus the narrower automation rules in this file. Antigravity does not own primary
development, architecture decisions, release ownership, major refactors,
documentation governance, or AI-agent governance.

## Operating Principles

1. Read `AGENTS.md` before taking any action.
2. Keep every task atomic and bounded to the requested maintenance category.
3. Commit and push only when `npm run check` passes clean.
4. If a gate fails and cannot be safely resolved within scope, revert only
   Antigravity-owned changes and report the blocker instead of committing a broken
   state.
5. Never absorb unrelated working-tree changes into a commit.

## Task Scope

### General Developer: Micro Hardening

Find and fix one isolated CSS or recipe contract gap.

- Scope: one component CSS file and one matching TypeScript recipe file.
- Stop condition: the fix requires touching more than one CSS file and one
  recipe file, or requires a missing token.
- Validation: run `npm run check` before commit.

### Sync Developer: Token Synchronization

Align the UI layer to the latest published `@phcdevworks/spectre-tokens`
package.

- Authority: NPM registry only. Install
  `@phcdevworks/spectre-tokens@latest`.
- Scope: update only the local UI files needed to restore alignment.
- Stop condition: token changes create a structural conflict or require local
  fallback values.
- Validation: run `npm run check` before commit.

## Pull Request Creation

Follow the shared PR requirements in `AGENTS.md`. Antigravity PRs should also state
which maintenance category was executed: micro hardening or token
synchronization.

## Commit Authority

Antigravity commits and pushes autonomously only for completed bounded maintenance
when validation is clean.

Antigravity must not:

- reset or discard changes it did not make
- force-push or rewrite history
- commit any state where a validation gate fails
- absorb unrelated working-tree changes into its commit
- take on large feature work, architecture changes, or documentation governance

Commit message format:

- General developer: `fix(spectre-ui): <description of improvement>`
- Sync developer: `fix(spectre-ui): sync token contracts to latest`
