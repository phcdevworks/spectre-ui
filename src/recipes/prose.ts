import { cx } from '../internal/cx'
import { resolveOption } from '../internal/resolve-option'

const PROSE_SIZES = {
  md: true,
  lg: true,
  xl: true
} as const

const PROSE_LINK_TONES = {
  default: true,
  action: true
} as const

export type ProseSize = keyof typeof PROSE_SIZES
export type ProseLinkTone = keyof typeof PROSE_LINK_TONES

export interface ProseRecipeOptions {
  /**
   * Colours list markers with `component.prose.markerAccent` instead of the
   * muted `component.prose.marker` (`spectre-tokens` 4.13.0).
   */
  accentMarkers?: boolean
  /**
   * Sets the body text size and line height from the `--sp-font-*` preset
   * (`md` 16px, `lg` 18px, `xl` 20px). Omission inherits the surrounding
   * text size.
   */
  size?: ProseSize
  /**
   * `action` paints plain links (an `<a>` without a class, as rendered
   * Markdown and page copy produce) in the theme's action colour
   * (`action.onPage`) in every state, and points the link roles at it, so
   * an `sp-link` inside follows too. The class works on any wrapper.
   */
  linkTone?: ProseLinkTone
}

export function getProseClasses(opts: ProseRecipeOptions = {}): string {
  const {
    accentMarkers = false,
    size: sizeInput,
    linkTone: linkToneInput
  } = opts

  const linkTone = resolveOption({
    name: 'prose link tone',
    value: linkToneInput,
    allowed: PROSE_LINK_TONES,
    fallback: 'default'
  })

  const size =
    sizeInput === undefined
      ? undefined
      : resolveOption({
          name: 'prose size',
          value: sizeInput,
          allowed: PROSE_SIZES,
          fallback: 'md'
        })

  return cx(
    'sp-prose',
    size && `sp-prose--${size}`,
    accentMarkers && 'sp-prose--accent-markers',
    linkTone === 'action' && 'sp-prose--links-action'
  )
}
