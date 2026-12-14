import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, Ruler, X } from 'lucide-react';
import { CurrencyOption, formatPrice } from '../data/brand';
import { ColorSwatch, Product } from '../data/products';

interface ProductDetailProps {
  product: Product;
  initialSwatchId?: string;
  currency: CurrencyOption;
  onBackToCollection: () => void;
  onOpenSizeGuide: () => void;
  onAddToCart: (payload: {
    product: Product;
    swatch: ColorSwatch;
    size: string;
    quantity: number;
  }) => void;
}

function getSwatchBackground(swatch: ColorSwatch): string {
  if (swatch.secondaryHex) {
    return `linear-gradient(135deg, ${swatch.primaryHex} 50%, ${swatch.secondaryHex} 50%)`;
  }
  return swatch.primaryHex;
}

export const ProductDetail: React.FC<ProductDetailProps> = ({
  product,
  initialSwatchId,
  currency,
  onBackToCollection,
  onOpenSizeGuide,
  onAddToCart,
}) => {
  const initialSwatch =
    product.swatches.find((s) => s.id === initialSwatchId) || product.swatches[0];

  const [selectedSwatchId, setSelectedSwatchId] = useState(initialSwatch.id);
  const [selectedSize, setSelectedSize] = useState<string>(() => {
    const firstAvailable = product.sizes.find((s) => s.available);
    return firstAvailable ? firstAvailable.label : product.sizes[0]?.label || 'OS';
  });
  const [quantity, setQuantity] = useState(1);
  const [qtyOpen, setQtyOpen] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<'description' | 'shipping'>('description');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const match =
      product.swatches.find((s) => s.id === initialSwatchId) || product.swatches[0];
    setSelectedSwatchId(match.id);
    const firstAvailable = product.sizes.find((s) => s.available);
    setSelectedSize(firstAvailable ? firstAvailable.label : product.sizes[0]?.label || 'OS');
    setQuantity(1);
    setActiveImageIdx(0);
    setActiveTab('description');
  }, [product, initialSwatchId]);

  const activeSwatch = useMemo(
    () => product.swatches.find((s) => s.id === selectedSwatchId) || product.swatches[0],
    [product, selectedSwatchId]
  );

  const galleryImages = useMemo(() => {
    if (activeSwatch.gallery && activeSwatch.gallery.length > 0) {
      return activeSwatch.gallery;
    }
    const imgs = [activeSwatch.image];
    if (activeSwatch.hoverImage && activeSwatch.hoverImage !== activeSwatch.image) {
      imgs.push(activeSwatch.hoverImage);
    }
    return imgs;
  }, [activeSwatch]);

  const safeImageIdx = activeImageIdx < galleryImages.length ? activeImageIdx : 0;
  const currentImage = galleryImages[safeImageIdx];

  const hasAvailableSize = product.sizes.some((s) => s.available);
  const isSoldOut = Boolean(product.soldOut || activeSwatch.soldOut || !hasAvailableSize);

  const totalPriceFormatted = formatPrice(product.priceCop * quantity, currency);

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev - 1 + galleryImages.length) % galleryImages.length);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveImageIdx((prev) => (prev + 1) % galleryImages.length);
  };

  const handleAdd = () => {
    if (isSoldOut) return;
    onAddToCart({
      product,
      swatch: activeSwatch,
      size: selectedSize,
      quantity,
    });
  };

  return (
    <main className="pdp-main">
      <div className="site-container">
        <div className="pdp-layout">
          {/* Left Column: 2:3 Pure Black Studio Gallery + Thumbnail Strip */}
          <div className="pdp-gallery">
            <div
              className="pdp-gallery__stage"
              onClick={() => setLightboxOpen(true)}
              role="button"
              tabIndex={0}
              aria-label="Zoom product image"
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') setLightboxOpen(true);
              }}
            >
              <img
                src={currentImage}
                alt={`${product.title} - ${activeSwatch.name}`}
                className="pdp-gallery__main-img"
              />

              {galleryImages.length > 1 && (
                <>
                  <button
                    type="button"
                    className="pdp-gallery__arrow pdp-gallery__arrow--prev"
                    onClick={handlePrevImage}
                    aria-label="Previous image"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="pdp-gallery__arrow pdp-gallery__arrow--next"
                    onClick={handleNextImage}
                    aria-label="Next image"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>

            {galleryImages.length > 1 && (
              <div className="pdp-gallery__thumbs">
                {galleryImages.map((imgSrc, idx) => (
                  <button
                    key={`${imgSrc}-${idx}`}
                    type="button"
                    className={`pdp-gallery__thumb ${
                      idx === safeImageIdx ? 'pdp-gallery__thumb--active' : ''
                    }`}
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={imgSrc} alt={`${product.title} thumbnail ${idx + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Purchase Panel */}
          <div className="pdp-info">
            <button
              type="button"
              className="pdp-info__back"
              onClick={onBackToCollection}
            >
              <ArrowLeft size={13} />
              <span>BACK TO {product.collection.toUpperCase()}</span>
            </button>

            <h1 className="pdp-info__title">{product.title}</h1>
            <div className="pdp-info__price">
              {formatPrice(product.priceCop, currency)}
            </div>

            {/* Color Swatch Selector */}
            <div className="pdp-field">
              <div className="pdp-field__header">
                <span className="pdp-label">COLOR</span>
                <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.55)' }}>
                  {activeSwatch.name}
                </span>
              </div>
              <div className="pdp-swatches">
                {product.swatches.map((swatch) => {
                  const isActive = swatch.id === activeSwatch.id;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      title={swatch.name}
                      aria-label={`Color ${swatch.name}`}
                      className={`pdp-swatch-btn ${
                        isActive ? 'pdp-swatch-btn--active' : ''
                      }`}
                      onClick={() => {
                        setSelectedSwatchId(swatch.id);
                        setActiveImageIdx(0);
                      }}
                    >
                      <span
                        className="pdp-swatch-fill"
                        style={{ background: getSwatchBackground(swatch) }}
                      >
                        {isActive && (
                          <Check
                            size={13}
                            strokeWidth={3}
                            color="#ffffff"
                            style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.8))' }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector + Size Guide Trigger */}
            <div className="pdp-field">
              <div className="pdp-field__header">
                <span className="pdp-label">SIZE</span>
                <button
                  type="button"
                  className="pdp-size-guide-btn"
                  onClick={onOpenSizeGuide}
                >
                  <Ruler size={13} strokeWidth={1.8} />
                  <span>SIZE GUIDE</span>
                </button>
              </div>
              <div className="pdp-sizes">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size.label && size.available;
                  return (
                    <button
                      key={size.label}
                      type="button"
                      disabled={!size.available}
                      className={`pdp-size-pill ${
                        isSelected ? 'pdp-size-pill--selected' : ''
                      } ${!size.available ? 'pdp-size-pill--disabled' : ''}`}
                      onClick={() => size.available && setSelectedSize(size.label)}
                    >
                      {size.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Pill Dropdown */}
            <div className="pdp-field">
              <span className="pdp-label">QUANTITY</span>
              <div className="pdp-qty-select-wrap">
                <button
                  type="button"
                  className="pdp-qty-select"
                  disabled={isSoldOut}
                  aria-haspopup="listbox"
                  aria-expanded={qtyOpen}
                  aria-label="Quantity"
                  onClick={() => setQtyOpen((prev) => !prev)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 16px',
                  }}
                >
                  <span>{quantity}</span>
                  <ChevronDown size={15} />
                </button>

                {qtyOpen && !isSoldOut && (
                  <div
                    role="listbox"
                    style={{
                      position: 'absolute',
                      top: 'calc(100% + 6px)',
                      left: 0,
                      width: '100%',
                      backgroundColor: '#ffffff',
                      border: '1px solid #000000',
                      borderRadius: 14,
                      overflow: 'hidden',
                      zIndex: 20,
                      boxShadow: '0 10px 24px rgba(0,0,0,0.12)',
                    }}
                  >
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        role="option"
                        aria-selected={num === quantity}
                        onClick={() => {
                          setQuantity(num);
                          setQtyOpen(false);
                        }}
                        style={{
                          width: '100%',
                          padding: '8px 16px',
                          textAlign: 'left',
                          fontSize: 13,
                          backgroundColor: num === quantity ? '#f3f3f4' : '#ffffff',
                          fontWeight: num === quantity ? 700 : 400,
                        }}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Primary Pill Add-to-Cart Button */}
            <button
              type="button"
              className="pdp-atc-btn"
              disabled={isSoldOut}
              onClick={handleAdd}
            >
              {isSoldOut ? (
                'SOLD OUT'
              ) : (
                <>
                  <span>ADD TO CART</span>
                  <span>•</span>
                  <span>{totalPriceFormatted}</span>
                </>
              )}
            </button>

            {/* Description & Shipping Tabs */}
            <div className="pdp-tabs">
              <div className="pdp-tabs__bar" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'description'}
                  className={`pdp-tabs__trigger ${
                    activeTab === 'description' ? 'pdp-tabs__trigger--active' : ''
                  }`}
                  onClick={() => setActiveTab('description')}
                >
                  DESCRIPTION
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'shipping'}
                  className={`pdp-tabs__trigger ${
                    activeTab === 'shipping' ? 'pdp-tabs__trigger--active' : ''
                  }`}
                  onClick={() => setActiveTab('shipping')}
                >
                  DETAILS & SHIPPING
                </button>
              </div>

              {activeTab === 'description' ? (
                <div className="pdp-tabs__panel">
                  <p>{product.description}</p>
                  <p className="pdp-tabs__shipping-note">{product.shippingNote}</p>
                </div>
              ) : (
                <div className="pdp-tabs__panel">
                  <ul className="pdp-tabs__list">
                    {product.details.map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                  <p className="pdp-tabs__shipping-note">
                    Machine wash cold inside out. Hang dry only. Do not iron directly over vinyl or chrome print.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="lightbox-overlay"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product view"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close zoom view"
            style={{
              position: 'fixed',
              top: 24,
              right: 28,
              color: '#ffffff',
              width: 40,
              height: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={26} />
          </button>
          <img
            src={currentImage}
            alt={product.title}
            className="lightbox-img"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </main>
  );
};
