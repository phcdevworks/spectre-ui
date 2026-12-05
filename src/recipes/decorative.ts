import { cx } from '../internal/cx'
import { resolveOption } from '../internal/resolve-option'
import { PATTERN_NAMES, type PatternName } from '../patterns/patterns'

// The decorative layer (`spectre-tokens` 4.17.0 `decorative` namespace):
// pattern backgrounds, fade masks, and ambient shimmer.

/** `--sp-pattern-cell-*`: the size of one pattern tile. */
const PATTERN_DENSITIES = {
  sm: true,
  md: true,
  lg: true,
  xl: true
} as const

/**
 * `--sp-pattern-dot-radius-*` and `--sp-pattern-line-weight-*`, for the
 * dots, grid, horizontal, and vertical tiles. The other tiles keep their own
 * proportions.
 */
const PATTERN_WEIGHTS = {
  sm: true,
  md: true,
  lg: true
} as const

/** `--sp-pattern-opacity-*`: how strongly the pattern paints. */
const PATTERN_OPACITIES = {
  subtle: true,
  muted: true,
  strong: true
} as const

const FADES = {
  radial: true,
  top: true,
  right: true,
  bottom: true,
  left: true,
  topLeft: true,
  topRight: true,
  bottomLeft: true,
  bottomRight: true
} as const

const SHIMMER_TARGETS = {
  pattern: true,
  text: true
} as const

export type { PatternName }
export type PatternDensity = keyof typeof PATTERN_DENSITIES
export type PatternWeight = keyof typeof PATTERN_WEIGHTS
export type PatternOpacity = keyof typeof PATTERN_OPACITIES
export type Fade = keyof typeof FADES
export type ShimmerTarget = keyof typeof SHIMMER_TARGETS

export interface PatternRecipeOptions {
  /** The tile, from `@phcdevworks/spectre-ui/patterns`. */
  pattern?: PatternName
  /** Tile size from `--sp-pattern-cell-*`. */
  density?: PatternDensity
  /**
   * Dot radius and line weight for the dots, grid, horizontal, and vertical
   * tiles.
   */
  weight?: PatternWeight
  /** Paint strength from `--sp-pattern-opacity-*`. */
  opacity?: PatternOpacity
}

/**
 * A decorative pattern background painted in `currentColor`, so any text or
 * palette colour utility colours it. Combine with `getFadeClasses` and
 * `getShimmerClasses` on the same element.
 */
export function getPatternClasses(opts: PatternRecipeOptions = {}): string {
  const pattern = resolveOption({
    name: 'pattern',
    value: opts.pattern,
    allowed: PATTERN_NAMES,
    fallback: 'dots'
  })

  const density = resolveOption({
    name: 'pattern density',
    value: opts.density,
    allowed: PATTERN_DENSITIES,
    fallback: 'md'
  })

  const weight = resolveOption({
    name: 'pattern weight',
    value: opts.weight,
    allowed: PATTERN_WEIGHTS,
    fallback: 'md'
  })

  const opacity = resolveOption({
    name: 'pattern opacity',
    value: opts.opacity,
    allowed: PATTERN_OPACITIES,
    fallback: 'muted'
  })

  return cx(
    'sp-pattern',
    `sp-pattern--${pattern}`,
    `sp-pattern--cell-${density}`,
    `sp-pattern--weight-${weight}`,
    `sp-pattern--${opacity}`
  )
}

export interface FadeRecipeOptions {
  /**
   * Where the content stays solid: `radial` keeps the centre and clears the
   * edges; an edge (`top`, `right`, `bottom`, `left`) or a corner
   * (`topLeft`, …) keeps that side and clears away from it.
   */
  fade?: Fade
}

/** A fade mask for a pattern, an image, or a section. */
export function getFadeClasses(opts: FadeRecipeOptions = {}): string {
  const fade = resolveOption({
    name: 'fade',
    value: opts.fade,
    allowed: FADES,
    fallback: 'radial'
  })

  const kebab = fade.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

  return cx('sp-fade', `sp-fade--${kebab}`)
}

export interface ShimmerRecipeOptions {
  /**
   * `pattern` sweeps a full-strength band across an `sp-pattern`; `text`
   * sweeps a lighter band across text. Both run on `--sp-duration-ambient`
   * and stop for `prefers-reduced-motion`.
   */
  target?: ShimmerTarget
}

export function getShimmerClasses(opts: ShimmerRecipeOptions = {}): string {
  const target = resolveOption({
    name: 'shimmer target',
    value: opts.target,
    allowed: SHIMMER_TARGETS,
    fallback: 'pattern'
  })

  return target === 'text' ? 'sp-text-shimmer' : 'sp-shimmer'
}
