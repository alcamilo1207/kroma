export type CollectionSlug = string;

export interface CategoryTab {
  slug: string;
  label: string;
  visible: boolean;
}

export const DEFAULT_CATEGORIES: CategoryTab[] = [
  { slug: 'capsule', label: 'CAPSULE', visible: true },
  { slug: 'studios', label: 'STUDIOS', visible: true },
  { slug: 'sports', label: 'SPORTS', visible: true },
];

export interface ColorSwatch {
  id: string;
  name: string;
  primaryHex: string;
  secondaryHex?: string; // Enables diagonal 135deg split swatch like Hellstar Sports
  image: string;
  hoverImage?: string;
  gallery?: string[];
  soldOut?: boolean;
}

export interface SizeOption {
  label: string;
  available: boolean;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  collection: CollectionSlug;
  priceCop: number;
  category: 'accessories' | 'tops' | 'outerwear' | 'bottoms';
  soldOut?: boolean;
  swatches: ColorSwatch[];
  sizes: SizeOption[];
  description: string;
  details: string[];
  shippingNote: string;
}

export const PRODUCTS: Product[] = [
  // =========================================================================
  // SPORTS COLLECTION (12 items — 3 full 4-column rows matching Hellstar Sports)
  // =========================================================================
  {
    id: 'krsp-wb-01',
    slug: 'kroma-tall-athletic-wristband',
    title: 'KROMA TALL ATHLETIC WRISTBAND',
    collection: 'sports',
    priceCop: 55000,
    category: 'accessories',
    swatches: [
      {
        id: 'navy-red',
        name: 'Navy / Crimson',
        primaryHex: '#10255a',
        secondaryHex: '#d02e2e',
        image: '/products/wristband-tall.jpg',
        hoverImage: '/products/wristband-short.jpg',
      },
      {
        id: 'navy-gold',
        name: 'Navy / Volt',
        primaryHex: '#10255a',
        secondaryHex: '#d8e600',
        image: '/products/wristband-tall.jpg',
        hoverImage: '/products/wristband-short.jpg',
      },
      {
        id: 'charcoal-red',
        name: 'Charcoal / Crimson',
        primaryHex: '#2f3136',
        secondaryHex: '#d02e2e',
        image: '/products/wristband-short.jpg',
        hoverImage: '/products/wristband-tall.jpg',
      },
      {
        id: 'white-orange',
        name: 'White / Signal',
        primaryHex: '#f5f5f5',
        secondaryHex: '#ff6a00',
        image: '/products/wristband-tall.jpg',
        hoverImage: '/products/wristband-short.jpg',
      },
    ],
    sizes: [{ label: 'OS', available: true }],
    description:
      'KROMA Sports heavyweight 5-inch cotton-terry compression wristband featuring high-density embroidered KROMA kinetic star mark.',
    details: [
      '82% Combed Cotton / 14% Nylon / 4% Elastane terry knit',
      'High-density satin stitch KROMA emblem',
      'Moisture-wicking ribbed interior construction',
      'One size fits all (5" tall profile)',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-wb-02',
    slug: 'kroma-short-athletic-wristband',
    title: 'KROMA SHORT ATHLETIC WRISTBAND',
    collection: 'sports',
    priceCop: 45000,
    category: 'accessories',
    swatches: [
      {
        id: 'black-chrome',
        name: 'Obsidian / Chrome',
        primaryHex: '#141416',
        secondaryHex: '#cfd4dc',
        image: '/products/wristband-short.jpg',
        hoverImage: '/products/wristband-tall.jpg',
      },
      {
        id: 'navy-red',
        name: 'Navy / Crimson',
        primaryHex: '#10255a',
        secondaryHex: '#d02e2e',
        image: '/products/wristband-tall.jpg',
        hoverImage: '/products/wristband-short.jpg',
      },
      {
        id: 'crimson-white',
        name: 'Crimson / Silver',
        primaryHex: '#c81e2b',
        secondaryHex: '#e2e5ea',
        image: '/products/wristband-short.jpg',
        hoverImage: '/products/wristband-tall.jpg',
      },
    ],
    sizes: [{ label: 'OS', available: true }],
    description:
      'KROMA Sports low-profile 3-inch athletic wristband engineered for court and training sessions, finished with metallic-thread KROMA embroidery.',
    details: [
      '82% Combed Cotton / 14% Nylon / 4% Elastane',
      'Metallic silver KROMA kinetic star embroidery',
      'Double-layered stretch recovery cuff',
      'One size fits all (3" profile)',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-bn-03',
    slug: 'kroma-tech-skullcap-beanie',
    title: 'KROMA TECH SKULLCAP BEANIE',
    collection: 'sports',
    priceCop: 120000,
    category: 'accessories',
    swatches: [
      {
        id: 'black-silver',
        name: 'Black / Reflective',
        primaryHex: '#121214',
        secondaryHex: '#b8bec7',
        image: '/products/skullcap-beanie.jpg',
      },
      {
        id: 'crimson',
        name: 'Crimson',
        primaryHex: '#c81e2b',
        image: '/products/skullcap-beanie.jpg',
      },
      {
        id: 'cobalt',
        name: 'Cobalt',
        primaryHex: '#1c56d9',
        image: '/products/skullcap-beanie.jpg',
      },
      {
        id: 'slate',
        name: 'Slate',
        primaryHex: '#6c727d',
        image: '/products/skullcap-beanie.jpg',
      },
    ],
    sizes: [{ label: 'OS', available: true }],
    description:
      'Contoured thermal tech-fleece skullcap featuring 360-degree 3M reflective piping and metallic silver KROMA Sports micro-emblem.',
    details: [
      'Brushed thermal stretch poly-spandex blend',
      '3M reflective perimeter piping',
      'Flatlock ergonomic 4-panel crown seams',
      'One size fits most',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-hb-04',
    slug: 'kroma-performance-headband',
    title: 'KROMA PERFORMANCE HEADBAND',
    collection: 'sports',
    priceCop: 65000,
    category: 'accessories',
    swatches: [
      {
        id: 'black-white',
        name: 'Black / White',
        primaryHex: '#141414',
        secondaryHex: '#ffffff',
        image: '/products/headband-tech.jpg',
      },
      {
        id: 'cobalt',
        name: 'Cobalt',
        primaryHex: '#1c56d9',
        image: '/products/headband-tech.jpg',
      },
      {
        id: 'crimson',
        name: 'Crimson',
        primaryHex: '#d02e2e',
        image: '/products/headband-tech.jpg',
      },
    ],
    sizes: [{ label: 'OS', available: true }],
    description:
      'Ultra-light compression stretch headband engineered with silicone grip interior and heat-sealed KROMA Sports emblem.',
    details: [
      '88% Performance Polyester / 12% Spandex',
      'Internal non-slip matte silicone track',
      'High-definition raised vinyl chest/center emblem',
      'Breathable four-way stretch',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-co-01',
    slug: 'kroma-mockneck-compression-black-cobalt',
    title: 'MOCKNECK COMPRESSION T-SHIRT',
    collection: 'sports',
    priceCop: 180000,
    category: 'tops',
    swatches: [
      {
        id: 'black-cobalt',
        name: 'Black / Cobalt',
        primaryHex: '#0d0d10',
        secondaryHex: '#2574f5',
        image: '/products/compression-black-cobalt.jpg',
        hoverImage: '/products/compression-black-cobalt-back.jpg',
        gallery: [
          '/products/compression-black-cobalt.jpg',
          '/products/compression-black-cobalt-back.jpg',
        ],
      },
    ],
    sizes: [
      { label: 'XS', available: false },
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
      { label: 'XXL', available: true },
      { label: 'XXXL', available: false },
    ],
    description:
      'KROMA Compression T-Shirt, featuring KROMA Vinyl print on the Chest, Neck, and Back with contrast cobalt raglan flatlock seams.',
    details: [
      '260 GSM heavyweight 4-way stretch technical jersey',
      'Architectural mockneck collar with contrast flatlock piping',
      'Matte silicon-vinyl KROMA emblem on chest and neck',
      'Oversized metallic-ink KROMA SPORTS graphic across upper back',
      'Second-skin athletic compression fit — size up for relaxed drape',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-co-02',
    slug: 'kroma-mockneck-compression-crimson',
    title: 'MOCKNECK COMPRESSION T-SHIRT — CRIMSON',
    collection: 'sports',
    priceCop: 180000,
    category: 'tops',
    swatches: [
      {
        id: 'crimson-black',
        name: 'Crimson / Black',
        primaryHex: '#d41f2d',
        secondaryHex: '#0d0d0f',
        image: '/products/compression-crimson.jpg',
        hoverImage: '/products/compression-black-cobalt-back.jpg',
        gallery: [
          '/products/compression-crimson.jpg',
          '/products/compression-black-cobalt-back.jpg',
        ],
      },
    ],
    sizes: [
      { label: 'XS', available: true },
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: false },
      { label: 'XL', available: true },
      { label: 'XXL', available: true },
      { label: 'XXXL', available: false },
    ],
    description:
      'KROMA Compression T-Shirt in Signal Crimson, featuring obsidian flatlock raglan stitching and KROMA Vinyl print on the Chest, Neck, and Back.',
    details: [
      '260 GSM 4-way stretch compression interlock fabric',
      'Contrast black flatlock shoulder and sleeve seams',
      'Anti-microbial sweat-wicking performance finish',
      'Matte black KROMA chest crest & back wordmark',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-co-03',
    slug: 'kroma-mockneck-compression-acid',
    title: 'MOCKNECK COMPRESSION T-SHIRT — OBSIDIAN ACID',
    collection: 'sports',
    priceCop: 180000,
    category: 'tops',
    swatches: [
      {
        id: 'obsidian-acid',
        name: 'Obsidian / Acid Lime',
        primaryHex: '#18191b',
        secondaryHex: '#a9e826',
        image: '/products/compression-acid.jpg',
        hoverImage: '/products/compression-acid-back.jpg',
        gallery: [
          '/products/compression-acid.jpg',
          '/products/compression-acid-back.jpg',
        ],
      },
    ],
    sizes: [
      { label: 'XS', available: false },
      { label: 'S', available: false },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
      { label: 'XXL', available: true },
      { label: 'XXXL', available: true },
    ],
    description:
      'KROMA Compression T-Shirt in Obsidian Charcoal with neon Acid Lime contrast raglan flatlock seams and matching chest prism print.',
    details: [
      '260 GSM high-density performance stretch jersey',
      'Acid Lime contrast seam architecture',
      'Silicone heat-bonded KROMA star prism on chest',
      'Compression athletic silhouette',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-co-04',
    slug: 'kroma-mockneck-compression-violet',
    title: 'MOCKNECK COMPRESSION T-SHIRT — ULTRAVIOLET',
    collection: 'sports',
    priceCop: 180000,
    category: 'tops',
    soldOut: true,
    swatches: [
      {
        id: 'violet-black',
        name: 'Ultraviolet / Black',
        primaryHex: '#6c54a8',
        secondaryHex: '#121215',
        image: '/products/compression-violet.jpg',
        hoverImage: '/products/compression-black-cobalt-back.jpg',
        soldOut: true,
        gallery: [
          '/products/compression-violet.jpg',
          '/products/compression-black-cobalt-back.jpg',
        ],
      },
    ],
    sizes: [
      { label: 'XS', available: false },
      { label: 'S', available: false },
      { label: 'M', available: false },
      { label: 'L', available: false },
      { label: 'XL', available: false },
      { label: 'XXL', available: false },
      { label: 'XXXL', available: false },
    ],
    description:
      'Limited Drop 04 Ultraviolet colorway of the KROMA Mockneck Compression T-Shirt with tonal black raglan seams. Currently sold out.',
    details: [
      '260 GSM 4-way stretch technical jersey',
      'Limited edition Ultraviolet dye lot',
      'Matte black KROMA vinyl print across chest and neck',
    ],
    shippingNote: 'Sold out — no restocks planned for Drop 04.',
  },
  {
    id: 'krsp-mj-05',
    slug: 'kroma-09-mesh-training-jersey',
    title: 'KROMA 09 HEAVYWEIGHT MESH JERSEY',
    collection: 'sports',
    priceCop: 290000,
    category: 'tops',
    swatches: [
      {
        id: 'obsidian-chrome',
        name: 'Obsidian / Chrome',
        primaryHex: '#111114',
        secondaryHex: '#c5cbd4',
        image: '/products/mesh-jersey-black.jpg',
        hoverImage: '/products/mesh-jersey-black.jpg',
        gallery: [
          '/products/mesh-jersey-black.jpg',
          '/products/mesh-jersey-black.jpg',
        ],
      },
      {
        id: 'crimson-chrome',
        name: 'Crimson / Chrome',
        primaryHex: '#b81d29',
        secondaryHex: '#c5cbd4',
        image: '/products/mesh-jersey-black.jpg',
        hoverImage: '/products/mesh-jersey-black.jpg',
        gallery: [
          '/products/mesh-jersey-black.jpg',
          '/products/mesh-jersey-black.jpg',
        ],
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
      { label: 'XXL', available: false },
    ],
    description:
      'Double-layer heavyweight perforated athletic mesh jersey featuring metallic foil-printed KROMA 09 racing artwork front and back.',
    details: [
      '340 GSM double-layered breathable pinhole mesh',
      'Boxy drop-shoulder athletic drape',
      'Metallic silver & crimson screen-printed 09 numeral artwork',
      'Reinforced V-neck rib collar',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-sh-06',
    slug: 'kroma-performance-compression-shorts',
    title: 'KROMA PERFORMANCE COMPRESSION SHORTS',
    collection: 'sports',
    priceCop: 150000,
    category: 'bottoms',
    swatches: [
      {
        id: 'black-crimson',
        name: 'Black / Crimson',
        primaryHex: '#0f0f12',
        secondaryHex: '#d02e2e',
        image: '/products/compression-shorts.jpg',
      },
      {
        id: 'black-acid',
        name: 'Black / Acid',
        primaryHex: '#0f0f12',
        secondaryHex: '#b7f527',
        image: '/products/compression-shorts.jpg',
      },
    ],
    sizes: [
      { label: 'XS', available: true },
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: false },
      { label: 'XXL', available: true },
    ],
    description:
      'Mid-thigh athletic compression shorts built with articulated crimson piping, jacquard elastic waistband, and reflective KROMA hem mark.',
    details: [
      '260 GSM high-compression interlock knit',
      'Contrast technical crimson seam piping',
      '7-inch inseam with anti-ride silicone hem band',
      'Reflective KROMA star prism print at left thigh',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-tp-07',
    slug: 'kroma-reflective-piping-track-pants',
    title: 'KROMA TECHNICAL NYLON TRACK PANTS',
    collection: 'sports',
    priceCop: 360000,
    category: 'bottoms',
    swatches: [
      {
        id: 'black-reflective',
        name: 'Black / Reflective Silver',
        primaryHex: '#101012',
        secondaryHex: '#cfd4dc',
        image: '/products/track-pants.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
      { label: 'XXL', available: false },
    ],
    description:
      'Wide-leg matte crinkle-nylon track pants lined in breathable sport mesh, detailed with full-length reflective silver piping and concealed ankle toggle cinches.',
    details: [
      'Water-repellent Japanese matte crinkle nylon shell',
      'Full mesh interior lining for all-season wear',
      '3M reflective metallic silver outer-seam piping',
      'Embroidered crimson KROMA prism emblem at left pocket',
      'Adjustable bungee cordlock hem toggles',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krsp-hd-08',
    slug: 'kroma-sports-heavyweight-track-jacket',
    title: 'KROMA FUNNEL-NECK TRACK JACKET',
    collection: 'sports',
    priceCop: 420000,
    category: 'outerwear',
    swatches: [
      {
        id: 'obsidian-chrome',
        name: 'Obsidian / Chrome',
        primaryHex: '#141416',
        secondaryHex: '#b8c0ca',
        image: '/products/studio-jacket.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: false },
      { label: 'XL', available: true },
      { label: 'XXL', available: true },
    ],
    description:
      'Structured cropped technical track jacket engineered with an architectural funnel collar, two-way brushed silver hardware, and tonal seam paneling.',
    details: [
      'Heavyweight structured double-weave technical nylon',
      'Custom KROMA engraved two-way silver metal zipper',
      'Sculpted high funnel collar with concealed storm flap',
      'Raised chrome KROMA badge at left chest',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },

  // =========================================================================
  // CAPSULE COLLECTION (Graphic Heavyweight Streetwear Drops)
  // =========================================================================
  {
    id: 'krcp-hd-01',
    slug: 'kroma-capsule-boxy-heavyweight-hoodie',
    title: 'KROMA CAPSULE DISTRESSED BOXY HOODIE',
    collection: 'capsule',
    priceCop: 450000,
    category: 'outerwear',
    swatches: [
      {
        id: 'washed-black-crimson',
        name: 'Washed Black / Crimson',
        primaryHex: '#1f1f22',
        secondaryHex: '#d02e2e',
        image: '/products/capsule-hoodie.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
      { label: 'XXL', available: false },
    ],
    description:
      'Custom-milled 560 GSM vintage-washed heavyweight French terry hoodie featuring multi-layer distressed crimson and chrome plastisol chest artwork.',
    details: [
      '560 GSM 100% organic loopback cotton',
      'Custom enzyme stone-wash for lived-in charcoal patina',
      'Boxy cropped silhouette with double-lined hood (no drawstrings)',
      'Cracked puff & metallic screen-printed KROMA Capsule graphics',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krcp-ts-02',
    slug: 'kroma-capsule-acid-wash-graphic-tee',
    title: 'KROMA CAPSULE ACID-WASH GRAPHIC TEE',
    collection: 'capsule',
    priceCop: 210000,
    category: 'tops',
    swatches: [
      {
        id: 'acid-charcoal',
        name: 'Acid Charcoal / Chrome',
        primaryHex: '#27282c',
        secondaryHex: '#d02e2e',
        image: '/products/capsule-tee.jpg',
      },
    ],
    sizes: [
      { label: 'XS', available: true },
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
      { label: 'XXL', available: true },
    ],
    description:
      'Oversized 310 GSM heavyweight jersey t-shirt treated with hand-finished acid wash and airbrushed chrome-crimson KROMA Capsule chest print.',
    details: [
      '310 GSM custom-knitted heavy cotton jersey',
      'Thick 1.25-inch mock-ribbed collar',
      'Vintage sun-faded acid wash finish',
      'High-definition jumbo plastisol screen print',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },
  {
    id: 'krcp-mj-03',
    slug: 'kroma-capsule-09-mesh-jersey',
    title: 'KROMA CAPSULE 09 RACING MESH JERSEY',
    collection: 'capsule',
    priceCop: 310000,
    category: 'tops',
    soldOut: true,
    swatches: [
      {
        id: 'obsidian-silver',
        name: 'Obsidian / Silver',
        primaryHex: '#101012',
        secondaryHex: '#c8cfd8',
        image: '/products/mesh-jersey-black.jpg',
        hoverImage: '/products/mesh-jersey-black.jpg',
        soldOut: true,
      },
    ],
    sizes: [
      { label: 'S', available: false },
      { label: 'M', available: false },
      { label: 'L', available: false },
      { label: 'XL', available: false },
    ],
    description:
      'Archive Capsule edition of the KROMA 09 Mesh Jersey featuring numbered inner woven label. Limited to 250 units worldwide.',
    details: [
      '340 GSM heavyweight perforated double-mesh',
      'Individually numbered woven Capsule tag',
      'Metallic ink back numerals',
    ],
    shippingNote: 'Sold out.',
  },
  {
    id: 'krcp-tp-04',
    slug: 'kroma-capsule-wide-track-pant',
    title: 'KROMA CAPSULE WIDE NYLON TRACK PANT',
    collection: 'capsule',
    priceCop: 360000,
    category: 'bottoms',
    swatches: [
      {
        id: 'black-silver',
        name: 'Black / Silver',
        primaryHex: '#101012',
        secondaryHex: '#cfd4dc',
        image: '/products/track-pants.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
    ],
    description:
      'Wide-cut nylon shell pants designed to pair directly with the KROMA Capsule Boxy Hoodie, finished with 3M reflective piping.',
    details: [
      'Japanese matte crinkle nylon with mesh lining',
      'Relaxed wide-leg puddle drape',
      'Bungee drawcord ankle adjustments',
    ],
    shippingNote: 'Please allow 1–2 weeks for shipping.',
  },

  // =========================================================================
  // STUDIOS COLLECTION (Architectural Minimalist Archive Pieces)
  // =========================================================================
  {
    id: 'krst-jk-01',
    slug: 'kroma-studios-cropped-funnel-jacket',
    title: 'KROMA STUDIOS ARCHITECTURAL TRACK JACKET',
    collection: 'studios',
    priceCop: 490000,
    category: 'outerwear',
    swatches: [
      {
        id: 'matte-black',
        name: 'Matte Black',
        primaryHex: '#121214',
        image: '/products/studio-jacket.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
    ],
    description:
      'Tailored in our Los Angeles studio from structured technical twill. Features sculpted raglan ergonomics, high funnel neck, and brushed chrome two-way hardware.',
    details: [
      'Japanese structured technical double-weave fabric',
      'Brushed stainless steel two-way Riri-style zip',
      'Minimal chrome KROMA STUDIOS emblem',
      'Cut & sewn in Los Angeles',
    ],
    shippingNote: 'Ships within 3–5 business days from KROMA Studios LA.',
  },
  {
    id: 'krst-tp-02',
    slug: 'kroma-studios-reflective-shell-pant',
    title: 'KROMA STUDIOS REFLECTIVE SHELL PANT',
    collection: 'studios',
    priceCop: 390000,
    category: 'bottoms',
    swatches: [
      {
        id: 'obsidian-reflective',
        name: 'Obsidian / Reflective',
        primaryHex: '#101012',
        secondaryHex: '#cfd4dc',
        image: '/products/track-pants.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: false },
    ],
    description:
      'Architectural wide-leg technical pant constructed with crisp outer-seam reflective piping and concealed zip side pockets.',
    details: [
      'Matte water-resistant technical nylon',
      'Concealed YKK matte black pocket zippers',
      '3M reflective piping down outer seam',
    ],
    shippingNote: 'Ships within 3–5 business days from KROMA Studios LA.',
  },
  {
    id: 'krst-co-03',
    slug: 'kroma-studios-compression-base',
    title: 'KROMA STUDIOS SECOND-SKIN MOCKNECK',
    collection: 'studios',
    priceCop: 195000,
    category: 'tops',
    swatches: [
      {
        id: 'obsidian-acid',
        name: 'Obsidian / Acid',
        primaryHex: '#161719',
        secondaryHex: '#a9e826',
        image: '/products/compression-acid.jpg',
        hoverImage: '/products/compression-black-cobalt-back.jpg',
      },
      {
        id: 'black-cobalt',
        name: 'Black / Cobalt',
        primaryHex: '#0d0d10',
        secondaryHex: '#2574f5',
        image: '/products/compression-black-cobalt.jpg',
        hoverImage: '/products/compression-black-cobalt-back.jpg',
      },
    ],
    sizes: [
      { label: 'XS', available: true },
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: true },
    ],
    description:
      'Studio layering base engineered for high-mobility tailoring and athletic compression wear.',
    details: [
      'Italian 260 GSM micro-interlock compression knit',
      'Contrast articulated raglan seam work',
      'Subtle tonal chest emblem',
    ],
    shippingNote: 'Ships within 3–5 business days from KROMA Studios LA.',
  },
  {
    id: 'krst-hd-04',
    slug: 'kroma-studios-heavyweight-hoodie',
    title: 'KROMA STUDIOS 560GSM ARCHIVE HOODIE',
    collection: 'studios',
    priceCop: 480000,
    category: 'outerwear',
    swatches: [
      {
        id: 'washed-charcoal',
        name: 'Washed Charcoal',
        primaryHex: '#222226',
        secondaryHex: '#d02e2e',
        image: '/products/capsule-hoodie.jpg',
      },
    ],
    sizes: [
      { label: 'S', available: true },
      { label: 'M', available: true },
      { label: 'L', available: true },
      { label: 'XL', available: false },
    ],
    description:
      'Our heaviest studio-milled fleece silhouette with double-layered hood architecture and hand-distressed graphic screen printing.',
    details: [
      '560 GSM heavyweight combed cotton fleece',
      'Dropped shoulder boxy studio block',
      'Garment dyed & enzyme washed in LA',
    ],
    shippingNote: 'Ships within 3–5 business days from KROMA Studios LA.',
  },
];

export function getProductsByCollection(
  collection: CollectionSlug,
  catalog: Product[] = PRODUCTS
): Product[] {
  return catalog.filter((p) => p.collection === collection);
}

export function getProductBySlug(
  slug: string,
  catalog: Product[] = PRODUCTS
): Product | undefined {
  return catalog.find((p) => p.slug === slug);
}
