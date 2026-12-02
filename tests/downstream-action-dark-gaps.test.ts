import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import {
  getButtonClasses,
  getCardClasses,
  getFooterClasses,
  getLinkClasses,
  getNavClasses,
  getSwitchClasses,
  getTextClasses
} from '@phcdevworks/spectre-ui'

// Gaps reported by downstream integrations against 5.9.0: footer accent
// rails, the system footer under
// data-spectre-theme, opt-in action colours, and dark-mode ghost/link
// buttons, neutral icon boxes, and neutral card rails.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const stylesDir = path.join(__dirname, '..', 'src', 'styles')
const componentsCss = fs.readFileSync(path.join(stylesDir, 'components.css'), 'utf8')
const utilitiesCss = fs.readFileSync(path.join(stylesDir, 'utilities.css'), 'utf8')

const ruleBody = (css: string, selector: string): string => {
  const start = css.indexOf(`${selector} {`)
  expect(start, `missing rule ${selector}`).toBeGreaterThan(-1)
  return css.slice(start, css.indexOf('}', start))
}

describe('footer and nav accent rails render', () => {
  // Neither host has a base border, so the rail needs its own style.
  it('gives every accent edge a solid border style', () => {
    for (const host of ['footer', 'nav']) {
      for (const edge of ['top', 'right', 'bottom', 'left']) {
        expect(ruleBody(componentsCss, `.sp-${host}--accent-${edge}`)).toContain(
          `border-${edge}-style: solid;`
        )
      }
    }
  })
})

describe('system footer follows data-spectre-theme', () => {
  it('no longer switches palettes on the OS preference alone', () => {
    expect(componentsCss).not.toMatch(
      /@media \(prefers-color-scheme: light\) \{\s*\.sp-footer--system/
    )
  })

  it('maps every footer role through the theme-resolved system palette', () => {
    const body = ruleBody(componentsCss, '.sp-footer--system')
    for (const role of ['bg', 'text', 'link', 'link-hover', 'accent-cta']) {
      expect(body).toContain(
        `--sp-component-footer-${role}: var(--sp-component-footer-system-${role});`
      )
    }
    expect(body).toContain(
      '--sp-component-footer-action: var(--sp-component-footer-system-action);'
    )
  })

  it('resolves the palette per theme, with explicit themes after the OS one', () => {
    const lightTheme = componentsCss.indexOf(
      ':where([data-spectre-theme="light"], [data-spectre-theme="high-contrast"]) {\n    --sp-component-footer-system-bg: var(--sp-footer-light-bg);'
    )
    const darkStart = componentsCss.indexOf(':where([data-spectre-theme="dark"]) {')
    const darkTheme = componentsCss.indexOf(
      '--sp-component-footer-system-bg: var(--sp-footer-bg);',
      darkStart
    )
    expect(darkTheme).toBeLessThan(componentsCss.indexOf('}', darkStart))
    const osLight = componentsCss.indexOf(
      ':where(:root, [data-spectre-theme="system"]) {\n      --sp-component-footer-system-bg: var(--sp-footer-light-bg);'
    )
    expect(osLight).toBeGreaterThan(-1)
    expect(lightTheme).toBeGreaterThan(osLight)
    expect(darkTheme).toBeGreaterThan(lightTheme)
    expect(componentsCss.indexOf('.sp-footer--system {')).toBeGreaterThan(darkTheme)
  })
})

describe('action accent colour', () => {
  it('is an accentColor on card and footer', () => {
    expect(getCardClasses({ accent: 'top', accentColor: 'action' })).toContain(
      'sp-card--accent-top sp-card--accent-action'
    )
    expect(getFooterClasses({ accent: 'top', accentColor: 'action' })).toBe(
      'sp-footer sp-footer--accent-top sp-footer--accent-action'
    )
    expect(ruleBody(componentsCss, '.sp-card--accent-action')).toContain(
      '--sp-component-card-accent-color: var(--sp-action-rail);'
    )
    expect(ruleBody(componentsCss, '.sp-footer--accent-action')).toContain(
      '--sp-component-footer-accent-color: var(--sp-component-footer-action);'
    )
  })

  it('uses the action step that reads on each footer palette', () => {
    expect(componentsCss).toContain('--sp-component-footer-action: var(--sp-action-400);')
    expect(ruleBody(componentsCss, '.sp-footer--light')).toContain(
      '--sp-component-footer-action: var(--sp-action-700);'
    )
  })

  it('is a switch tone for the checked track', () => {
    expect(getSwitchClasses({ tone: 'action', checked: true })).toBe(
      'sp-switch sp-switch--md sp-switch--action sp-switch--checked'
    )
    expect(getSwitchClasses()).toBe('sp-switch sp-switch--md')
    expect(ruleBody(componentsCss, '.sp-switch--action')).toContain(
      '--sp-component-switch-track-checked: var(--sp-action-bg);'
    )
    expect(ruleBody(componentsCss, '.sp-switch[aria-checked="true"]')).toContain(
      'background-color: var(--sp-component-switch-track-checked);'
    )
  })
})

describe('action text and link tones', () => {
  it('emits .sp-text--action from action.onPage', () => {
    expect(getTextClasses({ variant: 'action' })).toBe('sp-text sp-text--md sp-text--action')
    expect(ruleBody(componentsCss, '.sp-text--action')).toContain(
      'color: var(--sp-action-on-page);'
    )
  })

  it('emits .sp-link--action, which keeps the action colour when visited', () => {
    expect(getLinkClasses({ tone: 'action' })).toBe('sp-link sp-link--action')
    expect(utilitiesCss).toContain(
      '.sp-link--action:visited {\n    color: var(--sp-action-on-page);'
    )
    expect(ruleBody(utilitiesCss, '.sp-link--action:hover')).toContain(
      'text-decoration-color: var(--sp-action-on-page);'
    )
  })

  it('offers an opt-in action link tone on nav and footer', () => {
    expect(getNavClasses({ linkTone: 'action' })).toBe('sp-nav sp-nav--links-action')
    expect(getNavClasses()).toBe('sp-nav')
    expect(getFooterClasses({ linkTone: 'action' })).toBe(
      'sp-footer sp-footer--links-action'
    )
    const nav = ruleBody(componentsCss, '.sp-nav--links-action')
    expect(nav).toContain('--sp-component-nav-link-hover: var(--sp-action-on-page);')
    expect(nav).toContain('--sp-component-nav-link-active: var(--sp-action-on-page);')
    expect(ruleBody(componentsCss, '.sp-footer--links-action')).toContain(
      '--sp-component-footer-link-hover: var(--sp-component-footer-action);'
    )
    expect(componentsCss.indexOf('.sp-footer--links-action {')).toBeLessThan(
      componentsCss.indexOf('.sp-footer--surface-action {')
    )
  })
})

describe('action outline and ghost buttons', () => {
  it('emits the variant classes', () => {
    expect(getButtonClasses({ variant: 'actionOutline' })).toBe(
      'sp-btn sp-btn--action-outline sp-btn--md'
    )
    expect(getButtonClasses({ variant: 'actionGhost' })).toBe(
      'sp-btn sp-btn--action-ghost sp-btn--md'
    )
  })

  it('paints text (and the outline border) from action.onPage', () => {
    const outline = ruleBody(componentsCss, '.sp-btn--action-outline')
    expect(outline).toContain('color: var(--sp-action-on-page);')
    expect(outline).toContain('border-color: var(--sp-action-on-page);')
    expect(ruleBody(componentsCss, '.sp-btn--action-ghost')).toContain(
      'color: var(--sp-action-on-page);'
    )
  })
})

describe('dark-mode fixes', () => {
  const overrides = [
    '--sp-component-button-ghost-text: var(--sp-color-info-300);',
    '--sp-component-button-link-text: var(--sp-color-info-300);',
    '--sp-component-iconbox-neutral-bg: var(--sp-color-neutral-800);',
    '--sp-component-card-accent-neutral-rail: var(--sp-color-neutral-400);'
  ]

  it('declares each override in the dark and the system-dark blocks', () => {
    const dark = componentsCss.slice(
      componentsCss.indexOf(':where([data-spectre-theme="dark"]) {'),
      componentsCss.indexOf('/* BUTTONS')
    )
    for (const line of overrides) {
      expect(dark.split(line).length - 1, line).toBe(2)
    }
  })

  it('routes the neutral card rail through the mode-aware alias', () => {
    expect(ruleBody(componentsCss, '.sp-card--accent-neutral')).toContain(
      'var(--sp-component-card-accent-neutral-rail)'
    )
  })
})
