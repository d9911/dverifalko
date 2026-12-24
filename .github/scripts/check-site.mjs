// Static site check: JavaScript syntax, imports and local file references in HTML, CSS and README files.
// Usage: node .github/scripts/check-site.mjs  (run from the repository root, no dependencies)
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';

const root = process.cwd();
const skipDirs = new Set(['.git', 'node_modules', 'dist', 'build', '.wrangler', 'archive']);
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      if (!skipDirs.has(name)) walk(path);
    } else files.push(path);
  }
})(root);

const errors = [];
const show = (path) => relative(root, path).split(sep).join('/');

const scripts = files.filter((file) => /\.m?js$/.test(file));
for (const file of scripts) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (error) {
    errors.push(`${show(file)}: syntax error\n${String(error.stderr).trim()}`);
  }
}

const REFERENCES = [
  [/\.m?js$/, /(?:from|import)\s*\(?['"](\.[^'"]+)['"]/g],
  [/\.html$/, /\s(?:src|href)\s*=\s*["']([^"']+)["']/gi],
  [/\.css$/, /url\(\s*['"]?([^'")]+)['"]?\s*\)/g],
  [/\.md$/, /(?:\]\(|\s(?:src|href)=")([^)"\s]+)/g],
];
let count = 0;
for (const file of files) {
  const pattern = REFERENCES.find(([name]) => name.test(file))?.[1];
  if (!pattern) continue;
  const text = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  for (const [, raw] of text.matchAll(pattern)) {
    if (/^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw) || raw.includes('${')) continue;
    const clean = decodeURI(raw.split(/[?#]/)[0]);
    if (!clean) continue;
    count += 1;
    if (!existsSync(clean.startsWith('/') ? join(root, clean) : join(dirname(file), clean))) errors.push(`${show(file)}: missing local file "${raw}"`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`OK: ${scripts.length} scripts, ${count} local references checked`);
