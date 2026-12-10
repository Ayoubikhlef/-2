import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../utils/prisma';
import { syncProducts, isReady, type ProductRecord } from '../services/rag';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth';
import { cached, clearCache, setCache, getStaleCached } from '../utils/cache';
import { fixMojibakeData } from '../utils/encoding';
import { isPrivateRequest, setNoStore, setPublicApiCache } from '../middleware/httpCache';

export const productRouter = Router();

const productSchema = z.object({
  id: z.number(),
  nameAr: z.string(),
  nameFr: z.string(),
  nameEn: z.string(),
  descAr: z.string(),
  descFr: z.string(),
  descEn: z.string(),
  shortDescAr: z.string().optional(),
  shortDescFr: z.string().optional(),
  shortDescEn: z.string().optional(),
  price: z.number(),
  salePrice: z.number().nullable().optional(),
  saleEnd: z.string().nullable().optional(),
  sku: z.string().optional(),
  barcode: z.string().optional(),
  weight: z.string().optional(),
  dimensions: z.string().optional(),
  warranty: z.string().optional(),
  seoKeywords: z.string().optional(),
  image: z.string(),
  images: z.array(z.string()).optional(),
  category: z.string(),
  brand: z.string().optional(),
  hidden: z.boolean().optional(),
  specs: z.array(z.object({
    label: z.object({ ar: z.string(), fr: z.string(), en: z.string() }),
    value: z.object({ ar: z.string(), fr: z.string(), en: z.string() }),
  })).optional(),
  relatedIds: z.array(z.number()).optional(),
});

const syncSchema = z.object({
  products: z.array(productSchema),
});

const SETTINGS_KEY_PRODUCTS = 'aos_products';
const PRODUCTS_CACHE_KEY = 'products';
const PRODUCTS_TTL_MS = 60_000;
const PRODUCTS_STALE_MS = 10 * 60_000;

export async function loadProductCatalogSnapshot(): Promise<{ products: any[] }> {
  const setting = await prisma.setting.findUnique({ where: { key: SETTINGS_KEY_PRODUCTS } });
  if (!setting) return { products: [] };

  const parsed = JSON.parse(setting.value);
  const fixed = fixMojibakeData(parsed);

  const fixedJson = JSON.stringify(fixed);
  if (fixedJson !== setting.value) {
    console.log('[Products] Mojibake detected and fixed, re-saving to database');
    await prisma.setting.update({
      where: { key: SETTINGS_KEY_PRODUCTS },
      data: { value: fixedJson },
    });
  }

  return { products: fixed };
}

productRouter.post('/sync', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { products } = syncSchema.parse(req.body);
    // The catalog itself is owned by /api/data/save (the admin editor sends
    // arbitrary extra fields such as `stock`). This endpoint only refreshes
    // the RAG index; overwriting the catalog from a possibly stale browser
    // snapshot would resurrect stock that orders already reserved.
    const ragProducts: ProductRecord[] = products.map(p => ({
      id: p.id,
      nameAr: p.nameAr,
      nameFr: p.nameFr,
      nameEn: p.nameEn,
      descAr: p.descAr,
      descFr: p.descFr,
      descEn: p.descEn,
      price: p.price,
      image: p.image,
      category: p.category,
      brand: p.brand,
    }));
    await syncProducts(ragProducts);
    clearCache(PRODUCTS_CACHE_KEY);
    res.json({ ok: true, indexed: products.length });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('[Product Sync Error]', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

productRouter.get('/', async (req: Request, res: Response) => {
  const wantsFresh =
    isPrivateRequest(req) ||
    req.query.fresh === '1' ||
    req.query.fresh === 'true' ||
    typeof req.query.v === 'string' && req.query.v.length > 0;

  if (wantsFresh) setNoStore(res);
  else setPublicApiCache(req, res, {
    // max-age=0 keeps every browser on the ETag revalidation path (a 304 is
    // tiny), so an admin change is visible on the next page load while the
    // shared edge still absorbs the traffic spike for a minute.
    browserMaxAge: 0,
    edgeMaxAge: 60,
    staleWhileRevalidate: 300,
    staleIfError: 3600,
  });

  try {
    const data = wantsFresh
      ? await loadProductCatalogSnapshot()
      : await cached(PRODUCTS_CACHE_KEY, PRODUCTS_TTL_MS, loadProductCatalogSnapshot, {
          staleTtl: PRODUCTS_STALE_MS,
        });

    if (!wantsFresh) setCache(PRODUCTS_CACHE_KEY, data, PRODUCTS_TTL_MS, PRODUCTS_STALE_MS);
    res.json(data);
  } catch (err) {
    console.error('[Products Fetch Error]', err);
    // A stale copy is better than an empty storefront during a database blip.
    const stale = getStaleCached<{ products: any[] }>(PRODUCTS_CACHE_KEY);
    if (!wantsFresh && stale) {
      res.setHeader('X-Cache-Fallback', 'stale');
      return res.json(stale);
    }
    setNoStore(res);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

productRouter.get('/status', (_req, res: Response) => {
  res.json({ ragReady: isReady() });
});
