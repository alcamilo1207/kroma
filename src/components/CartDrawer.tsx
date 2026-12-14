import React from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { CurrencyOption, formatPrice, FREE_SHIPPING_THRESHOLD_COP } from '../data/brand';

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  title: string;
  swatchId: string;
  colorName: string;
  size: string;
  priceCop: number;
  image: string;
  quantity: number;
  customSummary?: string;
}

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  currency: CurrencyOption;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemove: (key: string) => void;
  onCheckout: () => void;
  onNavigateProduct: (slug: string, swatchId: string) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  currency,
  onClose,
  onUpdateQty,
  onRemove,
  onCheckout,
  onNavigateProduct,
}) => {
  if (!open) return null;

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCop = items.reduce((sum, item) => sum + item.priceCop * item.quantity, 0);
  const remainingCop = Math.max(0, FREE_SHIPPING_THRESHOLD_COP - subtotalCop);
  const progressPct = Math.min(100, (subtotalCop / FREE_SHIPPING_THRESHOLD_COP) * 100);

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div className="drawer-title">
            <span>CART</span>
            <span className="drawer-title__count">
              ({totalCount} {totalCount === 1 ? 'item' : 'items'})
            </span>
          </div>
          <button
            type="button"
            className="drawer-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <p
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 700,
                  fontStyle: 'italic',
                  fontSize: 18,
                  textTransform: 'uppercase',
                  color: '#000000',
                }}
              >
                YOUR CART IS EMPTY
              </p>
              <p style={{ fontSize: 13 }}>
                Explore KROMA Sports, Capsule, and Studios drops to add pieces to your bag.
              </p>
              <button
                type="button"
                className="pdp-atc-btn"
                style={{ maxWidth: 220, marginTop: 8 }}
                onClick={onClose}
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : (
            <>
              <div className="cart-shipping-bar">
                {remainingCop === 0 ? (
                  <span>UNLOCKED: FREE EXPRESS SHIPPING</span>
                ) : (
                  <span>
                    ADD {formatPrice(remainingCop, currency)} MORE FOR FREE EXPRESS SHIPPING
                  </span>
                )}
                <div className="cart-shipping-bar__track">
                  <div
                    className="cart-shipping-bar__fill"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              <div className="cart-items">
                {items.map((item) => (
                  <div key={item.key} className="cart-item">
                    <button
                      type="button"
                      className="cart-item__thumb"
                      onClick={() => {
                        onNavigateProduct(item.slug, item.swatchId);
                        onClose();
                      }}
                      aria-label={`View ${item.title}`}
                    >
                      <img src={item.image} alt={item.title} />
                    </button>

                    <div className="cart-item__info">
                      <div>
                        <div className="cart-item__top">
                          <button
                            type="button"
                            className="cart-item__title"
                            onClick={() => {
                              onNavigateProduct(item.slug, item.swatchId);
                              onClose();
                            }}
                          >
                            {item.title}
                          </button>
                          <span className="cart-item__price">
                            {formatPrice(item.priceCop * item.quantity, currency)}
                          </span>
                        </div>
                        <div className="cart-item__variant">
                          <div>Color: {item.colorName}</div>
                          <div>Size: {item.size}</div>
                          {item.customSummary && <div>{item.customSummary}</div>}
                        </div>
                      </div>

                      <div className="cart-item__controls">
                        <div className="qty-stepper" aria-label="Item quantity">
                          <button
                            type="button"
                            className="qty-stepper__btn"
                            onClick={() => onUpdateQty(item.key, -1)}
                            aria-label="Decrease quantity"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="qty-stepper__val">{item.quantity}</span>
                          <button
                            type="button"
                            className="qty-stepper__btn"
                            onClick={() => onUpdateQty(item.key, 1)}
                            aria-label="Increase quantity"
                          >
                            <Plus size={12} />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="cart-item__remove"
                          onClick={() => onRemove(item.key)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <button type="button" className="pdp-atc-btn" onClick={onCheckout}>
              <span>CHECKOUT</span>
              <span>•</span>
              <span>
                {formatPrice(subtotalCop, currency)}
                {currency.code === 'COP' ? '' : ` ${currency.code}`}
              </span>
            </button>
            <p className="drawer-footer__caption">
              Shipping &amp; taxes calculated at checkout
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
