import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import {
  checkFileContent,
  findTokenUsageViolations
} from '../src/cli/token-usage'

// The token-usage check published as the `spectre-validate-css` bin, so a
// downstream site can fail its own `npm run check` on raw design values.

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.join(__dirname, '..')
const packageJson = JSON.parse(
  fs.readFileSync(path.join(projectRoot, 'package.json'), 'utf8')
) as { bin: Record<string, string> }
const binPath = path.join(projectRoot, packageJson.bin['spectre-validate-css'])

const fixtureDir = fs.mkdtempSync(
  path.join(os.tmpdir(), 'spectre-validate-css-')
)
afterAll(() => fs.rmSync(fixtureDir, { recursive: true, force: true }))

const write = (relative: string, content: string): string => {
  const file = path.join(fixtureDir, relative)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, content)
  return file
}

const run = (...args: string[]) =>
  spawnSync(process.execPath, [binPath, ...args], {
    cwd: fixtureDir,
    encoding: 'utf8'
  })

describe('token usage rules', () => {
  it('flags raw hex colours and bare px/rem lengths', () => {
    const violations = findTokenUsageViolations(
      'a.css',
      '.a {\n  color: #fff;\n  padding: 12px 1.5rem;\n}\n'
    )
    expect(
      violations.map(({ line, match, rule }) => [line, match, rule])
    ).toEqual([
      [2, '#fff', 'hex-color'],
      [3, '12px', 'bare-length'],
      [3, '1.5rem', 'bare-length']
    ])
  })

  it('allows token references, var fallbacks, @media, and comments', () => {
    expect(
      findTokenUsageViolations(
        'a.css',
        [
          '/* was #fff and 12px */',
          '.a { padding: var(--sp-space-16); margin: var(--sp-space-8, 8px); }',
          '@media (min-width: 768px) { .a { color: var(--sp-text-on-page-default); } }'
        ].join('\n')
      )
    ).toEqual([])
  })

  it('reads component files through style blocks and attributes only', () => {
    const astro = [
      '---',
      'const href = "#abc"',
      '---',
      '<a href="#abc" style="margin: 4px">Top</a>',
      '<style>',
      '  .x { color: #123456; }',
      '</style>'
    ].join('\n')
    expect(
      checkFileContent('Page.astro', astro).map(({ line, column, match }) => [
        line,
        column,
        match
      ])
    ).toEqual([
      [4, 31, '4px'],
      [6, 15, '#123456']
    ])
    expect(checkFileContent('notes.md', 'color: #fff')).toEqual([])
  })
})

describe('spectre-validate-css bin', () => {
  it('is declared in package.json and built with a shebang', () => {
    expect(packageJson.bin['spectre-validate-css']).toBe(
      './dist/cli/validate-css.js'
    )
    expect(
      fs.readFileSync(binPath, 'utf8').startsWith('#!/usr/bin/env node')
    ).toBe(true)
  })

  it('passes clean styles and defaults to ./src', () => {
    write('src/styles/site.css', '.a { gap: var(--sp-space-16); }\n')
    const result = run()
    expect(result.status, result.stderr).toBe(0)
    expect(result.stdout).toContain('no raw hex/px/rem values in 1 file(s)')
  })

  it('fails with file:line:column for each violation', () => {
    write('bad/site.css', '.a {\n  color: #abcdef;\n}\n')
    write('bad/node_modules/pkg/vendor.css', '.v { color: #000; }\n')
    const result = run('bad')
    expect(result.status).toBe(1)
    expect(result.stderr).toContain(
      'bad/site.css:2:10 — raw hex color "#abcdef"'
    )
    expect(result.stderr).not.toContain('vendor.css')
  })

  it('rejects a missing path and an unknown flag', () => {
    expect(run('missing').status).toBe(2)
    expect(run('--fix').status).toBe(2)
    expect(run('--help').status).toBe(0)
  })
})
