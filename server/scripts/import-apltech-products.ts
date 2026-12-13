import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import fs from "fs";

const PRODUCTS_KEY = "aos_products";

type CsvRow = string[];
function parseCsv(text: string): CsvRow[] {
  const rows: CsvRow[] = [];
  let i = 0, field = "", row: CsvRow = [], inQuotes = false;
  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"') { inQuotes = true; i++; continue; }
    if (c === ",") { row.push(field); field = ""; i++; continue; }
    if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    if (c === "\r") { i++; continue; }
    field += c; i++;
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function guessCategory(name: string): string {
  const n = name.toLowerCase();
  if (/\b(laptop|vivobook|notebook|macbook|thinkpad|ideapad|pavilion|envy|omen|victus|tuf gaming a|rog zephyrus|rog strix g|matebook)\b/.test(n)) return "laptops";
  if (/\b(monitor|écran|ecran|display|screen|odyssey|tuf gaming vg|proart display|vp\d|va\d|vg\d|xg\d)\b/.test(n)) return "monitors";
  if (/\b(mouse|souris|deathadder|viper|basilisk|g502|g703|g903|pulsar|lamzu|model o|model d|aerox|rival)\b/.test(n)) return "mice";
  if (/\b(printer|imprimante|epson|canon pixma|laserjet|deskjet|tank)\b/.test(n)) return "printers";
  if (/\b(router|wifi|wi-fi|access point|switch|modem|tplink|tp-link|archer|deco|ubiquiti|unifi)\b/.test(n)) return "networking";
  if (/\b(ssd|hdd|nvme|hard drive|disque|storage|kingston nv|samsung 9|crucial p|wd blue|seagate|snv|m\.2|sata)\b/.test(n)) return "storage";
  return "accessories";
}

function normalizeImage(v: unknown) {
  return typeof v === "string" ? v.trim() : "";
}

async function main() {
  const args = process.argv.slice(2).filter((a) => a !== "--dry" && a !== "--only-missing");
  const dry = process.argv.includes("--dry");
  const onlyMissing = process.argv.includes("--only-missing");
  const csvPath = args[0] || "C:/Users/PC/Desktop/product-scraper/exports/products_20261208_134235.csv";
  const raw = fs.readFileSync(csvPath, "utf8").replace(/^\uFEFF/, "");
  const rows = parseCsv(raw);
  const data = rows.slice(1).filter((r) => r.length > 1 && (r[1] || "").trim());

  const built: any[] = [];
  let lastWithImage: { baseName: string; image: string; sku: string } | null = null;
  for (const r of data) {
    const num = (r[0] || "").trim();
    const name = (r[1] || "").trim();
    const priceRaw = (r[2] || "").trim();
    const image = (r[5] || "").trim();
    if (!name) continue;

    let finalName = name;
    let finalImage = image;
    if (!image && lastWithImage) {
      finalName = `${lastWithImage.baseName} - ${name}`;
      finalImage = lastWithImage.image;
    }
    if (image) lastWithImage = { baseName: name, image, sku: `APL-${num}` };
    if (!finalImage) continue;

    built.push({
      nameAr: finalName, nameFr: finalName, nameEn: finalName,
      shortDescAr: finalName, shortDescFr: finalName, shortDescEn: finalName,
      descAr: finalName, descFr: finalName, descEn: finalName,
      price: Number(priceRaw.replace(/[^0-9.]/g, "")) || 0,
      salePrice: null, saleEnd: null,
      sku: `APL-${num}`,
      barcode: "", weight: "", dimensions: "", warranty: "", seoKeywords: "",
      hidden: false,
      images: [finalImage],
      image: finalImage,
      category: guessCategory(finalName),
      brand: "", specs: [], relatedIds: [], stock: 10,
    });
  }

  if (dry) {
    const cats: Record<string, number> = {};
    for (const p of built) cats[p.category] = (cats[p.category] || 0) + 1;
    console.log(JSON.stringify({ ok: true, dry: true, sourceRows: data.length, products: built.length, withImage: built.filter((p) => p.image).length, categories: cats, sample: built[0], sampleVariant: built.find((p) => p.nameAr.includes(' - ')) }, null, 2));
    return;
  }

  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is missing");

  const prisma = new PrismaClient();
  try {
    const row = await prisma.setting.findUnique({ where: { key: PRODUCTS_KEY } });
    const existing: any[] = row ? JSON.parse(row.value) : [];
    const bySku = new Map<string, any>();
    for (const p of existing) {
      const sku = String(p?.sku || "").trim();
      if (sku) bySku.set(sku, p);
    }

    let maxId = existing.reduce((m: number, p: any) => Math.max(m, Number(p?.id) || 0), 0);
    let added = 0;
    let updated = 0;

    for (const clean of built) {
      const sku = clean.sku;
      const prev = bySku.get(sku);
      if (prev) {
        if (onlyMissing) continue;
        const idx = existing.findIndex((p: any) => String(p?.sku || "") === sku);
        if (idx !== -1) {
          existing[idx] = { ...existing[idx], ...clean, id: existing[idx].id, stock: existing[idx].stock ?? clean.stock };
          updated++;
        }
      } else {
        maxId += 1;
        const product = { ...clean, id: maxId };
        existing.push(product);
        bySku.set(sku, product);
        added++;
      }
    }

    await prisma.setting.upsert({
      where: { key: PRODUCTS_KEY },
      update: { value: JSON.stringify(existing) },
      create: { key: PRODUCTS_KEY, value: JSON.stringify(existing) },
    });

    console.log(JSON.stringify({ ok: true, sourceRows: data.length, added, updated, total: existing.length }));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
