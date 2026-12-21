import { useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { addProduct, updateProduct, updateProductAndSync, deleteProduct, copyProduct, toggleProductVisibility, setAllProductsVisibility, pullProductsFromServer } from '../utils/productStorage';
import { api } from '../utils/api';
import { getAllCategories, getBuiltInCategories, getCustomCategories, addCustomCategory, removeCustomCategory, type CustomCategory } from '../utils/categoryStorage';
import { normalizeImageUrl, isImageUrl } from '../utils/imageUrl';
import { products as defaultProducts, type Product, type ProductSpec } from '../data/products';
import { Plus, Minus, Edit3, Trash2, Save, X, Tag, Copy, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const builtIn = getBuiltInCategories();
const emptyProduct = (): Partial<Product> => ({
  nameAr: '',
  nameFr: '',
  nameEn: '',
  shortDescAr: '',
  shortDescFr: '',
  shortDescEn: '',
  descAr: '',
  descFr: '',
  descEn: '',
  price: 0,
  salePrice: null,
  saleEnd: null,
  sku: '',
  barcode: '',
  weight: '',
  dimensions: '',
  warranty: '',
  seoKeywords: '',
  hidden: false,
  stock: 0,
  images: [],
  image: '',
  category: 'accessories',
  brand: '',
  specs: [],
  relatedIds: [],
});

export function ManageProductsTab({ products, onUpdate }: { products: Product[]; onUpdate: () => void }) {
  const { t, language } = useLanguage();
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [specs, setSpecs] = useState<ProductSpec[]>([]);
  const [imageBroken, setImageBroken] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bulkVisibility, setBulkVisibility] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const visibleCount = products.filter((p) => !p.hidden).length;
  const allHidden = products.length > 0 && visibleCount === 0;

  const handleEdit = (product: Product) => {
    setEditing(product);
    setSpecs(product.specs.map((s) => ({ label: s.label, value: s.value })));
    setImageBroken(false);
    setShowForm(true);
  };

  const handleNew = () => {
    setEditing(emptyProduct());
    setSpecs([]);
    setImageBroken(false);
    setShowForm(true);
  };

  const deleteErrorMessage = (result: { status?: number; error?: string }) => {
    if (result.error === 'not_found') {
      return t({ ar: 'هذا المنتج لم يعد موجودًا في القائمة', fr: 'Ce produit n’existe plus dans la liste', en: 'This product is no longer in the list' });
    }
    if (result.status === 401 || result.status === 403) {
      return t({ ar: 'انتهت جلسة الدخول. أعد تسجيل الدخول ثم حاول مجددًا', fr: 'Session expirée. Reconnectez-vous puis réessayez', en: 'Session expired. Sign in again and retry' });
    }
    return t({ ar: 'تعذّر حذف المنتج من الخادم، لذلك لم يتم حذفه. تحقّق من الاتصال وأعد المحاولة', fr: 'Le serveur n’a pas supprimé le produit. Vérifiez la connexion et réessayez', en: 'The server did not delete the product. Check your connection and retry' });
  };

  const handleDelete = async (id: number) => {
    if (deletingId !== null) return;
    if (!confirm(t({ ar: 'هل أنت متأكد من حذف هذا المنتج؟', fr: 'Êtes-vous sûr de vouloir supprimer ce produit?', en: 'Are you sure you want to delete this product?' }))) {
      return;
    }
    setDeletingId(id);
    const result = await deleteProduct(id);
    setDeletingId(null);
    if (!result.ok) {
      toast.error(deleteErrorMessage(result));
      return;
    }
    onUpdate();
    toast.success(t({ ar: 'تم حذف المنتج', fr: 'Produit supprimé', en: 'Product deleted' }));
  };

  const handleCopy = async (id: number) => {
    if (saving) return;
    setSaving(true);
    const copy = await copyProduct(id);
    setSaving(false);
    if (!copy) {
      toast.error(t({ ar: 'تعذّر نسخ المنتج. تحقّق من الاتصال وأعد المحاولة', fr: 'Impossible de dupliquer le produit. Vérifiez la connexion', en: 'Could not duplicate the product. Check your connection and retry' }));
      return;
    }
    onUpdate();
    toast.success(t({ ar: 'تم نسخ المنتج', fr: 'Produit dupliqué', en: 'Product duplicated' }));
  };

  /** Hide/show one product from the main store; the change syncs to visitors. */
  const handleVisibility = async (product: Product) => {
    if (saving) return;
    const next = !product.hidden;
    setSaving(true);
    const ok = await toggleProductVisibility(product.id);
    setSaving(false);
    if (!ok) {
      toast.error(t({ ar: 'تعذّر تحديث ظهور المنتج. تحقّق من الاتصال وأعد المحاولة', fr: 'Impossible de modifier la visibilité. Vérifiez la connexion', en: 'Could not change product visibility. Check your connection and retry' }));
      return;
    }
    onUpdate();
    toast.success(
      next
        ? t({ ar: `تم إخفاء «${product.nameAr}» من المتجر`, fr: `« ${product.nameAr} » masqué du magasin`, en: `“${product.nameEn}” hidden from the store` })
        : t({ ar: `تم إظهار «${product.nameAr}» في المتجر`, fr: `« ${product.nameAr} » affiché dans le magasin`, en: `“${product.nameEn}” shown in the store` }),
    );
  };

  /** Hide (or restore) the whole catalogue at once, e.g. before a re-import. */
  const handleBulkVisibility = async () => {
    if (bulkVisibility || products.length === 0) return;
    const hiding = !allHidden;
    const count = products.length;
    const confirmed = confirm(
      hiding
        ? t({
            ar: `سيتم إخفاء كل المنتجات (${count} منتجًا) من المتجر. هل أنت متأكد؟`,
            fr: `Tous les produits (${count}) seront masqués du magasin. Confirmer ?`,
            en: `All ${count} products will be hidden from the store. Continue?`,
          })
        : t({
            ar: `سيتم إظهار كل المنتجات (${count} منتجًا) في المتجر. هل أنت متأكد؟`,
            fr: `Tous les produits (${count}) seront affichés dans le magasin. Confirmer ?`,
            en: `All ${count} products will be shown in the store. Continue?`,
          }),
    );
    if (!confirmed) return;

    setBulkVisibility(true);
    const result = await setAllProductsVisibility(hiding);
    setBulkVisibility(false);
    if (!result.ok) {
      toast.error(
        t({
          ar: 'تعذّر تحديث ظهور المنتجات. تحقّق من الاتصال وأعد المحاولة',
          fr: 'Impossible de modifier la visibilité des produits. Vérifiez la connexion',
          en: 'Could not update product visibility. Check your connection and retry',
        }),
      );
      return;
    }
    const updatedCount = result.total || count;
    onUpdate();
    toast.success(
      hiding
        ? t({ ar: `تم إخفاء ${updatedCount} منتجًا من المتجر`, fr: `${updatedCount} produits masqués du magasin`, en: `${updatedCount} products hidden from the store` })
        : t({ ar: `تم إظهار ${updatedCount} منتجًا في المتجر`, fr: `${updatedCount} produits affichés dans le magasin`, en: `${updatedCount} products shown in the store` }),
    );
  };

  // Stock changes are sent as deltas so a sale made while this page is open
  // cannot be overwritten by an absolute quantity from a stale snapshot.
  const pushStockDelta = async (id: number, delta: number): Promise<boolean> => {
    if (!delta) return true;
    const product = products.find((p) => p.id === id);
    const current = product?.stock ?? 0;
    updateProduct(id, { stock: Math.max(0, current + delta) }, { sync: false });
    onUpdate();
    try {
      const result = await api.data.updateProductStock(id, delta);
      updateProduct(id, { stock: result.stock }, { sync: false });
      onUpdate();
      return true;
    } catch {
      toast.error(t({ ar: 'تعذّر تحديث المخزون', fr: 'Échec de la mise à jour du stock', en: 'Failed to update stock' }));
      try {
        await pullProductsFromServer(defaultProducts);
      } catch {}
      onUpdate();
      return false;
    }
  };

  const adjustStock = (id: number, delta: number) => {
    void pushStockDelta(id, delta);
  };

  const setStock = (id: number, value: string) => {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    const parsed = Number(value);
    const desired = Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : 0;
    void pushStockDelta(id, desired - (product.stock ?? 0));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing || saving) return;
    if (!editing.nameAr || !editing.nameFr || !editing.nameEn || !editing.price) {
      toast.error(t({ ar: 'الرجاء ملء الحقول المطلوبة', fr: 'Veuillez remplir les champs obligatoires', en: 'Please fill required fields' }));
      return;
    }
    const image = normalizeImageUrl(editing.image);
    if (image && !isImageUrl(image)) {
      toast.error(t({ ar: 'رابط الصورة غير صالح — استعمل رابطاً مباشراً للصورة', fr: "URL d'image invalide — utilisez un lien direct vers l'image", en: 'Invalid image URL — use a direct link to the image file' }));
      return;
    }
    const images = (editing.images || []).map(normalizeImageUrl).filter(Boolean);
    const desiredStock = Number.isFinite(Number(editing.stock))
      ? Math.max(0, Math.floor(Number(editing.stock)))
      : 0;
    const existing = 'id' in editing && editing.id
      ? products.find((p) => p.id === editing.id)
      : undefined;
    const originalStock = existing?.stock ?? desiredStock;
    const productData: Omit<Product, 'id'> = {
      nameAr: editing.nameAr!,
      nameFr: editing.nameFr!,
      nameEn: editing.nameEn!,
      shortDescAr: editing.shortDescAr || '',
      shortDescFr: editing.shortDescFr || '',
      shortDescEn: editing.shortDescEn || '',
      descAr: editing.descAr || '',
      descFr: editing.descFr || '',
      descEn: editing.descEn || '',
      price: Number(editing.price),
      salePrice: editing.salePrice ?? null,
      saleEnd: editing.saleEnd || null,
      sku: editing.sku || '',
      barcode: editing.barcode || '',
      weight: editing.weight || '',
      dimensions: editing.dimensions || '',
      warranty: editing.warranty || '',
      seoKeywords: editing.seoKeywords || '',
      hidden: editing.hidden ?? false,
      // Existing products keep their server quantity through the catalog save;
      // the difference is applied atomically below.
      stock: existing ? originalStock : desiredStock,
      images,
      image,
      category: editing.category || 'accessories',
      brand: editing.brand || '',
      specs: specs.map((s) => ({
        label: s.label,
        value: s.value,
      })),
      relatedIds: editing.relatedIds || [],
    };

    setSaving(true);
    try {
      if (existing) {
        const ok = await updateProductAndSync(existing.id, productData);
        if (!ok) {
          toast.error(t({ ar: 'تعذّر حفظ التعديلات على الخادم، لذلك لم يتم حفظها. تحقّق من الاتصال وأعد المحاولة', fr: 'Le serveur n’a pas enregistré les modifications. Vérifiez la connexion et réessayez', en: 'The server did not save the changes. Check your connection and retry' }));
          return;
        }
        toast.success(t({ ar: 'تم تحديث المنتج', fr: 'Produit mis à jour', en: 'Product updated' }));
        if (desiredStock !== originalStock) {
          await pushStockDelta(existing.id, desiredStock - originalStock);
        }
      } else {
        const created = await addProduct(productData);
        if (!created) {
          toast.error(t({ ar: 'تعذّر إضافة المنتج على الخادم، لذلك لم يتم حفظه. تحقّق من الاتصال وأعد المحاولة', fr: 'Le serveur n’a pas ajouté le produit. Vérifiez la connexion et réessayez', en: 'The server did not add the product. Check your connection and retry' }));
          return;
        }
        toast.success(t({ ar: 'تم إضافة المنتج', fr: 'Produit ajouté', en: 'Product added' }));
      }
      onUpdate();
    } finally {
      setSaving(false);
    }
  };

  const addSpec = () => {
    setSpecs([...specs, { label: { ar: '', fr: '', en: '' }, value: { ar: '', fr: '', en: '' } }]);
  };

  const removeSpec = (index: number) => {
    setSpecs(specs.filter((_, i) => i !== index));
  };

  const updateSpec = (index: number, field: 'label' | 'value', lang: 'ar' | 'fr' | 'en', val: string) => {
    const updated = [...specs];
    updated[index] = { ...updated[index], [field]: { ...updated[index][field], [lang]: val } };
    setSpecs(updated);
  };

  if (showForm) {
    return (
      <form onSubmit={handleSave} className="rounded-[32px] border border-white/10 bg-slate-900/80 p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold">
            {editing?.id
              ? t({ ar: 'تعديل المنتج', fr: 'Modifier produit', en: 'Edit Product' })
              : t({ ar: 'إضافة منتج جديد', fr: 'Ajouter produit', en: 'Add Product' })}
          </h3>
          <div className="flex gap-2">
            <button type="button" onClick={() => setShowForm(false)} className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all border border-white/10">
              <X className="w-5 h-5" />
            </button>
            <button type="button" onClick={() => setEditing((prev) => ({ ...prev, specs: prev?.specs || [] }))}
              className="p-3 rounded-xl bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-all border border-emerald-500/20">
              <Tag className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الاسم (عربي)', fr: 'Nom (Arabe)', en: 'Name (Arabic)' })} *</label>
            <input value={editing?.nameAr || ''} onChange={(e) => setEditing({ ...editing!, nameAr: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الاسم (فرنسي)', fr: 'Nom (Français)', en: 'Name (French)' })} *</label>
            <input value={editing?.nameFr || ''} onChange={(e) => setEditing({ ...editing!, nameFr: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الاسم (إنجليزي)', fr: 'Nom (Anglais)', en: 'Name (English)' })} *</label>
            <input value={editing?.nameEn || ''} onChange={(e) => setEditing({ ...editing!, nameEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'السعر (د.ج)', fr: 'Prix (DZD)', en: 'Price (DZD)' })} *</label>
            <input type="number" value={editing?.price || ''} onChange={(e) => setEditing({ ...editing!, price: Number(e.target.value) })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الصنف', fr: 'Catégorie', en: 'Category' })}</label>
          <select value={editing?.category || 'accessories'} onChange={(e) => setEditing({ ...editing!, category: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary">
            {[...getBuiltInCategories(), ...getCustomCategories()].map((c) => (
              <option key={c.key} value={c.key}>{c.label[language]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'العلامة التجارية', fr: 'Marque', en: 'Brand' })}</label>
          <input value={editing?.brand || ''} onChange={(e) => setEditing({ ...editing!, brand: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الوصف (عربي)', fr: 'Description (Arabe)', en: 'Description (Arabic)' })}</label>
          <textarea rows={3} value={editing?.descAr || ''} onChange={(e) => setEditing({ ...editing!, descAr: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary resize-none" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الوصف (فرنسي)', fr: 'Description (Français)', en: 'Description (French)' })}</label>
          <textarea rows={3} value={editing?.descFr || ''} onChange={(e) => setEditing({ ...editing!, descFr: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary resize-none" />
        </div>
        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الوصف (إنجليزي)', fr: 'Description (Anglais)', en: 'Description (English)' })}</label>
          <textarea rows={3} value={editing?.descEn || ''} onChange={(e) => setEditing({ ...editing!, descEn: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary resize-none" />
        </div>
      </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'وصف مختصر (عربي)', fr: 'Description courte (Arabe)', en: 'Short Description (Arabic)' })}</label>
            <textarea rows={2} value={editing?.shortDescAr || ''} onChange={(e) => setEditing({ ...editing!, shortDescAr: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary resize-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'وصف مختصر (فرنسي)', fr: 'Description courte (Français)', en: 'Short Description (French)' })}</label>
            <textarea rows={2} value={editing?.shortDescFr || ''} onChange={(e) => setEditing({ ...editing!, shortDescFr: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary resize-none" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'وصف مختصر (إنجليزي)', fr: 'Description courte (Anglais)', en: 'Short Description (English)' })}</label>
            <textarea rows={2} value={editing?.shortDescEn || ''} onChange={(e) => setEditing({ ...editing!, shortDescEn: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary resize-none" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'SKU', fr: 'SKU', en: 'SKU' })}</label>
            <input value={editing?.sku || ''} onChange={(e) => setEditing({ ...editing!, sku: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الباركود', fr: 'Code-barres', en: 'Barcode' })}</label>
            <input value={editing?.barcode || ''} onChange={(e) => setEditing({ ...editing!, barcode: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'سعر التخفيض', fr: 'Prix soldé', en: 'Sale Price' })}</label>
            <input type="number" value={editing?.salePrice ?? ''} onChange={(e) => setEditing({ ...editing!, salePrice: e.target.value ? Number(e.target.value) : null })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'مدة التخفيض', fr: 'Fin de promotion', en: 'Sale End' })}</label>
            <input type="date" value={editing?.saleEnd || ''} onChange={(e) => setEditing({ ...editing!, saleEnd: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الوزن', fr: 'Poids', en: 'Weight' })}</label>
            <input value={editing?.weight || ''} onChange={(e) => setEditing({ ...editing!, weight: e.target.value })}
              placeholder="0.8 kg"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الأبعاد', fr: 'Dimensions', en: 'Dimensions' })}</label>
            <input value={editing?.dimensions || ''} onChange={(e) => setEditing({ ...editing!, dimensions: e.target.value })}
              placeholder="40 x 30 x 20 cm"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الضمان', fr: 'Garantie', en: 'Warranty' })}</label>
          <input value={editing?.warranty || ''} onChange={(e) => setEditing({ ...editing!, warranty: e.target.value })}
            className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'المخزون', fr: 'Stock', en: 'Stock' })}</label>
            <input type="number" min="0" value={editing?.stock ?? 0} onChange={(e) => setEditing({ ...editing!, stock: Number(e.target.value) })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'الكلمات المفتاحية (SEO)', fr: 'Mots-clés (SEO)', en: 'SEO Keywords' })}</label>
            <input value={editing?.seoKeywords || ''} onChange={(e) => setEditing({ ...editing!, seoKeywords: e.target.value })}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm font-semibold text-white/80">{t({ ar: 'إظهار المنتج', fr: 'Afficher le produit', en: 'Show Product' })}</label>
          <button type="button" onClick={() => setEditing({ ...editing!, hidden: !editing?.hidden })}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${editing?.hidden ? 'bg-red-500/50' : 'bg-emerald-500/50'}`}>
            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${editing?.hidden ? 'translate-x-1' : 'translate-x-6'}`} />
          </button>
          <span className="text-xs text-white/50">
            {editing?.hidden
              ? t({ ar: 'مخفي', fr: 'Masqué', en: 'Hidden' })
              : t({ ar: 'مرئي', fr: 'Visible', en: 'Visible' })}
          </span>
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'صور إضافية (روابط مفصولة بفواصل)', fr: 'Images supplémentaires (URLs séparées par des virgules)', en: 'Additional Images (comma-separated URLs)' })}</label>
            <input value={editing?.images?.join(', ') || ''} onChange={(e) => setEditing({ ...editing!, images: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })}
              onBlur={(e) => setEditing((prev) => (prev ? { ...prev, images: e.target.value.split(',').map(normalizeImageUrl).filter(Boolean) } : prev))}
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary" />
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2 text-white/80">{t({ ar: 'رابط الصورة', fr: 'URL de l\'image', en: 'Image URL' })}</label>
          <div className="flex gap-3">
            <input value={editing?.image || ''} onChange={(e) => { setEditing({ ...editing!, image: e.target.value }); setImageBroken(false); }}
              onBlur={(e) => setEditing((prev) => (prev ? { ...prev, image: normalizeImageUrl(prev.image) } : prev))}
              className="flex-1 rounded-xl border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white outline-none focus:border-primary"
              placeholder="https://..." />
            {editing?.image && (
              <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/10 bg-slate-800 flex-shrink-0">
                <img
                  key={editing.image}
                  src={normalizeImageUrl(editing.image)}
                  alt=""
                  className="w-full h-full object-contain"
                  onError={() => setImageBroken(true)}
                  onLoad={() => setImageBroken(false)}
                />
              </div>
            )}
          </div>
          {imageBroken && (
            <p className="text-xs text-red-400 mt-2">
              {t({ ar: 'تعذر تحميل هذا الرابط — تأكد أنه رابط مباشر للصورة (ينتهي عادة بـ .jpg / .png) وليس صفحة نتيجة بحث في Google', fr: "Impossible de charger ce lien — vérifiez qu'il pointe directement vers le fichier de l'image", en: 'This link could not be loaded — make sure it points straight at the image file, not a search-results page' })}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <label className="text-sm font-semibold text-white/80">{t({ ar: 'المواصفات', fr: 'Spécifications', en: 'Specs' })}</label>
            <button type="button" onClick={addSpec} className="inline-flex items-center gap-2 rounded-full bg-primary/20 text-primary px-4 py-2 text-sm font-semibold hover:bg-primary/30 transition-all">
              <Plus className="w-4 h-4" />
              {t({ ar: 'إضافة مواصفة', fr: 'Ajouter spécification', en: 'Add Spec' })}
            </button>
          </div>
          <div className="space-y-3">
            {specs.map((spec, idx) => (
              <div key={idx} className="rounded-2xl border border-white/10 bg-slate-800/50 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-white/50">#{idx + 1}</span>
                  <button type="button" onClick={() => removeSpec(idx)} className="text-red-400 hover:text-red-300 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-white/50 mb-1">{t({ ar: 'التسمية', fr: 'Étiquette', en: 'Label' })}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input placeholder="عربي" value={spec.label.ar} onChange={(e) => updateSpec(idx, 'label', 'ar', e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-primary text-center" />
                      <input placeholder="Français" value={spec.label.fr} onChange={(e) => updateSpec(idx, 'label', 'fr', e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-primary text-center" />
                      <input placeholder="English" value={spec.label.en} onChange={(e) => updateSpec(idx, 'label', 'en', e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-primary text-center" />
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-white/50 mb-1">{t({ ar: 'القيمة', fr: 'Valeur', en: 'Value' })}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input placeholder="عربي" value={spec.value.ar} onChange={(e) => updateSpec(idx, 'value', 'ar', e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-primary text-center" />
                      <input placeholder="Français" value={spec.value.fr} onChange={(e) => updateSpec(idx, 'value', 'fr', e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-primary text-center" />
                      <input placeholder="English" value={spec.value.en} onChange={(e) => updateSpec(idx, 'value', 'en', e.target.value)}
                        className="rounded-lg border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-primary text-center" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-white/10">
          <button type="button" onClick={() => setShowForm(false)}
            className="px-6 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-slate-800 transition-all text-sm font-semibold">
            {t({ ar: 'إلغاء', fr: 'Annuler', en: 'Cancel' })}
          </button>
          <button type="submit" disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-primary text-slate-950 px-6 py-3 text-sm font-bold hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving
              ? t({ ar: 'جارٍ الحفظ...', fr: 'Enregistrement...', en: 'Saving...' })
              : editing?.id
                ? t({ ar: 'حفظ التعديلات', fr: 'Enregistrer', en: 'Save Changes' })
                : t({ ar: 'إضافة المنتج', fr: 'Ajouter', en: 'Add Product' })}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
        <p className="text-sm text-white/60">
          {t({ ar: `${products.length} منتج (${visibleCount} ظاهر)`, fr: `${products.length} produits (${visibleCount} visibles)`, en: `${products.length} products (${visibleCount} visible)` })}
        </p>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => void handleBulkVisibility()}
            disabled={bulkVisibility || products.length === 0}
            title={allHidden
              ? t({ ar: 'إظهار كل المنتجات في المتجر', fr: 'Afficher tous les produits dans le magasin', en: 'Show all products in the store' })
              : t({ ar: 'إخفاء كل المنتجات من المتجر بضغطة زر', fr: 'Masquer tous les produits du magasin en un clic', en: 'Hide all products from the store in one click' })}
            aria-label={allHidden
              ? t({ ar: 'إظهار كل المنتجات', fr: 'Afficher tous les produits', en: 'Show all products' })
              : t({ ar: 'إخفاء كل المنتجات', fr: 'Masquer tous les produits', en: 'Hide all products' })}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-all border disabled:opacity-50 disabled:cursor-not-allowed ${
              allHidden
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/25'
                : 'bg-red-500/15 text-red-300 border-red-500/30 hover:bg-red-500/25'
            }`}
          >
            {bulkVisibility
              ? <Loader2 className="w-4 h-4 animate-spin" />
              : allHidden ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
            {allHidden
              ? t({ ar: 'إظهار الكل', fr: 'Tout afficher', en: 'Show all' })
              : t({ ar: 'إخفاء الكل', fr: 'Tout masquer', en: 'Hide all' })}
          </button>
          <button onClick={handleNew}
            className="inline-flex items-center gap-2 rounded-full bg-primary text-slate-950 px-5 py-2.5 text-sm font-bold hover:bg-primary/90 transition-all">
            <Plus className="w-4 h-4" />
            {t({ ar: 'إضافة منتج', fr: 'Ajouter produit', en: 'Add Product' })}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {products.map((product) => (
          <div key={product.id} className="rounded-2xl border border-white/10 bg-slate-900/80 p-3 sm:p-4 flex items-center gap-3 sm:gap-4 hover:bg-slate-800/80 transition-all flex-wrap sm:flex-nowrap">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-slate-800 flex-shrink-0">
              <img
                src={normalizeImageUrl(product.image) || '/aos-logo3.png'}
                alt={product.nameEn || product.nameAr || product.nameFr || ''}
                className="w-full h-full object-contain p-1"
                onError={(e) => {
                  const el = e.currentTarget as HTMLImageElement;
                  if (el.dataset.fallback) return;
                  el.dataset.fallback = '1';
                  el.src = '/aos-logo3.png';
                }}
              />
            </div>
            <div className="flex-1 min-w-0 order-last sm:order-none basis-full sm:basis-auto mt-2 sm:mt-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-semibold text-white truncate text-sm sm:text-base">
                  {language === 'ar' ? product.nameAr : language === 'fr' ? product.nameFr : product.nameEn}
                </p>
                {product.hidden && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/20">
                    {t({ ar: 'مخفي', fr: 'Masqué', en: 'Hidden' })}
                  </span>
                )}
                {product.salePrice != null && product.saleEnd && new Date(product.saleEnd).getTime() > Date.now() && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/20">
                    {t({ ar: 'تخفيض', fr: 'Soldé', en: 'Sale' })}
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-white/50">
                {product.price.toLocaleString()} د.ج · {product.brand}
                {product.sku && <span className="ml-2 text-white/30">{product.sku}</span>}
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-white/50">{t({ ar: 'المخزون:', fr: 'Stock:', en: 'Stock:' })}</span>
                <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-slate-800 p-0.5">
                  <button type="button" onClick={() => adjustStock(product.id, -1)} aria-label={t({ ar: 'إنقاص المخزون', fr: 'Diminuer le stock', en: 'Decrease stock' })}
                    className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-700 transition-colors">
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input type="number" min="0" defaultValue={product.stock ?? 0} key={`stock-${product.id}-${product.stock ?? 0}`}
                    onBlur={(e) => setStock(product.id, e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
                    className={`w-14 bg-transparent text-center text-sm font-bold outline-none ${(product.stock ?? 0) > 0 ? 'text-emerald-400' : 'text-red-400'}`} />
                  <button type="button" onClick={() => adjustStock(product.id, 1)} aria-label={t({ ar: 'زيادة المخزون', fr: 'Augmenter le stock', en: 'Increase stock' })}
                    className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-slate-700 transition-colors">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                {(product.stock ?? 0) <= 0 && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/20">
                    {t({ ar: 'نفذ', fr: 'Rupture', en: 'Out' })}
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => handleVisibility(product)}
                title={product.hidden
                  ? t({ ar: 'إظهار هذا المنتج في المتجر', fr: 'Afficher ce produit', en: 'Show this product in the store' })
                  : t({ ar: 'إخفاء هذا المنتج من المتجر', fr: 'Masquer ce produit', en: 'Hide this product from the store' })}
                aria-label={product.hidden
                  ? t({ ar: 'إظهار هذا المنتج في المتجر', fr: 'Afficher ce produit', en: 'Show this product in the store' })
                  : t({ ar: 'إخفاء هذا المنتج من المتجر', fr: 'Masquer ce produit', en: 'Hide this product from the store' })}
                className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-[11px] font-bold transition-all border sm:px-3 ${
                  product.hidden
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25 hover:bg-emerald-500/25'
                    : 'bg-amber-500/15 text-amber-300 border-amber-500/25 hover:bg-amber-500/25'
                }`}
              >
                {product.hidden ? <Eye className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <EyeOff className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
                <span>
                  {product.hidden
                    ? t({ ar: 'إظهار', fr: 'Afficher', en: 'Show' })
                    : t({ ar: 'إخفاء', fr: 'Masquer', en: 'Hide' })}
                </span>
              </button>
              <button onClick={() => handleCopy(product.id)}
                className="p-2 sm:p-2.5 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all border border-blue-500/20">
                <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button onClick={() => handleEdit(product)}
                className="p-2 sm:p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 transition-all border border-white/10">
                <Edit3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>
              <button type="button" onClick={() => void handleDelete(product.id)} disabled={deletingId !== null}
                title={t({ ar: 'حذف المنتج', fr: 'Supprimer le produit', en: 'Delete product' })}
                aria-label={t({ ar: 'حذف المنتج', fr: 'Supprimer le produit', en: 'Delete product' })}
                className="p-2 sm:p-2.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all border border-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed">
                {deletingId === product.id
                  ? <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  : <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
