import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'
import {
  getCodeTokenClasses,
  getListGroupClasses,
  getStackClasses,
  getSurfaceClasses,
  getTextClasses
} from '@phcdevworks/spectre-ui'

// spectre-tokens 4.18.0 and 4.19.0 catch-up, plus the spectre-base child
// theme follow-ups filed 2026-12-10.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const stylesDir = path.join(__dirname, '..', 'src', 'styles')
const parse = (fileName: string): postcss.Root =>
  postcss.parse(fs.readFileSync(path.join(stylesDir, fileName), 'utf8'))
const roots = {
  base: parse('base.css'),
  components: parse('components.css'),
  utilities: parse('utilities.css')
}

const declsFor = (
  root: postcss.Root,
  selector: string
): Record<string, string> => {
  const decls: Record<string, string> = {}
  let found = false
  root.walkRules((rule) => {
    if (!rule.selectors.map((s) => s.trim()).includes(selector)) return
    found = true
    rule.walkDecls((decl) => {
      decls[decl.prop] = decl.value
    })
  })
  expect(found, `no rule for ${selector}`).toBe(true)
  return decls
}

// ---- WCAG contrast over the published token values ------------------------

const tokensRoot = postcss.parse(
  fs.readFileSync(
    path.join(
      __dirname,
      '..',
      'node_modules',
      '@phcdevworks',
      'spectre-tokens',
      'dist',
      'index.css'
    ),
    'utf8'
  )
)

const declsWhere = (
  match: (selector: string) => boolean
): Record<string, string> => {
  const decls: Record<string, string> = {}
  tokensRoot.walkRules((rule) => {
    if (!rule.selectors.some((s) => match(s.trim()))) return
    rule.walkDecls((decl) => {
      decls[decl.prop] = decl.value
    })
  })
  return decls
}

const hexToRgb = (hex: string): [number, number, number] => {
  const value = hex.replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number
  ]
}

const luminance = ([r, g, b]: [number, number, number]): number => {
  const channel = (c: number): number => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}

const contrast = (
  a: [number, number, number],
  b: [number, number, number]
): number => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const mix = (
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] =>
  a.map((c, i) => Math.round(c + (b[i] - c) * t)) as [number, number, number]

const MODES = {
  light: (s: string) => s === ':root',
  dark: (s: string) => s === ':root[data-spectre-theme="dark"]',
  highContrast: (s: string) =>
    s === ':root[data-spectre-theme="high-contrast"]'
}

const actionFamilies = new Set<string>()
tokensRoot.walkRules((rule) => {
  const match = /data-spectre-action="([a-z-]+)"/.exec(rule.selector)
  if (match) actionFamilies.add(match[1])
})

// ---- 1. .sp-bg-gradient-action ---------------------------------------------

describe('action surface gradient', () => {
  it('reaches the background and its text pairing through recipes', () => {
    expect(getSurfaceClasses({ gradient: 'action' })).toBe(
      'sp-bg-gradient-action'
    )
    expect(
      getSurfaceClasses({ surface: 'subtle', gradient: 'action' })
    ).toBe('sp-bg-surface-subtle sp-bg-gradient-action')
    expect(getTextClasses({ variant: 'onGradientAction' })).toBe(
      'sp-text sp-text--md sp-text--on-gradient-action'
    )
  })

  it('sets only background-image, so a solid colour stays the fallback', () => {
    expect(declsFor(roots.utilities, '.sp-bg-gradient-action')).toEqual({
      'background-image': 'var(--sp-gradient-action-surface)'
    })
    expect(
      declsFor(roots.components, '.sp-text--on-gradient-action')
    ).toEqual({ color: 'var(--sp-text-on-gradient-action)' })
  })

  it('has action families to check', () => {
    expect(actionFamilies.size).toBeGreaterThan(20)
  })

  for (const [mode, matcher] of Object.entries(MODES)) {
    it(`holds at least 4.5:1 across the gradient for every action family (${mode})`, () => {
      const modeDecls = declsWhere(matcher)
      const gradient = modeDecls['--sp-gradient-action-surface']
      const text = modeDecls['--sp-text-on-gradient-action']
      expect(gradient, `${mode} gradient`).toBeTruthy()
      expect(text, `${mode} text`).toMatch(/^#[0-9a-f]{3,6}$/i)
      const stops = Array.from(
        gradient.matchAll(/var\((--sp-action-\d+)\)/g),
        (m) => m[1]
      )
      expect(stops.length).toBe(2)

      const failures: string[] = []
      for (const family of actionFamilies) {
        const familyDecls = declsWhere(
          (s) => s === `:root[data-spectre-action="${family}"]`
        )
        const [from, to] = stops.map((stop) => hexToRgb(familyDecls[stop]))
        for (let step = 0; step <= 10; step++) {
          const ratio = contrast(hexToRgb(text), mix(from, to, step / 10))
          if (ratio < 4.5) {
            failures.push(`${family} at ${step * 10}%: ${ratio.toFixed(2)}`)
          }
        }
      }
      expect(failures).toEqual([])
    })
  }
})

// ---- 2. stack gaps below sm --------------------------------------------------

describe('stack xxs and xs gaps', () => {
  it('emits the modifiers', () => {
    expect(getStackClasses({ gap: 'xxs' })).toBe('sp-stack sp-stack--gap-xxs')
    expect(getStackClasses({ gap: 'xs', direction: 'horizontal' })).toBe(
      'sp-hstack sp-stack--gap-xs'
    )
  })

  it('reads the 4.19.0 stack gap tokens', () => {
    for (const step of ['xxs', 'xs']) {
      expect(declsFor(roots.utilities, `.sp-stack--gap-${step}`)).toEqual({
        gap: `var(--sp-layout-stack-gap-${step})`
      })
    }
  })
})

// ---- 3. list-group inset ------------------------------------------------------

describe('list group inset', () => {
  it('keeps padded items by default and adds the opt-in modifier', () => {
    expect(getListGroupClasses()).toBe('sp-list-group')
    expect(getListGroupClasses({ inset: 'default' })).toBe('sp-list-group')
    expect(getListGroupClasses({ flush: true, inset: 'none' })).toBe(
      'sp-list-group sp-list-group--flush sp-list-group--inset-none'
    )
  })

  it('drops only the inline padding of the items', () => {
    expect(
      declsFor(
        roots.components,
        '.sp-list-group--inset-none .sp-list-group__item'
      )
    ).toEqual({ 'padding-inline': '0' })
    expect(
      declsFor(roots.components, '.sp-list-group__item').padding
    ).toBe('var(--sp-space-8) var(--sp-space-16)')
  })
})

// ---- 4. code highlighting -----------------------------------------------------

const CODE_ROLES = [
  'keyword',
  'string',
  'number',
  'comment',
  'function',
  'variable',
  'type',
  'operator',
  'punctuation',
  'tag',
  'attribute'
] as const

describe('code token highlighting', () => {
  it('emits one class per published syntax role', () => {
    for (const role of CODE_ROLES) {
      expect(getCodeTokenClasses({ role })).toBe(`sp-code-token--${role}`)
      expect(
        declsFor(roots.base, `:where(.sp-code-token--${role})`).color
      ).toBe(`var(--sp-code-syntax-${role})`)
    }
  })

  it('maps the Shiki and Astro css-variables themes onto the roles', () => {
    const decls = declsFor(roots.base, ':where(pre)')
    for (const prefix of ['--shiki', '--astro-code']) {
      expect(decls[`${prefix}-foreground`]).toBe(
        'var(--sp-prose-code-block-text)'
      )
      expect(decls[`${prefix}-background`]).toBe(
        'var(--sp-prose-code-block-bg)'
      )
      expect(decls[`${prefix}-token-keyword`]).toBe(
        'var(--sp-code-syntax-keyword)'
      )
      expect(decls[`${prefix}-token-comment`]).toBe(
        'var(--sp-code-syntax-comment)'
      )
      for (const [, value] of Object.entries(decls).filter(([prop]) =>
        prop.startsWith(`${prefix}-token-`)
      )) {
        expect(value).toMatch(/^var\(--sp-code-syntax-[a-z]+\)$/)
      }
    }
  })

  for (const [mode, matcher] of Object.entries(MODES)) {
    it(`holds at least 4.5:1 for every role on the code block (${mode})`, () => {
      const decls = { ...declsWhere(MODES.light), ...declsWhere(matcher) }
      const resolve = (name: string): string => {
        let value = decls[name]
        for (let i = 0; i < 5 && value?.startsWith('var('); i++) {
          value = decls[value.slice(4, -1)]
        }
        return value
      }
      const bg = hexToRgb(resolve('--sp-prose-code-block-bg'))
      const failures = CODE_ROLES.map((role) => ({
        role,
        ratio: contrast(hexToRgb(resolve(`--sp-code-syntax-${role}`)), bg)
      })).filter(({ ratio }) => ratio < 4.5)
      expect(failures).toEqual([])
    })
  }
})

// ---- 5. layout reserved before custom elements upgrade -----------------------

describe('pre-upgrade layout reservation', () => {
  const nd = ':not(:defined)'

  it('reserves nav padding and its accent rail', () => {
    expect(declsFor(roots.base, `sp-nav${nd}`).padding).toBe(
      'var(--sp-space-8) var(--sp-space-16)'
    )
    expect(declsFor(roots.base, `sp-nav${nd}[accent="top"]`)['border-top']).toBe(
      'var(--sp-nav-accent-thickness) solid var(--sp-component-nav-accent-color)'
    )
  })

  it('reserves stack and grid display and attribute gaps', () => {
    expect(declsFor(roots.base, `sp-stack${nd}`).display).toBe('flex')
    for (const step of ['xxs', 'xs', 'sm', 'lg', '4xl']) {
      expect(declsFor(roots.base, `sp-stack${nd}[gap="${step}"]`).gap).toBe(
        `var(--sp-layout-stack-gap-${step})`
      )
    }
    expect(declsFor(roots.base, `sp-grid${nd}`).display).toBe('grid')
    expect(
      declsFor(roots.base, `sp-grid${nd}[column-gap="lg"]`)['column-gap']
    ).toBe('var(--sp-layout-stack-gap-lg)')
  })

  it('reserves section, container, text, button, dropdown, and logo cloud', () => {
    expect(
      declsFor(roots.base, `sp-section${nd}[hero="lg"]`)['padding-top']
    ).toBe('var(--sp-layout-hero-padding-top-lg)')
    expect(
      declsFor(roots.base, `sp-container${nd}[max-width="prose"]`)['max-width']
    ).toBe('var(--sp-layout-container-max-width-prose)')
    expect(
      declsFor(roots.base, `sp-text${nd}[size="3xl"]`)['font-size']
    ).toBe('var(--sp-font-3xl-size)')
    expect(
      declsFor(roots.base, `sp-button${nd}[size="lg"]`)['line-height']
    ).toBe('var(--sp-font-xl-line-height)')
    expect(
      declsFor(roots.base, `sp-dropdown${nd} > :not([slot="trigger"])`).display
    ).toBe('none')
    expect(
      declsFor(roots.base, `sp-logo-cloud${nd}[size="sm"]`)['min-block-size']
    ).toBe('var(--sp-space-64)')
  })

  it('only targets undefined hosts', () => {
    roots.base.walkRules((rule) => {
      if (!/^sp-[a-z-]+:not\(:defined\)/.test(rule.selector)) return
      for (const selector of rule.selectors) {
        expect(selector).toContain(':not(:defined)')
      }
    })
  })
})
