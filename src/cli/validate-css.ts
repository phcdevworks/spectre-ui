#!/usr/bin/env node
// `spectre-validate-css [path ...]`: fails when authored styles hold a raw
// hex colour or a bare px/rem length outside var(--sp-*), so a site can
// enforce "Spectre Tokens is the only source of design values" in its own
// `npm run check`. Paths are files or folders (default: src). Folders are
// walked, skipping node_modules, dist, and dot-folders.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import {
  TOKEN_USAGE_EXTENSIONS,
  checkFileContent,
  formatViolation,
  type TokenUsageViolation
} from './token-usage'

const SKIPPED_FOLDERS = new Set(['node_modules', 'dist', 'build', 'coverage'])

const usage = `Usage: spectre-validate-css [path ...]

Checks ${TOKEN_USAGE_EXTENSIONS.join(', ')} files for raw hex colours and
bare px/rem lengths outside var(--sp-*). Component and HTML files are read
through their <style> blocks and style attributes. A px value inside an
@media line is allowed, since media features cannot read var().

With no path, checks ./src. Exits 1 when it finds a violation.`

const args = process.argv.slice(2)

if (args.includes('--help') || args.includes('-h')) {
  console.log(usage)
  process.exit(0)
}

const unknownFlag = args.find((arg) => arg.startsWith('-'))
if (unknownFlag) {
  console.error(`Unknown option: ${unknownFlag}\n\n${usage}`)
  process.exit(2)
}

const roots = args.length > 0 ? args : ['src']

const collect = (target: string, files: string[]): void => {
  const stat = fs.statSync(target)
  if (stat.isFile()) {
    files.push(target)
    return
  }
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || SKIPPED_FOLDERS.has(entry.name)) continue
    const full = path.join(target, entry.name)
    if (entry.isDirectory()) collect(full, files)
    else if (
      (TOKEN_USAGE_EXTENSIONS as readonly string[]).includes(
        path.extname(entry.name).toLowerCase()
      )
    ) {
      files.push(full)
    }
  }
}

const files: string[] = []
for (const root of roots) {
  if (!fs.existsSync(root)) {
    console.error(`spectre-validate-css: ${root} does not exist`)
    process.exit(2)
  }
  collect(root, files)
}

const violations: TokenUsageViolation[] = files.flatMap((file) =>
  checkFileContent(
    path.relative(process.cwd(), file) || file,
    fs.readFileSync(file, 'utf8')
  )
)

if (violations.length > 0) {
  console.error(
    `Found ${violations.length} raw design-value violation(s) outside var(--sp-*):\n`
  )
  for (const violation of violations) console.error(formatViolation(violation))
  console.error(
    '\nDesign values come from @phcdevworks/spectre-tokens: use a var(--sp-*) ' +
      'token, a Spectre utility class, or a recipe instead.'
  )
  process.exit(1)
}

console.log(
  `spectre-validate-css: no raw hex/px/rem values in ${files.length} file(s).`
)
