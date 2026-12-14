export type ShirtSide = 'front' | 'back';

export type FontStyleId = 'sport-italic' | 'cyber-tech' | 'gothic-archive';

export interface ShirtColorOption {
  id: string;
  name: string;
  hex: string;
  shadeHex: string;
  highlightOpacity: number;
  isLight: boolean;
}

export interface GramajeOption {
  id: string;
  gsm: number;
  name: string;
  subtitle: string;
  priceCop: number;
}

export interface FontStyleOption {
  id: FontStyleId;
  label: string;
  previewLabel: string;
  fontFamily: string;
  fontWeight: number;
  fontStyle: 'normal' | 'italic';
  letterSpacing: string;
  textTransform: 'uppercase' | 'none';
}

export interface PresetDesign {
  id: string;
  name: string;
  category: 'emblem' | 'graphic' | 'racing';
  defaultColor: string;
  accentColor: string;
  /** Generates a crisp standalone SVG string (viewBox 0 0 240 240) for both DOM & Canvas export */
  buildSvg: (primaryColor: string) => string;
}

export interface DesignLayer {
  id: string;
  side: ShirtSide;
  type: 'preset' | 'upload' | 'text';
  name: string;
  /** Position in print-area percentage (-50 to +50, 0 = center) */
  x: number;
  y: number;
  /** Scale multiplier (0.25 to 2.2) */
  scale: number;
  /** Rotation in degrees (-180 to 180) */
  rotation: number;
  /** Print opacity / vintage wash feel (0.5 to 1.0) */
  opacity: number;
  /** For type === 'preset' */
  presetId?: string;
  /** For type === 'upload' */
  imageDataUrl?: string;
  /** For type === 'text' */
  text?: string;
  fontStyleId?: FontStyleId;
  /** Color used for text layers or tintable preset graphics */
  color: string;
}

export const MAX_LAYERS_PER_SIDE = 3;

export const CUSTOM_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'] as const;

export const SHIRT_COLORS: ShirtColorOption[] = [
  {
    id: 'obsidian-black',
    name: 'Negro Obsidiana',
    hex: '#141417',
    shadeHex: '#070709',
    highlightOpacity: 0.14,
    isLight: false,
  },
  {
    id: 'washed-charcoal',
    name: 'Carbón Lavado',
    hex: '#2d2e34',
    shadeHex: '#18191d',
    highlightOpacity: 0.18,
    isLight: false,
  },
  {
    id: 'bone-white',
    name: 'Hueso / Off-White',
    hex: '#ebe7de',
    shadeHex: '#c8c2b6',
    highlightOpacity: 0.35,
    isLight: true,
  },
  {
    id: 'signal-crimson',
    name: 'Rojo Carmesí',
    hex: '#9e1924',
    shadeHex: '#5c0c13',
    highlightOpacity: 0.18,
    isLight: false,
  },
  {
    id: 'cobalt-navy',
    name: 'Azul Cobalto',
    hex: '#162d66',
    shadeHex: '#0b183a',
    highlightOpacity: 0.18,
    isLight: false,
  },
  {
    id: 'archive-sand',
    name: 'Arena / Stone',
    hex: '#b9ac96',
    shadeHex: '#8d806b',
    highlightOpacity: 0.24,
    isLight: true,
  },
  {
    id: 'pine-shadow',
    name: 'Verde Militar',
    hex: '#1d3326',
    shadeHex: '#0e1b13',
    highlightOpacity: 0.16,
    isLight: false,
  },
];

export const GRAMAJE_OPTIONS: GramajeOption[] = [
  {
    id: '220gsm',
    gsm: 220,
    name: '220 GSM',
    subtitle: 'Classic Heavy · Algodón peinado',
    priceCop: 150000,
  },
  {
    id: '280gsm',
    gsm: 280,
    name: '280 GSM',
    subtitle: 'Boxy Streetwear · Cuello grueso 1.25"',
    priceCop: 185000,
  },
  {
    id: '340gsm',
    gsm: 340,
    name: '340 GSM',
    subtitle: 'Ultra Heavy Archive · Caída estructurada',
    priceCop: 220000,
  },
];

export const FONT_STYLES: FontStyleOption[] = [
  {
    id: 'sport-italic',
    label: 'Sport Italic',
    previewLabel: 'KROMA',
    fontFamily: "'Instrument Sans', Helvetica, Arial, sans-serif",
    fontWeight: 700,
    fontStyle: 'italic',
    letterSpacing: '0.04em',
    textTransform: 'uppercase',
  },
  {
    id: 'cyber-tech',
    label: 'Cyber Tech',
    previewLabel: 'KROMA',
    fontFamily: "'Quantico', Helvetica, Arial, sans-serif",
    fontWeight: 700,
    fontStyle: 'normal',
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
  },
  {
    id: 'gothic-archive',
    label: 'Gothic Archive',
    previewLabel: 'Kroma',
    fontFamily: "'UnifrakturMaguntia', Georgia, serif",
    fontWeight: 400,
    fontStyle: 'normal',
    letterSpacing: '0.03em',
    textTransform: 'none',
  },
];

export const TEXT_AND_INK_COLORS = [
  { name: 'Blanco Puro', hex: '#ffffff' },
  { name: 'Negro Tinta', hex: '#0d0d10' },
  { name: 'Carmesí', hex: '#e02434' },
  { name: 'Cromo Plata', hex: '#c8cfd8' },
  { name: 'Ácido Volt', hex: '#d8ff1c' },
  { name: 'Azul Eléctrico', hex: '#2979ff' },
  { name: 'Ultravioleta', hex: '#8b5cf6' },
  { name: 'Naranja Señal', hex: '#ff5c00' },
];

export const PRESET_DESIGNS: PresetDesign[] = [
  {
    id: 'kroma-prism-star',
    name: 'KROMA Prism Star',
    category: 'emblem',
    defaultColor: '#e02434',
    accentColor: '#ffffff',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <g fill="none" stroke="${c}" stroke-width="6" stroke-linejoin="miter">
          <polygon points="120,18 148,74 210,66 168,120 210,174 148,166 120,222 92,166 30,174 72,120 30,66 92,74" />
          <polygon points="120,48 139,88 182,84 152,120 182,156 139,152 120,192 101,152 58,156 88,120 58,84 101,88" stroke-width="3.5" opacity="0.85"/>
        </g>
        <path d="M98 78 H114 V114 L144 78 H164 L130 118 L166 162 H145 L114 125 V162 H98 Z" fill="${c}" />
      </svg>
    `,
  },
  {
    id: 'kroma-circle-seal',
    name: 'KROMA Circle Seal',
    category: 'emblem',
    defaultColor: '#ffffff',
    accentColor: '#e02434',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="102" fill="none" stroke="${c}" stroke-width="11" />
        <path d="M66 50 L72 67 L89 73 L72 79 L66 96 L60 79 L43 73 L60 67 Z" fill="${c}" />
        <path d="M88 54 H112 V110 L156 56 C170 54 184 50 196 58 C180 66 168 76 156 90 L136 114 L198 178 C182 184 166 186 150 178 L116 136 L112 142 V188 H88 Z" fill="${c}" />
        <path d="M156 98 C176 94 192 88 206 96 C192 104 178 110 162 112 Z" fill="${c}" />
        <path d="M168 124 C186 120 200 118 210 126 C196 132 182 136 166 136 Z" fill="${c}" />
      </svg>
    `,
  },
  {
    id: 'kroma-09-racing',
    name: 'KROMA 09 Racing',
    category: 'racing',
    defaultColor: '#ffffff',
    accentColor: '#e02434',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <path d="M22 66 L224 44 L214 68 L14 90 Z" fill="#e02434" opacity="0.92"/>
        <text x="120" y="75" text-anchor="middle" fill="${c}" font-family="'Instrument Sans', Arial, sans-serif" font-weight="700" font-style="italic" font-size="30" letter-spacing="6">KROMA</text>
        <text x="120" y="176" text-anchor="middle" fill="${c}" stroke="${c}" stroke-width="2" font-family="'Instrument Sans', Arial, sans-serif" font-weight="700" font-style="italic" font-size="108" letter-spacing="-4">09</text>
        <text x="120" y="206" text-anchor="middle" fill="${c}" font-family="'Quantico', Arial, sans-serif" font-weight="700" font-size="14" letter-spacing="8">SPORTS DIVISION</text>
      </svg>
    `,
  },
  {
    id: 'cyber-tribal-wings',
    name: 'Cyber Tribal Blade',
    category: 'graphic',
    defaultColor: '#c8cfd8',
    accentColor: '#e02434',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <path d="M120 42 L134 94 L228 62 L166 116 L216 144 L144 138 L120 208 L96 138 L24 144 L74 116 L12 62 L106 94 Z" fill="${c}"/>
        <path d="M120 74 L128 108 L178 96 L142 122 L162 136 L130 130 L120 174 L110 130 L78 136 L98 122 L62 96 L112 108 Z" fill="#0d0d10" opacity="0.55"/>
        <polygon points="120,96 132,120 120,144 108,120" fill="#e02434"/>
      </svg>
    `,
  },
  {
    id: 'archive-barcode',
    name: 'Archive Spec Tag',
    category: 'graphic',
    defaultColor: '#ffffff',
    accentColor: '#d8ff1c',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <rect x="20" y="42" width="200" height="156" fill="none" stroke="${c}" stroke-width="4"/>
        <text x="34" y="72" fill="${c}" font-family="'Quantico', monospace" font-weight="700" font-size="15" letter-spacing="2">KROMA // SPEC 04</text>
        <line x1="20" y1="84" x2="220" y2="84" stroke="${c}" stroke-width="2"/>
        <g fill="${c}">
          <rect x="34" y="98" width="6" height="58"/>
          <rect x="44" y="98" width="3" height="58"/>
          <rect x="52" y="98" width="9" height="58"/>
          <rect x="66" y="98" width="4" height="58"/>
          <rect x="76" y="98" width="11" height="58"/>
          <rect x="92" y="98" width="3" height="58"/>
          <rect x="100" y="98" width="7" height="58"/>
          <rect x="112" y="98" width="4" height="58"/>
          <rect x="122" y="98" width="10" height="58"/>
          <rect x="138" y="98" width="3" height="58"/>
          <rect x="146" y="98" width="8" height="58"/>
          <rect x="160" y="98" width="5" height="58"/>
          <rect x="170" y="98" width="12" height="58"/>
          <rect x="188" y="98" width="4" height="58"/>
          <rect x="197" y="98" width="9" height="58"/>
        </g>
        <text x="120" y="182" text-anchor="middle" fill="${c}" font-family="'Quantico', monospace" font-weight="700" font-size="12" letter-spacing="4">BOG · MED · COL</text>
      </svg>
    `,
  },
  {
    id: 'flame-crosshair',
    name: 'Target Star',
    category: 'emblem',
    defaultColor: '#d8ff1c',
    accentColor: '#ffffff',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <circle cx="120" cy="120" r="76" fill="none" stroke="${c}" stroke-width="5"/>
        <circle cx="120" cy="120" r="48" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="10 8"/>
        <line x1="120" y1="16" x2="120" y2="224" stroke="${c}" stroke-width="3.5"/>
        <line x1="16" y1="120" x2="224" y2="120" stroke="${c}" stroke-width="3.5"/>
        <path d="M120 68 L134 106 L172 120 L134 134 L120 172 L106 134 L68 120 L106 106 Z" fill="${c}"/>
      </svg>
    `,
  },
  {
    id: 'kroma-kinetic-arc',
    name: 'Kinetic Arc Logo',
    category: 'racing',
    defaultColor: '#e02434',
    accentColor: '#ffffff',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <path d="M14 148 C58 96 124 68 226 62 C164 84 108 112 52 162 Z" fill="${c}"/>
        <path d="M28 96 L216 74 C166 90 116 104 48 122 Z" fill="#ffffff" opacity="0.9"/>
        <text x="122" y="136" text-anchor="middle" fill="${c}" stroke="#ffffff" stroke-width="2" font-family="'Instrument Sans', Arial, sans-serif" font-weight="700" font-style="italic" font-size="44" letter-spacing="4">KROMA</text>
        <text x="122" y="168" text-anchor="middle" fill="#ffffff" font-family="'Quantico', Arial, sans-serif" font-weight="700" font-size="13" letter-spacing="7">ATHLETIC LAB</text>
      </svg>
    `,
  },
  {
    id: 'gothic-crest',
    name: 'Studio Gothic Crest',
    category: 'graphic',
    defaultColor: '#ffffff',
    accentColor: '#e02434',
    buildSvg: (c) => `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240">
        <path d="M120 22 L198 54 V126 C198 176 160 206 120 222 C80 206 42 176 42 126 V54 Z" fill="none" stroke="${c}" stroke-width="6"/>
        <path d="M120 38 L184 64 V124 C184 166 152 190 120 204 C88 190 56 166 56 124 V64 Z" fill="none" stroke="${c}" stroke-width="2" opacity="0.6"/>
        <text x="120" y="146" text-anchor="middle" fill="${c}" font-family="'UnifrakturMaguntia', Georgia, serif" font-size="88">K</text>
        <text x="120" y="182" text-anchor="middle" fill="${c}" font-family="'Quantico', Arial, sans-serif" font-weight="700" font-size="11" letter-spacing="5">EST. 2026</text>
      </svg>
    `,
  },
];

export function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString.trim())}`;
}
