import { mkdir, writeFile } from 'node:fs/promises';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';

const base = new URL(process.env.SITE_URL || 'http://127.0.0.1:8000/');
const directory = '.verificacion/' + (base.hostname === '127.0.0.1' ? 'local' : 'publico');
const pages = [['inicio', './'], ['propuesta', 'propuesta.html']];
const categories = ['performance', 'accessibility', 'best-practices', 'seo'];
await mkdir(directory, { recursive: true });
const chrome = await launch({ chromeFlags: ['--headless', '--no-sandbox', '--disable-dev-shm-usage'] });
let gate = true;
try {
  for (const [name, path] of pages) {
    for (const device of ['mobile', 'desktop']) {
      const result = await lighthouse(new URL(path, base).href, {
        port: chrome.port,
        logLevel: 'error',
        output: 'json',
        onlyCategories: categories,
        ...(device === 'desktop' ? { preset: 'desktop' } : {})
      });
      const lhr = result.lhr;
      await writeFile(`${directory}/${name}-${device}.json`, result.report);
      const scores = categories.map(category => Math.round((lhr.categories[category]?.score || 0) * 100));
      console.log(`${name} ${device}: ${scores.join(' / ')} (Rendimiento / Accesibilidad / Buenas prácticas / SEO)`);
      if (scores.some(score => score < 95)) {
        gate = false;
        for (const audit of Object.values(lhr.audits)) {
          if (audit.score !== null && audit.score < 0.95) console.error(`${audit.id}: ${audit.displayValue || audit.title}`);
        }
      }
    }
  }
} finally {
  await chrome.kill();
}
if (!gate) process.exitCode = 1;
