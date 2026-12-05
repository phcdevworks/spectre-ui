import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'
import {
  getPrintClasses,
  getProseClasses,
  getTextClasses
} from '@phcdevworks/spectre-ui'

// Gaps two downstream sites (www-bradpotts-cv, www-bradpotts-dev) filled with
// local CSS. Each case checks the recipe output and the rule behind it.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const stylesDir = path.join(__dirname, '..', 'src', 'styles')
const parse = (fileName: string): postcss.Root =>
  postcss.parse(fs.readFileSync(path.join(stylesDir, fileName), 'utf8'))
const base = parse('base.css')
const components = parse('components.css')
const utilities = parse('utilities.css')

const declarations = (
  root: postcss.Root,
  selector: string,
  media?: string
): string => {
  const found: string[] = []
  root.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return
    const parent = rule.parent as postcss.AtRule | undefined
    const inMedia = parent?.type === 'atrule' && parent.name === 'media'
    if (media === undefined ? inMedia : !inMedia || parent.params !== media) {
      return
    }
    rule.walkDecls((decl) => {
      found.push(
        `${decl.prop}: ${decl.value}${decl.important ? ' !important' : ''}`
      )
    })
  })
  return found.join('\n')
}

describe('prose inline code', () => {
  it('wraps long unbroken identifiers', () => {
    expect(declarations(utilities, '.sp-prose :not(pre) > code')).toContain(
      'overflow-wrap: anywhere'
    )
  })

  it('offers the same wrap as a text option', () => {
    expect(getTextClasses({ breakAnywhere: true })).toContain(
      'sp-break-anywhere'
    )
    expect(declarations(utilities, '.sp-break-anywhere')).toBe(
      'overflow-wrap: anywhere'
    )
  })
})

describe('prose code blocks on a card', () => {
  it('sit in the page surface, so they stay visible on the dark card', () => {
    expect(
      declarations(utilities, ':where(.sp-card, .sp-bg-surface-card) .sp-prose')
    ).toBe('--sp-prose-code-block-bg: var(--sp-surface-page)')
  })
})

describe('prose action link scope', () => {
  it('emits the scope only for linkTone action', () => {
    expect(getProseClasses()).toBe('sp-prose')
    expect(getProseClasses({ linkTone: 'default' })).toBe('sp-prose')
    expect(getProseClasses({ linkTone: 'action' })).toBe(
      'sp-prose sp-prose--links-action'
    )
  })

  it('paints plain links and points every link role at action.onPage', () => {
    const scope = declarations(utilities, '.sp-prose--links-action')
    for (const role of [
      'default',
      'hover',
      'active',
      'visited',
      'underline-hover'
    ]) {
      expect(scope).toContain(`--sp-link-${role}: var(--sp-action-on-page)`)
    }
    expect(scope).toContain('--sp-link-underline: color-mix(')
    expect(
      declarations(utilities, '.sp-prose--links-action :where(a:not([class]))')
    ).toBe('color: var(--sp-action-on-page)')
  })
})

describe('text options', () => {
  it('paints the action rail shade', () => {
    expect(getTextClasses({ variant: 'actionRail' })).toBe(
      'sp-text sp-text--md sp-text--action-rail'
    )
    expect(declarations(components, '.sp-text--action-rail')).toBe(
      'color: var(--sp-action-rail)'
    )
  })

  it('reads the heading and body role families', () => {
    expect(getTextClasses({ family: 'heading' })).toContain('sp-text--heading')
    expect(declarations(components, '.sp-text--heading')).toBe(
      'font-family: var(--sp-font-family-heading)'
    )
    expect(declarations(components, '.sp-text--body')).toBe(
      'font-family: var(--sp-font-family-body)'
    )
  })

  it('balances last lines of running text', () => {
    expect(declarations(base, ':where(p, li)')).toBe('text-wrap: pretty')
    expect(getTextClasses({ pretty: true })).toContain('sp-text-pretty')
    expect(declarations(utilities, '.sp-text-pretty')).toBe('text-wrap: pretty')
  })
})

describe('print', () => {
  it('emits each print utility from the recipe', () => {
    expect(getPrintClasses()).toBe('')
    expect(getPrintClasses({ hide: true, keep: true, hrefs: true })).toBe(
      'sp-print-hide sp-print-keep sp-print-hrefs'
    )
  })

  it('hides, keeps, and prints link targets only in print', () => {
    expect(declarations(utilities, '.sp-print-hide', 'print')).toBe(
      'display: none !important'
    )
    expect(declarations(utilities, '.sp-print-keep', 'print')).toBe(
      'break-inside: avoid'
    )
    expect(
      declarations(utilities, '.sp-print-hrefs a[href^="http"]::after', 'print')
    ).toContain('content: " (" attr(href) ")"')
    expect(declarations(utilities, '.sp-print-hide')).toBe('')
  })

  it('prints accordion panels open', () => {
    expect(declarations(components, '.sp-accordion__panel', 'print')).toBe(
      'display: block'
    )
    expect(
      declarations(components, '.sp-accordion__item::details-content', 'print')
    ).toBe('content-visibility: visible')
  })
})

describe('the hidden attribute', () => {
  it('beats Spectre display rules from the base layer', () => {
    expect(declarations(base, '[hidden]:not([hidden="until-found" i])')).toBe(
      'display: none !important'
    )
  })
})

describe('sticky nav anchor offset', () => {
  it('pads scroll targets below a sticky nav', () => {
    const padding = declarations(components, 'html:has(.sp-nav--sticky)')
    expect(padding).toMatch(/^scroll-padding-top: calc\(/)
    expect(padding).toContain('var(--sp-control-lg-height)')
  })
})
