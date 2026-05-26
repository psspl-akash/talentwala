import { readFileSync, writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const raw = readFileSync('docs/design-references/assets-b64.json', 'utf-8');
const outer = JSON.parse(raw);
const data = JSON.parse(outer);

const destMap = {
  'banner-image.png': 'public/images/banner-image.png',
  'playStore.svg': 'public/images/playStore.svg',
  'appStore.svg': 'public/images/appStore.svg',
  'banner-jobseeker.png': 'public/images/banner-jobseeker.png',
  'banner-employers.png': 'public/images/banner-employers.png',
  'banner-career-opportunities.png': 'public/images/banner-career-opportunities.png',
};

for (const [name, b64] of Object.entries(data)) {
  const dest = destMap[name];
  if (!dest) { console.log(`No dest for ${name}`); continue; }
  const buf = Buffer.from(b64, 'base64');
  writeFileSync(dest, buf);
  console.log(`Wrote ${dest} (${buf.length} bytes)`);
}
