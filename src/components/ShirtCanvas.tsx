import React, { useRef, useState } from 'react';
import { RotateCw, X } from 'lucide-react';
import {
  DesignLayer,
  FONT_STYLES,
  PRESET_DESIGNS,
  ShirtColorOption,
  ShirtSide,
  svgToDataUrl,
} from '../data/customizer';

interface ShirtCanvasProps {
  side: ShirtSide;
  shirtColor: ShirtColorOption;
  layers: DesignLayer[];
  selectedLayerId: string | null;
  showPrintGuide: boolean;
  readOnly?: boolean;
  onSelectLayer?: (id: string | null) => void;
  onUpdateLayer?: (id: string, patch: Partial<DesignLayer>) => void;
  onDeleteLayer?: (id: string) => void;
}

type DragState =
  | {
      mode: 'move';
      layerId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
    }
  | {
      mode: 'scale';
      layerId: string;
      centerClientX: number;
      centerClientY: number;
      startDist: number;
      origScale: number;
    }
  | {
      mode: 'rotate';
      layerId: string;
      centerClientX: number;
      centerClientY: number;
      startAngle: number;
      origRotation: number;
    };

function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

export function getShirtImagePath(side: ShirtSide, colorId: string): string {
  return `/customizer/tee-${side}-${colorId}.jpg`;
}

export function getShirtFoldsPath(side: ShirtSide): string {
  return `/customizer/tee-${side}-folds.png`;
}

export const ShirtCanvas: React.FC<ShirtCanvasProps> = ({
  side,
  shirtColor,
  layers,
  selectedLayerId,
  showPrintGuide,
  readOnly = false,
  onSelectLayer,
  onUpdateLayer,
  onDeleteLayer,
}) => {
  const printAreaRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState || !onUpdateLayer || !printAreaRef.current) return;
    const rect = printAreaRef.current.getBoundingClientRect();

    if (dragState.mode === 'move') {
      const dxPct = ((e.clientX - dragState.startClientX) / rect.width) * 100;
      const dyPct = ((e.clientY - dragState.startClientY) / rect.height) * 100;
      let nextX = clamp(Math.round(dragState.origX + dxPct), -48, 48);
      let nextY = clamp(Math.round(dragState.origY + dyPct), -48, 48);
      if (Math.abs(nextX) <= 2) nextX = 0;
      if (Math.abs(nextY) <= 2) nextY = 0;
      onUpdateLayer(dragState.layerId, { x: nextX, y: nextY });
    } else if (dragState.mode === 'scale') {
      const dist = Math.hypot(
        e.clientX - dragState.centerClientX,
        e.clientY - dragState.centerClientY
      );
      const ratio = dist / Math.max(16, dragState.startDist);
      const nextScale = clamp(Number((dragState.origScale * ratio).toFixed(2)), 0.25, 2.2);
      onUpdateLayer(dragState.layerId, { scale: nextScale });
    } else if (dragState.mode === 'rotate') {
      const currentAngle =
        (Math.atan2(
          e.clientY - dragState.centerClientY,
          e.clientX - dragState.centerClientX
        ) *
          180) /
        Math.PI;
      let nextRot = Math.round(dragState.origRotation + (currentAngle - dragState.startAngle));
      while (nextRot > 180) nextRot -= 360;
      while (nextRot < -180) nextRot += 360;
      if (Math.abs(nextRot) <= 3) nextRot = 0;
      onUpdateLayer(dragState.layerId, { rotation: nextRot });
    }
  };

  const handlePointerUp = () => {
    if (dragState) setDragState(null);
  };

  const selectedLayer = layers.find((l) => l.id === selectedLayerId);

  return (
    <div className="customizer-stage-shell">
      <div
        className={`customizer-stage ${readOnly ? 'customizer-stage--readonly' : ''}`}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={() => {
          if (!readOnly && onSelectLayer) onSelectLayer(null);
        }}
      >
      {/* Photorealistic studio-lit ghost-mannequin heavyweight T-shirt */}
      <img
        src={getShirtImagePath(side, shirtColor.id)}
        alt={`Camiseta KROMA ${side === 'front' ? 'Frente' : 'Atrás'} ${shirtColor.name}`}
        draggable={false}
        className="customizer-shirt-photo"
      />

      {/* Printable Chest / Back Canvas Zone */}
      <div
        ref={printAreaRef}
        className={`customizer-print-zone ${
          showPrintGuide && !readOnly ? 'customizer-print-zone--guide' : ''
        }`}
      >
        {/* Center alignment snap guides shown while dragging near 0 */}
        {!readOnly && dragState?.mode === 'move' && selectedLayer?.x === 0 && (
          <div className="customizer-snap-v" />
        )}
        {!readOnly && dragState?.mode === 'move' && selectedLayer?.y === 0 && (
          <div className="customizer-snap-h" />
        )}

        {layers.map((layer) => {
          const isSelected = !readOnly && layer.id === selectedLayerId;
          const fontSpec =
            FONT_STYLES.find((f) => f.id === layer.fontStyleId) || FONT_STYLES[0];
          const preset =
            layer.type === 'preset'
              ? PRESET_DESIGNS.find((p) => p.id === layer.presetId)
              : undefined;

          return (
            <div
              key={layer.id}
              className={`customizer-layer ${isSelected ? 'customizer-layer--selected' : ''}`}
              style={{
                left: `${50 + layer.x}%`,
                top: `${50 + layer.y}%`,
                transform: `translate(-50%, -50%) rotate(${layer.rotation}deg) scale(${layer.scale})`,
                opacity: layer.opacity,
              }}
              onClick={(e) => {
                if (readOnly) return;
                e.stopPropagation();
                onSelectLayer?.(layer.id);
              }}
              onPointerDown={(e) => {
                if (readOnly) return;
                e.stopPropagation();
                onSelectLayer?.(layer.id);
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                setDragState({
                  mode: 'move',
                  layerId: layer.id,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origX: layer.x,
                  origY: layer.y,
                });
              }}
            >
              {layer.type === 'preset' && preset && (
                <img
                  src={svgToDataUrl(preset.buildSvg(layer.color))}
                  alt={preset.name}
                  draggable={false}
                  className="customizer-layer__img"
                />
              )}

              {layer.type === 'upload' && layer.imageDataUrl && (
                <img
                  src={layer.imageDataUrl}
                  alt={layer.name}
                  draggable={false}
                  className="customizer-layer__img"
                />
              )}

              {layer.type === 'text' && (
                <div
                  className="customizer-layer__text"
                  style={{
                    color: layer.color,
                    fontFamily: fontSpec.fontFamily,
                    fontWeight: fontSpec.fontWeight,
                    fontStyle: fontSpec.fontStyle,
                    letterSpacing: fontSpec.letterSpacing,
                    textTransform: fontSpec.textTransform,
                  }}
                >
                  {layer.text || 'KROMA'}
                </div>
              )}

              {/* Direct Manipulation Handles (Selected Only) */}
              {isSelected && (
                <>
                  <button
                    type="button"
                    className="customizer-handle customizer-handle--delete"
                    title="Eliminar capa"
                    aria-label="Eliminar capa"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteLayer?.(layer.id);
                    }}
                  >
                    <X size={11} strokeWidth={2.5} />
                  </button>

                  <button
                    type="button"
                    className="customizer-handle customizer-handle--rotate"
                    title="Arrastra para rotar"
                    aria-label="Rotar capa"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const parent = e.currentTarget.parentElement;
                      if (!parent) return;
                      const box = parent.getBoundingClientRect();
                      const cx = box.left + box.width / 2;
                      const cy = box.top + box.height / 2;
                      const startAngle =
                        (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
                      setDragState({
                        mode: 'rotate',
                        layerId: layer.id,
                        centerClientX: cx,
                        centerClientY: cy,
                        startAngle,
                        origRotation: layer.rotation,
                      });
                    }}
                  >
                    <RotateCw size={10} strokeWidth={2.5} />
                  </button>

                  <button
                    type="button"
                    className="customizer-handle customizer-handle--scale"
                    title="Arrastra para escalar"
                    aria-label="Escalar capa"
                    onClick={(e) => e.stopPropagation()}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      const parent = e.currentTarget.parentElement;
                      if (!parent) return;
                      const box = parent.getBoundingClientRect();
                      const cx = box.left + box.width / 2;
                      const cy = box.top + box.height / 2;
                      const startDist = Math.hypot(e.clientX - cx, e.clientY - cy);
                      setDragState({
                        mode: 'scale',
                        layerId: layer.id,
                        centerClientX: cx,
                        centerClientY: cy,
                        startDist,
                        origScale: layer.scale,
                      });
                    }}
                  />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Realistic cotton crease & shadow multiply pass over printed graphics */}
      <img
        src={getShirtFoldsPath(side)}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="customizer-folds-overlay"
      />
      </div>
    </div>
  );
};

/**
 * Renders a photorealistic composited PNG of the customized T-shirt (for Cart thumbnails & PNG export).
 */
export async function renderShirtToPng(
  side: ShirtSide,
  shirtColor: ShirtColorOption,
  layers: DesignLayer[]
): Promise<string> {
  const width = 840;
  const height = 1000;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const loadImg = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  // 1. Draw photorealistic shirt base
  try {
    const baseImg = await loadImg(getShirtImagePath(side, shirtColor.id));
    ctx.drawImage(baseImg, 0, 0, width, height);
  } catch {
    // fallback already black
  }

  // 2. Draw all custom layers inside the anatomical print zone (left:29%, top:24%, width:42%, height:56%)
  const pzX = width * 0.29;
  const pzY = height * 0.24;
  const pzW = width * 0.42;
  const pzH = height * 0.56;

  ctx.save();
  ctx.beginPath();
  ctx.rect(pzX, pzY, pzW, pzH);
  ctx.clip();

  for (const layer of layers) {
    const cx = pzX + ((50 + layer.x) / 100) * pzW;
    const cy = pzY + ((50 + layer.y) / 100) * pzH;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    ctx.scale(layer.scale, layer.scale);
    ctx.globalAlpha = layer.opacity;

    if (layer.type === 'preset' && layer.presetId) {
      const preset = PRESET_DESIGNS.find((p) => p.id === layer.presetId);
      if (preset) {
        try {
          const img = await loadImg(svgToDataUrl(preset.buildSvg(layer.color)));
          ctx.drawImage(img, -96, -96, 192, 192);
        } catch {
          // ignore
        }
      }
    } else if (layer.type === 'upload' && layer.imageDataUrl) {
      try {
        const img = await loadImg(layer.imageDataUrl);
        const maxSide = 192;
        const ratio = Math.min(maxSide / img.width, maxSide / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } catch {
        // ignore
      }
    } else if (layer.type === 'text') {
      const fontSpec =
        FONT_STYLES.find((f) => f.id === layer.fontStyleId) || FONT_STYLES[0];
      const rawText = layer.text || 'KROMA';
      const rendered =
        fontSpec.textTransform === 'uppercase' ? rawText.toUpperCase() : rawText;
      ctx.fillStyle = layer.color;
      ctx.font = `${fontSpec.fontStyle} ${fontSpec.fontWeight} 42px ${fontSpec.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = rendered.split('\n');
      const lineHeight = 48;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, 0, startY + idx * lineHeight);
      });
    }

    ctx.restore();
  }

  // 3. Apply subtle real cotton fold multiply shading over printed artwork
  try {
    const foldsImg = await loadImg(getShirtFoldsPath(side));
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.55;
    ctx.drawImage(foldsImg, 0, 0, width, height);
  } catch {
    // ignore
  }

  ctx.restore();
  return canvas.toDataURL('image/png');
}
