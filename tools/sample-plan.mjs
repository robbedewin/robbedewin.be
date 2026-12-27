// Copy the synthetic "Jan & An Voorbeeld" plan from financial_report into
// public/reports/, with a banner that says it is a fictional example and not
// advice, and a note above the recommendations chapter.
//
//   node tools/sample-plan.mjs [path/to/plan.html]
//
// Default source: ../finance/financial_report/clients/voorbeeld/plan.html
// (render it first: `.venv/bin/python clients/voorbeeld/render.py --to html`).
// Only ever point this at clients/voorbeeld: the leak guard still checks the
// output on commit.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = resolve(
  process.argv[2] ?? resolve(root, '../finance/financial_report/clients/voorbeeld/plan.html'),
);
const out = resolve(root, 'public/reports/voorbeeld-plan.html');

let html = readFileSync(src, 'utf8');

if (!html.includes('Jan &amp; An Voorbeeld')) {
  throw new Error(`${src} is not the voorbeeld plan`);
}

// The savings comparison names the account that pays best today. A public
// example should not point at one bank's product, so it gets a neutral name.
html = html.replace(/MeDirect (Essential Epargne|Dynamic Sparen)/g, 'Spaarrekening A'); // leak-guard:allow

const banner = `
<style>
  .sample-banner { margin: 0 0 16px; padding: 10px 16px; background: #fff4d6;
    border: 1px solid #e0c36a; border-radius: 4px; color: #3d2f00;
    font: 500 15px/1.45 system-ui, sans-serif; text-align: center; }
  .sample-banner a { color: inherit; }
</style>
<p class="sample-banner" role="note"><strong>Fictief voorbeeld, geen advies.</strong>
Jan &amp; An bestaan niet; hun cijfers en acties gelden niet voor jou.
<a href="/projects/financial-planning-engine">Over dit project</a></p>
`;

const recNote = `
<div class="callout-acc">
<p>Deze acties volgen uit de cijfers van het fictieve gezin in dit voorbeeld. Ze tonen hoe het plan
eindigt, met wie wat doet en wanneer; ze zijn geen advies voor jouw situatie.</p>
</div>
`;

function insertAfter(text, marker, insert) {
  const at = text.indexOf(marker);
  if (at < 0) throw new Error(`marker not found: ${marker}`);
  const end = at + marker.length;
  return text.slice(0, end) + insert + text.slice(end);
}

html = insertAfter(html, '<body class="share-pages">', banner);
html = insertAfter(
  html,
  '<section class="level1 section-page" id="aanbevelingen">\n  <h1>Aanbevelingen en aandachtspunten</h1>\n  <div class="section-content">',
  recNote,
);

writeFileSync(out, html);
console.log(`wrote ${out} (${Math.round(html.length / 1024)} KB) from ${src}`);
