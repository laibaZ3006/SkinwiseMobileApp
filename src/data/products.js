// SkinWise sample catalogue for the static UI deliverable.
// Product names and prices are demonstration data, not verified listings.

export const categories = [
  { name: 'All', emoji: '✿' },
  { name: 'Cleansers', emoji: '🫧' },
  { name: 'Moisturisers', emoji: '💧' },
  { name: 'Serums', emoji: '✨' },
  { name: 'Sunscreen', emoji: '☀️' },
];

const brandNames = ['Saeed Ghani', 'Jenpharm', 'AccuFix', 'Conatural', 'Vince'];

const catalogue = {
  Cleansers: [
    'Gentle Daily Cleanser', 'Refreshing Face Wash', 'Foaming Cleanser',
    'Hydrating Cleanser', 'Neem Face Wash', 'Tea Tree Cleanser',
    'Daily Purifying Wash', 'Cream Cleanser', 'Aloe Face Wash', 'Calming Cleanser',
  ],
  Moisturisers: [
    'Daily Hydration Cream', 'Lightweight Gel Moisturiser', 'Aloe Moisture Cream',
    'Barrier Support Cream', 'Oil-Free Moisturiser', 'Nourishing Day Cream',
    'Calming Moisture Lotion', 'Hydrating Gel Cream', 'Soft Skin Moisturiser', 'Night Moisture Cream',
  ],
  Serums: [
    'Vitamin C Serum', 'Hyaluronic Hydration Serum', 'Niacinamide Serum',
    'Gentle Brightening Serum', 'Daily Hydration Drops', 'Peptide Care Serum',
    'Calming Serum', 'Even Tone Serum', 'Lightweight Face Serum', 'Skin Support Serum',
  ],
  Sunscreen: [
    'Daily Sun Protection SPF', 'Lightweight Sunscreen', 'Matte Finish Sun Cream',
    'Hydrating Sun Lotion', 'Daily Defence Sunscreen', 'Comfort Sun Gel',
    'Everyday Sun Fluid', 'Soft Finish Sun Cream', 'Outdoor Sun Lotion', 'Daily UV Shield',
  ],
};

const emojis = {
  Cleansers: '🫧',
  Moisturisers: '💧',
  Serums: '✨',
  Sunscreen: '☀️',
};

const backgrounds = {
  Cleansers: '#EAF0E5',
  Moisturisers: '#FCEAF0',
  Serums: '#F2ECF8',
  Sunscreen: '#FFF3DA',
};

export const products = Object.entries(catalogue).flatMap(([category, names]) =>
  names.map((name, index) => ({
    id: `${category.toLowerCase()}-${index + 1}`,
    name,
    brand: brandNames[index % brandNames.length],
    category,
    description: `A sample ${category.toLowerCase()} catalogue entry for the SkinWise interface. Check the manufacturer's official information before relying on product details.`,
    price: null,
    emoji: emojis[category],
    background: backgrounds[category],
    tag: index % 3 === 0 ? 'Popular' : 'Discover',
    ingredients: null,
  }))
);