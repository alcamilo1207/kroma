import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Eye,
  EyeOff,
  ImagePlus,
  LogOut,
  Megaphone,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Tags,
  Trash2,
  X,
} from 'lucide-react';
import { AdminSession } from '../data/adminAuth';
import { CurrencyOption, formatPrice } from '../data/brand';
import { CategoryTab, ColorSwatch, Product, SizeOption } from '../data/products';
import { uploadProductImageToStorage } from '../lib/storefrontApi';
import { AnnouncementBar, AnnouncementConfig } from './AnnouncementBar';

interface AdminPanelProps {
  adminSession: AdminSession;
  products: Product[];
  categories: CategoryTab[];
  announcementConfig: AnnouncementConfig;
  currency: CurrencyOption;
  syncError?: string | null;
  isSyncing?: boolean;
  onSaveProduct: (product: Product, isNew: boolean) => Promise<void> | void;
  onDeleteProduct: (productId: string) => Promise<void> | void;
  onUpdateCategories: (categories: CategoryTab[]) => Promise<void> | void;
  onDeleteCategory: (slug: string) => Promise<void> | void;
  onUpdateAnnouncement: (config: AnnouncementConfig) => Promise<void> | void;
  onResetDefaults: () => Promise<void> | void;
  onLogout: () => void;
  onPreviewCollection: (slug: string) => void;
}

type AdminTab = 'products' | 'categories' | 'announcement';

const ALL_SIZE_LABELS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'OS'];

const MAX_PHOTOS_PER_VARIANT = 3;

const PHOTO_SLOT_LABELS = [
  'Foto 1 · Principal',
  'Foto 2 · Hover / Espalda',
  'Foto 3 · Detalle',
];

const STUDIO_IMAGE_PRESETS = [
  { label: 'Compression Black/Cobalt', path: '/products/compression-black-cobalt.jpg' },
  { label: 'Compression Black/Cobalt (Back)', path: '/products/compression-black-cobalt-back.jpg' },
  { label: 'Compression Crimson', path: '/products/compression-crimson.jpg' },
  { label: 'Compression Acid', path: '/products/compression-acid.jpg' },
  { label: 'Compression Acid (Back)', path: '/products/compression-acid-back.jpg' },
  { label: 'Compression Violet', path: '/products/compression-violet.jpg' },
  { label: 'Mesh Jersey 09', path: '/products/mesh-jersey-black.jpg' },
  { label: 'Capsule Hoodie', path: '/products/capsule-hoodie.jpg' },
  { label: 'Capsule Acid Tee', path: '/products/capsule-tee.jpg' },
  { label: 'Studio Track Jacket', path: '/products/studio-jacket.jpg' },
  { label: 'Reflective Track Pants', path: '/products/track-pants.jpg' },
  { label: 'Compression Shorts', path: '/products/compression-shorts.jpg' },
  { label: 'Tall Wristband', path: '/products/wristband-tall.jpg' },
  { label: 'Short Wristband', path: '/products/wristband-short.jpg' },
  { label: 'Skullcap Beanie', path: '/products/skullcap-beanie.jpg' },
  { label: 'Performance Headband', path: '/products/headband-tech.jpg' },
];

function getSwatchPhotos(swatch: ColorSwatch): string[] {
  if (swatch.gallery && swatch.gallery.length > 0) {
    return swatch.gallery.slice(0, MAX_PHOTOS_PER_VARIANT);
  }
  const list = [swatch.image];
  if (swatch.hoverImage && swatch.hoverImage !== swatch.image) {
    list.push(swatch.hoverImage);
  }
  return list.slice(0, MAX_PHOTOS_PER_VARIANT);
}

function buildSwatchWithPhotos(swatch: ColorSwatch, photos: string[]): ColorSwatch {
  const clean = photos.filter(Boolean).slice(0, MAX_PHOTOS_PER_VARIANT);
  const safe = clean.length > 0 ? clean : ['/products/capsule-tee.jpg'];
  return {
    ...swatch,
    image: safe[0],
    hoverImage: safe[1],
    gallery: safe,
  };
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createEmptyProduct(defaultCategory: string): Product {
  const id = `krm-${Date.now().toString(36)}`;
  return {
    id,
    slug: id,
    title: '',
    collection: defaultCategory,
    priceCop: 180000,
    category: 'tops',
    soldOut: false,
    swatches: [
      {
        id: 'obsidian',
        name: 'Negro Obsidiana',
        primaryHex: '#121215',
        image: '/products/capsule-tee.jpg',
        gallery: ['/products/capsule-tee.jpg'],
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
    ],
    description: '',
    details: ['Algodón heavyweight 300 GSM', 'Estampado de alta densidad KROMA'],
    shippingNote: 'Envío en 3–5 días hábiles en Colombia.',
  };
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  adminSession,
  products,
  categories,
  announcementConfig,
  currency,
  syncError,
  isSyncing = false,
  onSaveProduct,
  onDeleteProduct,
  onUpdateCategories,
  onDeleteCategory,
  onUpdateAnnouncement,
  onResetDefaults,
  onLogout,
  onPreviewCollection,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [toast, setToast] = useState<string | null>(null);
  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  // Product editor drawer state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);
  const [detailsText, setDetailsText] = useState('');

  // Category creation state
  const [newCategoryLabel, setNewCategoryLabel] = useState('');

  // Announcement creation state
  const [newAnnouncementText, setNewAnnouncementText] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = filterCategory === 'all' || p.collection === filterCategory;
      const matchesQ =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }, [products, searchQuery, filterCategory]);

  // =========================================================================
  // PRODUCT EDITOR HANDLERS
  // =========================================================================
  const openCreateProduct = () => {
    const fallbackCat = categories[0]?.slug || 'sports';
    const fresh = createEmptyProduct(
      filterCategory !== 'all' ? filterCategory : fallbackCat
    );
    setEditingProduct(fresh);
    setDetailsText(fresh.details.join('\n'));
    setIsCreatingProduct(true);
  };

  const openEditProduct = (product: Product) => {
    setEditingProduct(JSON.parse(JSON.stringify(product)) as Product);
    setDetailsText(product.details.join('\n'));
    setIsCreatingProduct(false);
  };

  const handleDuplicateProduct = (product: Product) => {
    const uid = Date.now().toString(36);
    const copy: Product = {
      ...(JSON.parse(JSON.stringify(product)) as Product),
      id: `${product.id}-copy-${uid}`,
      slug: `${product.slug}-${uid}`,
      title: `${product.title} (COPIA)`,
    };
    onSaveProduct(copy, true);
    showToast(`Producto duplicado: ${copy.title}`);
  };

  const handleToggleSoldOut = (product: Product) => {
    onSaveProduct({ ...product, soldOut: !product.soldOut }, false);
    showToast(
      !product.soldOut
        ? `"${product.title}" marcado como SOLD OUT`
        : `"${product.title}" disponible nuevamente`
    );
  };

  const handleSaveEditorForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const cleanTitle = editingProduct.title.trim().toUpperCase();
    if (!cleanTitle) return;

    const cleanSlug = isCreatingProduct
      ? `${slugify(cleanTitle) || 'producto'}-${Date.now().toString(36).slice(-4)}`
      : editingProduct.slug;

    const parsedDetails = detailsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const safeSwatches =
      editingProduct.swatches.length > 0
        ? editingProduct.swatches
        : [
            {
              id: 'default',
              name: 'Negro',
              primaryHex: '#121215',
              image: '/products/capsule-tee.jpg',
            },
          ];

    const safeSizes: SizeOption[] =
      editingProduct.sizes.length > 0
        ? editingProduct.sizes
        : [{ label: 'OS', available: true }];

    const finalProduct: Product = {
      ...editingProduct,
      title: cleanTitle,
      slug: cleanSlug,
      priceCop: Math.max(1000, Number(editingProduct.priceCop) || 150000),
      swatches: safeSwatches,
      sizes: safeSizes,
      details: parsedDetails.length > 0 ? parsedDetails : ['Edición limitada KROMA'],
    };

    onSaveProduct(finalProduct, isCreatingProduct);
    setEditingProduct(null);
    showToast(
      isCreatingProduct
        ? `Producto creado: ${finalProduct.title}`
        : `Cambios guardados: ${finalProduct.title}`
    );
  };

  const toggleEditorSize = (sizeLabel: string) => {
    if (!editingProduct) return;
    const existing = editingProduct.sizes.find((s) => s.label === sizeLabel);
    let nextSizes: SizeOption[];
    if (existing) {
      if (existing.available) {
        // Flip to sold-out (strikethrough on PDP), or remove if clicking again
        nextSizes = editingProduct.sizes.map((s) =>
          s.label === sizeLabel ? { ...s, available: false } : s
        );
      } else {
        nextSizes = editingProduct.sizes.filter((s) => s.label !== sizeLabel);
      }
    } else {
      nextSizes = [...editingProduct.sizes, { label: sizeLabel, available: true }];
    }
    // Keep canonical streetwear size order
    nextSizes.sort(
      (a, b) => ALL_SIZE_LABELS.indexOf(a.label) - ALL_SIZE_LABELS.indexOf(b.label)
    );
    setEditingProduct({ ...editingProduct, sizes: nextSizes });
  };

  const updateSwatch = (idx: number, patch: Partial<ColorSwatch>) => {
    if (!editingProduct) return;
    const next = editingProduct.swatches.map((sw, i) =>
      i === idx ? { ...sw, ...patch } : sw
    );
    setEditingProduct({ ...editingProduct, swatches: next });
  };

  const addSwatch = () => {
    if (!editingProduct) return;
    const next: ColorSwatch = {
      id: `color-${Date.now().toString(36)}`,
      name: 'Nuevo Color',
      primaryHex: '#18181b',
      image: '/products/capsule-tee.jpg',
      gallery: ['/products/capsule-tee.jpg'],
    };
    setEditingProduct({
      ...editingProduct,
      swatches: [...editingProduct.swatches, next],
    });
  };

  const removeSwatch = (idx: number) => {
    if (!editingProduct || editingProduct.swatches.length <= 1) return;
    setEditingProduct({
      ...editingProduct,
      swatches: editingProduct.swatches.filter((_, i) => i !== idx),
    });
  };

  const updateSwatchPhotos = (swatchIdx: number, nextPhotos: string[]) => {
    if (!editingProduct) return;
    const target = editingProduct.swatches[swatchIdx];
    if (!target) return;
    const updated = buildSwatchWithPhotos(target, nextPhotos);
    const nextSwatches = editingProduct.swatches.map((sw, i) =>
      i === swatchIdx ? updated : sw
    );
    setEditingProduct({ ...editingProduct, swatches: nextSwatches });
  };

  const addPhotoToSwatch = (swatchIdx: number) => {
    if (!editingProduct) return;
    const current = getSwatchPhotos(editingProduct.swatches[swatchIdx]);
    if (current.length >= MAX_PHOTOS_PER_VARIANT) return;
    const fallbackNext =
      current.length === 1
        ? '/products/compression-black-cobalt-back.jpg'
        : '/products/capsule-hoodie.jpg';
    updateSwatchPhotos(swatchIdx, [...current, fallbackNext]);
  };

  const updatePhotoAt = (swatchIdx: number, photoIdx: number, url: string) => {
    if (!editingProduct) return;
    const current = getSwatchPhotos(editingProduct.swatches[swatchIdx]);
    const next = current.map((p, i) => (i === photoIdx ? url : p));
    updateSwatchPhotos(swatchIdx, next);
  };

  const movePhotoAt = (swatchIdx: number, photoIdx: number, dir: -1 | 1) => {
    if (!editingProduct) return;
    const current = getSwatchPhotos(editingProduct.swatches[swatchIdx]);
    const target = photoIdx + dir;
    if (target < 0 || target >= current.length) return;
    const next = [...current];
    [next[photoIdx], next[target]] = [next[target], next[photoIdx]];
    updateSwatchPhotos(swatchIdx, next);
  };

  const removePhotoAt = (swatchIdx: number, photoIdx: number) => {
    if (!editingProduct) return;
    const current = getSwatchPhotos(editingProduct.swatches[swatchIdx]);
    if (current.length <= 1) return;
    updateSwatchPhotos(
      swatchIdx,
      current.filter((_, i) => i !== photoIdx)
    );
  };

  const handleSwatchPhotoUpload = async (
    swatchIdx: number,
    photoIdx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const slotKey = `${swatchIdx}-${photoIdx}`;
    setUploadingSlot(slotKey);
    try {
      const publicUrl = await uploadProductImageToStorage(file);
      updatePhotoAt(swatchIdx, photoIdx, publicUrl);
      showToast('Foto subida a la nube correctamente');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error subiendo imagen';
      showToast(`Error al subir foto: ${message}`);
    } finally {
      setUploadingSlot(null);
    }
  };

  // =========================================================================
  // CATEGORY MANAGEMENT HANDLERS
  // =========================================================================
  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const label = newCategoryLabel.trim().toUpperCase();
    if (!label) return;
    const slug = slugify(label);
    if (!slug) return;
    if (categories.some((c) => c.slug === slug)) {
      showToast(`Ya existe una categoría con el slug "${slug}"`);
      return;
    }
    onUpdateCategories([...categories, { slug, label, visible: true }]);
    setNewCategoryLabel('');
    showToast(`Categoría "${label}" añadida al menú`);
  };

  const handleRenameCategory = (slug: string, newLabel: string) => {
    onUpdateCategories(
      categories.map((c) => (c.slug === slug ? { ...c, label: newLabel.toUpperCase() } : c))
    );
  };

  const handleToggleCategoryVisibility = (slug: string) => {
    const visibleCount = categories.filter((c) => c.visible).length;
    const target = categories.find((c) => c.slug === slug);
    if (target?.visible && visibleCount <= 1) {
      showToast('Debe quedar al menos una pestaña de categoría visible.');
      return;
    }
    onUpdateCategories(
      categories.map((c) => (c.slug === slug ? { ...c, visible: !c.visible } : c))
    );
  };

  const handleMoveCategory = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[idx], next[target]] = [next[target], next[idx]];
    onUpdateCategories(next);
  };

  // =========================================================================
  // ANNOUNCEMENT MARQUEE HANDLERS
  // =========================================================================
  const handleAddAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newAnnouncementText.trim().toUpperCase();
    if (!text) return;
    onUpdateAnnouncement({
      ...announcementConfig,
      messages: [...announcementConfig.messages, text],
    });
    setNewAnnouncementText('');
    showToast('Mensaje agregado a la cinta superior');
  };

  const handleEditAnnouncement = (idx: number, val: string) => {
    const next = announcementConfig.messages.map((m, i) => (i === idx ? val : m));
    onUpdateAnnouncement({ ...announcementConfig, messages: next });
  };

  const handleMoveAnnouncement = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= announcementConfig.messages.length) return;
    const next = [...announcementConfig.messages];
    [next[idx], next[target]] = [next[target], next[idx]];
    onUpdateAnnouncement({ ...announcementConfig, messages: next });
  };

  const handleDeleteAnnouncement = (idx: number) => {
    const next = announcementConfig.messages.filter((_, i) => i !== idx);
    onUpdateAnnouncement({ ...announcementConfig, messages: next });
    showToast('Mensaje eliminado de la cinta');
  };

  return (
    <main className="pdp-main admin-page">
      <div className="site-container">
        {/* Top Admin Banner */}
        <div className="admin-header">
          <div>
            <div className="admin-eyebrow">
              <ShieldCheck size={14} />
              <span>PANEL ADMINISTRADOR · {adminSession.email}</span>
            </div>
            <h1 className="pdp-info__title" style={{ marginTop: 4 }}>
              GESTIÓN DE TIENDA KROMA
            </h1>
          </div>

          <div className="admin-header__actions">
            <button
              type="button"
              className="customizer-outline-btn"
              onClick={() => {
                onResetDefaults();
                showToast('Catálogo, categorías y cinta restaurados a valores iniciales');
              }}
              title="Restaurar datos por defecto"
            >
              <RotateCcw size={13} />
              <span>RESTAURAR DEMO</span>
            </button>
            <button
              type="button"
              className="customizer-outline-btn customizer-outline-btn--danger"
              onClick={onLogout}
            >
              <LogOut size={13} />
              <span>CERRAR SESIÓN</span>
            </button>
          </div>
        </div>

        {syncError && (
          <div className="customizer-alert" role="alert" style={{ marginBottom: 16 }}>
            Error sincronizando con Supabase: {syncError}
          </div>
        )}

        {toast && (
          <div className="admin-toast" role="status">
            {isSyncing ? 'Sincronizando con Supabase... ' : ''}
            {toast}
          </div>
        )}

        {/* Admin Section Tabs (3 Core Modules) */}
        <div className="admin-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            className={`admin-tab ${activeTab === 'products' ? 'admin-tab--active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={15} />
            <span>1. PRODUCTOS ({products.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'categories'}
            className={`admin-tab ${activeTab === 'categories' ? 'admin-tab--active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            <Tags size={15} />
            <span>2. CATEGORÍAS ({categories.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'announcement'}
            className={`admin-tab ${activeTab === 'announcement' ? 'admin-tab--active' : ''}`}
            onClick={() => setActiveTab('announcement')}
          >
            <Megaphone size={15} />
            <span>3. CINTA DE NOTIFICACIONES</span>
          </button>
        </div>

        {/* =================================================================
            TAB 1: PRODUCTS CRUD
            ================================================================= */}
        {activeTab === 'products' && (
          <section className="admin-section">
            <div className="admin-toolbar">
              <div className="admin-search-wrap">
                <Search size={15} className="admin-search-icon" />
                <input
                  type="text"
                  className="modal-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Buscar producto por nombre o colección..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="admin-cat-filters">
                <button
                  type="button"
                  className={`customizer-chip ${
                    filterCategory === 'all' ? 'admin-chip--active' : ''
                  }`}
                  onClick={() => setFilterCategory('all')}
                >
                  TODOS ({products.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    className={`customizer-chip ${
                      filterCategory === cat.slug ? 'admin-chip--active' : ''
                    }`}
                    onClick={() => setFilterCategory(cat.slug)}
                  >
                    {cat.label} ({products.filter((p) => p.collection === cat.slug).length})
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="pdp-atc-btn"
                style={{ width: 'auto', padding: '0 22px', marginTop: 0, height: 42 }}
                onClick={openCreateProduct}
              >
                <Plus size={15} />
                <span>NUEVO PRODUCTO</span>
              </button>
            </div>

            <div className="admin-product-list">
              {filteredProducts.map((product) => {
                const thumb = product.swatches[0]?.image || '/products/capsule-tee.jpg';
                const catLabel =
                  categories.find((c) => c.slug === product.collection)?.label ||
                  product.collection.toUpperCase();

                return (
                  <div key={product.id} className="admin-product-row">
                    <div className="admin-product-row__thumb">
                      <img src={thumb} alt={product.title} />
                    </div>

                    <div className="admin-product-row__main">
                      <div className="admin-product-row__title-line">
                        <span className="admin-product-row__title">{product.title}</span>
                        <span className="admin-badge">{catLabel}</span>
                        {product.soldOut && (
                          <span className="admin-badge admin-badge--danger">SOLD OUT</span>
                        )}
                      </div>
                      <div className="admin-product-row__meta">
                        <strong>{formatPrice(product.priceCop, currency)}</strong>
                        <span>·</span>
                        <span>{product.swatches.length} color(es)</span>
                        <span>·</span>
                        <span>
                          {getSwatchPhotos(product.swatches[0]).length}/{MAX_PHOTOS_PER_VARIANT}{' '}
                          fotos
                        </span>
                        <span>·</span>
                        <span>
                          Tallas:{' '}
                          {product.sizes
                            .filter((s) => s.available)
                            .map((s) => s.label)
                            .join(', ') || 'Sin stock'}
                        </span>
                      </div>
                    </div>

                    <div className="admin-product-row__actions">
                      <button
                        type="button"
                        className="customizer-outline-btn"
                        onClick={() => openEditProduct(product)}
                      >
                        <Pencil size={12} />
                        <span>EDITAR</span>
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn"
                        title={product.soldOut ? 'Marcar disponible' : 'Marcar SOLD OUT'}
                        onClick={() => handleToggleSoldOut(product)}
                      >
                        {product.soldOut ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn"
                        title="Duplicar producto"
                        onClick={() => handleDuplicateProduct(product)}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn customizer-mini-btn--danger"
                        title="Eliminar producto"
                        onClick={() => {
                          onDeleteProduct(product.id);
                          showToast(`Producto eliminado: ${product.title}`);
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}

              {filteredProducts.length === 0 && (
                <div className="customizer-empty-editor">
                  No se encontraron productos en esta vista.
                </div>
              )}
            </div>
          </section>
        )}

        {/* =================================================================
            TAB 2: CATEGORY TABS MANAGEMENT
            ================================================================= */}
        {activeTab === 'categories' && (
          <section className="admin-section">
            <div className="admin-card">
              <h2 className="admin-card__title">AGREGAR NUEVA PESTAÑA DE CATEGORÍA</h2>
              <p className="admin-card__sub">
                Las pestañas visibles aparecen automáticamente en la barra de navegación superior
                (junto a PERSONALIZAR) y generan su propia ruta <code>/collections/slug</code>. La
                primera categoría visible de la lista es la <strong>página de inicio</strong> (usa
                ↑ / ↓ para cambiarla).
              </p>

              <form onSubmit={handleAddCategory} className="admin-inline-form">
                <input
                  type="text"
                  className="modal-input"
                  placeholder="Ej: OUTERWEAR, DROP 05, ACCESORIOS..."
                  value={newCategoryLabel}
                  onChange={(e) => setNewCategoryLabel(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="pdp-atc-btn"
                  style={{ width: 'auto', padding: '0 24px', marginTop: 0, height: 44 }}
                >
                  <Plus size={15} />
                  <span>AGREGAR PESTAÑA</span>
                </button>
              </form>
              {newCategoryLabel.trim() && (
                <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.55)', marginTop: 8 }}>
                  Ruta generada: <code>/collections/{slugify(newCategoryLabel)}</code>
                </div>
              )}
            </div>

            <div className="admin-cat-list">
              {categories.map((cat, idx) => {
                const count = products.filter((p) => p.collection === cat.slug).length;
                const firstVisibleSlug =
                  categories.find((c) => c.visible)?.slug || categories[0]?.slug;
                const isHome = cat.slug === firstVisibleSlug;
                return (
                  <div key={cat.slug} className="admin-cat-row">
                    <div className="admin-cat-row__left">
                      <input
                        type="text"
                        className="admin-cat-input"
                        value={cat.label}
                        onChange={(e) => handleRenameCategory(cat.slug, e.target.value)}
                        aria-label={`Nombre de categoría ${cat.slug}`}
                      />
                      <span className="admin-cat-slug">/collections/{cat.slug}</span>
                      {isHome && (
                        <span
                          className="admin-badge"
                          style={{ backgroundColor: '#d02e2e', color: '#ffffff' }}
                        >
                          INICIO
                        </span>
                      )}
                      <span className="admin-badge">{count} productos</span>
                      {!cat.visible && (
                        <span className="admin-badge admin-badge--muted">OCULTA</span>
                      )}
                    </div>

                    <div className="admin-cat-row__actions">
                      <button
                        type="button"
                        className="customizer-chip"
                        onClick={() => onPreviewCollection(cat.slug)}
                      >
                        Ver pestaña
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn"
                        disabled={idx === 0}
                        onClick={() => handleMoveCategory(idx, -1)}
                        title="Mover izquierda / arriba"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn"
                        disabled={idx === categories.length - 1}
                        onClick={() => handleMoveCategory(idx, 1)}
                        title="Mover derecha / abajo"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn"
                        onClick={() => handleToggleCategoryVisibility(cat.slug)}
                        title={cat.visible ? 'Ocultar del menú' : 'Mostrar en el menú'}
                      >
                        {cat.visible ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                      <button
                        type="button"
                        className="customizer-mini-btn customizer-mini-btn--danger"
                        disabled={categories.length <= 1}
                        onClick={() => {
                          onDeleteCategory(cat.slug);
                          showToast(`Categoría "${cat.label}" eliminada`);
                        }}
                        title="Eliminar categoría"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* =================================================================
            TAB 3: TOP ANNOUNCEMENT MARQUEE EDITOR
            ================================================================= */}
        {activeTab === 'announcement' && (
          <section className="admin-section">
            <div className="admin-card">
              <div className="admin-card__head">
                <div>
                  <h2 className="admin-card__title">VISTA PREVIA EN VIVO</h2>
                  <p className="admin-card__sub">
                    Así se ve ahora mismo la cinta fija en la parte superior de toda la tienda.
                  </p>
                </div>

                <label className="admin-toggle">
                  <input
                    type="checkbox"
                    checked={announcementConfig.enabled}
                    onChange={(e) =>
                      onUpdateAnnouncement({
                        ...announcementConfig,
                        enabled: e.target.checked,
                      })
                    }
                  />
                  <span>{announcementConfig.enabled ? 'CINTA ACTIVA' : 'CINTA OCULTA'}</span>
                </label>
              </div>

              <div
                style={{
                  border: '1px solid #000000',
                  marginTop: 14,
                  overflow: 'hidden',
                  backgroundColor: '#ffffff',
                }}
              >
                {announcementConfig.enabled && announcementConfig.messages.length > 0 ? (
                  <AnnouncementBar config={announcementConfig} />
                ) : (
                  <div
                    style={{
                      padding: '10px 14px',
                      fontSize: 12,
                      color: 'rgba(0,0,0,0.55)',
                      textAlign: 'center',
                    }}
                  >
                    Cinta desactivada o sin mensajes.
                  </div>
                )}
              </div>

              {/* Speed Selector */}
              <div style={{ marginTop: 18 }}>
                <span className="pdp-label">VELOCIDAD DE DESPLAZAMIENTO</span>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {[
                    { label: 'Lenta (38s)', val: 38 },
                    { label: 'Normal (26s)', val: 26 },
                    { label: 'Rápida (16s)', val: 16 },
                  ].map((sp) => (
                    <button
                      key={sp.val}
                      type="button"
                      className={`customizer-chip ${
                        announcementConfig.speedSeconds === sp.val ? 'admin-chip--active' : ''
                      }`}
                      onClick={() =>
                        onUpdateAnnouncement({
                          ...announcementConfig,
                          speedSeconds: sp.val,
                        })
                      }
                    >
                      {sp.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-card">
              <h2 className="admin-card__title">MENSAJES DE LA CINTA SUPERIOR</h2>
              <p className="admin-card__sub">
                Edita cualquier texto directamente; los cambios se aplican al instante.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
                {announcementConfig.messages.map((msg, idx) => (
                  <div key={idx} className="admin-marquee-row">
                    <input
                      type="text"
                      className="modal-input"
                      value={msg}
                      onChange={(e) => handleEditAnnouncement(idx, e.target.value)}
                      aria-label={`Mensaje ${idx + 1}`}
                    />
                    <button
                      type="button"
                      className="customizer-mini-btn"
                      disabled={idx === 0}
                      onClick={() => handleMoveAnnouncement(idx, -1)}
                      title="Subir"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      type="button"
                      className="customizer-mini-btn"
                      disabled={idx === announcementConfig.messages.length - 1}
                      onClick={() => handleMoveAnnouncement(idx, 1)}
                      title="Bajar"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      type="button"
                      className="customizer-mini-btn customizer-mini-btn--danger"
                      onClick={() => handleDeleteAnnouncement(idx)}
                      title="Eliminar mensaje"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddAnnouncement} className="admin-inline-form" style={{ marginTop: 14 }}>
                <input
                  type="text"
                  className="modal-input"
                  placeholder="Nuevo mensaje (ej: NUEVO DROP COLOMBIA · ENVÍO GRATIS DESDE COP 350K)"
                  value={newAnnouncementText}
                  onChange={(e) => setNewAnnouncementText(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="pdp-atc-btn"
                  style={{ width: 'auto', padding: '0 22px', marginTop: 0, height: 44 }}
                >
                  <Plus size={15} />
                  <span>AGREGAR MENSAJE</span>
                </button>
              </form>
            </div>
          </section>
        )}
      </div>

      {/* ===================================================================
          SLIDE-OVER PRODUCT CREATE / EDIT DRAWER
          =================================================================== */}
      {editingProduct && (
        <div
          className="drawer-backdrop"
          onClick={() => setEditingProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={isCreatingProduct ? 'Nuevo producto' : 'Editar producto'}
        >
          <form
            className="drawer-panel drawer-panel--wide"
            style={{ maxWidth: 580 }}
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleSaveEditorForm}
          >
            <div className="drawer-header">
              <span className="drawer-title" style={{ fontSize: 22 }}>
                {isCreatingProduct ? 'NUEVO PRODUCTO' : 'EDITAR PRODUCTO'}
              </span>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setEditingProduct(null)}
                aria-label="Cerrar editor"
              >
                <X size={20} />
              </button>
            </div>

            <div className="drawer-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="pdp-field">
                <label className="pdp-label" htmlFor="ed-title">
                  TÍTULO DEL PRODUCTO
                </label>
                <input
                  id="ed-title"
                  type="text"
                  required
                  className="modal-input"
                  placeholder="EJ: KROMA BOXY HEAVY HOODIE"
                  value={editingProduct.title}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, title: e.target.value })
                  }
                />
              </div>

              <div className="admin-form-2col">
                <div className="pdp-field">
                  <label className="pdp-label" htmlFor="ed-cat">
                    PESTAÑA / CATEGORÍA
                  </label>
                  <select
                    id="ed-cat"
                    className="modal-input"
                    value={editingProduct.collection}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, collection: e.target.value })
                    }
                  >
                    {categories.map((cat) => (
                      <option key={cat.slug} value={cat.slug}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="pdp-field">
                  <label className="pdp-label" htmlFor="ed-price">
                    PRECIO (PESOS COP) —{' '}
                    <strong>{formatPrice(editingProduct.priceCop, currency)}</strong>
                  </label>
                  <input
                    id="ed-price"
                    type="number"
                    min={1000}
                    step={1000}
                    required
                    className="modal-input"
                    value={editingProduct.priceCop}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        priceCop: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>

              <div className="admin-form-2col">
                <div className="pdp-field">
                  <label className="pdp-label" htmlFor="ed-type">
                    TIPO DE PRENDA
                  </label>
                  <select
                    id="ed-type"
                    className="modal-input"
                    value={editingProduct.category}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        category: e.target.value as Product['category'],
                      })
                    }
                  >
                    <option value="tops">Tops / Camisetas</option>
                    <option value="outerwear">Outerwear / Hoodies / Chaquetas</option>
                    <option value="bottoms">Pantalones / Shorts</option>
                    <option value="accessories">Accesorios</option>
                  </select>
                </div>

                <div className="pdp-field" style={{ justifyContent: 'flex-end' }}>
                  <label className="admin-toggle" style={{ height: 44 }}>
                    <input
                      type="checkbox"
                      checked={Boolean(editingProduct.soldOut)}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, soldOut: e.target.checked })
                      }
                    />
                    <span>MARCAR COMO SOLD OUT</span>
                  </label>
                </div>
              </div>

              {/* Sizes */}
              <div className="pdp-field">
                <div className="pdp-field__header">
                  <span className="pdp-label">TALLAS</span>
                  <span style={{ fontSize: 11, color: 'rgba(0,0,0,0.55)' }}>
                    1 clic: disponible · 2 clics: tachada · 3 clics: quitar
                  </span>
                </div>
                <div className="pdp-sizes">
                  {ALL_SIZE_LABELS.map((lbl) => {
                    const entry = editingProduct.sizes.find((s) => s.label === lbl);
                    return (
                      <button
                        key={lbl}
                        type="button"
                        className={`pdp-size-pill ${
                          entry?.available
                            ? 'pdp-size-pill--selected'
                            : entry
                              ? 'pdp-size-pill--disabled'
                              : ''
                        }`}
                        style={{
                          opacity: entry ? 1 : 0.45,
                          borderStyle: entry ? 'solid' : 'dashed',
                        }}
                        onClick={() => toggleEditorSize(lbl)}
                      >
                        {lbl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Swatches & Up to 3 Photos per Variant */}
              <div className="pdp-field">
                <div className="pdp-field__header">
                  <span className="pdp-label">
                    COLORES Y FOTOS ({editingProduct.swatches.length} variante
                    {editingProduct.swatches.length === 1 ? '' : 's'} · máx. {MAX_PHOTOS_PER_VARIANT}{' '}
                    fotos c/u)
                  </span>
                  <button type="button" className="customizer-chip" onClick={addSwatch}>
                    + Agregar color
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {editingProduct.swatches.map((sw, idx) => {
                    const photos = getSwatchPhotos(sw);
                    const canAddMorePhotos = photos.length < MAX_PHOTOS_PER_VARIANT;

                    return (
                      <div key={sw.id} className="admin-swatch-editor">
                        {/* Swatch Header: Color Name & Primary/Secondary Hex */}
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                          <input
                            type="text"
                            className="modal-input"
                            style={{ height: 34, flex: 1 }}
                            placeholder="Nombre color (ej: Negro / Rojo)"
                            value={sw.name}
                            onChange={(e) => updateSwatch(idx, { name: e.target.value })}
                          />
                          <input
                            type="color"
                            title="Color principal"
                            value={sw.primaryHex}
                            onChange={(e) =>
                              updateSwatch(idx, { primaryHex: e.target.value })
                            }
                            style={{ width: 34, height: 34, border: 'none', cursor: 'pointer' }}
                          />
                          <input
                            type="color"
                            title="Color secundario (opcional)"
                            value={sw.secondaryHex || sw.primaryHex}
                            onChange={(e) =>
                              updateSwatch(idx, { secondaryHex: e.target.value })
                            }
                            style={{ width: 34, height: 34, border: 'none', cursor: 'pointer' }}
                          />
                          {editingProduct.swatches.length > 1 && (
                            <button
                              type="button"
                              className="customizer-mini-btn customizer-mini-btn--danger"
                              onClick={() => removeSwatch(idx)}
                              title="Eliminar variante"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>

                        {/* Photos Subheader (X / 3) */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: 8,
                          }}
                        >
                          <span className="pdp-label" style={{ fontSize: 10, color: 'rgba(0,0,0,0.65)' }}>
                            FOTOS ({photos.length} / {MAX_PHOTOS_PER_VARIANT})
                          </span>
                          <button
                            type="button"
                            className="customizer-chip"
                            disabled={!canAddMorePhotos}
                            style={{
                              opacity: canAddMorePhotos ? 1 : 0.4,
                              cursor: canAddMorePhotos ? 'pointer' : 'not-allowed',
                            }}
                            onClick={() => addPhotoToSwatch(idx)}
                          >
                            + Agregar foto ({photos.length}/{MAX_PHOTOS_PER_VARIANT})
                          </button>
                        </div>

                        {/* Photo Slots (up to 3) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {photos.map((photoUrl, photoIdx) => (
                            <div key={`${sw.id}-photo-${photoIdx}`} className="admin-photo-slot">
                              <div className="admin-swatch-editor__thumb">
                                <img src={photoUrl} alt={`${sw.name} foto ${photoIdx + 1}`} />
                              </div>

                              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 6,
                                  }}
                                >
                                  <span className="admin-photo-slot__label">
                                    {PHOTO_SLOT_LABELS[photoIdx] || `Foto ${photoIdx + 1}`}
                                  </span>
                                  <div style={{ display: 'inline-flex', gap: 4 }}>
                                    <button
                                      type="button"
                                      className="customizer-mini-btn"
                                      disabled={photoIdx === 0}
                                      onClick={() => movePhotoAt(idx, photoIdx, -1)}
                                      title="Mover arriba (hacer principal)"
                                    >
                                      <ArrowUp size={12} />
                                    </button>
                                    <button
                                      type="button"
                                      className="customizer-mini-btn"
                                      disabled={photoIdx === photos.length - 1}
                                      onClick={() => movePhotoAt(idx, photoIdx, 1)}
                                      title="Mover abajo"
                                    >
                                      <ArrowDown size={12} />
                                    </button>
                                    {photos.length > 1 && (
                                      <button
                                        type="button"
                                        className="customizer-mini-btn customizer-mini-btn--danger"
                                        onClick={() => removePhotoAt(idx, photoIdx)}
                                        title="Eliminar foto"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    )}
                                  </div>
                                </div>

                                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                  <select
                                    className="modal-input"
                                    style={{ height: 30, fontSize: 11.5, flex: 1 }}
                                    value={
                                      STUDIO_IMAGE_PRESETS.some((p) => p.path === photoUrl)
                                        ? photoUrl
                                        : ''
                                    }
                                    onChange={(e) => {
                                      if (e.target.value) {
                                        updatePhotoAt(idx, photoIdx, e.target.value);
                                      }
                                    }}
                                  >
                                    <option value="">Elegir foto de estudio...</option>
                                    {STUDIO_IMAGE_PRESETS.map((preset) => (
                                      <option key={preset.path} value={preset.path}>
                                        {preset.label}
                                      </option>
                                    ))}
                                  </select>

                                  <label
                                    className="customizer-chip"
                                    style={{
                                      cursor: uploadingSlot === `${idx}-${photoIdx}` ? 'wait' : 'pointer',
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: 4,
                                      opacity: uploadingSlot === `${idx}-${photoIdx}` ? 0.6 : 1,
                                    }}
                                  >
                                    <ImagePlus size={12} />
                                    <span>
                                      {uploadingSlot === `${idx}-${photoIdx}`
                                        ? 'Subiendo...'
                                        : 'Subir'}
                                    </span>
                                    <input
                                      type="file"
                                      accept="image/*"
                                      disabled={uploadingSlot === `${idx}-${photoIdx}`}
                                      style={{ display: 'none' }}
                                      onChange={(e) =>
                                        handleSwatchPhotoUpload(idx, photoIdx, e)
                                      }
                                    />
                                  </label>
                                </div>

                                <input
                                  type="text"
                                  className="modal-input"
                                  style={{ height: 30, fontSize: 11.5 }}
                                  placeholder="URL de foto (/products/... o https://...)"
                                  value={
                                    photoUrl.startsWith('data:')
                                      ? '(Imagen subida desde tu equipo)'
                                      : photoUrl
                                  }
                                  onChange={(e) =>
                                    updatePhotoAt(idx, photoIdx, e.target.value)
                                  }
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pdp-field">
                <label className="pdp-label" htmlFor="ed-desc">
                  DESCRIPCIÓN
                </label>
                <textarea
                  id="ed-desc"
                  rows={3}
                  className="customizer-textarea"
                  value={editingProduct.description}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, description: e.target.value })
                  }
                />
              </div>

              <div className="pdp-field">
                <label className="pdp-label" htmlFor="ed-details">
                  ESPECIFICACIONES (UNA POR LÍNEA)
                </label>
                <textarea
                  id="ed-details"
                  rows={3}
                  className="customizer-textarea"
                  value={detailsText}
                  onChange={(e) => setDetailsText(e.target.value)}
                />
              </div>
            </div>

            <div className="drawer-footer">
              <button type="submit" className="pdp-atc-btn" style={{ marginTop: 0 }}>
                {isCreatingProduct ? 'CREAR PRODUCTO' : 'GUARDAR CAMBIOS'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
};
