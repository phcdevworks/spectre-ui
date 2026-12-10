import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'
import {
  getFadeClasses,
  getPatternClasses,
  getShimmerClasses,
  getTextClasses
} from '@phcdevworks/spectre-ui'
import {
  patternNames,
  patternSet,
  type PatternNode
} from '@phcdevworks/spectre-ui/patterns'

// The decorative layer on the spectre-tokens 4.17.0 `decorative` namespace:
// the ./patterns tile data, the CSS pattern masks, fades, and shimmer.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.join(__dirname, '..')
const utilitiesCss = fs.readFileSync(
  path.join(projectRoot, 'dist', 'utilities.css'),
  'utf8'
)
const tokensCss = fs.readFileSync(
  path.join(
    projectRoot,
    'node_modules',
    '@phcdevworks',
    'spectre-tokens',
    'dist',
    'index.css'
  ),
  'utf8'
)
const root = postcss.parse(utilitiesCss)

const declarationsFor = (selector: string, context?: string): string => {
  const found: string[] = []
  root.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return
    const parent = rule.parent
    const inContext =
      context === undefined
        ? parent?.type !== 'atrule' ||
          (parent as postcss.AtRule).name === 'layer'
        : parent?.type === 'atrule' &&
          `@${(parent as postcss.AtRule).name} ${(parent as postcss.AtRule).params}` ===
            context
    if (inContext)
      rule.walkDecls((decl) => void found.push(`${decl.prop}: ${decl.value}`))
  })
  return found.join('\n')
}

const nodesUse = (nodes: PatternNode[], value: string): boolean =>
  nodes.some(
    ([, attrs, children]) =>
      Object.values(attrs).some((attr) => String(attr) === value) ||
      (children ? nodesUse(children, value) : false)
  )

describe('@phcdevworks/spectre-ui/patterns', () => {
  it('ships every tile the TODO scoped, as plain SVG data', () => {
    expect([...patternNames]).toEqual([
      'dots',
      'grid',
      'cross',
      'plus',
      'diagonal',
      'horizontal',
      'vertical',
      'checker',
      'zigzag',
      'waves',
      'topographic',
      'circuit',
      'hexagons',
      'triangles',
      'isometric',
      'noise'
    ])
    for (const name of patternNames) {
      const tile = patternSet[name]
      expect(tile.width, name).toBeGreaterThan(0)
      expect(tile.height, name).toBeGreaterThan(0)
      expect(tile.nodes.length, name).toBeGreaterThan(0)
      // currentColor paint, so a text or palette utility colours the tile.
      expect(
        Object.values(tile.attributes).includes('currentColor') ||
          nodesUse(tile.nodes, 'currentColor'),
        name
      ).toBe(true)
    }
  })
})

describe('pattern CSS', () => {
  it('gives every tile a pattern modifier in the utilities bundle', () => {
    for (const name of patternNames) {
      expect(
        declarationsFor(`.sp-pattern--${name}`),
        `.sp-pattern--${name}`
      ).toContain('--sp-component-pattern-image:')
    }
  })

  it('sizes gradient tiles as square cells and SVG tiles from their viewBox', () => {
    // A gradient has no intrinsic size, so `auto` would stretch it to the
    // element height and paint a single row.
    const drawnInCss = ['dots', 'grid', 'horizontal', 'vertical']
    for (const name of patternNames) {
      expect(declarationsFor(`.sp-pattern--${name}`), name).toContain(
        drawnInCss.includes(name)
          ? '--sp-component-pattern-height: var(--sp-component-pattern-cell)'
          : '--sp-component-pattern-height: auto'
      )
    }
    expect(declarationsFor(':where(.sp-pattern)')).toContain(
      '--sp-component-pattern-height: var(--sp-component-pattern-cell)'
    )
  })

  it('paints currentColor through a tile mask with a fade layer on top', () => {
    const base = declarationsFor('.sp-pattern')
    expect(base).toContain(
      'background-color: color-mix(in srgb, currentColor calc(var(--sp-component-pattern-opacity) * 100%), transparent)'
    )
    expect(base).toContain(
      'mask-image: var(--sp-component-fade-image), var(--sp-component-pattern-image)'
    )
    expect(base).toContain('mask-composite: intersect')
    expect(base).toContain('pointer-events: none')
  })

  it('reads every pattern step from the decorative tokens', () => {
    for (const step of ['sm', 'md', 'lg', 'xl']) {
      expect(declarationsFor(`.sp-pattern--cell-${step}`)).toContain(
        `var(--sp-pattern-cell-${step})`
      )
    }
    for (const step of ['sm', 'md', 'lg']) {
      const weight = declarationsFor(`.sp-pattern--weight-${step}`)
      expect(weight).toContain(`var(--sp-pattern-dot-radius-${step})`)
      expect(weight).toContain(`var(--sp-pattern-line-weight-${step})`)
    }
    for (const step of ['subtle', 'muted', 'strong']) {
      expect(declarationsFor(`.sp-pattern--${step}`)).toContain(
        `var(--sp-pattern-opacity-${step})`
      )
    }
  })

  it('emits a pattern, cell, weight, and opacity from the recipe', () => {
    expect(getPatternClasses()).toBe(
      'sp-pattern sp-pattern--dots sp-pattern--cell-md sp-pattern--weight-md sp-pattern--muted'
    )
    expect(
      getPatternClasses({
        pattern: 'hexagons',
        density: 'xl',
        weight: 'sm',
        opacity: 'strong'
      })
    ).toBe(
      'sp-pattern sp-pattern--hexagons sp-pattern--cell-xl sp-pattern--weight-sm sp-pattern--strong'
    )
    expect(() => getPatternClasses({ pattern: 'stripes' as never })).toThrow(
      /Unknown pattern/
    )
  })
})

describe('fades', () => {
  it('maps every fade to a mask from the fade tokens', () => {
    const fades = {
      radial: 'radial',
      top: 'edge',
      right: 'edge',
      bottom: 'edge',
      left: 'edge',
      topLeft: 'corner',
      topRight: 'corner',
      bottomLeft: 'corner',
      bottomRight: 'corner'
    } as const
    for (const [fade, family] of Object.entries(fades)) {
      const classes = getFadeClasses({ fade: fade as keyof typeof fades })
      const modifier = classes.split(' ')[1]
      expect(classes.startsWith('sp-fade sp-fade--')).toBe(true)
      const declarations = declarationsFor(`.${modifier}`)
      expect(declarations, modifier).toContain(`var(--sp-fade-${family}-solid)`)
      expect(declarations, modifier).toContain(`var(--sp-fade-${family}-clear)`)
      // Corner stops are shares of the box's sides; farthest-corner would
      // stretch 50% to about 0.7 of the box.
      if (family === 'corner') expect(declarations, modifier).toContain('farthest-side at')
    }
    expect(getFadeClasses({ fade: 'bottomRight' })).toBe(
      'sp-fade sp-fade--bottom-right'
    )
    expect(declarationsFor('.sp-fade')).toContain(
      'mask-image: var(--sp-component-fade-image)'
    )
  })
})

describe('shimmer and gradient text', () => {
  it('emits the pattern and text shimmer classes', () => {
    expect(getShimmerClasses()).toBe('sp-shimmer')
    expect(getShimmerClasses({ target: 'text' })).toBe('sp-text-shimmer')
    expect(getTextClasses({ gradient: true })).toContain('sp-text-gradient')
  })

  it('runs on the ambient duration and the band stop tokens', () => {
    for (const selector of ['.sp-shimmer', '.sp-text-shimmer']) {
      const declarations = declarationsFor(selector)
      expect(declarations).toContain(
        'animation: sp-shimmer var(--sp-duration-ambient) linear infinite'
      )
      for (const stop of ['start', 'peak', 'end']) {
        expect(declarations).toContain(`var(--sp-shimmer-band-${stop})`)
      }
    }
    expect(declarationsFor('.sp-text-gradient')).toContain(
      'background-image: var(--sp-gradient-action)'
    )
  })

  it('keeps the keyframe rest stop equal to --sp-shimmer-travel', () => {
    const travel = tokensCss.match(/--sp-shimmer-travel:\s*([0-9.]+%)/)?.[1]
    expect(travel).toBeDefined()
    let restStop: string | undefined
    root.walkAtRules('keyframes', (rule) => {
      if (rule.params !== 'sp-shimmer') return
      rule.walkRules((frame) => {
        if (frame.selectors.includes('100%')) {
          restStop = frame.selectors.find((selector) => selector !== '100%')
        }
      })
    })
    expect(restStop).toBe(travel)
  })

  it('honours prefers-reduced-motion and forced-colors', () => {
    for (const selector of ['.sp-shimmer', '.sp-text-shimmer']) {
      expect(
        declarationsFor(selector, '@media (prefers-reduced-motion: reduce)')
      ).toContain('animation: none')
    }
    expect(
      declarationsFor('.sp-shimmer', '@media (forced-colors: active)')
    ).toContain('background-image: none')
    for (const selector of ['.sp-text-shimmer', '.sp-text-gradient']) {
      expect(
        declarationsFor(selector, '@media (forced-colors: active)')
      ).toContain('-webkit-text-fill-color: currentColor')
    }
  })
})
