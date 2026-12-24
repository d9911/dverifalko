// Puts the whole site into one file, dist/knock-knock.html: it opens with a double click, without a server or the internet.
// Usage: node .github/scripts/build-single.mjs  (run from the repository root; npx downloads esbuild)
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const ESBUILD = 'esbuild@0.28.2';
const OUTPUT = 'dist/knock-knock.html';
const DESIGN_BASE = 'https://design.invalid/';
const MIME = { svg: 'image/svg+xml', png: 'image/png' };

const read = (path) => readFileSync(path, 'utf8');
const toDataUrl = (path, type) => `data:${type};base64,${readFileSync(path).toString('base64')}`;
const bundle = (args, input) =>
  execFileSync('npx', ['--yes', ESBUILD, '--bundle', '--minify', '--charset=utf8', '--log-level=warning', ...args], { input, encoding: 'utf8', maxBuffer: 1e8 });

/** Replaces exactly `count` matches, so a change in the page cannot break the file silently. */
function replace(text, pattern, replacement, count = 1) {
  const found = text.match(new RegExp(pattern.source, `${pattern.flags.replace('g', '')}g`))?.length ?? 0;
  if (found !== count) throw new Error(`${pattern}: expected ${count}, found ${found}`);
  return text.replace(pattern, replacement);
}

let html = read('index.html');

const sheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)" \/>/g)].map(([, path]) => path);
const css = bundle(['--loader=css', '--loader:.woff2=dataurl'], sheets.map((path) => `@import "./${path}";`).join('\n'));

let js = bundle(['src/app/main.js', '--format=iife', `--define:import.meta.url="${DESIGN_BASE}"`]);
const design = JSON.stringify(toDataUrl('src/features/design-prompt/design.md', 'text/plain;charset=utf-8'));
js = replace(js, /new URL\((["'`])\.\/design\.md\1,\s*(["'`])https:\/\/design\.invalid\/\2\)/, () => design);
const inScript = (code) => `<script>${code.replaceAll('</script', '<\\/script')}</script>`;

const licences = ['src/fonts/unbounded-LICENSE.txt', 'src/fonts/onest-LICENSE.txt'].map(read).join('\n\n').replaceAll('--', '- -');
html = html.replace(/\s*<link rel="stylesheet" href="[^"]+" \/>/g, '');
html = replace(html, /<script src="src\/app\/early\.js"><\/script>/, () => `${inScript(read('src/app/early.js'))}\n    <style>${css}</style>`);
html = replace(html, /\s*<script type="module" src="src\/app\/main\.js"><\/script>/, '');
html = replace(html, /<\/body>/, () => `${inScript(js)}\n  </body>`);
html = html.replace(/(src|href)="(src\/img\/[^"]+\.(svg|png))"/g, (_, name, path, type) => `${name}="${toDataUrl(path, MIME[type])}"`);
html = replace(html, /<html/, () => `<!--\nFonts of this file:\n\n${licences}\n-->\n<html`);
const left = html.match(/(?:src|href)="src\/[^"]*"/);
if (left) throw new Error(`Not included: ${left[0]}`);

mkdirSync('dist', { recursive: true });
writeFileSync(OUTPUT, html);
console.log(`${OUTPUT}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
