import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  Eye,
  Grid,
  ImagePlus,
  Layers,
  RotateCcw,
  Ruler,
  Sliders,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { CurrencyOption, formatPrice } from '../data/brand';
import {
  CUSTOM_SIZES,
  DesignLayer,
  FONT_STYLES,
  FontStyleId,
  GRAMAJE_OPTIONS,
  MAX_LAYERS_PER_SIDE,
  PRESET_DESIGNS,
  SHIRT_COLORS,
  ShirtSide,
  svgToDataUrl,
  TEXT_AND_INK_COLORS,
} from '../data/customizer';
import { renderShirtToPng, ShirtCanvas } from './ShirtCanvas';

export interface CustomShirtCartPayload {
  title: string;
  colorName: string;
  size: string;
  priceCop: number;
  image: string;
  customSummary: string;
}

interface ShirtCustomizerProps {
  currency: CurrencyOption;
  onOpenSizeGuide: () => void;
  onAddCustomToCart: (payload: CustomShirtCartPayload) => void;
}

type InspectorTab = 'garment' | 'designs' | 'edit';

const EXTRA_SIDE_PRINT_COP = 25000;

function makeLayerId(): string {
  return `lyr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const ShirtCustomizer: React.FC<ShirtCustomizerProps> = ({
  currency,
  onOpenSizeGuide,
  onAddCustomToCart,
}) => {
  const [activeSide, setActiveSide] = useState<ShirtSide>('front');
  const [activeTab, setActiveTab] = useState<InspectorTab>('garment');
  const [shirtColorId, setShirtColorId] = useState<string>(SHIRT_COLORS[0].id);
  const [gramajeId, setGramajeId] = useState<string>(GRAMAJE_OPTIONS[1].id);
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [showPrintGuide, setShowPrintGuide] = useState<boolean>(true);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [limitNotice, setLimitNotice] = useState<string | null>(null);

  // Start with one tasteful KROMA emblem on the front so the canvas feels alive immediately
  const [layers, setLayers] = useState<DesignLayer[]>([
    {
      id: 'initial-kroma-star',
      side: 'front',
      type: 'preset',
      name: 'KROMA Prism Star',
      presetId: 'kroma-prism-star',
      color: '#e02434',
      x: 0,
      y: -14,
      scale: 0.9,
      rotation: 0,
      opacity: 1,
    },
  ]);

  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(
    'initial-kroma-star'
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  const shirtColor = useMemo(
    () => SHIRT_COLORS.find((c) => c.id === shirtColorId) || SHIRT_COLORS[0],
    [shirtColorId]
  );

  const gramaje = useMemo(
    () => GRAMAJE_OPTIONS.find((g) => g.id === gramajeId) || GRAMAJE_OPTIONS[1],
    [gramajeId]
  );

  const frontLayers = useMemo(() => layers.filter((l) => l.side === 'front'), [layers]);
  const backLayers = useMemo(() => layers.filter((l) => l.side === 'back'), [layers]);
  const currentSideLayers = activeSide === 'front' ? frontLayers : backLayers;
  const isSideFull = currentSideLayers.length >= MAX_LAYERS_PER_SIDE;

  const selectedLayer = useMemo(
    () => layers.find((l) => l.id === selectedLayerId && l.side === activeSide) || null,
    [layers, selectedLayerId, activeSide]
  );

  const bothSidesPrinted = frontLayers.length > 0 && backLayers.length > 0;
  const totalPriceCop = gramaje.priceCop + (bothSidesPrinted ? EXTRA_SIDE_PRINT_COP : 0);

  const triggerLimitWarning = () => {
    const sideLabel = activeSide === 'front' ? 'frente' : 'atrás';
    setLimitNotice(
      `Máximo ${MAX_LAYERS_PER_SIDE} capas permitidas en el lado ${sideLabel}. Elimina una capa para agregar otra.`
    );
    window.setTimeout(() => setLimitNotice(null), 3500);
  };

  const handleSwitchSide = (nextSide: ShirtSide) => {
    setActiveSide(nextSide);
    const targetLayers = nextSide === 'front' ? frontLayers : backLayers;
    setSelectedLayerId(targetLayers[targetLayers.length - 1]?.id || null);
    setLimitNotice(null);
  };

  const addLayer = (layer: Omit<DesignLayer, 'id' | 'side'>) => {
    if (isSideFull) {
      triggerLimitWarning();
      return;
    }
    const newLayer: DesignLayer = {
      ...layer,
      id: makeLayerId(),
      side: activeSide,
    };
    setLayers((prev) => [...prev, newLayer]);
    setSelectedLayerId(newLayer.id);
    setActiveTab('edit');
    setLimitNotice(null);
  };

  const handleAddPreset = (presetId: string) => {
    const preset = PRESET_DESIGNS.find((p) => p.id === presetId);
    if (!preset) return;
    const defaultInk =
      shirtColor.isLight && preset.defaultColor === '#ffffff'
        ? '#0d0d10'
        : preset.defaultColor;
    addLayer({
      type: 'preset',
      name: preset.name,
      presetId: preset.id,
      color: defaultInk,
      x: 0,
      y: currentSideLayers.length === 0 ? -10 : 8,
      scale: 0.9,
      rotation: 0,
      opacity: 1,
    });
  };

  const handleAddText = () => {
    addLayer({
      type: 'text',
      name: 'Texto personalizado',
      text: 'KROMA',
      fontStyleId: 'sport-italic',
      color: shirtColor.isLight ? '#0d0d10' : '#ffffff',
      x: 0,
      y: currentSideLayers.length === 0 ? -12 : 16,
      scale: 1,
      rotation: 0,
      opacity: 1,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (isSideFull) {
      triggerLimitWarning();
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 24) || 'Imagen';
      addLayer({
        type: 'upload',
        name: cleanName,
        imageDataUrl: reader.result,
        color: '#ffffff',
        x: 0,
        y: -4,
        scale: 0.95,
        rotation: 0,
        opacity: 1,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateLayer = (id: string, patch: Partial<DesignLayer>) => {
    setLayers((prev) =>
      prev.map((layer) => (layer.id === id ? { ...layer, ...patch } : layer))
    );
  };

  const handleDeleteLayer = (id: string) => {
    setLayers((prev) => prev.filter((l) => l.id !== id));
    if (selectedLayerId === id) {
      const remaining = currentSideLayers.filter((l) => l.id !== id);
      setSelectedLayerId(remaining[remaining.length - 1]?.id || null);
    }
    setLimitNotice(null);
  };

  const handleDuplicateLayer = (layer: DesignLayer) => {
    if (isSideFull) {
      triggerLimitWarning();
      return;
    }
    const copy: DesignLayer = {
      ...layer,
      id: makeLayerId(),
      name: `${layer.name} (copia)`,
      x: Math.min(44, layer.x + 6),
      y: Math.min(44, layer.y + 6),
    };
    setLayers((prev) => [...prev, copy]);
    setSelectedLayerId(copy.id);
  };

  const handleReorderLayer = (layerId: string, direction: 'up' | 'down') => {
    setLayers((prev) => {
      const sideIndices: number[] = [];
      prev.forEach((l, idx) => {
        if (l.side === activeSide) sideIndices.push(idx);
      });
      const posInSide = sideIndices.findIndex((i) => prev[i].id === layerId);
      if (posInSide === -1) return prev;
      const targetPos = direction === 'up' ? posInSide + 1 : posInSide - 1;
      if (targetPos < 0 || targetPos >= sideIndices.length) return prev;

      const next = [...prev];
      const a = sideIndices[posInSide];
      const b = sideIndices[targetPos];
      [next[a], next[b]] = [next[b], next[a]];
      return next;
    });
  };

  const handleSelectLayerFromCanvas = (id: string | null) => {
    setSelectedLayerId(id);
    if (id) setActiveTab('edit');
  };

  const handleAddToCart = async () => {
    setIsExporting(true);
    try {
      const previewSide: ShirtSide =
        frontLayers.length > 0 ? 'front' : backLayers.length > 0 ? 'back' : 'front';
      const previewLayers = previewSide === 'front' ? frontLayers : backLayers;
      const thumbDataUrl = await renderShirtToPng(previewSide, shirtColor, previewLayers);

      onAddCustomToCart({
        title: `CAMISETA PERSONALIZADA ${gramaje.name}`,
        colorName: `${shirtColor.name} · ${gramaje.name}`,
        size: selectedSize,
        priceCop: totalPriceCop,
        image: thumbDataUrl || '/products/capsule-tee.jpg',
        customSummary: `Frente: ${frontLayers.length}/3 · Atrás: ${backLayers.length}/3`,
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadPng = async (side: ShirtSide) => {
    const targetLayers = side === 'front' ? frontLayers : backLayers;
    const dataUrl = await renderShirtToPng(side, shirtColor, targetLayers);
    if (!dataUrl) return;
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `kroma-custom-${side}-${shirtColor.id}.png`;
    link.click();
  };

  return (
    <main className="pdp-main customizer-page">
      <div className="site-container">
        <div className="customizer-layout">
          {/* ===============================================================
              LEFT COLUMN: STUDIO CANVAS + SIDE TOGGLE + LAYER STACK
              =============================================================== */}
          <section className="customizer-canvas-col" aria-label="Lienzo de camiseta">
            <div className="customizer-toolbar">
              <div className="customizer-side-pills" role="tablist" aria-label="Lado de la camiseta">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSide === 'front'}
                  className={`customizer-side-pill ${
                    activeSide === 'front' ? 'customizer-side-pill--active' : ''
                  }`}
                  onClick={() => handleSwitchSide('front')}
                >
                  <span>FRENTE</span>
                  <span className="customizer-side-count">
                    {frontLayers.length}/{MAX_LAYERS_PER_SIDE}
                  </span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeSide === 'back'}
                  className={`customizer-side-pill ${
                    activeSide === 'back' ? 'customizer-side-pill--active' : ''
                  }`}
                  onClick={() => handleSwitchSide('back')}
                >
                  <span>ATRÁS</span>
                  <span className="customizer-side-count">
                    {backLayers.length}/{MAX_LAYERS_PER_SIDE}
                  </span>
                </button>
              </div>

              <div className="customizer-toolbar__actions">
                <button
                  type="button"
                  className={`customizer-tool-btn ${
                    showPrintGuide ? 'customizer-tool-btn--active' : ''
                  }`}
                  onClick={() => setShowPrintGuide((v) => !v)}
                  title="Mostrar u ocultar área de estampado"
                >
                  <Grid size={13} />
                  <span>GUÍA</span>
                </button>
                <button
                  type="button"
                  className="customizer-tool-btn"
                  onClick={() => setPreviewOpen(true)}
                  title="Ver frente y atrás"
                >
                  <Eye size={13} />
                  <span>VISTA PREVIA</span>
                </button>
              </div>
            </div>

            <ShirtCanvas
              side={activeSide}
              shirtColor={shirtColor}
              layers={currentSideLayers}
              selectedLayerId={selectedLayerId}
              showPrintGuide={showPrintGuide}
              onSelectLayer={handleSelectLayerFromCanvas}
              onUpdateLayer={handleUpdateLayer}
              onDeleteLayer={handleDeleteLayer}
            />

            {/* Layer Stack Bar for Active Side (max 3 per side) */}
            <div className="customizer-layers-panel">
              <div className="customizer-layers-panel__header">
                <span className="pdp-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Layers size={13} />
                  <span>
                    CAPAS ({activeSide === 'front' ? 'FRENTE' : 'ATRÁS'}) —{' '}
                    {currentSideLayers.length} / {MAX_LAYERS_PER_SIDE}
                  </span>
                </span>
                <span className="customizer-hint">
                  Arrastra en la camiseta para mover · Esquina para escalar
                </span>
              </div>

              {currentSideLayers.length === 0 ? (
                <div className="customizer-layers-empty">
                  Sin capas en el lado {activeSide === 'front' ? 'frente' : 'atrás'}. Agrega un
                  diseño precargado, sube una imagen o añade texto.
                </div>
              ) : (
                <div className="customizer-layers-list">
                  {[...currentSideLayers].reverse().map((layer, revIdx) => {
                    const actualIdx = currentSideLayers.length - 1 - revIdx;
                    const isSelected = layer.id === selectedLayerId;
                    const typeBadge =
                      layer.type === 'text'
                        ? 'TEXTO'
                        : layer.type === 'upload'
                          ? 'IMAGEN'
                          : 'DISEÑO';

                    return (
                      <div
                        key={layer.id}
                        className={`customizer-layer-row ${
                          isSelected ? 'customizer-layer-row--active' : ''
                        }`}
                        onClick={() => {
                          setSelectedLayerId(layer.id);
                          setActiveTab('edit');
                        }}
                      >
                        <div className="customizer-layer-row__left">
                          <span className="customizer-layer-badge">{typeBadge}</span>
                          <span className="customizer-layer-name">
                            {layer.type === 'text' ? `"${layer.text || 'KROMA'}"` : layer.name}
                          </span>
                        </div>
                        <div
                          className="customizer-layer-row__actions"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className="customizer-mini-btn"
                            disabled={actualIdx === currentSideLayers.length - 1}
                            onClick={() => handleReorderLayer(layer.id, 'up')}
                            title="Traer al frente"
                            aria-label="Traer capa al frente"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            className="customizer-mini-btn"
                            disabled={actualIdx === 0}
                            onClick={() => handleReorderLayer(layer.id, 'down')}
                            title="Enviar atrás"
                            aria-label="Enviar capa atrás"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            className="customizer-mini-btn"
                            disabled={isSideFull}
                            onClick={() => handleDuplicateLayer(layer)}
                            title="Duplicar capa"
                            aria-label="Duplicar capa"
                          >
                            <Copy size={13} />
                          </button>
                          <button
                            type="button"
                            className="customizer-mini-btn customizer-mini-btn--danger"
                            onClick={() => handleDeleteLayer(layer.id)}
                            title="Eliminar capa"
                            aria-label="Eliminar capa"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* ===============================================================
              RIGHT COLUMN: GARMENT SPECS, DESIGNS/UPLOAD/TEXT, LAYER EDITOR
              =============================================================== */}
          <section className="customizer-controls-col" aria-label="Controles de personalización">
            <div className="customizer-header">
              <span className="pdp-label" style={{ color: 'var(--color-accent)' }}>
                KROMA CUSTOM LAB
              </span>
              <h1 className="pdp-info__title" style={{ marginTop: 4 }}>
                PERSONALIZA TU CAMISETA
              </h1>
              <div className="customizer-price-row">
                <span className="pdp-info__price" style={{ marginTop: 0 }}>
                  {formatPrice(totalPriceCop, currency)}
                </span>
                <span className="customizer-price-breakdown">
                  {gramaje.name}
                  {bothSidesPrinted
                    ? ` + Doble cara (+${formatPrice(EXTRA_SIDE_PRINT_COP, currency)})`
                    : ' · Estampado 1 cara incluido'}
                </span>
              </div>
            </div>

            {limitNotice && (
              <div className="customizer-alert" role="alert">
                {limitNotice}
              </div>
            )}

            {/* Studio Control Tabs */}
            <div className="customizer-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'garment'}
                className={`customizer-tab ${
                  activeTab === 'garment' ? 'customizer-tab--active' : ''
                }`}
                onClick={() => setActiveTab('garment')}
              >
                1. PRENDA
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'designs'}
                className={`customizer-tab ${
                  activeTab === 'designs' ? 'customizer-tab--active' : ''
                }`}
                onClick={() => setActiveTab('designs')}
              >
                2. DISEÑOS &amp; TEXTO
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'edit'}
                className={`customizer-tab ${
                  activeTab === 'edit' ? 'customizer-tab--active' : ''
                }`}
                onClick={() => setActiveTab('edit')}
              >
                <Sliders size={12} />
                <span>3. EDITAR CAPA</span>
              </button>
            </div>

            {/* TAB 1: GARMENT (Color, Gramaje, Size) */}
            {activeTab === 'garment' && (
              <div className="customizer-panel">
                {/* Shirt Color */}
                <div className="pdp-field">
                  <div className="pdp-field__header">
                    <span className="pdp-label">COLOR DE CAMISETA</span>
                    <span style={{ fontSize: 12, color: 'rgba(0,0,0,0.6)' }}>
                      {shirtColor.name}
                    </span>
                  </div>
                  <div className="pdp-swatches">
                    {SHIRT_COLORS.map((color) => {
                      const active = color.id === shirtColor.id;
                      return (
                        <button
                          key={color.id}
                          type="button"
                          title={color.name}
                          aria-label={`Color ${color.name}`}
                          className={`pdp-swatch-btn ${
                            active ? 'pdp-swatch-btn--active' : ''
                          }`}
                          onClick={() => setShirtColorId(color.id)}
                        >
                          <span
                            className="pdp-swatch-fill"
                            style={{ backgroundColor: color.hex }}
                          >
                            {active && (
                              <Check
                                size={13}
                                strokeWidth={3}
                                color={color.isLight ? '#000000' : '#ffffff'}
                              />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Fabric Weight (Gramaje / GSM) */}
                <div className="pdp-field">
                  <span className="pdp-label">GRAMAJE DE TELA (GSM)</span>
                  <div className="customizer-gsm-grid">
                    {GRAMAJE_OPTIONS.map((opt) => {
                      const active = opt.id === gramaje.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          className={`customizer-gsm-card ${
                            active ? 'customizer-gsm-card--active' : ''
                          }`}
                          onClick={() => setGramajeId(opt.id)}
                        >
                          <div className="customizer-gsm-card__top">
                            <span className="customizer-gsm-card__title">{opt.name}</span>
                            <span className="customizer-gsm-card__price">
                              {formatPrice(opt.priceCop, currency)}
                            </span>
                          </div>
                          <span className="customizer-gsm-card__sub">{opt.subtitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Size Selector */}
                <div className="pdp-field">
                  <div className="pdp-field__header">
                    <span className="pdp-label">TALLA</span>
                    <button
                      type="button"
                      className="pdp-size-guide-btn"
                      onClick={onOpenSizeGuide}
                    >
                      <Ruler size={13} strokeWidth={1.8} />
                      <span>GUÍA DE TALLAS</span>
                    </button>
                  </div>
                  <div className="pdp-sizes">
                    {CUSTOM_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`pdp-size-pill ${
                          selectedSize === size ? 'pdp-size-pill--selected' : ''
                        }`}
                        onClick={() => setSelectedSize(size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ADD DESIGNS / UPLOAD IMAGE / ADD TEXT */}
            {activeTab === 'designs' && (
              <div className="customizer-panel">
                <div className="customizer-side-banner">
                  <span>
                    EDITANDO LADO:{' '}
                    <strong>{activeSide === 'front' ? 'FRENTE' : 'ATRÁS'}</strong>
                  </span>
                  <span>
                    {currentSideLayers.length} / {MAX_LAYERS_PER_SIDE} CAPAS
                  </span>
                </div>

                {/* Quick Actions: Upload Image & Add Text */}
                <div className="customizer-add-actions">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="customizer-action-card"
                    disabled={isSideFull}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <ImagePlus size={18} />
                    <div>
                      <div className="customizer-action-card__title">SUBIR IMAGEN</div>
                      <div className="customizer-action-card__sub">
                        PNG, JPG, WebP o SVG desde tu PC
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    className="customizer-action-card"
                    disabled={isSideFull}
                    onClick={handleAddText}
                  >
                    <Type size={18} />
                    <div>
                      <div className="customizer-action-card__title">AGREGAR TEXTO</div>
                      <div className="customizer-action-card__sub">
                        3 estilos de tipografía + color
                      </div>
                    </div>
                  </button>
                </div>

                {/* Preloaded KROMA Graphics Library */}
                <div className="pdp-field">
                  <div className="pdp-field__header">
                    <span className="pdp-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Sparkles size={12} />
                      <span>DISEÑOS PRECARGADOS KROMA</span>
                    </span>
                    <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.5)' }}>
                      Click para añadir
                    </span>
                  </div>

                  <div className="customizer-presets-grid">
                    {PRESET_DESIGNS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={isSideFull}
                        className="customizer-preset-card"
                        onClick={() => handleAddPreset(preset.id)}
                        title={`Agregar ${preset.name}`}
                      >
                        <div className="customizer-preset-card__thumb">
                          <img
                            src={svgToDataUrl(preset.buildSvg(preset.defaultColor))}
                            alt={preset.name}
                          />
                        </div>
                        <span className="customizer-preset-card__name">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: EDIT SELECTED LAYER */}
            {activeTab === 'edit' && (
              <div className="customizer-panel">
                {!selectedLayer ? (
                  <div className="customizer-empty-editor">
                    <p>
                      Selecciona una capa en la camiseta o en la lista de capas para ajustar su
                      tamaño, posición, rotación, tipografía o color.
                    </p>
                    <button
                      type="button"
                      className="customizer-outline-btn"
                      onClick={() => setActiveTab('designs')}
                    >
                      IR A DISEÑOS &amp; TEXTO
                    </button>
                  </div>
                ) : (
                  <>
                    {/* TEXT-SPECIFIC CONTROLS */}
                    {selectedLayer.type === 'text' && (
                      <>
                        <div className="pdp-field">
                          <label htmlFor="custom-text-input" className="pdp-label">
                            CONTENIDO DEL TEXTO
                          </label>
                          <textarea
                            id="custom-text-input"
                            rows={2}
                            maxLength={48}
                            className="customizer-textarea"
                            value={selectedLayer.text || ''}
                            placeholder="Escribe tu texto..."
                            onChange={(e) =>
                              handleUpdateLayer(selectedLayer.id, { text: e.target.value })
                            }
                          />
                        </div>

                        {/* 3 Typography Styles */}
                        <div className="pdp-field">
                          <span className="pdp-label">ESTILO DE TIPOGRAFÍA (3 OPCIONES)</span>
                          <div className="customizer-fonts-grid">
                            {FONT_STYLES.map((font) => {
                              const active =
                                (selectedLayer.fontStyleId || 'sport-italic') === font.id;
                              return (
                                <button
                                  key={font.id}
                                  type="button"
                                  className={`customizer-font-card ${
                                    active ? 'customizer-font-card--active' : ''
                                  }`}
                                  onClick={() =>
                                    handleUpdateLayer(selectedLayer.id, {
                                      fontStyleId: font.id as FontStyleId,
                                    })
                                  }
                                >
                                  <span
                                    className="customizer-font-card__sample"
                                    style={{
                                      fontFamily: font.fontFamily,
                                      fontWeight: font.fontWeight,
                                      fontStyle: font.fontStyle,
                                      letterSpacing: font.letterSpacing,
                                      textTransform: font.textTransform,
                                    }}
                                  >
                                    {font.previewLabel}
                                  </span>
                                  <span className="customizer-font-card__label">
                                    {font.label}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    )}

                    {/* COLOR PICKER (for Text & Preset Graphic layers) */}
                    {(selectedLayer.type === 'text' || selectedLayer.type === 'preset') && (
                      <div className="pdp-field">
                        <div className="pdp-field__header">
                          <span className="pdp-label">
                            {selectedLayer.type === 'text'
                              ? 'COLOR DE TEXTO'
                              : 'COLOR DEL DISEÑO'}
                          </span>
                          <span style={{ fontSize: 11.5, color: 'rgba(0,0,0,0.55)' }}>
                            {selectedLayer.color.toUpperCase()}
                          </span>
                        </div>
                        <div className="customizer-ink-row">
                          {TEXT_AND_INK_COLORS.map((ink) => {
                            const active =
                              selectedLayer.color.toLowerCase() === ink.hex.toLowerCase();
                            return (
                              <button
                                key={ink.hex}
                                type="button"
                                title={ink.name}
                                aria-label={ink.name}
                                className={`customizer-ink-dot ${
                                  active ? 'customizer-ink-dot--active' : ''
                                }`}
                                style={{ backgroundColor: ink.hex }}
                                onClick={() =>
                                  handleUpdateLayer(selectedLayer.id, { color: ink.hex })
                                }
                              />
                            );
                          })}
                          <label
                            className="customizer-color-picker"
                            title="Color personalizado"
                          >
                            <input
                              type="color"
                              value={selectedLayer.color}
                              onChange={(e) =>
                                handleUpdateLayer(selectedLayer.id, { color: e.target.value })
                              }
                            />
                            <span>+</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* TRANSFORM CONTROLS: SCALE, POSITION, ROTATION, OPACITY */}
                    <div className="customizer-sliders">
                      {/* Scale */}
                      <div className="customizer-slider-row">
                        <div className="pdp-field__header">
                          <label htmlFor="lyr-scale" className="pdp-label">
                            TAMAÑO
                          </label>
                          <span className="customizer-slider-val">
                            {Math.round(selectedLayer.scale * 100)}%
                          </span>
                        </div>
                        <input
                          id="lyr-scale"
                          type="range"
                          min={0.25}
                          max={2.2}
                          step={0.05}
                          value={selectedLayer.scale}
                          onChange={(e) =>
                            handleUpdateLayer(selectedLayer.id, {
                              scale: Number(e.target.value),
                            })
                          }
                        />
                      </div>

                      {/* Position X & Y */}
                      <div className="customizer-pos-grid">
                        <div className="customizer-slider-row">
                          <div className="pdp-field__header">
                            <label htmlFor="lyr-x" className="pdp-label">
                              POSICIÓN X
                            </label>
                            <span className="customizer-slider-val">{selectedLayer.x}%</span>
                          </div>
                          <input
                            id="lyr-x"
                            type="range"
                            min={-48}
                            max={48}
                            step={1}
                            value={selectedLayer.x}
                            onChange={(e) =>
                              handleUpdateLayer(selectedLayer.id, {
                                x: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div className="customizer-slider-row">
                          <div className="pdp-field__header">
                            <label htmlFor="lyr-y" className="pdp-label">
                              POSICIÓN Y
                            </label>
                            <span className="customizer-slider-val">{selectedLayer.y}%</span>
                          </div>
                          <input
                            id="lyr-y"
                            type="range"
                            min={-48}
                            max={48}
                            step={1}
                            value={selectedLayer.y}
                            onChange={(e) =>
                              handleUpdateLayer(selectedLayer.id, {
                                y: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                      </div>

                      {/* Quick Alignment Presets */}
                      <div className="customizer-align-bar">
                        <button
                          type="button"
                          className="customizer-chip"
                          onClick={() =>
                            handleUpdateLayer(selectedLayer.id, { x: 0, y: -12 })
                          }
                        >
                          Centro Pecho
                        </button>
                        <button
                          type="button"
                          className="customizer-chip"
                          onClick={() =>
                            handleUpdateLayer(selectedLayer.id, { x: 24, y: -26, scale: 0.45 })
                          }
                        >
                          Logo Pecho Izq.
                        </button>
                        <button
                          type="button"
                          className="customizer-chip"
                          onClick={() =>
                            handleUpdateLayer(selectedLayer.id, { x: 0, y: 0 })
                          }
                        >
                          Centrar Total
                        </button>
                      </div>

                      {/* Rotation */}
                      <div className="customizer-slider-row">
                        <div className="pdp-field__header">
                          <label htmlFor="lyr-rot" className="pdp-label">
                            ROTACIÓN
                          </label>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                            <span className="customizer-slider-val">
                              {selectedLayer.rotation}°
                            </span>
                            {selectedLayer.rotation !== 0 && (
                              <button
                                type="button"
                                className="customizer-reset-btn"
                                onClick={() =>
                                  handleUpdateLayer(selectedLayer.id, { rotation: 0 })
                                }
                                title="Restablecer rotación a 0°"
                              >
                                <RotateCcw size={11} />
                                <span>0°</span>
                              </button>
                            )}
                          </div>
                        </div>
                        <input
                          id="lyr-rot"
                          type="range"
                          min={-180}
                          max={180}
                          step={1}
                          value={selectedLayer.rotation}
                          onChange={(e) =>
                            handleUpdateLayer(selectedLayer.id, {
                              rotation: Number(e.target.value),
                            })
                          }
                        />
                      </div>

                      {/* Print Opacity / Vintage Wash */}
                      <div className="customizer-slider-row">
                        <div className="pdp-field__header">
                          <label htmlFor="lyr-op" className="pdp-label">
                            OPACIDAD / EFECTO LAVADO
                          </label>
                          <span className="customizer-slider-val">
                            {Math.round(selectedLayer.opacity * 100)}%
                          </span>
                        </div>
                        <input
                          id="lyr-op"
                          type="range"
                          min={0.5}
                          max={1}
                          step={0.05}
                          value={selectedLayer.opacity}
                          onChange={(e) =>
                            handleUpdateLayer(selectedLayer.id, {
                              opacity: Number(e.target.value),
                            })
                          }
                        />
                      </div>
                    </div>

                    <div className="customizer-editor-footer">
                      <button
                        type="button"
                        className="customizer-outline-btn"
                        disabled={isSideFull}
                        onClick={() => handleDuplicateLayer(selectedLayer)}
                      >
                        <Copy size={13} />
                        <span>DUPLICAR</span>
                      </button>
                      <button
                        type="button"
                        className="customizer-outline-btn customizer-outline-btn--danger"
                        onClick={() => handleDeleteLayer(selectedLayer.id)}
                      >
                        <Trash2 size={13} />
                        <span>ELIMINAR CAPA</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Persistent Purchase Summary + Add to Cart CTA */}
            <div className="customizer-cta-box">
              <div className="customizer-summary-line">
                Talla <strong>{selectedSize}</strong> · {shirtColor.name} · {gramaje.name} ·
                Frente {frontLayers.length}/3 · Atrás {backLayers.length}/3
              </div>
              <button
                type="button"
                className="pdp-atc-btn"
                disabled={isExporting}
                onClick={handleAddToCart}
              >
                <span>{isExporting ? 'GENERANDO VISTA...' : 'AÑADIR AL CARRITO'}</span>
                <span>•</span>
                <span>{formatPrice(totalPriceCop, currency)}</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Side-by-Side Front + Back Clean Preview Modal */}
      {previewOpen && (
        <div
          className="drawer-backdrop drawer-backdrop--center"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Vista previa frente y atrás"
        >
          <div
            className="modal-card"
            style={{ maxWidth: 880 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 18,
              }}
            >
              <div>
                <h2
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontStyle: 'italic',
                    fontSize: 22,
                    textTransform: 'uppercase',
                  }}
                >
                  VISTA PREVIA — {gramaje.name} · {shirtColor.name}
                </h2>
                <p style={{ fontSize: 12.5, color: 'rgba(0,0,0,0.58)', marginTop: 2 }}>
                  Talla {selectedSize} · Frente ({frontLayers.length}/3) · Atrás (
                  {backLayers.length}/3)
                </p>
              </div>
              <button
                type="button"
                className="drawer-close"
                onClick={() => setPreviewOpen(false)}
                aria-label="Cerrar vista previa"
              >
                <X size={20} />
              </button>
            </div>

            <div className="customizer-preview-grid">
              <div>
                <div className="customizer-preview-label">
                  <span>FRENTE ({frontLayers.length}/3)</span>
                  <button
                    type="button"
                    className="customizer-reset-btn"
                    onClick={() => handleDownloadPng('front')}
                  >
                    <Download size={12} />
                    <span>PNG</span>
                  </button>
                </div>
                <ShirtCanvas
                  side="front"
                  shirtColor={shirtColor}
                  layers={frontLayers}
                  selectedLayerId={null}
                  showPrintGuide={false}
                  readOnly
                />
              </div>
              <div>
                <div className="customizer-preview-label">
                  <span>ATRÁS ({backLayers.length}/3)</span>
                  <button
                    type="button"
                    className="customizer-reset-btn"
                    onClick={() => handleDownloadPng('back')}
                  >
                    <Download size={12} />
                    <span>PNG</span>
                  </button>
                </div>
                <ShirtCanvas
                  side="back"
                  shirtColor={shirtColor}
                  layers={backLayers}
                  selectedLayerId={null}
                  showPrintGuide={false}
                  readOnly
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
