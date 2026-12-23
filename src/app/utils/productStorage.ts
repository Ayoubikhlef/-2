import { type Product } from '../data/products';
import { normalizeImageUrl } from './imageUrl';
import { syncToServer } from './serverSync';
import { api } from './api';

const STORAGE_KEY_LOCAL = 'aos_products';
const INIT_KEY = 'aos_products_initialized';
const SERVER_KEY = 'aos_products';
const DATA_VERSION_KEY = 'aos_data_version';
const REVISION_KEY = 'aos_products_revision';
const CURRENT_DATA_VERSION = 3;

let _lastLocalWrite = 0;
// Every local catalogue write bumps this. A server read that started before
// the write must not replace the newer local copy when it finally resolves
// (Render can take tens of seconds to wake up). The counter is mirrored in
// localStorage so a race between two admin tabs is detected too.
let _catalogRevision = 0;
let _pendingServerWrites = 0;

function readCatalogRevision(): number {
  try {
    const stored = Number(localStorage.getItem(REVISION_KEY));
    if (Number.isFinite(stored) && stored > _catalogRevision) {
      _catalogRevision = stored;
    }
  } catch {}
  return _catalogRevision;
}

function bumpCatalogRevision(): void {
  _catalogRevision = readCatalogRevision() + 1;
  try {
    localStorage.setItem(REVISION_KEY, String(_catalogRevision));
  } catch {}
}

function checkAndClearCorruptedData(): void {
  try {
    const storedVersion = Number(localStorage.getItem(DATA_VERSION_KEY)) || 0;
    if (storedVersion < CURRENT_DATA_VERSION) {
      localStorage.removeItem(STORAGE_KEY_LOCAL);
      localStorage.removeItem(INIT_KEY);
      localStorage.setItem(DATA_VERSION_KEY, String(CURRENT_DATA_VERSION));
    }
  } catch {}
}

export function isPendingLocalWrite(): boolean {
  return _pendingServerWrites > 0 || Date.now() - _lastLocalWrite < 5000;
}

function dispatchChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('aos:data-changed'));
}

/**
 * Normalize image fields coming from localStorage or the API: trim quotes,
 * upgrade http:// to https://, unwrap Google Images links and drop empty
 * entries so the card never renders an <img src="">.
 */
function normalizeProduct(p: any): Product {
  const images = Array.isArray(p?.images)
    ? p.images.map((value: unknown) => normalizeImageUrl(typeof value === 'string' ? value : '')).filter(Boolean)
    : [];
  const image = normalizeImageUrl(p?.image) || images[0] || '';
  const stock = Number(p?.stock);
  return {
    ...p,
    stock: Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : 0,
    image,
    images,
  };
}

export function getStoredProducts(defaults: Product[]): Product[] {
  checkAndClearCorruptedData();
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOCAL);
    if (raw) {
      const parsed = JSON.parse(raw);
      // An empty stored array is a real value (the server catalogue is empty
      // or fully hidden). Only a missing/corrupt entry may use defaults.
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeProduct);
      }
    }
  } catch {}
  return defaults;
}

export function initializeProducts(defaults: Product[]): void {
  if (!localStorage.getItem(INIT_KEY)) {
    localStorage.setItem(STORAGE_KEY_LOCAL, JSON.stringify(defaults));
    localStorage.setItem(INIT_KEY, 'true');
  }
}

export function saveProducts(
  products: Product[],
  opts: { sync?: boolean; dispatch?: boolean } = {}
): void {
  const { sync = true, dispatch = true } = opts;
  _lastLocalWrite = Date.now();
  bumpCatalogRevision();
  localStorage.setItem(STORAGE_KEY_LOCAL, JSON.stringify(products));
  if (dispatch) dispatchChange();
  if (sync) {
    _pendingServerWrites += 1;
    void syncToServer(SERVER_KEY, products).finally(() => {
      _pendingServerWrites = Math.max(0, _pendingServerWrites - 1);
    });
  }
}

/**
 * Save locally, then wait for the server. If the server refuses the write we
 * restore the previous catalogue and report failure, so the admin never sees
 * a "saved" confirmation for a change that will disappear on the next pull.
 */
async function saveProductsAndSync(next: Product[], previous: Product[]): Promise<boolean> {
  saveProducts(next, { sync: false });
  _pendingServerWrites += 1;
  let ok = false;
  try {
    ok = await syncToServer(SERVER_KEY, next);
  } finally {
    _pendingServerWrites = Math.max(0, _pendingServerWrites - 1);
  }
  if (!ok) {
    saveProducts(previous, { sync: false });
  }
  return ok;
}

export async function addProduct(product: Omit<Product, 'id'>): Promise<Product | null> {
  const products = getStoredProducts([]);
  const maxId = products.reduce((max, p) => Math.max(max, p.id), 0);
  const newProduct: Product = { ...product, id: maxId + 1 };
  const next = [...products, newProduct];
  const saved = await saveProductsAndSync(next, products);
  return saved ? newProduct : null;
}

export function updateProduct(
  id: number,
  updates: Partial<Product>,
  opts: { sync?: boolean; dispatch?: boolean } = {}
): boolean {
  const products = getStoredProducts([]);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  const next = products.slice();
  next[idx] = { ...next[idx], ...updates };
  saveProducts(next, opts);
  return true;
}

/** Edit a product and wait for the server, rolling back if the save fails. */
export async function updateProductAndSync(id: number, updates: Partial<Product>): Promise<boolean> {
  const products = getStoredProducts([]);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  const next = products.slice();
  next[idx] = { ...next[idx], ...updates };
  return saveProductsAndSync(next, products);
}

export type DeleteProductResult = {
  ok: boolean;
  status?: number;
  error?: string;
};

/**
 * Delete from the server first, then locally. The old flow deleted locally and
 * fired a background save; a slow/cold API or a failed request meant the
 * product came back on the next sync while the UI had already said "deleted".
 */
export async function deleteProduct(id: number): Promise<DeleteProductResult> {
  const products = getStoredProducts([]);
  if (!products.some((p) => p.id === id)) {
    return { ok: false, error: 'not_found' };
  }

  try {
    await api.data.deleteProduct(id);
  } catch (err: any) {
    return { ok: false, status: err?.status, error: err?.message || 'delete_failed' };
  }

  try {
    // Re-read after the server round trip so another tab's add/edit is kept.
    const latest = getStoredProducts(products);
    saveProducts(latest.filter((p) => p.id !== id), { sync: false });
  } catch {
    // The server row is already gone; report success even if localStorage is
    // unavailable (private mode / quota) so the UI does not claim otherwise.
  }
  return { ok: true };
}

export async function copyProduct(id: number): Promise<Product | null> {
  const products = getStoredProducts([]);
  const source = products.find((p) => p.id === id);
  if (!source) return null;
  const maxId = products.reduce((max, p) => Math.max(max, p.id), 0);
  const { id: _, ...rest } = source;
  const newProduct: Product = { ...rest, id: maxId + 1 };
  const next = [...products, newProduct];
  const saved = await saveProductsAndSync(next, products);
  return saved ? newProduct : null;
}

export async function toggleProductVisibility(id: number): Promise<boolean> {
  const products = getStoredProducts([]);
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  const next = products.slice();
  next[idx] = { ...next[idx], hidden: !next[idx].hidden };
  return saveProductsAndSync(next, products);
}

/**
 * Hide (or show) every product with one atomic server-side write.
 * The server returns the updated catalogue so the local copy is refreshed
 * even if it was stale or incomplete.
 */
export async function setAllProductsVisibility(
  hidden: boolean
): Promise<{ ok: boolean; total: number }> {
  try {
    const result = await api.data.setProductsVisibilityAll(hidden);
    const serverProducts = Array.isArray(result.products) ? result.products : null;
    if (serverProducts && serverProducts.length > 0) {
      saveProducts(serverProducts, { sync: false });
    } else {
      const latest = getStoredProducts([]);
      if (latest.length > 0) {
        saveProducts(latest.map((p) => ({ ...p, hidden })), { sync: false });
      }
    }
    return { ok: true, total: result.total ?? serverProducts?.length ?? 0 };
  } catch (err: any) {
    // Old server without the endpoint: fall back to the whole-catalog save.
    if (err?.status === 404) {
      const products = getStoredProducts([]);
      if (products.length === 0) return { ok: false, total: 0 };
      const next = products.map((p) => ({ ...p, hidden }));
      const ok = await saveProductsAndSync(next, products);
      return { ok, total: ok ? next.length : 0 };
    }
    return { ok: false, total: 0 };
  }
}

export function getProductBySku(sku: string): Product | undefined {
  const products = getStoredProducts([]);
  return products.find((p) => p.sku === sku);
}

export function getProductsOnSale(products: Product[]): Product[] {
  const now = Date.now();
  return products.filter(
    (p) => p.salePrice != null && p.saleEnd != null && new Date(p.saleEnd).getTime() > now
  );
}

export async function loadProductsFromServer(
  defaults: Product[],
  opts: { fresh?: boolean; allowBundledFallback?: boolean } = {}
): Promise<Product[]> {
  const { allowBundledFallback = true } = opts;
  if (isPendingLocalWrite()) return getStoredProducts(allowBundledFallback ? defaults : []);
  const revisionAtStart = readCatalogRevision();
  try {
    const result = await api.fetchProducts({ fresh: opts.fresh });
    if (result && Array.isArray(result.products)) {
      // A local delete/edit happened while this request was in flight: the
      // server response is already outdated.
      if (readCatalogRevision() !== revisionAtStart || isPendingLocalWrite()) {
        return getStoredProducts(allowBundledFallback ? defaults : []);
      }
      // The server list is the source of truth - including an empty list.
      // Falling back to the bundled catalogue here used to resurrect old
      // products whenever the live catalogue was empty or fully hidden.
      localStorage.setItem(STORAGE_KEY_LOCAL, JSON.stringify(result.products));
      localStorage.setItem(INIT_KEY, 'true');
      return result.products.map(normalizeProduct) as Product[];
    }
  } catch {
    // server unavailable, use local
  }
  return getStoredProducts(allowBundledFallback ? defaults : []);
}

/** The server copy is what visitors actually see — treat it as the truth. */
export async function pullProductsFromServer(
  defaults: Product[],
  opts: { fresh?: boolean; allowBundledFallback?: boolean } = {}
): Promise<Product[]> {
  // Admin pulls bypass the CDN by default so a fresh delete/edit is visible
  // immediately instead of after the shared-cache window.
  const products = await loadProductsFromServer(defaults, {
    fresh: opts.fresh ?? true,
    allowBundledFallback: opts.allowBundledFallback,
  });
  dispatchChange();
  return products;
}
