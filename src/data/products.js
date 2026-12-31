// UI filter metadata and questionnaire options.
// All skincare product catalogue records are loaded dynamically from Supabase.

export const categories = [
  { name: 'All', emoji: '✿' },
  { name: 'Cleansers', emoji: '🫧' },
  { name: 'Moisturisers', emoji: '💧' },
  { name: 'Serums', emoji: '✨' },
  { name: 'Sunscreen', emoji: '☀️' },
];

export const CONCERN_OPTIONS = [
  { name: 'Acne', emoji: '🌸' },
  { name: 'Oiliness', emoji: '✨' },
  { name: 'Dryness', emoji: '💧' },
  { name: 'Sensitivity', emoji: '🌷' },
  { name: 'Dark spots', emoji: '☀️' },
  { name: 'Uneven texture', emoji: '🌿' },
];

export const AVOID_INGREDIENT_OPTIONS = [
  'Fragrance',
  'Alcohol',
  'Essential oils',
  'Artificial dyes',
];

export const PRODUCT_PRICE_FILTERS = [
  'All',
  'Under 1,000',
  '1,000–1,500',
  '1,500–2,000',
  '2,000+',
];
