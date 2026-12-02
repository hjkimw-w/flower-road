import assert from 'node:assert/strict';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';

const out = 'out';
const read = (file) => readFileSync(join(out, file), 'utf8');
function dataUri(file, type) {
  return 'data:' + type + ';base64,' + readFileSync(join(out, file)).toString('base64');
}

const assetTypes = { glb: 'model/gltf-binary;name=camera-path.glb', mp3: 'audio/mpeg', png: 'image/png' };
const engineSource = read('valley/engine.js');
const assets = engineSource.match(/"valley\/[^"]+"/g);
assert.equal(new Set(assets).size, 10, '원본 계곡 자산 목록을 확인하세요.');
const engine = engineSource.replace(/"(valley\/[^"]+)"/g, (_, file) =>
  JSON.stringify(dataUri(file, assetTypes[file.split('.').pop()]))
);

const page = read('index.html');
const stylesheets = [...page.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi)]
  .map(([link]) => link.match(/\bhref="([^"]+)"/)[1]);
assert(stylesheets.length > 0, 'Tailwind 스타일시트를 찾을 수 없습니다.');
const css = stylesheets.map(read).join('\n').replace(
  /url\(["']?(\/fonts\/[^)"']+\.woff2)["']?\)/g,
  (_, file) => 'url("' + dataUri(file, 'font/woff2') + '")'
);
assert.equal((css.match(/data:font\/woff2/g) || []).length, 2);
const fontLicenses = ['Antonio', 'Manrope'].map((name) => read('fonts/' + name + '-OFL.txt')).join('\n');

const client = await build({
  entryPoints: ['scripts/standalone-client.tsx'],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
});
const scripts = [engine, read('valley/fiber.js'), client.outputFiles[0].text].map(source =>
  '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>'
).join('\n');
const document = page
  .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<link\b[^>]*>/gi, (link) => link.includes('rel="icon"') ? link : '')
  .replace('</head>', () => '<style>' + css + '</style>\n<!--\n' + fontLicenses + '\n-->\n</head>')
  .replace('</body>', () => scripts + '\n</body>');
assert(document.includes('name=camera-path.glb;base64,'));
mkdirSync('dist', { recursive: true });
writeFileSync('dist/flower-road.html', document);
