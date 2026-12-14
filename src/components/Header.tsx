import React from 'react';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { CollectionSlug } from '../data/products';
import { KromaCircleEmblem, KromaSportsWordmark } from './BrandMarks';

interface HeaderProps {
  theme: 'dark' | 'light';
  activeCollection: CollectionSlug;
  isProductPage: boolean;
  isCustomPage: boolean;
  cartCount: number;
  mobileMenuOpen: boolean;
  onSelectCollection: (slug: CollectionSlug) => void;
  onSelectCustom: () => void;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onToggleMobileMenu: () => void;
}

const NAV_ITEMS: { label: string; slug: CollectionSlug }[] = [
  { label: 'CAPSULE', slug: 'capsule' },
  { label: 'STUDIOS', slug: 'studios' },
  { label: 'SPORTS', slug: 'sports' },
];

export const Header: React.FC<HeaderProps> = ({
  theme,
  activeCollection,
  isProductPage,
  isCustomPage,
  cartCount,
  mobileMenuOpen,
  onSelectCollection,
  onSelectCustom,
  onOpenCart,
  onOpenAccount,
  onToggleMobileMenu,
}) => {
  const showCircleLogo = isProductPage || isCustomPage;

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

          {/* Brand Logo: Wide Chrome/Crimson Wordmark on Collection vs Black Circle Emblem on PDP/Custom */}
          <button
            type="button"
            className="site-header__brand"
            onClick={() => onSelectCollection('sports')}
            aria-label="KROMA Home"
          >
            {showCircleLogo ? (
              <KromaCircleEmblem
                color={theme === 'light' ? '#000000' : '#ffffff'}
                size={116}
                className="site-header__circle-logo"
              />
            ) : (
              <KromaSportsWordmark
                variant={activeCollection}
                className="site-header__wordmark"
              />
            )}
          </button>

          {/* Right Navigation & Utility Icons */}
          <div className="site-header__right">
            <nav className="site-header__nav" aria-label="Main collections">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  !isProductPage && !isCustomPage && activeCollection === item.slug;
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
            </nav>

            <div className="site-header__icons">
              <button
                type="button"
                className="site-header__icon-btn"
                onClick={onOpenAccount}
                aria-label="My Account"
                title="Account"
              >
                <User size={20} strokeWidth={1.65} />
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
              {NAV_ITEMS.map((item) => (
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
                      !isProductPage && !isCustomPage && activeCollection === item.slug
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
                  ACCOUNT / SIGN IN
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
