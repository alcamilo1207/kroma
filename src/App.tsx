import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import {
  AnnouncementBar,
  AnnouncementConfig,
  DEFAULT_ANNOUNCEMENT_CONFIG,
} from './components/AnnouncementBar';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { CollectionGrid } from './components/CollectionGrid';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AccountModal, CheckoutModal, PolicyModal, SearchDrawer } from './components/Overlays';
import { ProductDetail } from './components/ProductDetail';
import { CustomShirtCartPayload, ShirtCustomizer } from './components/ShirtCustomizer';
import { SizeGuideDrawer } from './components/SizeGuideDrawer';
import {
  loadCurrentUserSession,
  signOutUser,
  subscribeAuthChanges,
  UserSession,
} from './data/adminAuth';
import { CURRENCIES, CurrencyOption } from './data/brand';
import {
  CategoryTab,
  CollectionSlug,
  ColorSwatch,
  DEFAULT_CATEGORIES,
  getProductBySlug,
  getProductsByCollection,
  Product,
  PRODUCTS,
} from './data/products';
import {
  deleteCategoryInDb,
  deleteProductInDb,
  fetchStorefrontData,
  resetStorefrontInDb,
  saveAnnouncementInDb,
  upsertCategoriesInDb,
  upsertProductInDb,
} from './lib/storefrontApi';

type RouteState =
  | { view: 'collection'; collection: CollectionSlug }
  | { view: 'product'; slug: string; swatchId?: string }
  | { view: 'custom' }
  | { view: 'admin' };

function getHomeCategorySlug(categories: CategoryTab[]): string {
  return (
    categories.find((c) => c.visible)?.slug ||
    categories[0]?.slug ||
    'capsule'
  );
}

function parseLocation(catalog: Product[], categories: CategoryTab[]): RouteState {
  const path = window.location.pathname;
  const search = new URLSearchParams(window.location.search);

  if (path === '/admin' || path === '/gestion') {
    return { view: 'admin' };
  }

  if (path === '/custom' || path === '/personalizar') {
    return { view: 'custom' };
  }

  if (path.startsWith('/products/')) {
    const slug = path.replace('/products/', '').replace(/\/$/, '');
    if (getProductBySlug(slug, catalog)) {
      return { view: 'product', slug, swatchId: search.get('color') || undefined };
    }
  }

  if (path.startsWith('/collections/')) {
    const slug = path.replace('/collections/', '').replace(/\/$/, '');
    if (categories.some((c) => c.slug === slug)) {
      return { view: 'collection', collection: slug };
    }
  }

  return { view: 'collection', collection: getHomeCategorySlug(categories) };
}

export const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [categories, setCategories] = useState<CategoryTab[]>(DEFAULT_CATEGORIES);
  const [announcementConfig, setAnnouncementConfig] = useState<AnnouncementConfig>(
    DEFAULT_ANNOUNCEMENT_CONFIG
  );
  const [userSession, setUserSession] = useState<UserSession | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const isAdmin = userSession?.role === 'admin';

  const [route, setRoute] = useState<RouteState>(() =>
    parseLocation(PRODUCTS, DEFAULT_CATEGORIES)
  );

  const [currency, setCurrency] = useState<CurrencyOption>(() => {
    try {
      const saved = localStorage.getItem('kroma_currency_v2');
      const found = CURRENCIES.find((c) => c.code === saved);
      return found || CURRENCIES[0];
    } catch {
      return CURRENCIES[0];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem('kroma_cart_v2');
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [cartOpen, setCartOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activePolicy, setActivePolicy] = useState<string | null>(null);

  const catSaveTimerRef = useRef<number | null>(null);
  const annSaveTimerRef = useRef<number | null>(null);

  // Hydrate live catalog, categories, and top marquee from Supabase Postgres on startup
  useEffect(() => {
    let active = true;
    fetchStorefrontData()
      .then((snapshot) => {
        if (!active) return;
        setCategories(snapshot.categories);
        setProducts(snapshot.products);
        setAnnouncementConfig(snapshot.announcementConfig);
        setRoute(parseLocation(snapshot.products, snapshot.categories));
        if (window.location.pathname === '/' || window.location.pathname === '') {
          const homeSlug = getHomeCategorySlug(snapshot.categories);
          window.history.replaceState({}, '', `/collections/${homeSlug}`);
        }
      })
      .catch((err) => {
        console.error('Failed to load storefront from Supabase:', err);
      });

    return () => {
      active = false;
    };
  }, []);

  // Hydrate & subscribe to Supabase Auth session
  useEffect(() => {
    loadCurrentUserSession().then((session) => setUserSession(session));
    const unsubscribe = subscribeAuthChanges((session) => setUserSession(session));
    return () => unsubscribe();
  }, []);

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => setRoute(parseLocation(products, categories));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [products, categories]);

  // Persist cart & currency locally per user device
  useEffect(() => {
    try {
      localStorage.setItem('kroma_cart_v2', JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('kroma_currency_v2', currency.code);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCartOpen(false);
        setSizeGuideOpen(false);
        setSearchOpen(false);
        setAccountOpen(false);
        setCheckoutOpen(false);
        setMobileMenuOpen(false);
        setActivePolicy(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const currentProduct = useMemo(() => {
    if (route.view !== 'product') return undefined;
    return getProductBySlug(route.slug, products);
  }, [route, products]);

  const activeCollection: CollectionSlug =
    route.view === 'collection'
      ? route.collection
      : currentProduct?.collection ||
        categories.find((c) => c.visible)?.slug ||
        'capsule';

  const isProductPage = route.view === 'product' && Boolean(currentProduct);
  const isCustomPage = route.view === 'custom';
  const isAdminPage = route.view === 'admin';
  const theme: 'dark' | 'light' =
    isProductPage || isCustomPage || isAdminPage ? 'light' : 'dark';

  // Update document title dynamically
  useEffect(() => {
    if (isAdminPage) {
      document.title = 'GESTIÓN ADMIN — KROMA STUDIO';
    } else if (isCustomPage) {
      document.title = 'PERSONALIZAR CAMISETA — KROMA CUSTOM LAB';
    } else if (isProductPage && currentProduct) {
      document.title = `${currentProduct.title} — KROMA STUDIO`;
    } else {
      const catLabel =
        categories.find((c) => c.slug === activeCollection)?.label ||
        activeCollection.toUpperCase();
      document.title = `KROMA ${catLabel} — Official Storefront`;
    }
  }, [isAdminPage, isCustomPage, isProductPage, currentProduct, activeCollection, categories]);

  const navigateToCollection = (collection: CollectionSlug) => {
    const nextPath = `/collections/${collection}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view: 'collection', collection });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToCustom = () => {
    const nextPath = '/personalizar';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view: 'custom' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navigateToAdmin = () => {
    if (!isAdmin) {
      setAccountOpen(true);
      return;
    }
    const nextPath = '/admin';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view: 'admin' });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navigateToProduct = (product: Product, swatchId: string) => {
    const nextUrl = `/products/${product.slug}?color=${encodeURIComponent(swatchId)}`;
    window.history.pushState({}, '', nextUrl);
    setRoute({ view: 'product', slug: product.slug, swatchId });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navigateToProductBySlug = (slug: string, swatchId: string) => {
    if (slug === 'custom') {
      navigateToCustom();
      return;
    }
    const found = getProductBySlug(slug, products);
    if (found) navigateToProduct(found, swatchId);
  };

  // =========================================================================
  // AUTH & SUPABASE ADMIN MUTATIONS
  // =========================================================================
  const handleLoginSuccess = (session: UserSession) => {
    setUserSession(session);
    setAccountOpen(false);
    setSyncError(null);
    if (session.role === 'admin') {
      const nextPath = '/admin';
      if (window.location.pathname !== nextPath) {
        window.history.pushState({}, '', nextPath);
      }
      setRoute({ view: 'admin' });
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleLogout = async () => {
    await signOutUser();
    setUserSession(null);
    if (route.view === 'admin') {
      navigateToCollection(getHomeCategorySlug(categories));
    }
  };

  const handleSaveProduct = async (product: Product, isNew: boolean) => {
    const prevProducts = products;
    const nextProducts = isNew
      ? [product, ...products]
      : products.map((p) => (p.id === product.id ? product : p));
    setProducts(nextProducts);
    setSyncError(null);
    setIsSyncing(true);

    try {
      const sortOrder = isNew
        ? -Date.now() % 1000000
        : Math.max(
            0,
            nextProducts.findIndex((p) => p.id === product.id)
          );
      await upsertProductInDb(product, sortOrder);
    } catch (err) {
      setProducts(prevProducts);
      setSyncError(err instanceof Error ? err.message : 'No se pudo guardar el producto.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    const prevProducts = products;
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setSyncError(null);
    setIsSyncing(true);

    try {
      await deleteProductInDb(productId);
    } catch (err) {
      setProducts(prevProducts);
      setSyncError(err instanceof Error ? err.message : 'No se pudo eliminar el producto.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdateCategories = (nextCategories: CategoryTab[]) => {
    setCategories(nextCategories);
    setSyncError(null);
    if (catSaveTimerRef.current) window.clearTimeout(catSaveTimerRef.current);
    catSaveTimerRef.current = window.setTimeout(async () => {
      setIsSyncing(true);
      try {
        await upsertCategoriesInDb(nextCategories);
      } catch (err) {
        setSyncError(
          err instanceof Error ? err.message : 'No se pudieron guardar las categorías.'
        );
      } finally {
        setIsSyncing(false);
      }
    }, 250);
  };

  const handleDeleteCategory = async (slug: string) => {
    const remaining = categories.filter((c) => c.slug !== slug);
    if (remaining.length === 0) return;
    const fallbackSlug = remaining[0].slug;

    const prevCategories = categories;
    const prevProducts = products;
    setCategories(remaining);
    setProducts((prev) =>
      prev.map((p) => (p.collection === slug ? { ...p, collection: fallbackSlug } : p))
    );
    setSyncError(null);
    setIsSyncing(true);

    try {
      await deleteCategoryInDb(slug, fallbackSlug);
      await upsertCategoriesInDb(remaining);
    } catch (err) {
      setCategories(prevCategories);
      setProducts(prevProducts);
      setSyncError(err instanceof Error ? err.message : 'No se pudo eliminar la categoría.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleUpdateAnnouncement = (nextConfig: AnnouncementConfig) => {
    setAnnouncementConfig(nextConfig);
    setSyncError(null);
    if (annSaveTimerRef.current) window.clearTimeout(annSaveTimerRef.current);
    annSaveTimerRef.current = window.setTimeout(async () => {
      setIsSyncing(true);
      try {
        await saveAnnouncementInDb(nextConfig);
      } catch (err) {
        setSyncError(
          err instanceof Error
            ? err.message
            : 'No se pudo guardar la cinta de notificaciones.'
        );
      } finally {
        setIsSyncing(false);
      }
    }, 300);
  };

  const handleResetDefaults = async () => {
    setSyncError(null);
    setIsSyncing(true);
    try {
      const snapshot = await resetStorefrontInDb();
      setCategories(snapshot.categories);
      setProducts(snapshot.products);
      setAnnouncementConfig(snapshot.announcementConfig);
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'No se pudieron restaurar los datos.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  // =========================================================================
  // CART HANDLERS
  // =========================================================================
  const handleAddToCart = ({
    product,
    swatch,
    size,
    quantity,
  }: {
    product: Product;
    swatch: ColorSwatch;
    size: string;
    quantity: number;
  }) => {
    const key = `${product.id}__${swatch.id}__${size}`;
    setCart((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          title: product.title,
          swatchId: swatch.id,
          colorName: swatch.name,
          size,
          priceCop: product.priceCop,
          image: swatch.image,
          quantity,
        },
      ];
    });
    setCartOpen(true);
  };

  const handleAddCustomToCart = (payload: CustomShirtCartPayload) => {
    const key = `custom__${Date.now()}`;
    setCart((prev) => [
      ...prev,
      {
        key,
        productId: 'kroma-custom-tee',
        slug: 'custom',
        title: payload.title,
        swatchId: 'custom',
        colorName: payload.colorName,
        size: payload.size,
        priceCop: payload.priceCop,
        image: payload.image,
        quantity: 1,
        customSummary: payload.customSummary,
      },
    ]);
    setCartOpen(true);
  };

  const handleUpdateQty = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const collectionProducts = useMemo(
    () => getProductsByCollection(activeCollection, products),
    [activeCollection, products]
  );

  return (
    <div className={`app-shell app-shell--${theme}`}>
      <AnnouncementBar config={announcementConfig} />

      <Header
        theme={theme}
        categories={categories}
        activeCollection={activeCollection}
        isProductPage={isProductPage}
        isCustomPage={isCustomPage}
        isAdminPage={isAdminPage}
        isAdmin={isAdmin}
        cartCount={cartCount}
        mobileMenuOpen={mobileMenuOpen}
        onSelectCollection={navigateToCollection}
        onSelectCustom={navigateToCustom}
        onSelectAdmin={navigateToAdmin}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      {isAdminPage ? (
        isAdmin && userSession ? (
          <AdminPanel
            adminSession={userSession}
            products={products}
            categories={categories}
            announcementConfig={announcementConfig}
            currency={currency}
            syncError={syncError}
            isSyncing={isSyncing}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateCategories={handleUpdateCategories}
            onDeleteCategory={handleDeleteCategory}
            onUpdateAnnouncement={handleUpdateAnnouncement}
            onResetDefaults={handleResetDefaults}
            onLogout={handleLogout}
            onPreviewCollection={navigateToCollection}
          />
        ) : (
          <main className="pdp-main">
            <div
              className="site-container"
              style={{
                minHeight: 420,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 16,
                textAlign: 'center',
              }}
            >
              <h1 className="pdp-info__title">ACCESO RESTRINGIDO</h1>
              <p style={{ fontSize: 13.5, color: 'rgba(0,0,0,0.65)', maxWidth: 420 }}>
                Inicia sesión con una cuenta autorizada para acceder a la gestión de la tienda.
              </p>
              <button
                type="button"
                className="pdp-atc-btn"
                style={{ maxWidth: 260 }}
                onClick={() => setAccountOpen(true)}
              >
                INICIAR SESIÓN
              </button>
            </div>
          </main>
        )
      ) : isCustomPage ? (
        <ShirtCustomizer
          currency={currency}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onAddCustomToCart={handleAddCustomToCart}
        />
      ) : isProductPage && currentProduct ? (
        <ProductDetail
          product={currentProduct}
          initialSwatchId={route.view === 'product' ? route.swatchId : undefined}
          currency={currency}
          onBackToCollection={() => navigateToCollection(currentProduct.collection)}
          onOpenSizeGuide={() => setSizeGuideOpen(true)}
          onAddToCart={handleAddToCart}
        />
      ) : (
        <CollectionGrid
          products={collectionProducts}
          currency={currency}
          isAdmin={isAdmin}
          onSelectProduct={navigateToProduct}
          onOpenAdmin={navigateToAdmin}
        />
      )}

      <Footer
        currency={currency}
        onSelectCurrency={setCurrency}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenPolicy={(key) => setActivePolicy(key)}
        onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        currency={currency}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          setCheckoutOpen(true);
        }}
        onNavigateProduct={navigateToProductBySlug}
      />

      <SizeGuideDrawer
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
      />

      <SearchDrawer
        open={searchOpen}
        products={products}
        currency={currency}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={navigateToProduct}
      />

      <AccountModal
        open={accountOpen}
        userSession={userSession}
        onClose={() => setAccountOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        onLogout={handleLogout}
        onOpenAdminPanel={navigateToAdmin}
      />

      <PolicyModal
        policyKey={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      <CheckoutModal
        open={checkoutOpen}
        items={cart}
        currency={currency}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={() => setCart([])}
      />
    </div>
  );
};

export default App;
