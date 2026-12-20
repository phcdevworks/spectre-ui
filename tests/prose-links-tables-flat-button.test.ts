import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'
import {
  getButtonClasses,
  getIconBoxClasses,
  getSectionClasses,
  getSurfaceClasses
} from '@phcdevworks/spectre-ui'

// Downstream requests of 2026-12-11, 2026-12-13, and 2026-12-20, plus the
// spectre-tokens 4.20.0 catch-up.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const parse = (fileName: string): postcss.Root =>
  postcss.parse(
    fs.readFileSync(path.join(__dirname, '..', 'src', 'styles', fileName), 'utf8')
  )
const components = parse('components.css')
const utilities = parse('utilities.css')

const declsFor = (
  root: postcss.Root,
  selector: string,
  inMedia = false
): Record<string, string> => {
  const decls: Record<string, string> = {}
  root.walkRules((rule) => {
    const parent = rule.parent as postcss.AtRule | undefined
    if ((parent?.name === 'media') !== inMedia) return
    if (!rule.selectors.includes(selector)) return
    rule.walkDecls((decl) => {
      decls[decl.prop] = decl.value
    })
  })
  expect(Object.keys(decls), `no rule for ${selector}`).not.toEqual([])
  return decls
}

describe('prose plain links', () => {
  it('are underlined at rest with the sp-link underline', () => {
    const link = declsFor(utilities, '.sp-link')
    expect(declsFor(utilities, '.sp-prose :where(a:not([class]))')).toEqual({
      'text-decoration-line': link['text-decoration-line'],
      'text-decoration-color': link['text-decoration-color'],
      'text-decoration-thickness': link['text-decoration-thickness'],
      'text-underline-offset': link['text-underline-offset']
    })
  })

  it('strengthen the underline on hover and keyboard focus', () => {
    expect(
      declsFor(
        utilities,
        '.sp-prose :where(a:not([class]):is(:hover, :focus-visible))'
      )
    ).toEqual({ 'text-decoration-color': 'var(--sp-link-underline-hover)' })
  })
})

describe('prose plain tables', () => {
  const table = '.sp-prose :where(table:not([class]))'

  it('match the default sp-table', () => {
    expect(declsFor(utilities, table)).toMatchObject(
      declsFor(components, '.sp-table')
    )
    expect({
      ...declsFor(
        utilities,
        '.sp-prose :where(table:not([class]) > * > tr > :is(th, td))'
      ),
      ...declsFor(
        utilities,
        '.sp-prose :where(table:not([class]) > * > tr > th:not([align]))'
      )
    }).toEqual(declsFor(components, '.sp-table th'))
    expect(
      declsFor(
        utilities,
        '.sp-prose :where(table:not([class]) > thead > tr > th)'
      )
    ).toEqual(declsFor(components, '.sp-table thead th'))
    expect(
      declsFor(
        utilities,
        '.sp-prose :where(table:not([class]) > tfoot > tr > :is(th, td))'
      )
    ).toEqual(declsFor(components, '.sp-table tfoot :where(th, td)'))
  })

  it('leave Markdown column alignment (the align attribute) alone', () => {
    utilities.walkDecls('text-align', (decl) => {
      const { selector } = decl.parent as postcss.Rule
      if (!selector.startsWith('.sp-prose') || !/\bt[hd]\b/.test(selector)) {
        return
      }
      expect(selector).toContain('th:not([align])')
    })
  })

  it('scroll sideways on narrow screens', () => {
    expect(declsFor(utilities, table)).toMatchObject({
      display: 'block',
      'overflow-x': 'auto'
    })
    expect(declsFor(utilities, table, true)).toEqual({
      display: 'table',
      'overflow-x': 'visible'
    })
  })
})

describe('prose blockquote after a heading', () => {
  it('shares the specificity of the heading-after step, which comes later', () => {
    const order: string[] = []
    utilities.walkRules((rule) => {
      order.push(rule.selector)
    })
    const quote = order.indexOf('.sp-prose > * + :where(blockquote)')
    expect(quote).toBeGreaterThanOrEqual(0)
    expect(
      order.indexOf('.sp-prose > :where(h1, h2, h3, h4, h5, h6) + *')
    ).toBeGreaterThan(quote)
  })
})

describe('flat button', () => {
  it('is opt-in', () => {
    expect(getButtonClasses({ variant: 'cta' })).toBe(
      'sp-btn sp-btn--cta sp-btn--md'
    )
    expect(getButtonClasses({ variant: 'cta', flat: true })).toBe(
      'sp-btn sp-btn--cta sp-btn--md sp-btn--flat'
    )
  })

  it('clears only the variables the resting shadows read', () => {
    const flat = declsFor(components, '.sp-btn--flat')
    expect(flat).toEqual({
      '--sp-component-button-shadow': 'var(--sp-shadow-none)',
      '--sp-component-button-cta-shadow': 'var(--sp-shadow-none)'
    })
    for (const variant of ['primary', 'cta']) {
      const resting = declsFor(components, `.sp-btn--${variant}`)['box-shadow']
      expect(Object.keys(flat).map((name) => `var(${name})`)).toContain(resting)
      const ring = declsFor(components, `.sp-btn--${variant}:focus-visible`)
      for (const name of Object.keys(flat)) {
        expect(ring['box-shadow']).not.toContain(`var(${name})`)
      }
    }
  })
})

describe('spectre-tokens 4.20.0 catch-up', () => {
  it('paints the brand icon box from component.iconBox', () => {
    expect(getIconBoxClasses({ variant: 'brand' })).toBe(
      'sp-iconbox sp-iconbox--brand sp-iconbox--md'
    )
    expect(declsFor(components, '.sp-iconbox--brand')).toEqual({
      'background-color': 'var(--sp-component-iconbox-brand-bg)',
      color: 'var(--sp-component-iconbox-brand-text)'
    })
  })

  it('reaches the wash gradient through the surface recipe', () => {
    expect(getSurfaceClasses({ gradient: 'wash' })).toBe(
      'sp-bg-gradient-wash'
    )
    expect(getSectionClasses({ background: 'wash' })).toBe(
      'sp-section sp-bg-gradient-wash'
    )
    expect(getSectionClasses({ background: 'plain' })).toBe('sp-section')
    expect(declsFor(utilities, '.sp-bg-gradient-wash')).toEqual({
      'background-image': 'var(--sp-gradient-wash)'
    })
  })
})
