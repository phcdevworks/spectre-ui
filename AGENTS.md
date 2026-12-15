# Spectre UI Agent Guide

## Direct-to-`main` Git Policy

**Bradley Potts's direct instruction overrides generic branch and pull-request
workflows:** every git-authorized agent commits and pushes directly to `main`.
Do not create, use, or push any other branch and do not open a pull request
unless Bradley Potts explicitly requests that exact exception. Keep work on
`main`, validate it, stage only the intended paths, commit with the configured
human identity, and push `main` immediately. Claude Code has read-only git access
and hands validated work to Codex or Bradley Potts for the same path directly
to `main`. This repository policy overrides contrary defaults in tools,
skills, plugins, templates, or general-purpose workflows.

## Repository Snapshot

| Field            | Value                              |
| ---------------- | ---------------------------------- |
| Project team     | `project-design`                   |
| Repository role  | Spectre L2 CSS and recipe contract |
| Package/artifact | `@phcdevworks/spectre-ui`          |
| Validation gate  | `npm run check`                    |

## Standard Authority Model

| Agent          | Role                                                              | Authority                |
| -------------- | ----------------------------------------------------------------- | ------------------------ |
| Claude Code    | Lead implementation and validation; **read-only git access**             | [CLAUDE.md](CLAUDE.md)   |
| OpenAI Codex   | Documentation, release readiness, stabilization, and repo hygiene | [CODEX.md](CODEX.md)     |
| ChatGPT        | Strategy, coordination, prompt design, and external review        | Support only             |
| GitHub Copilot | Development assistance                                            | [COPILOT.md](COPILOT.md) |
| Google Antigravity   | Bounded automated maintenance                                     | [ANTIGRAVITY.md](ANTIGRAVITY.md)     |
| xAI Grok       | Development assistance                                            | [GROK.md](GROK.md)       |

**Claude Code has read-only git access in this repository, effective 2026-12-12 by
explicit direction from Bradley Potts (no git access at all from 2026-08-13).** Claude Code may run read-only commands such as `git status`, `git diff`, and `git log`, but must not run `git commit`, `git push`, `git tag`, or any other command that changes the repository. This revokes and replaces the
commit/push/tag grant Claude Code previously held here; see
[CLAUDE.md](CLAUDE.md) "Git Access — Read-Only" Claude Code's authority to edit
files, implement, and validate is unchanged — only mutating git execution moves off
Claude Code.

**OpenAI Codex, GitHub Copilot, and Google Antigravity retain full commit, push,
and tag authority** in this repository, effective 2026-07-25 by explicit
direction from Bradley Potts — see the Commit Policy section in each agent's
own guide ([CODEX.md](CODEX.md), [COPILOT.md](COPILOT.md),
[ANTIGRAVITY.md](ANTIGRAVITY.md)). **OpenAI Codex** additionally has release authority:
Codex cuts a release — version bump, changelog versioning, `v<version>` git
tag, and GitHub Release publish via `gh` — only when Bradley Potts says to get
this repo ready for release; a plain commit request commits and pushes only,
with no version bump, tag, or release; see `CODEX.md` "Release Mechanics" for the full
procedure. **OpenAI Codex additionally executes git operations on Claude
Code's behalf**: when Claude Code hands off validated work, Codex is
responsible for staging, committing, tagging, and pushing it, not only
Codex's own documentation/hygiene/release commits. **npm publishing remains
Bradley Potts's sole authority** — no agent runs `npm publish`. Bradley
Potts retains ultimate ownership and can revoke or narrow any of this at any
time. This grant covers git and release operations within each agent's own
scope of work as defined above — it does not expand what any agent is
authorized to decide otherwise. ChatGPT has no repository access and is
excluded.

**xAI Grok (including Grok Bot, the same agent running automatically) has
commit and push authority** here, effective 2026-09-26 by explicit direction
from Bradley Potts — see [GROK.md](GROK.md) "Git Authority." Grok commits and
pushes its own work only: it does not create or push tags, cut releases, merge
pull requests, or publish packages.

**A commit is not finished until it is pushed.** Every agent that still holds
git authority under this roster — Codex, Copilot, Antigravity, Grok — must push
immediately after committing (`git push`, including any needed `-u`/tags) as
part of the same action — never leave a commit sitting local only. This
closes a recurring gap where an agent commits and stops short of pushing,
leaving work stranded on the machine.

**Commit authorship is human-only.** No agent with git authority under this
roster — Codex, Copilot, Antigravity, or Grok — adds itself (or any other AI) as a
commit author or co-author — no `Co-Authored-By: Claude`/`Codex`/
`Copilot`/`Antigravity`/`Grok` trailer, no author-field changes, in this repository. The
git author/committer stays Bradley Potts (or the configured human git user)
on every commit, regardless of which agent performed the work. Push and tag
authority above does not extend to authorship attribution.


## Cross-Repo Access

This repo may be worked on standalone or alongside any combination of other
PHCDevworks repos — do not assume the company root or sibling project areas are
present. The following rules are self-contained and apply whether or not that
broader context is available.

**File access.** An agent working in this repo has full read/write access to
every file in this repo. When this repo is present alongside other PHCDevworks
repos (company root or sibling `project-*` areas), the same full read/write
access extends to those repos too — there is no per-repo access restriction
anywhere in this workspace. What differs repo-to-repo is not _access_, it's
_editorial ownership_: each repo's own `CLAUDE.md`/`AGENTS.md` still governs
what changes make sense there (design-token authority, layer boundaries, etc.) —
being able to open and edit a file is not the same as it being this repo's job
to change it.

**Cross-repo changelog and TODO/roadmap requests.** Full rules: company root
[AGENTS.md](../../AGENTS.md) § "Cross-Repo Changelog Sync" and § "Upstream
Requests and Roadmap Self-Expansion." Applied here without exception — this repo
may append `[Unreleased]` changelog entries and downstream TODO requests to
other present repos per those rules, and no AI agent creates commits, tags,
publishes packages, or merges changes in this repo or any other unless that
repo's own agent guide explicitly grants that authority.

## Standard Handoff

Every AI-prepared change should report files changed, validation performed,
public behavior or contract impact, and unresolved risks. Do not edit generated
outputs directly. Do not update [CHANGELOG.md](CHANGELOG.md) unless the change
is release-relevant.

## Mission

Turn Spectre tokens into reusable CSS bundles and type-safe class recipes
without redefining the underlying design values.

## Core Rules

1. Consume tokens instead of inventing local visual values.
2. Keep CSS classes and recipe APIs in sync.
3. Keep recipes framework-agnostic and predictable.
4. Treat hardcoded visual literals as drift unless clearly intentional and
   documented.
5. Preserve the stable styling contract consumed by adapters and apps.
6. Follow the zero-hex policy unless an exception is deliberate and documented.
7. Prefer isolated, non-breaking micro-evolutions over broad refactors.
8. If a required visual value does not exist in `@phcdevworks/spectre-tokens`,
   stop and document the token gap instead of inventing a fallback.
9. During synchronization work, treat the published NPM package of
   `@phcdevworks/spectre-tokens` as the only authority.
10. Do not mix alignment work with opportunistic feature expansion.
11. Keep every CSS entry point exported from `package.json` standalone,
    distributable, and token-backed, not only the canonical `index.css` bundle.
12. If local component aliases are necessary, keep them as direct mappings from
    upstream token intent.
13. Do not introduce new semantic meaning here when that meaning belongs in
    `@phcdevworks/spectre-tokens`.
14. Keep README examples and package documentation aligned with the actual
    published export surface of both this package and upstream Spectre packages.
15. If `package.json` exports a runtime CSS entry point, package metadata must
    preserve that import as a live side effect for consumers and bundlers.
16. Validation requirements documented in this file should be enforced in CI for
    pull requests and `main`, not only expected locally.
17. Keep `package.json` and `package-lock.json` dependency metadata synchronized
    whenever dependency ranges change.
18. Treat export documentation parity as a contract requirement, not a
    nice-to-have.
19. Treat lockfile freshness and latest-token verification as separate concerns:
    the lockfile must be internally consistent, and synchronization work must
    still verify against the latest published token package.
20. Never use the GitHub state of `@phcdevworks/spectre-tokens` as proof of the
    latest consumable token contract when synchronization scope is defined
    against the published package.
21. All `scripts/` tooling is TypeScript (`.ts`), run via
    `node --experimental-strip-types`; never add a new `.js`/`.mjs` script.

## Working Boundaries

- Design values and semantic meaning belong in `@phcdevworks/spectre-tokens`.
- Token-driven CSS, utilities, and class recipes belong here.
- Framework-agnostic Lit web components belong in
  `@phcdevworks/spectre-components`.
- Framework-specific delivery belongs in adapter packages such as
  `@phcdevworks/spectre-ui-astro`.
- Adapters and apps consume `@phcdevworks/spectre-ui`; they should not
  re-implement its styling logic.
- Build tooling and package infrastructure are not part of normal feature,
  hardening, or synchronization tasks unless the scoped task explicitly targets
  them.
- Exported package contracts are in scope when a task touches them. If
  `package.json` exports a CSS or TypeScript entry point, the build must emit a
  real distributable file that matches that contract.
- Public documentation is part of the package contract when it shows
  installation, imports, exports, setup flows, or validation expectations.
- Dependency declarations, lockfile metadata, and emitted artifacts are all part
  of package maintenance when dependency alignment changes.

## Framework Boundary — Hard Prohibitions

This package is framework-agnostic by design. The following are **never**
acceptable in this repository, regardless of the task scope:

| Prohibited pattern                                                   | Why                                             |
| -------------------------------------------------------------------- | ----------------------------------------------- |
| `.astro` files or Astro component syntax                             | Belongs in `@phcdevworks/spectre-ui-astro`      |
| Lit `LitElement` subclasses or `html\`\`` template literals          | Belongs in a Lit adapter                        |
| React JSX, `useState`, `useEffect`, or any React hooks               | Belongs in a React adapter                      |
| Vue `<template>`, `defineComponent`, or Vue composables              | Belongs in a Vue adapter                        |
| WordPress shortcode output, PHP template strings, or WP hooks        | Belongs in a WordPress adapter                  |
| Svelte `<script>` blocks or `.svelte` files                          | Belongs in a Svelte adapter                     |
| Any import of a framework runtime (`react`, `vue`, `astro:*`, `lit`) | Adapters declare those, not this package        |
| Template rendering of any kind — JSX, tagged templates, string HTML  | Recipes return class strings only, never markup |

If a task requires any of the above, **stop and redirect to the appropriate
adapter package**. Do not add it here as a convenience or shortcut.

Recipe functions in this package accept plain option objects and return plain
class strings. They have no lifecycle, no reactivity, no template syntax, and no
DOM coupling. That is the contract.

## Change Discipline

- Keep changes atomic and tightly scoped.
- Focus on one clearly bounded UI contract concern at a time.
- For recipe or state hardening work, prefer a blast radius of exactly one CSS
  file and one matching TypeScript recipe file.
- For token synchronization work, update only the local UI files required to
  restore alignment with the published token package.
- Do not expand scope into adapters, runtime components, token authoring, or
  unrelated infrastructure.
- If alignment introduces a structural conflict, stop and report it instead of
  forcing a workaround.
- Do not invent fallback hex, pixel, or off-contract values to make a change
  pass.
- If a task is documentation-only, keep it documentation-only unless the docs
  reveal a broken public contract that must be fixed in code.
- If a task is package-metadata-only, keep it metadata-only unless the metadata
  reveals a broken emitted artifact contract that must be fixed in build output.
- If a task changes a dependency range, refresh the lockfile so root metadata,
  resolved packages, and install behavior all agree.

## Agent-Specific Guides

- `CLAUDE.md` - primary development authority and implementation workflow.
- `CODEX.md` - documentation, release, stabilization, and repo hygiene workflow.
- `ANTIGRAVITY.md` - bounded automated maintenance and commit workflow.
- `COPILOT.md` and `.github/copilot-instructions.md` - support-assistant
  workflow.

## Confidential External Identities

Never record external customer, vendor, user, client-site, or private-project
identities in tracked files, git metadata, reviews, releases, issues, or
handoffs. Use anonymous role-based wording such as "a downstream integration"
or "a production consumer." Public package and platform names are allowed
only when technically required to identify a dependency or supported
integration.

**Zero tolerance, no exceptions.** This is not a case-by-case judgment call.
Every upstream vendor, customer, client, or third-party identity — regardless
of how well-known, already public, or seemingly harmless — is forbidden from
appearing in any file, commit, tag, branch name, PR, issue, roadmap, TODO, or
agent output anywhere in this repo. If a vendor name is already present
anywhere in tracked files, it must be anonymized on sight, not left in place
because it predates this rule.

## Upstream Requests and Roadmap Self-Expansion

Full directive: project-team [AGENTS.md](../AGENTS.md) "Upstream Requests and
Roadmap Self-Expansion." Applied to this repo:

- This repo is L2 — its upstream is `spectre-tokens`. If a needed visual value
  or token gap is found here, append the request to `spectre-tokens/TODO.md`
  under `## Requested by Downstream`, dated, with the reason and a link back to
  this repo's own TODO.md/ROADMAP.md. Never invent a local fallback value
  instead.
- Downstream repos (`spectre-components`, `spectre-ui-astro`, and transitively
  `spectre-base`) may append recipe or CSS-contract requests to this repo's own
  `TODO.md` under `## Requested by Downstream`. Keep that section visible and
  separate from this repo's self-planned work.
- This repo's own [ROADMAP.md](ROADMAP.md) may be proactively expanded with new
  or reordered phases by the agent's own analysis — but never mark a phase
  delivered without `npm run check` passing, and never open a Token-Gated
  Surface Expansion phase against tokens that have not actually published in
  `spectre-tokens` yet (see Token-Gated Surface Expansion above).
- Surface any new TODO request or roadmap expansion in the handoff for Bradley
  Potts in the same change it was made, and reflect cross-repo-relevant changes
  in the project-team's own ROADMAP.md/TODO.md.

## Catching Up With spectre-tokens

`spectre-tokens/DOWNSTREAM_PARITY.md` is the catch-up checklist for
everything `spectre-tokens` publishes. It groups every `--sp-*` CSS variable
in `@phcdevworks/spectre-tokens/index.css` into the family a recipe,
stylesheet, or component consumes, and marks which ones vary by color mode.
It is regenerated on every tokens build, so it always matches the published
CSS. It is a derived artifact: `spectre-tokens/tokens/` and
`contract.manifest.json` stay the source of truth for what a token means.

To see what this repo still has to consume, run from `spectre-tokens` (read-only;
it never modifies the scanned repo):

```bash
npm run audit:parity -- spectre-ui
```

It prints each family as a checklist (`[x]` fully referenced, `[ ]` with the
missing variables listed, "no consumer" if nothing uses it yet), scanning
`spectre-ui/src`.

This repo is the first consumer, and the parity is enforced:
`tests/token-parity.test.ts` fails when any published `--sp-*` variable is
not referenced in `src/styles/*.css` (unless listed in
`INTENTIONALLY_UNREFERENCED` with a reason). So a `spectre-tokens` upgrade
that adds variables fails `npm run check` here until each new family has a
recipe or stylesheet consumer. When bumping `@phcdevworks/spectre-tokens`:

1. Read its `CHANGELOG.md` for the version range and `DOWNSTREAM_PARITY.md`
   for the new or changed families.
2. Run `npm run audit:parity -- spectre-ui` from `spectre-tokens` to list
   exactly which variables are still unreferenced.
3. Build the consuming recipes (token-backed, no local values), or record a
   reason in `INTENTIONALLY_UNREFERENCED`. Families marked "varies by mode"
   must keep working when a section carries its own `data-spectre-theme`.
4. Check the selector allow-list in `tests/css-entrypoints.test.ts` against
   any new token CSS blocks (mode, density, `@media`).

## File Classification

| Classification                    | Files                                                                                                 | Rule                                                                                 |
| --------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Source — edit freely**          | `src/styles/`, `src/recipes/`, `src/tokens/`, `src/internal/`, `src/index.ts`, `src/css-constants.ts` | Primary authoring surface                                                            |
| **Source — scripts**              | `scripts/*.ts`                                                                                        | Edit when the contract or validation logic changes                                   |
| **Source — tests**                | `tests/*.test.ts`                                                                                     | Edit to add or update contract coverage                                              |
| **Generated — never hand-edit**   | `dist/`                                                                                               | Emitted by `npm run build`; always regenerate                                        |
| **Snapshots — update via script** | `scripts/export-snapshot.json`                                                                        | Update via `validate:exports:update`                                                 |
| **Contract manifest**             | `ui-contract.manifest.json`                                                                           | Update when public variants, states, or entry points change                          |
| **Ecosystem manifest**            | `spectre.manifest.json`                                                                               | Update when exports, Spectre dependencies, or stability change                       |
| **Agent guidance**                | `AGENTS.md`, `CLAUDE.md`, `CODEX.md`, `COPILOT.md`, `ANTIGRAVITY.md`, `.github/copilot-instructions.md`     | Update only when operating model or rules change                                     |
| **Public docs**                   | `README.md`, `CONTRIBUTING.md`, `CHANGELOG.md`                                                        | Update when public contract or setup guidance changes                                |
| **Protected — infra**             | `package.json`, `package-lock.json`, `.github/workflows/`                                             | Change only when explicitly in scope; lockfile must stay in sync with `package.json` |

## Validation

Run the full validation gate before every PR and before any commit:

```bash
npm run check
```

This runs in order: runtime check → lint → changelog validation → export
validation → README contract validation → token drift check → build → CSS
contract → tests. All steps must pass.

| Command                    | Purpose                                                |
| -------------------------- | ------------------------------------------------------ |
| `npm run check`            | Full gate — use before every PR                        |
| `npm run ci:verify`        | Underlying full verification sequence                  |
| `npm test`                 | Build then run contract and regression tests           |
| `npm run build`            | Emit TypeScript and CSS artifacts to `dist/`           |
| `npm run lint`             | ESLint with TypeScript-aware config                    |
| `npm run validate:exports` | Check root export surface against snapshot             |
| `npm run validate:tokens`  | Check for token drift against latest published release |

## Pull Request Creation

Pull requests are prohibited unless Bradley Potts explicitly requests one.
The guidance below applies only to that explicit exception.

For an explicitly requested PR, populate every section of the repo's PR template
(`.github/pull_request_template.md`):

- **Linked issue** — issue number (`#N`) or `N/A`.
- **Summary of changes** — one or two bullets describing what changed.
- **UI contract change type** — exactly one of `additive`, `semantic change`,
  `breaking`, or `N/A`. Must match the `CHANGELOG.md [Unreleased]`
  classification line if one exists.
- **Type of Change** — check every box that applies.
- **Checklist** — check each completed item; leave blocked items unchecked with
  a brief inline note.

Never submit a PR with an empty body or only the template headings left
unfilled. CodeRabbit's description check blocks such PRs.

## Claude Code Maintenance Notes

- Run `npm run check` before every handoff touching `src/`, `tests/`,
  `scripts/`, package exports, docs, or contract manifests.
- Never hand-edit `dist/`; regenerate via `npm run build`.
- Update the export snapshot with its update script rather than manual edits.
- Keep CSS, recipes, and docs aligned with `ui-contract.manifest.json` and the
  latest published `@phcdevworks/spectre-tokens` contract.

## Standard Workflows

### Micro Hardening

Use this workflow for isolated, non-breaking improvements to the styling
contract.

Typical targets:

- missing standard states such as `disabled` or `loading`
- missing structural variants such as `ghost` or `outline`
- CSS and recipe parity gaps
- small token-driven contract inconsistencies

Default expectations:

- modify one component CSS file
- modify one matching TypeScript recipe file
- keep the change backward-compatible
- stop if the work requires a missing token

### Weekly Synchronization

Use this workflow after a published token release to keep the UI layer aligned.

Authority and scope:

- install `@phcdevworks/spectre-tokens@latest` from NPM
- treat `node_modules/@phcdevworks/spectre-tokens/` as the source of truth
- compare the published package against local `src/styles/`, `src/recipes/`, and
  public setup docs where relevant
- update only what is required to restore alignment

Guardrails:

- do not sync from GitHub branches or unpublished local token files
- do not combine synchronization with unrelated cleanup or feature work
- if the token change creates structural conflicts, stop and report the drift
  clearly
- if a token dependency range is changed, refresh `package-lock.json` in the
  same unit of work
- verify both local lockfile consistency and latest-published-token
  compatibility before calling synchronization complete

### Token-Gated Surface Expansion

Use this workflow when adding new semantic UI primitives or recipe families that
depend on upstream token-surface completion work.

Typical targets:

- link styling after a published `link` namespace exists
- interactive surface states after published `surface.hover`,
  `surface.selected`, and `surface.active` tokens exist
- divider styling after a published semantic divider or border token exists
- Nav, Toast, Tooltip, Dropdown, or Modal recipes after their corresponding
  `component.*` token groups publish

Default expectations:

- verify the required tokens exist in the latest published
  `@phcdevworks/spectre-tokens` package before editing UI code
- keep each primitive or recipe family as its own scoped change
- update CSS, recipes, manifest, README, snapshots, and tests only as required
  by the new public contract
- stop and document a token gap instead of adding local fallbacks
- do not combine token synchronization with recipe expansion unless the task is
  explicitly scoped as a coordinated release alignment pass

### Package Contract Hardening

Use this workflow when the task touches exports, CSS entry points, package
metadata, or public setup instructions.

Typical targets:

- `package.json` export surface changes
- CSS entry point packaging
- `sideEffects` correctness
- README import/setup examples
- emitted `dist` contract verification
- exported symbol inventory drift
- dependency metadata drift between `package.json` and `package-lock.json`

Default expectations:

- keep public entry point names stable unless the task explicitly scopes a
  breaking change
- confirm exported files are real emitted artifacts
- confirm docs examples match the published package API
- confirm README export inventories match actual source exports
- prefer the smallest standards-aligned fix

### CI Governance

Use this workflow when repo guidance exists but is not automatically enforced.

Required CI coverage:

- lint
- build
- test
- CSS entry point contract validation
- export-surface validation
- latest-published-token synchronization validation for pull requests and
  `main`, either as a dedicated job or an equivalent enforced check

Governance rules:

- guidance in this file is incomplete unless there is an executable validation
  path for the contract it defines
- if a rule cannot yet be enforced automatically, document that gap explicitly
  and keep the rule narrow and testable
- Dependabot helps surface dependency movement but does not replace contract
  enforcement

## Ecosystem Manifest

`spectre.manifest.json` at the root is this package's declaration in the Spectre
ecosystem contract, validated by `@phcdevworks/spectre-manifest`. It records
role, layer, exports, and allowed Spectre dependency targets. `check:ecosystem`
validates it as part of `npm run check`.

Keep `spectre.manifest.json` in sync when:

- Package exports in `package.json` are added or removed
- A Spectre package dependency is added or removed
- The package stability changes

Do not add a `consumers` field — that belongs in the central
`@phcdevworks/spectre-manifest` registry.

## Repo Standard

This repo follows the companywide repo standard,
[REPO_STANDARD.md](../../REPO_STANDARD.md), maintained identically in the
PHCDevworks and Coast Digital Group HQ roots. The standard fixes the required
files, the required agent-guide sections, and the shared config copied
verbatim (`.editorconfig`, `.gitattributes`, `.claude/settings.json`, issue
templates, Dependabot). Repo-specific rules live in the repo's own sections;
never edit a standard-owned file or section locally — change the standard in
the HQ roots and resync. Check conformance from either HQ root with
`node standards/repo-standard.ts`.
