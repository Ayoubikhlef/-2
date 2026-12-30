import { useEffect, useMemo, useState } from 'react';
import { Heart, Trash2, ArrowRightCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { Product } from '../data/products';
import { getStoredProducts } from '../utils/productStorage';
import { getWishlist, toggleWishlist, clearWishlist } from '../utils/wishlistStorage';
import { useCart } from '../contexts/CartContext';

export function Wishlist() {
  const { t, language } = useLanguage();
  const { addItem } = useCart();
  const [wishlistIds, setWishlistIds] = useState<number[]>([]);

  useEffect(() => {
    const syncWishlist = () => setWishlistIds(getWishlist());

    syncWishlist();
    window.addEventListener('aos:data-changed', syncWishlist);
    window.addEventListener('storage', syncWishlist);

    return () => {
      window.removeEventListener('aos:data-changed', syncWishlist);
      window.removeEventListener('storage', syncWishlist);
    };
  }, []);

  const wishlistItems = useMemo(() => {
    const existingProducts = getStoredProducts([]).filter((product) => wishlistIds.includes(product.id));
    return existingProducts;
  }, [wishlistIds]);

  const handleToggle = (productId: number) => {
    toggleWishlist(productId);
    setWishlistIds(getWishlist());
  };

  const handleClear = () => {
    clearWishlist();
    setWishlistIds([]);
  };

  const handleOrder = (product: Product) => {
    addItem({
      productId: product.id,
      quantity: 1,
      price: product.salePrice && product.saleEnd && new Date(product.saleEnd) > new Date() ? (product.salePrice ?? product.price) : product.price,
      name: language === 'ar' ? product.nameAr : language === 'fr' ? product.nameFr : product.nameEn,
      stock: product.stock ?? 0,
      weight: product.weight,
      dimensions: product.dimensions,
    });
    document.getElementById('checkout')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="wishlist" className="py-16 md:py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-12">
          <div>
            <h2 className="mb-3">
              {t({ ar: 'قائمة المفضلة', fr: 'Ma liste de souhaits', en: 'Wishlist' })}
            </h2>
            <p className="text-muted-foreground max-w-2xl">
              {t({
                ar: 'احفظ المنتجات التي تريدها للرجوع إليها لاحقاً أو لإرسالها إلى عملائك.',
                fr: 'Enregistrez les produits que vous aimez pour y revenir plus tard ou les partager.',
                en: 'Save products you love to revisit later or share with others.'
              })}
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <button
              onClick={handleClear}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              {t({ ar: 'مسح المفضلة', fr: 'Vider la liste', en: 'Clear wishlist' })}
            </button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <Heart className="mx-auto mb-6 w-12 h-12 text-primary" />
            <h3 className="text-2xl font-bold mb-3">
              {t({ ar: 'لا يوجد عناصر بعد', fr: 'Aucun article pour le moment', en: 'No items yet' })}
            </h3>
            <p className="text-muted-foreground mb-6">
              {t({
                ar: 'اضغط على رمز القلب في صفحة المنتجات لحفظ العناصر التي تفضلها.',
                fr: 'Cliquez sur le cœur dans la page produits pour enregistrer vos favoris.',
                en: 'Tap the heart on the product page to save your favorite items.'
              })}
            </p>
            <a
              href="#products"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              {t({ ar: 'عرض المنتجات', fr: 'Voir les produits', en: 'View products' })}
              <ArrowRightCircle className="w-4 h-4" />
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {wishlistItems.map((product) => (
              <div
                key={product.id}
                className="card-copy group overflow-hidden rounded-xl border border-border bg-card"
              >
                <div className="relative h-56 overflow-hidden bg-muted">
                  <img
                    src={product.image}
                    alt={language === 'ar' ? product.nameAr : language === 'fr' ? product.nameFr : product.nameEn}
                    className="h-full w-full object-contain p-6"
                    loading="lazy"
                  />
                  <div className="absolute right-4 top-4 rounded-lg bg-background/90 p-2">
                    <button
                      onClick={() => handleToggle(product.id)}
                      aria-label={t({ ar: 'إزالة من المفضلة', fr: 'Retirer des favoris', en: 'Remove from wishlist' })}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Heart className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-2">
                    {language === 'ar' ? product.nameAr : language === 'fr' ? product.nameFr : product.nameEn}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    {language === 'ar' ? product.descAr : language === 'fr' ? product.descFr : product.descEn}
                  </p>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-lg text-primary">
                      {product.price.toLocaleString()} د.ج
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOrder(product)}
                      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                      {t({ ar: 'اطلب الآن', fr: 'Commander', en: 'Order' })}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
