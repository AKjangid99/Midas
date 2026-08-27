
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

const SOURCE = path.join(
    root,
    'node_modules/lightweight-charts/dist/lightweight-charts.standalone.production.js'
);

const TARGET = path.join(root, 'components/chart/lightweightChartsBundle.ts');

if (!fs.existsSync(SOURCE)) {
    process.exit(0);
}

const bundle = fs.readFileSync(SOURCE, 'utf8');

const version = require(path.join(
    root,
    'node_modules/lightweight-charts/package.json'
)).version;

const escaped = bundle
    .replace(/\\/g, '\\\\')
    .replace(/`/g, '\\`')
    .replace(/\$\{/g, '\\${')
    .replace(/<\/script>/gi, '<\\/script>');

const output = `// GENERATED FILE — do not edit.
// Source: lightweight-charts@${version} (standalone.production.js)
// Regenerate with: node scripts/sync-chart-bundle.js

/** Defines window.LightweightCharts when evaluated inside the chart WebView. */
export const LIGHTWEIGHT_CHARTS_BUNDLE = \`${escaped}\`;
`;

fs.mkdirSync(path.dirname(TARGET), { recursive: true });
fs.writeFileSync(TARGET, output);

console.log(
    `sync-chart-bundle: wrote lightweight-charts@${version} ` +
    `(${Math.round(bundle.length / 1024)}KB) to ${path.relative(root, TARGET)}`
);
