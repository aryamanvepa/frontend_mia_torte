// Product renames agreed with the client (2026-12-17). The shop shows the new name at once, even before the
// ops app catches up, and keys all its content (words, photos, labels) by the new name only.
// Once the ops app returns the new names, these entries do nothing and can be deleted.
export const RENAMED_PRODUCTS: Record<string, string> = {
  'Instant Multigrain Dosa Mix': 'HP Multigrain Instant Dosa Mix',
  'Instant MultiMillet Dosa Mix': 'HP MultiMillet Instant Dosa Mix',
  'Instant Pesarattu Dosa Mix': 'HP Instant Pesarattu Dosa Mix',
  'Instant Peanut Putana Chutney': 'Signature Instant Peanut Putana Chutney',
  'Ragi Flour': 'Ragi Flour (Finger Millet)',
  'Jowar Flour': 'White Jowar Flour (Sorghum)',
  'Bajra Flour': 'Bajra Flour (Pearl Millet)',
  'Sattu (Roasted Gram Flour)': 'Whole-Chilka Sattu (Roasted Gram Flour)',
  'Peri Peri Vegie Chips': 'Peri Peri Veggie Chips',
};

/** The shop's name for a product: its agreed new name, or the ops app's name unchanged. */
export const productName = (name: string) => RENAMED_PRODUCTS[name] ?? name;
