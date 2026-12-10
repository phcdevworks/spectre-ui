import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const cssPath = path.join(__dirname, '..', 'dist', 'components.css')
const root = postcss.parse(fs.readFileSync(cssPath, 'utf8'), { from: cssPath })

const declsFor = (selector: string): Record<string, string> => {
  const decls: Record<string, string> = {}
  root.walkRules((rule) => {
    if (!rule.selectors.includes(selector)) return
    rule.walkDecls((decl) => {
      decls[decl.prop] = decl.value
    })
  })
  return decls
}

const AUTOFILL = ':is(:autofill, :-webkit-autofill)'

describe('sp-input autofill', () => {
  it('covers the browser autofill fill with the role background', () => {
    const decls = declsFor(`.sp-input${AUTOFILL}`)
    expect(decls['--sp-component-input-autofill-bg']).toBe('var(--sp-component-input-role-bg)')
    expect(decls['box-shadow']).toBe(
      'inset 0 0 0 var(--sp-component-control-height) var(--sp-component-input-autofill-bg)'
    )
    expect(decls['-webkit-text-fill-color']).toBe('var(--sp-component-input-role-text)')
  })

  it('keeps the success and error fills on autofilled fields', () => {
    expect(declsFor(`.sp-input--success${AUTOFILL}`)['--sp-component-input-autofill-bg']).toBe(
      'var(--sp-component-input-role-bg-success)'
    )
    for (const selector of [`.sp-input--error${AUTOFILL}`, `.sp-input[aria-invalid="true"]${AUTOFILL}`]) {
      expect(declsFor(selector)['--sp-component-input-autofill-bg']).toBe(
        'var(--sp-component-input-role-bg-error)'
      )
    }
  })

  it('keeps the focus rings on autofilled fields', () => {
    expect(declsFor(`.sp-input:focus${AUTOFILL}`)['box-shadow']).toContain(
      'var(--sp-component-input-role-ring)'
    )
    expect(declsFor(`.sp-input:focus-visible${AUTOFILL}`)['box-shadow']).toContain(
      'var(--sp-component-input-role-ring-focus-visible)'
    )
    expect(declsFor(`.sp-input--error:focus${AUTOFILL}`)['box-shadow']).toContain(
      'var(--sp-color-focus-error)'
    )
  })
})
