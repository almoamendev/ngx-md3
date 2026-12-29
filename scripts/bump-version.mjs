// Usage: npm run bump -- <major|minor|patch> [root|lib]
import { readFileSync, writeFileSync } from 'node:fs';

const FILES = {
  root: 'package.json',
  lib: 'projects/ngx-md3/package.json',
};
const TYPES = ['major', 'minor', 'patch'];

function fail(message) {
  console.error(`${message}\nUsage: npm run bump -- <${TYPES.join('|')}> [root|lib]`);
  process.exit(1);
}

const [type, target, ...rest] = process.argv.slice(2);

if (!TYPES.includes(type)) fail(`Unknown update type: ${type ?? '(none)'}`);
if (target !== undefined && !Object.hasOwn(FILES, target)) fail(`Unknown file: ${target}`);
if (rest.length) fail(`Unexpected arguments: ${rest.join(' ')}`);

const files = (target ? [FILES[target]] : Object.values(FILES)).map((path) => {
  const url = new URL(`../${path}`, import.meta.url);
  const text = readFileSync(url, 'utf8');
  const { version } = JSON.parse(text);
  // A missing patch number counts as 0, so "0.16" is read as 0.16.0.
  const match = /^(\d+)\.(\d+)(?:\.(\d+))?$/.exec(version);
  if (!match) fail(`${path}: unsupported version "${version}"`);
  const parts = [match[1], match[2], match[3] ?? 0].map(Number);
  return { path, url, text, version, parts };
});

// When updating both, bump from the higher version so the two end up identical.
const highest = files
  .map((file) => file.parts)
  .sort((a, b) => b[0] - a[0] || b[1] - a[1] || b[2] - a[2])[0];

const [major, minor, patch] = highest;
const next = {
  major: `${major + 1}.0.0`,
  minor: `${major}.${minor + 1}.0`,
  patch: `${major}.${minor}.${patch + 1}`,
}[type];

for (const { path, url, text, version } of files) {
  // Replace only the value, to keep each file's own formatting.
  writeFileSync(url, text.replace(/("version"\s*:\s*")[^"]*(")/, `$1${next}$2`));
  console.log(`${path}: ${version} -> ${next}`);
}
