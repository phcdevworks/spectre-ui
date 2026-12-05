// The "Spectre Tokens is the only source of design values" check: finds raw
// hex colours and bare px/rem lengths outside a var(--sp-*) call. Shared by
// this package's own `validate:token-usage` script and the published
// `spectre-validate-css` bin. Self-contained: the script imports it
// directly under Node's type stripping.

export type TokenUsageRule = 'hex-color' | 'bare-length'

export interface TokenUsageViolation {
  file: string
  line: number
  column: number
  match: string
  rule: TokenUsageRule
}

const HEX_COLOR_PATTERN =
  /#[0-9a-fA-F]{3}(?:[0-9a-fA-F]{1}|[0-9a-fA-F]{3}(?:[0-9a-fA-F]{2})?)?\b/g
const BARE_LENGTH_PATTERN = /(-?\d+(?:\.\d+)?)(px|rem)\b/g

/** Blanks comments while keeping every offset, so positions stay true. */
const stripComments = (css: string): string =>
  css.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '))

const lineAndColumnAt = (
  text: string,
  index: number
): { line: number; column: number } => {
  const before = text.slice(0, index)
  return {
    line: before.split('\n').length,
    column: index - before.lastIndexOf('\n')
  }
}

/**
 * Checks CSS source. `file` labels the violations. `lineOffset` and
 * `columnOffset` place CSS that was cut out of a larger file (a `<style>`
 * block) back at its real position.
 */
export function findTokenUsageViolations(
  file: string,
  source: string,
  { lineOffset = 0, columnOffset = 0 } = {}
): TokenUsageViolation[] {
  const css = stripComments(source)
  const violations: TokenUsageViolation[] = []
  const place = (
    line: number,
    column: number
  ): { line: number; column: number } => ({
    line: line + lineOffset,
    column: line === 1 ? column + columnOffset : column
  })

  for (const match of css.matchAll(HEX_COLOR_PATTERN)) {
    const { line, column } = lineAndColumnAt(css, match.index ?? 0)
    violations.push({
      file,
      ...place(line, column),
      match: match[0],
      rule: 'hex-color'
    })
  }

  css.split('\n').forEach((lineText, lineIndex) => {
    // CSS custom properties are not valid in media-feature values, so a
    // breakpoint is the accepted exception rather than a violation.
    if (/@media/.test(lineText)) return

    for (const match of lineText.matchAll(BARE_LENGTH_PATTERN)) {
      const preceding = lineText.slice(0, match.index ?? 0)
      const lastVarOpen = preceding.lastIndexOf('var(--sp-')
      const lastParenClose = preceding.lastIndexOf(')')

      // A length inside a var(--sp-*, <fallback>) call is the fallback.
      if (lastVarOpen !== -1 && lastVarOpen > lastParenClose) continue

      violations.push({
        file,
        ...place(lineIndex + 1, (match.index ?? 0) + 1),
        match: match[0],
        rule: 'bare-length'
      })
    }
  })

  return violations.sort((a, b) => a.line - b.line || a.column - b.column)
}

const STYLESHEET_EXTENSIONS = ['.css', '.scss', '.sass', '.less', '.pcss']
const COMPONENT_EXTENSIONS = ['.astro', '.html', '.vue', '.svelte']

/** The file extensions `checkFileContent` reads. */
export const TOKEN_USAGE_EXTENSIONS = [
  ...STYLESHEET_EXTENSIONS,
  ...COMPONENT_EXTENSIONS
] as const

const extensionOf = (file: string): string => {
  const dot = file.lastIndexOf('.')
  return dot === -1 ? '' : file.slice(dot).toLowerCase()
}

/**
 * Checks one file's text. Stylesheets are read whole; component and HTML
 * files are read through their `<style>` blocks and `style="…"` attributes,
 * so markup such as `href="#top"` is not mistaken for a colour.
 */
export function checkFileContent(
  file: string,
  content: string
): TokenUsageViolation[] {
  const extension = extensionOf(file)
  if (STYLESHEET_EXTENSIONS.includes(extension)) {
    return findTokenUsageViolations(file, content)
  }
  if (!COMPONENT_EXTENSIONS.includes(extension)) return []

  const violations: TokenUsageViolation[] = []
  const regions = [
    ...Array.from(
      content.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi),
      (m) => ({
        css: m[1],
        start: (m.index ?? 0) + m[0].indexOf('>') + 1
      })
    ),
    ...Array.from(
      content.matchAll(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/gi),
      (m) => ({
        css: m[2],
        start: (m.index ?? 0) + m[0].indexOf(m[1]) + 1
      })
    )
  ]

  for (const { css, start } of regions) {
    const { line, column } = lineAndColumnAt(content, start)
    violations.push(
      ...findTokenUsageViolations(file, css, {
        lineOffset: line - 1,
        columnOffset: column - 1
      })
    )
  }

  return violations.sort((a, b) => a.line - b.line || a.column - b.column)
}

export const formatViolation = (violation: TokenUsageViolation): string =>
  `  ${violation.file}:${violation.line}:${violation.column} — ${
    violation.rule === 'hex-color' ? 'raw hex color' : 'bare px/rem length'
  } "${violation.match}"`
