import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
const oppyB64 = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(root, 'assets/oppy.jpg')).toString('base64');

// Инлайним локальную иконку маскота только в относительных путях, сохраняя абсолютные URL в og:image / JSON-LD
html = html.replace(/(["'])assets\/oppy\.jpg\1/g, `$1${oppyB64}$1`);
html = html.replace(
  '<link rel="stylesheet" href="style.css">',
  `<style>\n/* OpportunityAI Bundled Stylesheet */\n${css}\n  </style>`
);

const modules = [
  'geo_data.js',
  'analytics_engine.js',
  'api_provider.js',
  'i18n_insights.js',
  'ai_chat.js',
  'script.js'
];

const bundledScripts = '<!-- Встроенные модули системы OpportunityAI для автономного обмена одним файлом -->\n' +
  modules.map(m => {
    const code = fs.readFileSync(path.join(root, m), 'utf8');
    return `  <script>\n  /* ${m} */\n${code}\n  </script>`;
  }).join('\n');

const replaced = html.replace(
  /<script src="geo_data\.js"><\/script>[\s\S]*?<script src="script\.js"><\/script>/,
  () => bundledScripts
);

if (replaced === html) {
  console.error('Build error: failed to locate script bundle anchor in index.html');
  process.exit(1);
}

fs.writeFileSync(path.join(root, 'opportunity_almaty_shareable.html'), replaced, 'utf8');
console.log('✅ Built opportunity_almaty_shareable.html successfully.');
