// Step 9: viewport screenshots in light and emulated dark mode.
import { writeFileSync } from 'node:fs';
import { launch } from './cdplib.mjs';
const base = process.argv[2];
const plan = [
  ['/', 'overview', 1366, 900], ['/work-items/002', 'wi-002', 1366, 900],
  ['/', 'overview', 1366, 2400], ['/work-items/002', 'wi-002', 1366, 2400],
  ['/view/002/verification/round-2/report.md', 'view-002-round2-report', 1366, 900],
  ['/', 'overview', 390, 1600], ['/work-items/002', 'wi-002', 390, 1600],
  ['/', 'overview', 800, 1200],
];
const b = await launch();
try {
  for (const mode of ['light', 'dark']) {
    await b.setDark(mode === 'dark');
    for (const [p, name, w, h] of plan) {
      await b.setViewport(w, h);
      await b.load(base + p);
      const info = await b.evaluate(`({ dark: matchMedia('(prefers-color-scheme: dark)').matches, bodyBg: getComputedStyle(document.body).backgroundColor, bodyColor: getComputedStyle(document.body).color, docScrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, docHeight: document.documentElement.scrollHeight })`);
      const file = `09-${mode}-${w}x${h}-${name}.png`;
      writeFileSync(file, await b.screenshot());
      console.log(`${file}  ${p}  ${JSON.stringify(info)}`);
    }
  }
} finally { await b.close(); }
