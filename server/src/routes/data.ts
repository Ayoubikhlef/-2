import { Router, Request, Response } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { requireAuth, requireRole, type AuthRequest } from '../middleware/auth';
import { cached, setCache, clearCache } from '../utils/cache';
import { fixMojibakeData } from '../utils/encoding';
import { emitDataChanged } from '../services/live';
import { isPrivateRequest, setNoStore, setPublicApiCache } from '../middleware/httpCache';

export const dataRouter = Router();

const ALLOWED_KEYS = new Set([
  'aos_products',
  'aos_services',
  'aos_coupons',
  'aos_site_settings',
  'aos_site_content',
  'aos_digital_catalog',
]);

const PRODUCTS_KEY = 'aos_products';
const TX_OPTIONS = { maxWait: 10_000, timeout: 20_000 };
const DATA_TTL_MS = 60_000;
const DATA_STALE_MS = 10 * 60_000;

/** Keys safe to serve through a shared CDN cache to anonymous visitors. */
const PUBLIC_KEYS = new Set([
  'aos_services',
  'aos_site_settings',
  'aos_site_content',
  'aos_digital_catalog',
]);

const saveSchema = z.object({
  key: z.string().min(1).max(64),
  value: z.any(),
  // Required only when intentionally shrinking the products catalog by a
  // suspicious amount. Protects against stale admin tabs overwriting a newer
  // catalog snapshot.
  confirmShrink: z.boolean().optional(),
});

const stockAdjustSchema = z.object({
  id: z.number().int().positive(),
  delta: z.number().int().min(-1_000_000).max(1_000_000),
});

const productDeleteSchema = z.object({
  id: z.number().int().positive(),
});

const visibilityAllSchema = z.object({
  hidden: z.boolean(),
});

function parseCatalog(value: string): any[] | null {
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * A catalog save is a whole-array snapshot. If an order decremented stock after
 * the admin opened the form, that snapshot carries the old quantity and would
 * put sold units back. Keep the database quantity for existing products; stock
 * changes go through the dedicated delta endpoint below.
 */
async function saveProductsPreservingStock(value: any[]): Promise<void> {
  await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
    const rows = await tx.$queryRaw<Array<{ value: string }>>`
      SELECT "value" FROM "Setting" WHERE "key" = ${PRODUCTS_KEY} FOR UPDATE
    `;
    const current = rows.length > 0 ? parseCatalog(rows[0].value) : null;
    const stockById = new Map<string, unknown>();
    for (const product of current ?? []) {
      if (product && product.id !== undefined) {
        stockById.set(String(product.id), product.stock);
      }
    }
    const merged = current
      ? value.map((product) => {
          if (!product || product.id === undefined || !stockById.has(String(product.id))) {
            return product;
          }
          return { ...product, stock: stockById.get(String(product.id)) };
        })
      : value;

    await tx.setting.upsert({
      where: { key: PRODUCTS_KEY },
      update: { value: JSON.stringify(merged) },
      create: { key: PRODUCTS_KEY, value: JSON.stringify(merged) },
    });
  }, TX_OPTIONS);
}

// Atomic stock delta. The catalog row is locked, so a concurrent order cannot
// decrement between the read and the write, and the admin never sends an
// absolute quantity that could overwrite a sale made while the page was open.
dataRouter.post('/products/stock', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { id, delta } = stockAdjustSchema.parse(req.body);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const rows = await tx.$queryRaw<Array<{ value: string }>>`
        SELECT "value" FROM "Setting" WHERE "key" = ${PRODUCTS_KEY} FOR UPDATE
      `;
      const catalog = rows.length > 0 ? parseCatalog(rows[0].value) : null;
      if (!catalog) return { notFound: true as const };

      const product = catalog.find((entry) => entry && Number(entry.id) === id);
      if (!product) return { notFound: true as const };

      const current = Number.isFinite(Number(product.stock))
        ? Math.max(0, Math.floor(Number(product.stock)))
        : 0;
      product.stock = Math.max(0, current + delta);

      await tx.setting.update({
        where: { key: PRODUCTS_KEY },
        data: { value: JSON.stringify(catalog) },
      });

      return { stock: product.stock as number, catalog };
    }, TX_OPTIONS);

    if ('notFound' in result) {
      return res.status(404).json({ error: 'Product not found' });
    }

    setCache('products', { products: result.catalog }, 30_000);
    setCache(`data:${PRODUCTS_KEY}`, { value: result.catalog }, 30_000);
    console.log(`[Data] Product ${id} stock ${delta >= 0 ? '+' : ''}${delta} -> ${result.stock}`);
    emitDataChanged(PRODUCTS_KEY, 'stock');
    res.json({ id, stock: result.stock });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('[Data] Stock update error:', err);
    res.status(500).json({ error: 'Failed to update stock' });
  }
});

// Hide/show every product in one atomic server-side write. The admin browser
// does not send its local snapshot, so a stale or partial local catalogue can
// never make the bulk action fail or silently drop products.
dataRouter.post('/products/visibility-all', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { hidden } = visibilityAllSchema.parse(req.body);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const rows = await tx.$queryRaw<Array<{ value: string }>>`
        SELECT "value" FROM "Setting" WHERE "key" = ${PRODUCTS_KEY} FOR UPDATE
      `;
      const catalog = rows.length > 0 ? parseCatalog(rows[0].value) : null;
      if (!catalog) return { notFound: true as const };

      let updated = 0;
      const next = catalog.map((entry) => {
        if (!entry || typeof entry !== 'object') return entry;
        if (Boolean(entry.hidden) !== hidden) updated += 1;
        return { ...entry, hidden };
      });

      await tx.setting.update({
        where: { key: PRODUCTS_KEY },
        data: { value: JSON.stringify(next) },
      });

      return { notFound: false as const, updated, total: next.length, catalog: next };
    }, TX_OPTIONS);

    if (result.notFound) {
      return res.status(404).json({ error: 'Product catalogue not found' });
    }

    clearCache('data:all');
    setCache('products', { products: result.catalog }, 30_000);
    setCache(`data:${PRODUCTS_KEY}`, { value: result.catalog }, 30_000);
    console.log(`[Data] Catalogue visibility-all hidden=${hidden}: ${result.updated}/${result.total} updated`);
    emitDataChanged(PRODUCTS_KEY, 'save');
    res.json({ ok: true, hidden, updated: result.updated, total: result.total, products: result.catalog });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('[Data] Visibility-all error:', err);
    res.status(500).json({ error: 'Failed to update product visibility' });
  }
});

// Delete one product atomically. The admin editor can no longer rely on a
// whole-array snapshot: a slow catalogue read or a second admin tab could
// re-save a copy that still contains the row. The row is locked here, so the
// deletion wins and the next snapshot cannot bring the product back.
dataRouter.post('/products/delete', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { id } = productDeleteSchema.parse(req.body);

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const rows = await tx.$queryRaw<Array<{ value: string }>>`
        SELECT "value" FROM "Setting" WHERE "key" = ${PRODUCTS_KEY} FOR UPDATE
      `;
      const catalog = rows.length > 0 ? parseCatalog(rows[0].value) : null;
      if (!catalog) return { deleted: false, remaining: 0 };

      const next = catalog.filter((entry) => Number(entry?.id) !== id);
      if (next.length === catalog.length) {
        return { deleted: false, remaining: catalog.length };
      }

      await tx.setting.update({
        where: { key: PRODUCTS_KEY },
        data: { value: JSON.stringify(next) },
      });

      return { deleted: true, remaining: next.length };
    }, TX_OPTIONS);

    // Clear even when the row was already absent: a stale in-memory copy must
    // not keep serving a product that is gone from the database.
    clearCache('products');
    clearCache(`data:${PRODUCTS_KEY}`);
    clearCache('data:all');

    if (result.deleted) {
      console.log(`[Data] Product ${id} deleted; ${result.remaining} products remaining`);
    } else {
      console.log(`[Data] Product ${id} was already absent`);
    }

    emitDataChanged(PRODUCTS_KEY, 'delete');
    res.json({ deleted: result.deleted, id, remaining: result.remaining });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('[Data] Product delete error:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

dataRouter.post('/save', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { key, value, confirmShrink } = saveSchema.parse(req.body);
    if (!ALLOWED_KEYS.has(key)) {
      return res.status(400).json({ error: 'Unknown data key' });
    }
    const serialized = JSON.stringify(value);
    if (serialized.length > 5_000_000) {
      return res.status(413).json({ error: 'Value too large (max 5MB)' });
    }

    // A stale admin tab can send a whole-array catalog snapshot from before an
    // import/cleanup. Reject suspicious shrinks unless the admin confirms.
    if (key === PRODUCTS_KEY && Array.isArray(value) && !confirmShrink) {
      const currentRow = await prisma.setting.findUnique({ where: { key: PRODUCTS_KEY } });
      const currentCatalog = currentRow ? parseCatalog(currentRow.value) : null;
      const currentCount = currentCatalog?.length ?? 0;
      const incomingCount = value.length;
      const shrink = currentCount - incomingCount;
      const suspiciousShrink = currentCount >= 20 && shrink > 5 && shrink > Math.ceil(currentCount * 0.02);
      if (suspiciousShrink) {
        console.warn(`[Data] Rejected suspicious products shrink ${currentCount} -> ${incomingCount} (confirmShrink=false)`);
        return res.status(409).json({
          error: 'Refusing to replace the catalog with a much smaller snapshot. Refresh the admin catalog, then save again.',
          code: 'catalog_shrink_blocked',
          currentCount,
          incomingCount,
        });
      }
    }

    clearCache(`data:${key}`);
    clearCache(`data:all`);
    if (key === PRODUCTS_KEY) clearCache('products');
    if (key === 'aos_site_settings') clearCache('delivery:');
    if (key === PRODUCTS_KEY && Array.isArray(value)) {
      await saveProductsPreservingStock(value);
    } else {
      await prisma.setting.upsert({
        where: { key },
        update: { value: serialized },
        create: { key, value: serialized },
      });
    }
    // Clear again after the write: a concurrent request may have repopulated
    // the cache with the previous value between the first clear and the write.
    if (key === PRODUCTS_KEY) clearCache('products');
    if (key === 'aos_site_settings') clearCache('delivery:');
    console.log(`[Data] Saved ${key} (${serialized.length} bytes)`);
    emitDataChanged(key, 'save');
    res.json({ ok: true, key });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.issues });
    }
    console.error('[Data] Save error:', err);
    res.status(500).json({ error: 'Failed to save data' });
  }
});

dataRouter.get('/:key', async (req: Request, res: Response) => {
  try {
    const { key } = req.params;
    if (!ALLOWED_KEYS.has(key)) {
      return res.status(400).json({ error: 'Unknown data key' });
    }

    const wantsFresh =
      isPrivateRequest(req) ||
      req.query.fresh === '1' ||
      req.query.fresh === 'true' ||
      (typeof req.query.v === 'string' && req.query.v.length > 0);

    if (!wantsFresh && PUBLIC_KEYS.has(key)) {
      setPublicApiCache(req, res, {
        browserMaxAge: 60,
        edgeMaxAge: 120,
        staleWhileRevalidate: 600,
        staleIfError: 3600,
      });
    } else {
      setNoStore(res);
    }

    const cacheKey = `data:${key}`;
    const load = async () => {
      const setting = await prisma.setting.findUnique({ where: { key } });
      if (!setting) return { value: null };

      const parsed = JSON.parse(setting.value);
      const fixed = fixMojibakeData(parsed);

      const fixedJson = JSON.stringify(fixed);
      if (fixedJson !== setting.value) {
        console.log(`[Data] Mojibake detected in ${key}, re-saving to database`);
        await prisma.setting.update({
          where: { key },
          data: { value: fixedJson },
        });
      }

      return { value: fixed };
    };

    const data = wantsFresh
      ? await load()
      : await cached(cacheKey, DATA_TTL_MS, load, { staleTtl: DATA_STALE_MS });

    if (!wantsFresh) setCache(cacheKey, data, DATA_TTL_MS, DATA_STALE_MS);
    res.json(data);
  } catch (err) {
    console.error('[Data] Fetch error:', err);
    setNoStore(res);
    res.status(500).json({ error: 'Failed to fetch data' });
  }
});

dataRouter.delete('/:key', requireAuth, requireRole('SUPER_ADMIN', 'ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { key } = req.params;
    await prisma.setting.delete({ where: { key } });
    clearCache(`data:${key}`);
    if (key === PRODUCTS_KEY) clearCache('products');
    if (key === 'aos_site_settings') clearCache('delivery:');
    console.log(`[Data] Deleted ${key}`);
    emitDataChanged(key, 'delete');
    res.json({ deleted: true, key });
  } catch (err: any) {
    if (err?.code === 'P2025') {
      return res.status(404).json({ error: 'Not found' });
    }
    console.error('[Data] Delete error:', err);
    res.status(500).json({ error: 'Failed to delete data' });
  }
});
