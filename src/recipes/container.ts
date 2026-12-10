import { cx } from '../internal/cx'
import { resolveOption } from '../internal/resolve-option'

const CONTAINER_MAX_WIDTHS = {
  none: true,
  prose: true,
  wide: true,
} as const

const CONTAINER_PADDINGS = {
  sm: true,
  md: true,
  lg: true,
  xl: true,
  '2xl': true,
  '3xl': true,
  '4xl': true,
} as const

const CONTAINER_ALIGNS = {
  center: true,
  start: true,
} as const

export type ContainerMaxWidth = Exclude<keyof typeof CONTAINER_MAX_WIDTHS, 'none'>
export type ContainerPadding = keyof typeof CONTAINER_PADDINGS
export type ContainerAlign = keyof typeof CONTAINER_ALIGNS

export interface ContainerRecipeOptions {
  maxWidth?: ContainerMaxWidth
  /**
   * Inline padding step from `layout.container.paddingInline`. Omission keeps
   * the default `md` padding with no modifier class.
   */
  padding?: ContainerPadding
  /**
   * `start` keeps the max width but drops the auto margins, so the
   * container sits at the start edge instead of centring. Defaults to
   * `center` with no modifier class.
   */
  align?: ContainerAlign
}

export function getContainerClasses(opts: ContainerRecipeOptions = {}): string {
  const { maxWidth: maxWidthInput, padding: paddingInput, align: alignInput } = opts

  const maxWidth = resolveOption({
    name: 'container maxWidth',
    value: maxWidthInput,
    allowed: CONTAINER_MAX_WIDTHS,
    fallback: 'none',
  })

  const padding =
    paddingInput === undefined
      ? undefined
      : resolveOption({
          name: 'container padding',
          value: paddingInput,
          allowed: CONTAINER_PADDINGS,
          fallback: 'md',
        })

  const align = resolveOption({
    name: 'container align',
    value: alignInput,
    allowed: CONTAINER_ALIGNS,
    fallback: 'center',
  })

  return cx(
    'sp-container',
    maxWidth !== 'none' && `sp-container--max-width-${maxWidth}`,
    padding && `sp-container--padding-${padding}`,
    align === 'start' && 'sp-container--align-start'
  )
}
