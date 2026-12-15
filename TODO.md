# Spectre UI Execution Todo

Phases 1 through 29 (plus 4c v3/v4) are complete — see
[ROADMAP.md](ROADMAP.md) for the delivered-phases summary
and [CHANGELOG.md](CHANGELOG.md) for release-by-release detail. Design-decision rationale that doesn't belong in a
changelog (e.g. why the responsive-variant separator was chosen, or why a given
evidence gate was dropped rather than left open) lives in git history for the
commits that made those calls.

This package builds proactively, per the companywide "Proactive Innovation" rule
in the company `AGENTS.md`: new recipe families and utility axes may ship ahead
of a downstream request when they fit the Spectre vocabulary, with one line of
intent in the changelog. Every published `spectre-tokens` family is this
package's backlog as soon as it ships. See
[spectre-tokens/DOWNSTREAM_PARITY.md](../spectre-tokens/DOWNSTREAM_PARITY.md)
and run `npm run audit:parity` from `spectre-tokens` for what has no recipe yet.
Scope limits live in [ROADMAP.md](ROADMAP.md#explicitly-out-of-scope).

## Requested by Downstream

- [ ] **Underline plain prose links at rest.** Filed 2026-12-13 by
  `project-web/docs-phcdevworks-com` (and `www-phcdevworks-com`, whose
  articles will render Markdown). `.sp-prose--links-action :where(a:not([class]))`
  sets only the colour; the base `a` rule underlines on `:hover` and
  `:focus-visible` only. With the PHCDevworks Raspberry Red palette in dark
  mode, the action shade (`#fd6982`) does not differ from body text by
  3:1, so Lighthouse fails "links rely on color" (WCAG 1.4.1) on every page
  with a Markdown link. Underline plain links inside `.sp-prose` at rest
  with `--sp-link-underline`, `--sp-text-decoration-thickness-thin`, and
  `--sp-text-decoration-offset-md`, as `.sp-link` already does. Meanwhile
  docs gives Markdown links `getLinkClasses({ tone: 'action' })` after
  rendering (`src/content/markdown.ts`); delete that step once this ships.

- [ ] **Ship a flat CTA button that keeps its focus ring.** Filed 2026-12-11
  by `spectre-components` for `spectre-base`'s child theme. On a `cta`
  button, `.sp-shadow-none` (in `@layer utilities`) beats
  `.sp-btn--cta:focus-visible` (in `@layer components`), so it removes the
  focus ring along with the resting shadow. Add a recipe option (for example
  `getButtonClasses({ variant: 'cta', flat: true })`) that drops only the
  resting `--sp-component-button-cta-shadow` and keeps the
  `:focus-visible` ring, then `spectre-components` and `spectre-ui-astro`
  will expose it. The child theme recolours a secondary button meanwhile.
