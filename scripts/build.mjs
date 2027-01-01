import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = (path) => readFileSync(join(root, path), 'utf8');
const shared = {
  absWorkingDir: root,
  bundle: true,
  write: false,
  minify: true,
  legalComments: 'inline',
  target: 'es2022',
};
const [styles, client] = await Promise.all([
  build({
    ...shared,
    entryPoints: ['app/globals.css'],
    loader: { '.woff2': 'dataurl' },
    plugins: [
      {
        name: 'embed-fonts',
        setup(api) {
          api.onResolve({ filter: /^\/fonts\// }, (args) => ({ path: join(root, 'public', args.path) }));
        },
      },
    ],
  }),
  build({
    ...shared,
    entryPoints: ['app/main.tsx'],
    jsx: 'automatic',
    format: 'iife',
    define: { 'process.env.NODE_ENV': '"production"' },
  }),
]);
const css = styles.outputFiles[0].text;
const js = client.outputFiles[0].text;
if (/@import\b|url\(['"]?\//.test(css) || !css.includes('base64,') || !css.includes('.phone-dock'))
  throw new Error('请检查样式和字体是否完整嵌入。');
const favicon =
  'data:image/svg+xml;base64,' + readFileSync(join(root, 'public/favicon.svg')).toString('base64');
const notices = [
  ...['Fraunces', 'Manrope'].map((name) => name + '\n' + read('public/fonts/' + name + '-OFL.txt')),
  ...['react', 'react-dom', 'scheduler', 'zod', 'lucide-react'].map(
    (name) => name + '\n' + read('node_modules/' + name + '/LICENSE'),
  ),
].join('\n\n');
const html = [
  '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
  '<meta name="referrer" content="no-referrer">',
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'\">",
  '<title>2027 Personal Dashboard</title><link rel="icon" href="' + favicon + '">',
  '<style>' + css + '</style></head><body><div id="app"></div>',
  '<noscript>请在浏览器中开启 JavaScript 后再打开看板。 Enable JavaScript to open your dashboard.</noscript>',
  '<script type="application/json" id="planner-config">{}</script>',
  '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
  '<script type="text/plain" id="third-party-notices">' +
    notices.replace(/<\/script/gi, '<\\/script') +
    '</script>',
  '</body></html>',
].join('\n');
writeFileSync(join(root, 'index.html'), html, 'utf8');
console.log('已生成 index.html', Buffer.byteLength(html), 'bytes');
