export interface OfficialGalleryItem {
  image: string;
  label: string;
  link?: string;
}

export interface OfficialGalleryCategory {
  title: string;
  items: OfficialGalleryItem[];
}

// Galeria limpa — aguardando as novas fotos oficiais do Hunter Club
export const OFFICIAL_GALLERY_CATEGORIES: OfficialGalleryCategory[] = [];

const LEGACY_GALLERY_MARKERS = [
  'static.wixstatic.com',
  'clubesoho',
  'rgbarclub',
  'upgradeclub',
];

const SOCIAL_EXCLUDE_TERMS = [
  'redes sociais',
  'social media',
  'instagram',
  'twitter',
  'x.com',
  'xvideos',
];

export function filterPhotoGalleryCategories<T extends { title: string; items: any[] }>(
  categories: T[]
): T[] {
  return (categories || [])
    .filter((cat) => {
      const titleLow = String(cat?.title || '').toLowerCase();
      return !SOCIAL_EXCLUDE_TERMS.some((term) => titleLow.includes(term));
    })
    .map((cat) => ({
      ...cat,
      items: Array.isArray(cat.items)
        ? cat.items.filter(
            (item) =>
              item &&
              !LEGACY_GALLERY_MARKERS.some((marker) => String(item.image || '').toLowerCase().includes(marker))
          )
        : [],
    }))
    .filter((cat) => cat.items.length > 0);
}

export function isLegacyGalleryData(categories?: OfficialGalleryCategory[] | null): boolean {
  if (!Array.isArray(categories) || categories.length === 0) return true;
  const photoCategories = filterPhotoGalleryCategories(categories);
  const photoItems = photoCategories.flatMap((c) =>
    (c.items || []).filter((i) => i && i.image && !i.link)
  );
  return photoItems.length === 0;
}

export function resolveOfficialGalleryCategories(
  rawCategories?: OfficialGalleryCategory[] | null
): OfficialGalleryCategory[] {
  if (isLegacyGalleryData(rawCategories)) {
    return OFFICIAL_GALLERY_CATEGORIES;
  }
  return filterPhotoGalleryCategories(rawCategories || []);
}
