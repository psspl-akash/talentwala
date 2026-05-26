import { readFileSync, writeFileSync, mkdirSync, existsSync } from "fs";
import path from "path";

const BASE = process.cwd();
const raw = readFileSync(path.join(BASE, "docs/design-references/svgs-data.json"), "utf-8");

// The file might be wrapped in quotes due to browser_evaluate serialization
let data;
try {
  data = JSON.parse(raw);
} catch {
  // Try parsing as a double-serialized string
  data = JSON.parse(JSON.parse(raw));
}

function save(name, content) {
  if (!content) { console.error(`No content for ${name}`); return; }
  const dir = path.dirname(name);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  writeFileSync(name, content, "utf-8");
  console.log(`✓ ${path.basename(name)} (${content.length} chars)`);
}

save(`${BASE}/public/images/talentwale-logo.svg`, data.logo);
save(`${BASE}/public/images/home-banner-bg-shape.svg`, data.homeBg);
save(`${BASE}/public/images/bg-shape-full-line.svg`, data.bgLine);
save(`${BASE}/public/images/bg-shape-line-profile.svg`, data.bgProfile);

console.log("Done.");
