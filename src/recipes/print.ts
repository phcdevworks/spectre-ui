import { cx } from '../internal/cx'

export interface PrintRecipeOptions {
  /** Hides the element when the page prints (site chrome, toggles). */
  hide?: boolean
  /** Keeps the element on one printed page (`break-inside: avoid`). */
  keep?: boolean
  /**
   * A scope: each external link (`http` or `https`) inside prints its
   * target after the link text.
   */
  hrefs?: boolean
}

export function getPrintClasses(opts: PrintRecipeOptions = {}): string {
  const { hide = false, keep = false, hrefs = false } = opts

  return cx(
    hide && 'sp-print-hide',
    keep && 'sp-print-keep',
    hrefs && 'sp-print-hrefs'
  )
}
