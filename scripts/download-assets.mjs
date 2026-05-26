import { createWriteStream, mkdirSync, existsSync } from "fs";
import { pipeline } from "stream/promises";
import path from "path";

const BASE = process.cwd();

function ensureDir(dir) {
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
}

async function download(url, dest) {
  if (!url || url.startsWith("data:")) return;
  ensureDir(path.dirname(dest));
  if (existsSync(dest)) {
    console.log(`  skip (exists): ${path.basename(dest)}`);
    return;
  }
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await pipeline(res.body, createWriteStream(dest));
    console.log(`  ✓ ${path.basename(dest)}`);
  } catch (e) {
    console.error(`  ✗ ${url}: ${e.message}`);
  }
}

// Batch parallel downloads, 4 at a time
async function downloadBatch(pairs) {
  const chunks = [];
  for (let i = 0; i < pairs.length; i += 4)
    chunks.push(pairs.slice(i, i + 4));
  for (const chunk of chunks) {
    await Promise.all(chunk.map(([url, dest]) => download(url, dest)));
  }
}

const assets = [
  // Static site assets
  ["https://talentwale.com/assets/images/talentwale-logo.svg", `${BASE}/public/images/talentwale-logo.svg`],
  ["https://talentwale.com/assets/images/banner-image.png", `${BASE}/public/images/banner-image.png`],
  ["https://talentwale.com/assets/images/playStore.svg", `${BASE}/public/images/playStore.svg`],
  ["https://talentwale.com/assets/images/appStore.svg", `${BASE}/public/images/appStore.svg`],
  ["https://talentwale.com/assets/images/help-icon.svg", `${BASE}/public/images/help-icon.svg`],
  ["https://talentwale.com/assets/images/default-og-image.jpg", `${BASE}/public/seo/default-og-image.jpg`],
  ["https://talentwale.com/favicon.ico", `${BASE}/public/seo/favicon.ico`],
  ["https://talentwale.com/apple-touch-icon.png", `${BASE}/public/seo/apple-touch-icon.png`],

  // Background SVGs / PNGs (from static/media)
  ["https://talentwale.com/static/media/home-banner-bg-shape.26034c07bdaf59553abe.svg", `${BASE}/public/images/home-banner-bg-shape.svg`],
  ["https://talentwale.com/static/media/banner-jobseeker.9fead42596fc4d662de6.png", `${BASE}/public/images/banner-jobseeker.png`],
  ["https://talentwale.com/static/media/banner-employers.6c03f4c05b405f970b2f.png", `${BASE}/public/images/banner-employers.png`],
  ["https://talentwale.com/static/media/bg-shape-full-line.129ae37847ca15f97e6c.svg", `${BASE}/public/images/bg-shape-full-line.svg`],
  ["https://talentwale.com/static/media/bg-shape-line-profile.9ac976262520c0d2a3ee.svg", `${BASE}/public/images/bg-shape-line-profile.svg`],
  ["https://talentwale.com/static/media/banner-career-opportunities.c6d0d8ecef8c55ce2b39.png", `${BASE}/public/images/banner-career-opportunities.png`],
  ["https://talentwale.com/static/media/social-media-icons.4ea6b98594b3b06fe715.png", `${BASE}/public/images/social-media-icons.png`],

  // Testimonial images
  ["https://talentwale.com/assets/images/kanhai-foods.jpg", `${BASE}/public/images/testimonials/kanhai-foods.jpg`],
  ["https://talentwale.com/assets/images/conquest-engineering.jpg", `${BASE}/public/images/testimonials/conquest-engineering.jpg`],
  ["https://talentwale.com/assets/images/multiplast-polymers.jpg", `${BASE}/public/images/testimonials/multiplast-polymers.jpg`],
  ["https://talentwale.com/assets/images/flavaroma-flavours-and-fragrances.jpg", `${BASE}/public/images/testimonials/flavaroma-flavours.jpg`],
  ["https://talentwale.com/assets/images/heavy-metal-and-tubes.jpg", `${BASE}/public/images/testimonials/heavy-metal-tubes.jpg`],
  ["https://talentwale.com/assets/images/siskon-ventures.jpg", `${BASE}/public/images/testimonials/siskon-ventures.jpg`],

  // Industry icons
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/tTgI7xMNtmOZrXS2ru1CmXBQDRrO13yyKjLjB8M4.png", `${BASE}/public/images/industries/paper.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/bR9aD6f1WMv3NkQIeDgNjvUydQefyX6deFKqHgpw.png", `${BASE}/public/images/industries/leather.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/oldQB7Nmfb42qa7g1FAlJtMSrbICQqzX8BonJOdM.png", `${BASE}/public/images/industries/jewellery.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/L8xXZGr4rri8Kc22YturHFXVpWKUsKYQ7fx1KLMk.png", `${BASE}/public/images/industries/construction.png`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/Admin%20Icons/zlChYaCBhOXXoGoEXfchR3DXV4k8aSyYinejlZv2.png", `${BASE}/public/images/industries/automobile.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/RepCULETx7DhojpMikqQDqocEJqWBrBTKu2wuzgw.png", `${BASE}/public/images/industries/engineering.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/3NvDVqanIPBgmFTbxmpkZeyefjR8VB9D1m6THR5f.png", `${BASE}/public/images/industries/metal.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/BbkfHBf7FmbPQWPbRd9tb71ap7LdFuUqEY1kvrnP.png", `${BASE}/public/images/industries/textile.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/2i63p74dM5IWDBGziAqgtLwzG4JJ1hmvmfWm6pvy.png", `${BASE}/public/images/industries/plastic.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/zD35fNgY11eM5QXMenggWpYKt0jlTSbHpATPAAMD.png", `${BASE}/public/images/industries/food-processing.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/gxE9QPtS7Ou1JXmTTzG13m6Qs3UjDkEwL434U6XE.png", `${BASE}/public/images/industries/chemicals.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/QbOokDhYnYer2UQT8SJHwD9Nqra3qKXpQz8osSfr.jpg", `${BASE}/public/images/industries/electronics.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/w3JJJRvVmD4wpZFa88QVOExuHpDqoYW4hzjBzj3c.png", `${BASE}/public/images/industries/pharmaceutical.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/aJbTNMlIdo9SHcGGxKXq1uTdTc5hWjRmOmmhE2hy.png", `${BASE}/public/images/industries/packaging.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/NmB3jKXTzBfnGf0eAOhNjOJytugC3Qk0sZWLSNj2.png", `${BASE}/public/images/industries/electricals.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/VTj8ZFDh4o5jc0GV5UhVmIZ8tgfvjMVdklLY8e5D.png", `${BASE}/public/images/industries/casting-foundry.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/hIdg6ZY2OQiV6dOyEOKOoqY00k71KrzwMX2ie59r.png", `${BASE}/public/images/industries/cement.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/l8QK0bbGxX6ojNSvkq37gPC5MNlvIbIRRzwaKeMI.png", `${BASE}/public/images/industries/mining.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/SNEGRcMTyfCrNat1w7e4R5lR58egpgZtXxNOg7kg.png", `${BASE}/public/images/industries/petroleum.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/KYVi3ZXrXH2ZANwHhthltzL6TuJtmkOGO7CAse4N.png", `${BASE}/public/images/industries/renewable-energy.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/C16GGOOzBFEYVrl9xYn4yp9ECvpUrakMHF39ccaz.png", `${BASE}/public/images/industries/appliances.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/bKYLsdtCmSON3kzVEfGRQRya7dUxf9NDHbx7M57Z.png", `${BASE}/public/images/industries/rubber.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/wVqXvVkmKYoLbK5TYL3qW9ktuCbjU79HaO4D4Hsd.jpg", `${BASE}/public/images/industries/furniture.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/QtKJpKGWqbeLEoF7WaAZUQVkKRUba5LUw4WzmMyh.png", `${BASE}/public/images/industries/ceramics.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/iazMjQSS60AviNP6YEHORdLMHB45b2k0qlIuCPbZ.png", `${BASE}/public/images/industries/glass.png`],

  // Banner icon (hero wizard step)
  ["https://talentwale.com/assets/images/form-banner-icons/Industries-Icon-Engineering.svg", `${BASE}/public/images/form-icons/industries-engineering.svg`],

  // Company logos (top-companies / popular-companies)
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/4b7ODvJuZ1QkdFCj9uGgr36KzyStH7CugCUw4ZH4.jpg", `${BASE}/public/images/companies/agile-machineries.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/JkO4rbckmrleJblyskkJuS0Op3aCd5USiQt5VscJ.png", `${BASE}/public/images/companies/clean-combustion.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/Admin_icons/KW61txHBnBO6KKxUhLJl64J8UYL54AYwTvT0fTNI.png", `${BASE}/public/images/companies/metal-products.png`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/QPvVrguPINmxOkQamMs9zqwMatUPPtacXxZQSc5E.png", `${BASE}/public/images/companies/parth-equipment.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/SKMkDYowNYk2HGqAoQooIK620hkMjTCjPh3P6ygE.jpg", `${BASE}/public/images/companies/globe-star-engineers.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/jtBmUycVDbkMo7IVrYBBtVdwSGz6gDNedGqnPVwz.png", `${BASE}/public/images/companies/nugen-machineries.png`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/TS3bD915NaNpzXdshCQlmu3ZbXQvlvE3WoSzOl8z.png", `${BASE}/public/images/companies/acro-tech.png`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/oERHciaYpGoSoquJfjfTCAuGW3fNOliFCIeynmqN.png", `${BASE}/public/images/companies/ctm-textiles.png`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/dzTE3rfaDzEbeFUHXh2JsZoYnavn4tgnqUqQ2Jpf.jpeg", `${BASE}/public/images/companies/parasmani-engineering.jpeg`],
  ["https://twstgprdcin01.blob.core.windows.net/talentwale/company/W0YBp6Fk6KinCU3UFSUpoohH3NIS7RKrjM8wG070.png", `${BASE}/public/images/companies/bronco-buildwell.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/company/uJoi6ey5OSDPhYUKtq2Kd6NWQP0AbbQWIMZtnjze.jpg", `${BASE}/public/images/companies/heavy-metal-tubes.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/uAG4SKsXE4CfTCBqTbOqDjQMKvurcfxOeMIboJqM.jpg", `${BASE}/public/images/companies/kanhai-foods.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/company/kkLaqWFNYchJ0csiHssSKP4rjhqQWyOURpdtv45v.jpg", `${BASE}/public/images/companies/multiplast-polymer.jpg`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/company/6QrQU72UYfj8wCIl6THRelfMcS6SSGvNVfSNvBhn.png", `${BASE}/public/images/companies/yash-filters.png`],
  ["https://twstgprdcin01.blob.core.windows.net/profilelog/company/iu3Vq3GLCTCPI9FqXPHcYEWfwbbzF1fkKOBigdDP.jpg", `${BASE}/public/images/companies/siskon-ventures.jpg`],
];

console.log(`Downloading ${assets.length} assets...`);
await downloadBatch(assets);
console.log("Done.");
