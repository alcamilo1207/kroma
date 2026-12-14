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

/**
 * Heavyweight boxy streetwear T-shirt anatomical SVG path (520x620 viewBox).
 * Renders distinct front vs back neckline geometry plus realistic fabric shading.
 */
export const ShirtBaseSvg: React.FC<{
  side: ShirtSide;
  color: ShirtColorOption;
}> = ({ side, color }) => {
  const isFront = side === 'front';
  const uid = `shirt-${side}-${color.id}`;

  return (
    <svg
      viewBox="0 0 520 620"
      className="customizer-shirt-svg"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        {/* Main horizontal studio lighting across chest & sides */}
        <linearGradient id={`${uid}-body`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={color.shadeHex} />
          <stop offset="22%" stopColor={color.hex} />
          <stop offset="50%" stopColor={color.hex} />
          <stop offset="78%" stopColor={color.hex} />
          <stop offset="100%" stopColor={color.shadeHex} />
        </linearGradient>

        {/* Overhead studio softbox falloff */}
        <radialGradient id={`${uid}-softbox`} cx="50%" cy="28%" r="58%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={color.highlightOpacity} />
          <stop offset="65%" stopColor="#ffffff" stopOpacity={0} />
          <stop offset="100%" stopColor="#000000" stopOpacity={color.isLight ? 0.16 : 0.42} />
        </radialGradient>

        {/* Subtle vertical drape shadows along armpit folds */}
        <linearGradient id={`${uid}-fold-l`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#000000" stopOpacity={color.isLight ? 0.2 : 0.45} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${uid}-fold-r`} x1="100%" y1="0%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#000000" stopOpacity={color.isLight ? 0.2 : 0.45} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>

        {/* Collar interior cavity shadow */}
        <linearGradient id={`${uid}-collar-in`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.68" />
          <stop offset="100%" stopColor={color.shadeHex} stopOpacity="0.92" />
        </linearGradient>

        {/* Subtle edge rim light so even black tee reads crisply on #000000 */}
        <linearGradient id={`${uid}-rim`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={color.isLight ? 0.35 : 0.22} />
          <stop offset="50%" stopColor="#ffffff" stopOpacity={color.isLight ? 0.15 : 0.08} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity={color.isLight ? 0.18 : 0.12} />
        </linearGradient>
      </defs>

      {/* Inner back neck wall visible on front view */}
      {isFront && (
        <path
          d="M196 58 Q260 44 324 58 L314 114 Q260 132 206 114 Z"
          fill={`url(#${uid}-collar-in)`}
        />
      )}

      {/* Main boxy heavyweight streetwear tee silhouette */}
      <path
        d={
          isFront
            ? 'M198 58 Q260 118 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
            : 'M198 58 Q260 76 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
        }
        fill={`url(#${uid}-body)`}
        stroke={`url(#${uid}-rim)`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* Overhead studio softbox lighting overlay */}
      <path
        d={
          isFront
            ? 'M198 58 Q260 118 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
            : 'M198 58 Q260 76 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
        }
        fill={`url(#${uid}-softbox)`}
      />

      {/* Subtle side torso drape shading */}
      <path
        d="M144 216 L178 212 L170 572 L144 574 Z"
        fill={`url(#${uid}-fold-l)`}
      />
      <path
        d="M376 216 L342 212 L350 572 L376 574 Z"
        fill={`url(#${uid}-fold-r)`}
      />

      {/* Dropped shoulder seam & armhole crease shadows */}
      <path
        d="M122 84 Q138 152 144 218"
        fill="none"
        stroke="#000000"
        strokeOpacity={color.isLight ? 0.16 : 0.42}
        strokeWidth="2.5"
      />
      <path
        d="M398 84 Q382 152 376 218"
        fill="none"
        stroke="#000000"
        strokeOpacity={color.isLight ? 0.16 : 0.42}
        strokeWidth="2.5"
      />

      {/* Sleeve cuff hems (twin-needle stitch hint) */}
      <path
        d="M46 186 L118 247"
        fill="none"
        stroke="#000000"
        strokeOpacity={color.isLight ? 0.14 : 0.35}
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      <path
        d="M474 186 L402 247"
        fill="none"
        stroke="#000000"
        strokeOpacity={color.isLight ? 0.14 : 0.35}
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />

      {/* Bottom hem twin-needle stitch */}
      <path
        d="M146 558 Q260 568 374 558"
        fill="none"
        stroke="#000000"
        strokeOpacity={color.isLight ? 0.15 : 0.38}
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />

      {/* Heavyweight 1.25" mock-ribbed collar band */}
      {isFront ? (
        <>
          <path
            d="M192 56 Q260 128 328 56 L320 69 Q260 144 200 69 Z"
            fill={color.hex}
            stroke="#000000"
            strokeOpacity={color.isLight ? 0.2 : 0.48}
            strokeWidth="1.5"
          />
          {/* Subtle collar inner woven brand tag */}
          <rect
            x="246"
            y="62"
            width="28"
            height="14"
            rx="1"
            fill="#0d0d10"
            opacity="0.72"
          />
          <text
            x="260"
            y="72"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="6"
            fontFamily="'Quantico', sans-serif"
            fontWeight="700"
            letterSpacing="1"
            opacity="0.75"
          >
            KRM
          </text>
        </>
      ) : (
        <>
          <path
            d="M192 56 Q260 80 328 56 L322 71 Q260 95 198 71 Z"
            fill={color.hex}
            stroke="#000000"
            strokeOpacity={color.isLight ? 0.2 : 0.48}
            strokeWidth="1.5"
          />
          {/* Subtle back shoulder topstitch line */}
          <path
            d="M198 74 Q260 98 322 74"
            fill="none"
            stroke="#000000"
            strokeOpacity={color.isLight ? 0.14 : 0.35}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
        </>
      )}
    </svg>
  );
};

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
      // Gentle magnetic snap to center axis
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
    <div
      className={`customizer-stage ${readOnly ? 'customizer-stage--readonly' : ''}`}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onClick={() => {
        if (!readOnly && onSelectLayer) onSelectLayer(null);
      }}
    >
      <ShirtBaseSvg side={side} color={shirtColor} />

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
                  {/* Delete Quick Button */}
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

                  {/* Rotate Handle (Top Center) */}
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

                  {/* Scale Handle (Bottom Right) */}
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
    </div>
  );
};

/**
 * Renders a crisp composited PNG data URL of the customized T-shirt (for Cart thumbnails & PNG export).
 */
export async function renderShirtToPng(
  side: ShirtSide,
  shirtColor: ShirtColorOption,
  layers: DesignLayer[]
): Promise<string> {
  const width = 520;
  const height = 620;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Pure black studio background matching KROMA catalog thumbnails
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, width, height);

  const isFront = side === 'front';
  const shirtSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 620" width="520" height="620">
      <defs>
        <linearGradient id="b" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="${shirtColor.shadeHex}" />
          <stop offset="25%" stop-color="${shirtColor.hex}" />
          <stop offset="75%" stop-color="${shirtColor.hex}" />
          <stop offset="100%" stop-color="${shirtColor.shadeHex}" />
        </linearGradient>
        <radialGradient id="s" cx="50%" cy="28%" r="58%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="${shirtColor.highlightOpacity}" />
          <stop offset="65%" stop-color="#ffffff" stop-opacity="0" />
          <stop offset="100%" stop-color="#000000" stop-opacity="${shirtColor.isLight ? 0.16 : 0.42}" />
        </radialGradient>
      </defs>
      ${
        isFront
          ? `<path d="M196 58 Q260 44 324 58 L314 114 Q260 132 206 114 Z" fill="${shirtColor.shadeHex}" />`
          : ''
      }
      <path d="${
        isFront
          ? 'M198 58 Q260 118 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
          : 'M198 58 Q260 76 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
      }" fill="url(#b)" stroke="rgba(255,255,255,0.16)" stroke-width="1.5" />
      <path d="${
        isFront
          ? 'M198 58 Q260 118 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
          : 'M198 58 Q260 76 322 58 L398 84 L484 198 L412 260 L376 218 L376 574 Q260 584 144 574 L144 218 L108 260 L36 198 L122 84 Z'
      }" fill="url(#s)" />
      <path d="${
        isFront
          ? 'M192 56 Q260 128 328 56 L320 69 Q260 144 200 69 Z'
          : 'M192 56 Q260 80 328 56 L322 71 Q260 95 198 71 Z'
      }" fill="${shirtColor.hex}" stroke="rgba(0,0,0,0.4)" stroke-width="1.5" />
    </svg>
  `;

  const loadImg = (src: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  try {
    const baseImg = await loadImg(svgToDataUrl(shirtSvg));
    ctx.drawImage(baseImg, 0, 0, width, height);
  } catch {
    // fallback already painted black
  }

  // Print area coordinates matching CSS `.customizer-print-zone`
  // left: 30%, width: 40%, top: 24%, height: 55%
  const pzX = width * 0.3;
  const pzY = height * 0.24;
  const pzW = width * 0.4;
  const pzH = height * 0.55;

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
          ctx.drawImage(img, -64, -64, 128, 128);
        } catch {
          // ignore
        }
      }
    } else if (layer.type === 'upload' && layer.imageDataUrl) {
      try {
        const img = await loadImg(layer.imageDataUrl);
        const maxSide = 128;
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
      ctx.font = `${fontSpec.fontStyle} ${fontSpec.fontWeight} 28px ${fontSpec.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const lines = rendered.split('\n');
      const lineHeight = 32;
      const startY = -((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, idx) => {
        ctx.fillText(line, 0, startY + idx * lineHeight);
      });
    }

    ctx.restore();
  }

  ctx.restore();
  return canvas.toDataURL('image/png');
}
