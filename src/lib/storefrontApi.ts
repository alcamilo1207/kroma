import { AnnouncementConfig, DEFAULT_ANNOUNCEMENT_CONFIG } from '../components/AnnouncementBar';
import {
  CategoryTab,
  ColorSwatch,
  DEFAULT_CATEGORIES,
  Product,
  PRODUCTS,
  SizeOption,
} from '../data/products';
import { supabase } from './supabase';

interface DbCategoryRow {
  slug: string;
  label: string;
  visible: boolean;
  sort_order: number;
}

interface DbProductRow {
  id: string;
  slug: string;
  title: string;
  collection: string;
  price_cop: number;
  category: Product['category'];
  sold_out: boolean;
  swatches: ColorSwatch[];
  sizes: SizeOption[];
  description: string;
  details: string[];
  shipping_note: string;
  sort_order: number;
}

function mapRowToProduct(row: DbProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    collection: row.collection,
    priceCop: row.price_cop,
    category: row.category,
    soldOut: row.sold_out,
    swatches: Array.isArray(row.swatches) ? row.swatches : [],
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    description: row.description || '',
    details: Array.isArray(row.details) ? row.details : [],
    shippingNote: row.shipping_note || '',
  };
}

function mapProductToRow(product: Product, sortOrder: number): DbProductRow {
  return {
    id: product.id,
    slug: product.slug,
    title: product.title,
    collection: product.collection,
    price_cop: Math.round(product.priceCop),
    category: product.category,
    sold_out: Boolean(product.soldOut),
    swatches: product.swatches,
    sizes: product.sizes,
    description: product.description,
    details: product.details,
    shipping_note: product.shippingNote,
    sort_order: sortOrder,
  };
}

export interface StorefrontSnapshot {
  categories: CategoryTab[];
  products: Product[];
  announcementConfig: AnnouncementConfig;
}

/**
 * Fetches live categories, products, and top announcement bar from Supabase Postgres.
 */
export async function fetchStorefrontData(): Promise<StorefrontSnapshot> {
  const [catRes, prodRes, settingsRes] = await Promise.all([
    supabase
      .from('categories')
      .select('slug, label, visible, sort_order')
      .order('sort_order', { ascending: true }),
    supabase
      .from('products')
      .select(
        'id, slug, title, collection, price_cop, category, sold_out, swatches, sizes, description, details, shipping_note, sort_order'
      )
      .order('sort_order', { ascending: true }),
    supabase
      .from('store_settings')
      .select('value')
      .eq('key', 'announcement_bar')
      .maybeSingle(),
  ]);

  if (catRes.error) throw catRes.error;
  if (prodRes.error) throw prodRes.error;
  if (settingsRes.error) throw settingsRes.error;

  const categories: CategoryTab[] =
    catRes.data && catRes.data.length > 0
      ? (catRes.data as DbCategoryRow[]).map((c) => ({
          slug: c.slug,
          label: c.label,
          visible: c.visible,
        }))
      : DEFAULT_CATEGORIES;

  const products: Product[] =
    prodRes.data && prodRes.data.length > 0
      ? (prodRes.data as DbProductRow[]).map(mapRowToProduct)
      : PRODUCTS;

  const rawAnnouncement = settingsRes.data?.value as AnnouncementConfig | undefined;
  const announcementConfig: AnnouncementConfig =
    rawAnnouncement && Array.isArray(rawAnnouncement.messages)
      ? rawAnnouncement
      : DEFAULT_ANNOUNCEMENT_CONFIG;

  return { categories, products, announcementConfig };
}

export async function upsertProductInDb(product: Product, sortOrder: number): Promise<void> {
  const row = {
    ...mapProductToRow(product, sortOrder),
    updated_at: new Date().toISOString(),
  };
  const { error } = await supabase.from('products').upsert(row, { onConflict: 'id' });
  if (error) throw error;
}

export async function deleteProductInDb(productId: string): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', productId);
  if (error) throw error;
}

export async function upsertCategoriesInDb(categories: CategoryTab[]): Promise<void> {
  const now = new Date().toISOString();
  const rows = categories.map((c, idx) => ({
    slug: c.slug,
    label: c.label,
    visible: c.visible,
    sort_order: idx,
    updated_at: now,
  }));
  const { error } = await supabase
    .from('categories')
    .upsert(rows, { onConflict: 'slug' });
  if (error) throw error;
}

export async function deleteCategoryInDb(
  slug: string,
  fallbackSlug: string
): Promise<void> {
  // Reassign any products belonging to this category first so FK stays valid
  const { error: moveErr } = await supabase
    .from('products')
    .update({ collection: fallbackSlug, updated_at: new Date().toISOString() })
    .eq('collection', slug);
  if (moveErr) throw moveErr;

  const { error: delErr } = await supabase
    .from('categories')
    .delete()
    .eq('slug', slug);
  if (delErr) throw delErr;
}

export async function saveAnnouncementInDb(config: AnnouncementConfig): Promise<void> {
  const { error } = await supabase.from('store_settings').upsert(
    {
      key: 'announcement_bar',
      value: config,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'key' }
  );
  if (error) throw error;
}

/**
 * Uploads an image file to Supabase Storage bucket `product-images`
 * and returns its permanent public HTTPS URL.
 */
export async function uploadProductImageToStorage(file: File): Promise<string> {
  const extMatch = file.name.toLowerCase().match(/\.(png|jpe?g|webp|gif|svg)$/);
  const ext = extMatch ? extMatch[1] : 'jpg';
  const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const path = `uploads/${safeName}`;

  const { error: uploadErr } = await supabase.storage
    .from('product-images')
    .upload(path, file, {
      cacheControl: '31536000',
      upsert: true,
      contentType: file.type || undefined,
    });

  if (uploadErr) throw uploadErr;

  const { data } = supabase.storage.from('product-images').getPublicUrl(path);
  return data.publicUrl;
}

/**
 * Restores default categories, initial 20 products, and default announcement bar in Supabase.
 */
export async function resetStorefrontInDb(): Promise<StorefrontSnapshot> {
  await upsertCategoriesInDb(DEFAULT_CATEGORIES);

  // Remove any products not in default set
  const defaultIds = PRODUCTS.map((p) => p.id);
  const { data: existingProds } = await supabase.from('products').select('id');
  const idsToDelete = (existingProds || [])
    .map((r) => r.id as string)
    .filter((id) => !defaultIds.includes(id));

  if (idsToDelete.length > 0) {
    const { error } = await supabase.from('products').delete().in('id', idsToDelete);
    if (error) throw error;
  }

  // Upsert default products
  const now = new Date().toISOString();
  const defaultRows = PRODUCTS.map((p, idx) => ({
    ...mapProductToRow(p, idx),
    updated_at: now,
  }));
  const { error: prodErr } = await supabase
    .from('products')
    .upsert(defaultRows, { onConflict: 'id' });
  if (prodErr) throw prodErr;

  // Delete non-default categories now that products are restored
  const defaultSlugs = DEFAULT_CATEGORIES.map((c) => c.slug);
  const { data: existingCats } = await supabase.from('categories').select('slug');
  const slugsToDelete = (existingCats || [])
    .map((r) => r.slug as string)
    .filter((slug) => !defaultSlugs.includes(slug));

  if (slugsToDelete.length > 0) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .in('slug', slugsToDelete);
    if (error) throw error;
  }

  await saveAnnouncementInDb(DEFAULT_ANNOUNCEMENT_CONFIG);
  return fetchStorefrontData();
}
