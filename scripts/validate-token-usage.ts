import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import {
  findTokenUsageViolations,
  formatViolation,
  type TokenUsageViolation,
} from '../src/cli/token-usage.ts';

// Enforces the companywide "L1 is the only source of design values" rule
// (see CLAUDE.md) inside this package's own authored CSS. Scans source
// stylesheets only — not vendored @phcdevworks/spectre-tokens output, which
// is the one legitimate place raw values are allowed to live. The same check
// ships to downstream sites as the `spectre-validate-css` bin.

const projectRoot = path.resolve(import.meta.dirname, '..');
const stylesDir = path.join(projectRoot, 'src', 'styles');

const sourceCssFiles = fs
  .readdirSync(stylesDir)
  .filter((fileName) => fileName.endsWith('.css'))
  .sort();

const violations: TokenUsageViolation[] = sourceCssFiles.flatMap((fileName) => {
  const filePath = path.join(stylesDir, fileName);
  return findTokenUsageViolations(
    path.relative(projectRoot, filePath),
    fs.readFileSync(filePath, 'utf8'),
  );
});

if (violations.length > 0) {
  console.error(`Found ${violations.length} raw design-value violation(s) outside var(--sp-*):\n`);
  for (const violation of violations) console.error(formatViolation(violation));
  console.error(
    '\nAll design values must come from @phcdevworks/spectre-tokens via var(--sp-*). ' +
      'See CLAUDE.md "The One Rule That Overrides Everything".',
  );
  process.exit(1);
}

console.log(`No raw hex/px/rem values found outside var(--sp-*) in ${sourceCssFiles.length} source stylesheet(s).`);
