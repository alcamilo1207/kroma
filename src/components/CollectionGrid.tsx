import React, { useState } from 'react';
import { CurrencyOption, formatPrice } from '../data/brand';
import { ColorSwatch, Product } from '../data/products';

interface CollectionGridProps {
  products: Product[];
  currency: CurrencyOption;
  isAdmin?: boolean;
  onSelectProduct: (product: Product, swatchId: string) => void;
  onOpenAdmin?: () => void;
}

function getSwatchBackground(swatch: ColorSwatch): string {
  if (swatch.secondaryHex) {
    return `linear-gradient(135deg, ${swatch.primaryHex} 50%, ${swatch.secondaryHex} 50%)`;
  }
  return swatch.primaryHex;
}

const ProductCard: React.FC<{
  product: Product;
  currency: CurrencyOption;
  onSelectProduct: (product: Product, swatchId: string) => void;
}> = ({ product, currency, onSelectProduct }) => {
  const [activeSwatchIndex, setActiveSwatchIndex] = useState(0);
  const activeSwatch = product.swatches[activeSwatchIndex] || product.swatches[0];
  const isSoldOut = Boolean(product.soldOut || activeSwatch?.soldOut);
  const hasHover = Boolean(
    activeSwatch.hoverImage && activeSwatch.hoverImage !== activeSwatch.image
  );

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-card__media-link"
        aria-label={product.title}
        onClick={() => onSelectProduct(product, activeSwatch.id)}
      >
        {isSoldOut && <span className="product-card__sold-out">SOLD OUT</span>}

        <img
          src={activeSwatch.image}
          alt={product.title}
          loading="lazy"
          className={`product-card__img product-card__img--primary ${
            hasHover ? 'has-hover' : ''
          }`}
        />

        {hasHover && activeSwatch.hoverImage && (
          <img
            src={activeSwatch.hoverImage}
            alt={`${product.title} alternate view`}
            loading="lazy"
            className="product-card__img product-card__img--hover"
          />
        )}
      </button>

      {/* Matches Hellstar Sports: No visible card title, ONLY crisp white price + rectangular swatches */}
      <div className="product-card__meta">
        <span className="product-card__price">
          {formatPrice(product.priceCop, currency)}
        </span>

        {product.swatches.length > 0 && (
          <div className="product-card__swatches" aria-label="Available colorways">
            {product.swatches.map((swatch, idx) => (
              <button
                key={swatch.id}
                type="button"
                title={swatch.name}
                aria-label={`Select color ${swatch.name}`}
                className={`swatch-rect ${
                  idx === activeSwatchIndex ? 'swatch-rect--active' : ''
                }`}
                style={{ background: getSwatchBackground(swatch) }}
                onClick={() => setActiveSwatchIndex(idx)}
                onMouseEnter={() => setActiveSwatchIndex(idx)}
              />
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

export const CollectionGrid: React.FC<CollectionGridProps> = ({
  products,
  currency,
  isAdmin = false,
  onSelectProduct,
  onOpenAdmin,
}) => {
  return (
    <main className="collection-main">
      <div className="site-container">
        {products.length === 0 ? (
          <div
            style={{
              minHeight: 360,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              textAlign: 'center',
              color: 'rgba(255,255,255,0.65)',
            }}
          >
            <p
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 700,
                fontStyle: 'italic',
                fontSize: 22,
                color: '#ffffff',
                textTransform: 'uppercase',
              }}
            >
              PRÓXIMAMENTE — SIN PRODUCTOS EN ESTA CATEGORÍA
            </p>
            {isAdmin && onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                style={{
                  padding: '10px 22px',
                  borderRadius: 30,
                  backgroundColor: '#ffffff',
                  color: '#000000',
                  fontFamily: 'var(--font-button)',
                  fontWeight: 700,
                  fontStyle: 'italic',
                  fontSize: 12,
                }}
              >
                AGREGAR PRODUCTOS EN GESTIÓN
              </button>
            )}
          </div>
        ) : (
          <div className="collection-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                onSelectProduct={onSelectProduct}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};
