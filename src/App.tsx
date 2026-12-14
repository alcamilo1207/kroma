import React, { useEffect, useMemo, useState } from 'react';
import { AnnouncementBar } from './components/AnnouncementBar';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { CollectionGrid } from './components/CollectionGrid';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AccountModal, CheckoutModal, PolicyModal, SearchDrawer } from './components/Overlays';
import { ProductDetail } from './components/ProductDetail';
import { SizeGuideDrawer } from './components/SizeGuideDrawer';
import { CURRENCIES, CurrencyOption } from './data/brand';
import {
  CollectionSlug,
  ColorSwatch,
  getProductBySlug,
  getProductsByCollection,
  Product,
} from './data/products';

type RouteState =
  | { view: 'collection'; collection: CollectionSlug }
  | { view: 'product'; slug: string; swatchId?: string };

function parseLocation(): RouteState {
  const path = window.location.pathname;
  const search = new URLSearchParams(window.location.search);

  if (path.startsWith('/products/')) {
    const slug = path.replace('/products/', '').replace(/\/$/, '');
    if (getProductBySlug(slug)) {
      return { view: 'product', slug, swatchId: search.get('color') || undefined };
    }
  }

  if (path === '/collections/capsule') {
    return { view: 'collection', collection: 'capsule' };
  }
  if (path === '/collections/studios') {
    return { view: 'collection', collection: 'studios' };
  }

  // Matches Hellstar behavior: root "/" immediately lands on /collections/sports
  return { view: 'collection', collection: 'sports' };
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<RouteState>(() => parseLocation());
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

  // Sync browser back/forward navigation
  useEffect(() => {
    const onPopState = () => setRoute(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Ensure root URL updates cleanly to /collections/sports like Hellstar
  useEffect(() => {
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState({}, '', '/collections/sports');
    }
  }, []);

  // Persist cart & currency
  useEffect(() => {
    try {
      localStorage.setItem('kroma_cart_v2', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('kroma_currency_v2', currency.code);
    } catch {
      // ignore storage errors
    }
  }, [currency]);

  // Global keyboard shortcuts (Escape closes overlays, Cmd/Ctrl+K opens Search)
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
    return getProductBySlug(route.slug);
  }, [route]);

  const activeCollection: CollectionSlug =
    route.view === 'collection'
      ? route.collection
      : currentProduct?.collection || 'sports';

  const isProductPage = route.view === 'product' && Boolean(currentProduct);
  const theme: 'dark' | 'light' = isProductPage ? 'light' : 'dark';

  // Update document title dynamically
  useEffect(() => {
    if (isProductPage && currentProduct) {
      document.title = `${currentProduct.title} — KROMA`;
    } else {
      document.title = `KROMA ${activeCollection.toUpperCase()} — Official Storefront`;
    }
  }, [isProductPage, currentProduct, activeCollection]);

  const navigateToCollection = (collection: CollectionSlug) => {
    const nextPath = `/collections/${collection}`;
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute({ view: 'collection', collection });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToProduct = (product: Product, swatchId: string) => {
    const nextUrl = `/products/${product.slug}?color=${encodeURIComponent(swatchId)}`;
    window.history.pushState({}, '', nextUrl);
    setRoute({ view: 'product', slug: product.slug, swatchId });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const navigateToProductBySlug = (slug: string, swatchId: string) => {
    const found = getProductBySlug(slug);
    if (found) navigateToProduct(found, swatchId);
  };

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
    () => getProductsByCollection(activeCollection),
    [activeCollection]
  );

  return (
    <div className={`app-shell app-shell--${theme}`}>
      <AnnouncementBar />

      <Header
        theme={theme}
        activeCollection={activeCollection}
        isProductPage={isProductPage}
        cartCount={cartCount}
        mobileMenuOpen={mobileMenuOpen}
        onSelectCollection={navigateToCollection}
        onOpenCart={() => setCartOpen(true)}
        onOpenAccount={() => setAccountOpen(true)}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
      />

      {isProductPage && currentProduct ? (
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
          onSelectProduct={navigateToProduct}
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
        currency={currency}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={navigateToProduct}
      />

      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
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
