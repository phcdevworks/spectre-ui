import { cx } from '../internal/cx'
import { resolveOption } from '../internal/resolve-option'
import { SURFACE_ROLES } from '../internal/utility-scales.generated'

// Every background role spectre-tokens publishes as --sp-surface-*. Most
// emit the generated `sp-bg-surface-{role}` utility; `input`, `inverse`, and
// `hero` emit their documented `sp-surface--{role}` classes (same tokens).
const SURFACE_CLASS_OVERRIDES: Partial<Record<string, string>> = {
  input: 'sp-surface--input',
  inverse: 'sp-surface--inverse',
  hero: 'sp-surface--hero'
}

export type SurfaceBackground = (typeof SURFACE_ROLES)[number]

const SURFACE_GRADIENTS = {
  action: true,
  wash: true
} as const

/**
 * A background gradient that carries text. `action` is
 * `decorative.gradient.actionSurface` (`spectre-tokens` 4.18.0); pair it
 * with `getTextClasses({ variant: 'onGradientAction' })`. `wash` is
 * `decorative.gradient.wash` (4.20.0), a soft glow behind a hero or section
 * band that fades to `surface.page` and carries the on-page text roles.
 */
export type SurfaceGradient = keyof typeof SURFACE_GRADIENTS

export interface SurfaceRecipeOptions {
  surface?: SurfaceBackground
  /**
   * Paints a background gradient (`background-image` only, so a `surface`
   * or solid colour on the same element stays as the fallback).
   */
  gradient?: SurfaceGradient
  /** Paints `surface.hover` on `:hover` (or with an `is-hover` class). */
  hover?: boolean
  /** Paints `surface.selected`, e.g. a selected list or menu item. */
  selected?: boolean
  /** Paints `surface.active` on `:active` (or with an `is-active` class). */
  active?: boolean
}

export function getSurfaceClasses(opts: SurfaceRecipeOptions = {}): string {
  const {
    surface: surfaceInput,
    gradient: gradientInput,
    hover = false,
    selected = false,
    active = false
  } = opts

  const surface =
    surfaceInput === undefined
      ? undefined
      : resolveOption({
          name: 'surface',
          value: surfaceInput,
          allowed: SURFACE_ROLES,
          fallback: 'page'
        })

  const gradient =
    gradientInput === undefined
      ? undefined
      : resolveOption({
          name: 'surface gradient',
          value: gradientInput,
          allowed: SURFACE_GRADIENTS,
          fallback: 'action'
        })

  return cx(
    surface &&
      (SURFACE_CLASS_OVERRIDES[surface] ?? `sp-bg-surface-${surface}`),
    gradient && `sp-bg-gradient-${gradient}`,
    hover && 'sp-surface--hover',
    selected && 'sp-surface--selected',
    active && 'sp-surface--active'
  )
}
