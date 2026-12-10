import { cx } from '../internal/cx'
import { resolveOption } from '../internal/resolve-option'

const STACK_DIRECTIONS = {
  vertical: true,
  horizontal: true,
} as const

const STACK_BASES = {
  none: true,
  sidebar: true,
} as const

const STACK_ALIGNS = {
  center: true,
  stretch: true,
} as const

const STACK_GAPS = {
  /**
   * `layout.stack.gap.xxs` and `xs` (`spectre-tokens` 4.19.0), the only
   * steps below the 8px grid, for pairs that read as one unit such as a
   * title and its subtitle.
   */
  xxs: true,
  xs: true,
  sm: true,
  md: true,
  lg: true,
  xl: true,
  '2xl': true,
  '3xl': true,
  '4xl': true,
} as const

export type StackDirection = keyof typeof STACK_DIRECTIONS
export type StackBasis = Exclude<keyof typeof STACK_BASES, 'none'>
export type StackAlign = keyof typeof STACK_ALIGNS
export type StackGap = keyof typeof STACK_GAPS

export interface StackRecipeOptions {
  direction?: StackDirection
  basis?: StackBasis
  align?: StackAlign
  gap?: StackGap
}

export function getStackClasses(opts: StackRecipeOptions = {}): string {
  const {
    direction: directionInput,
    basis: basisInput,
    align: alignInput,
    gap: gapInput,
  } = opts

  const direction = resolveOption({
    name: 'stack direction',
    value: directionInput,
    allowed: STACK_DIRECTIONS,
    fallback: 'vertical',
  })

  const basis = resolveOption({
    name: 'stack basis',
    value: basisInput,
    allowed: STACK_BASES,
    fallback: 'none',
  })

  const align = resolveOption({
    name: 'stack align',
    value: alignInput,
    allowed: STACK_ALIGNS,
    fallback: 'center',
  })

  const gap = resolveOption({
    name: 'stack gap',
    value: gapInput,
    allowed: STACK_GAPS,
    fallback: 'md',
  })

  return cx(
    direction === 'horizontal' ? 'sp-hstack' : 'sp-stack',
    basis !== 'none' && `sp-stack--basis-${basis}`,
    align !== 'center' && `sp-stack--align-${align}`,
    gap !== 'md' && `sp-stack--gap-${gap}`
  )
}
