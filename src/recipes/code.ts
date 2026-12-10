import { resolveOption } from '../internal/resolve-option'

// The component.code.syntax roles spectre-tokens publishes as
// --sp-code-syntax-*.
const CODE_TOKEN_ROLES = {
  keyword: true,
  string: true,
  number: true,
  comment: true,
  function: true,
  variable: true,
  type: true,
  operator: true,
  punctuation: true,
  tag: true,
  attribute: true
} as const

export type CodeTokenRole = keyof typeof CODE_TOKEN_ROLES

export interface CodeTokenRecipeOptions {
  role?: CodeTokenRole
}

/**
 * The class a highlighter emits on one token of highlighted code, coloured
 * from `--sp-code-syntax-{role}`. Works inside a `pre` or inline.
 */
export function getCodeTokenClasses(opts: CodeTokenRecipeOptions = {}): string {
  const role = resolveOption({
    name: 'code token role',
    value: opts.role,
    allowed: CODE_TOKEN_ROLES,
    fallback: 'keyword'
  })

  return `sp-code-token--${role}`
}
