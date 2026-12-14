import React from 'react';
import { Menu, ShieldCheck, ShoppingBag, User, X } from 'lucide-react';
import { CategoryTab, CollectionSlug } from '../data/products';
import { KromaLogo } from './BrandMarks';

interface HeaderProps {
  theme: 'dark' | 'light';
  categories: CategoryTab[];
  activeCollection: CollectionSlug;
  isProductPage: boolean;
  isCustomPage: boolean;
  isAdminPage: boolean;
  isAdmin: boolean;
  cartCount: number;
  mobileMenuOpen: boolean;
  onSelectCollection: (slug: CollectionSlug) => void;
  onSelectCustom: () => void;
  onSelectAdmin: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onToggleMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  categories,
  activeCollection,
  isProductPage,
  isCustomPage,
  isAdminPage,
  isAdmin,
  cartCount,
  mobileMenuOpen,
  onSelectCollection,
  onSelectCustom,
  onSelectAdmin,
  onOpenCart,
  onOpenAccount,
  onToggleMobileMenu,
}) => {
  const visibleCategories = categories.filter((c) => c.visible);
  const homeSlug = visibleCategories[0]?.slug || categories[0]?.slug || 'sports';

  return (
    <>
      <header className={`site-header site-header--${theme}`}>
        <div className="site-container site-header__inner">
          {/* Mobile menu button */}
          <button
            type="button"
            className="site-header__mobile-menu-btn"
            onClick={onToggleMobileMenu}
            aria-label="Open navigation menu"
          >
            <Menu size={22} strokeWidth={1.75} />
          </button>

          {/* Official KROMA STUDIO Logo (dark vs light surface variant) */}
          <button
            type="button"
            className="site-header__brand"
            onClick={() => onSelectCollection(homeSlug)}
            aria-label="KROMA STUDIO Home"
          >
            <KromaLogo
              surface={theme}
              className={
                theme === 'light'
                  ? 'site-header__logo-light'
                  : 'site-header__wordmark'
              }
            />
          </button>

          {/* Right Navigation & Utility Icons */}
          <div className="site-header__right">
            <nav className="site-header__nav" aria-label="Main collections">
              {visibleCategories.map((item) => {
                const isActive =
                  !isProductPage &&
                  !isCustomPage &&
                  !isAdminPage &&
                  activeCollection === item.slug;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    className={`site-header__nav-link ${
                      isActive ? 'site-header__nav-link--active' : ''
                    }`}
                    onClick={() => onSelectCollection(item.slug)}
                  >
                    {item.label}
                  </button>
                );
              })}

              <button
                type="button"
                className={`site-header__nav-link ${
                  isCustomPage ? 'site-header__nav-link--active' : ''
                }`}
                onClick={onSelectCustom}
              >
                PERSONALIZAR
              </button>

              {isAdmin && (
                <button
                  type="button"
                  className={`site-header__nav-link site-header__nav-link--admin ${
                    isAdminPage ? 'site-header__nav-link--active' : ''
                  }`}
                  onClick={onSelectAdmin}
                >
                  <span className="site-header__admin-dot" aria-hidden="true" />
                  <span>GESTIÓN</span>
                </button>
              )}
            </nav>

            <div className="site-header__icons">
              <button
                type="button"
                className="site-header__icon-btn"
                onClick={onOpenAccount}
                aria-label="Mi cuenta"
                title="Mi cuenta"
              >
                {isAdmin ? (
                  <ShieldCheck size={20} strokeWidth={1.8} color="#d02e2e" />
                ) : (
                  <User size={20} strokeWidth={1.65} />
                )}
              </button>

              <button
                type="button"
                className="site-header__icon-btn"
                onClick={onOpenCart}
                aria-label={`Open cart (${cartCount} items)`}
                title="Cart"
              >
                <ShoppingBag size={20} strokeWidth={1.65} />
                {cartCount > 0 && (
                  <span className="site-header__cart-badge">{cartCount}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="drawer-backdrop drawer-backdrop--left"
          onClick={onToggleMobileMenu}
        >
          <div
            className="drawer-panel drawer-panel--dark"
            style={{ maxWidth: 320 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer-header">
              <span className="drawer-title" style={{ fontSize: 20 }}>
                MENU
              </span>
              <button
                type="button"
                className="drawer-close"
                onClick={onToggleMobileMenu}
                aria-label="Close navigation menu"
              >
                <X size={20} />
              </button>
            </div>
            <div
              className="drawer-body"
              style={{ display: 'flex', flexDirection: 'column', gap: 18 }}
            >
              {visibleCategories.map((item) => (
                <button
                  key={item.slug}
                  type="button"
                  style={{
                    textAlign: 'left',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontStyle: 'italic',
                    fontSize: 24,
                    textTransform: 'uppercase',
                    color:
                      !isProductPage &&
                      !isCustomPage &&
                      !isAdminPage &&
                      activeCollection === item.slug
                        ? '#d02e2e'
                        : '#ffffff',
                  }}
                  onClick={() => {
                    onSelectCollection(item.slug);
                    onToggleMobileMenu();
                  }}
                >
                  {item.label}
                </button>
              ))}

              <button
                type="button"
                style={{
                  textAlign: 'left',
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontStyle: 'italic',
                  fontSize: 24,
                  textTransform: 'uppercase',
                  color: isCustomPage ? '#d02e2e' : '#ffffff',
                }}
                onClick={() => {
                  onSelectCustom();
                  onToggleMobileMenu();
                }}
              >
                PERSONALIZAR
              </button>

              {isAdmin && (
                <button
                  type="button"
                  style={{
                    textAlign: 'left',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontStyle: 'italic',
                    fontSize: 24,
                    textTransform: 'uppercase',
                    color: isAdminPage ? '#e1ff00' : '#d02e2e',
                  }}
                  onClick={() => {
                    onSelectAdmin();
                    onToggleMobileMenu();
                  }}
                >
                  GESTIÓN ADMIN
                </button>
              )}

              <div
                style={{
                  marginTop: 24,
                  paddingTop: 20,
                  borderTop: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                <button
                  type="button"
                  style={{
                    fontFamily: 'var(--font-label)',
                    fontSize: 12,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    color: 'rgba(255,255,255,0.75)',
                  }}
                  onClick={() => {
                    onToggleMobileMenu();
                    onOpenAccount();
                  }}
                >
                  {isAdmin ? 'CUENTA ADMIN' : 'INICIAR SESIÓN'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
