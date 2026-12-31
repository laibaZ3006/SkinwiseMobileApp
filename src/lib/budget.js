export const MIN_BUDGET_PKR = 3000;

export const BUDGET_PRESETS = [
  { label: 'Rs. 3,000', value: 3000, emoji: '🌱', hint: 'Starter minimum' },
  { label: 'Rs. 5,000', value: 5000, emoji: '🌼', hint: 'Balanced routine' },
  { label: 'Rs. 7,500', value: 7500, emoji: '🌸', hint: 'Expanded care' },
  { label: 'Rs. 10,000', value: 10000, emoji: '💜', hint: 'Full regimen' },
];

export function formatPKR(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return 'Rs. 0';
  return `Rs. ${Math.round(num).toLocaleString('en-PK')}`;
}

export function normalizeBudgetLimit(value) {
  const parsed = Number(
    typeof value === 'string' ? value.replace(/[^0-9]/g, '') : value
  );
  if (!Number.isFinite(parsed) || parsed < MIN_BUDGET_PKR) {
    return MIN_BUDGET_PKR;
  }
  return Math.round(parsed);
}

export function getBudgetLabel(limit) {
  const safeLimit = normalizeBudgetLimit(limit);
  return formatPKR(safeLimit);
}

export function getNumericPrice(product) {
  if (!product || product.price === null || product.price === undefined) {
    return null;
  }
  const value = Number(product.price);
  return Number.isFinite(value) && value > 0 ? value : null;
}

export function computeRoutineBudget(routine, products, rawBudgetLimit) {
  const budgetLimit = normalizeBudgetLimit(rawBudgetLimit);
  const productMap = new Map(
    (Array.isArray(products) ? products : []).map((item) => [item.id, item])
  );

  const morningIds = Array.isArray(routine?.morning) ? routine.morning : [];
  const eveningIds = Array.isArray(routine?.evening) ? routine.evening : [];

  const morningItems = morningIds
    .map((id) => productMap.get(id))
    .filter(Boolean);

  const eveningItems = eveningIds
    .map((id) => productMap.get(id))
    .filter(Boolean);

  const morningTotal = morningItems.reduce(
    (sum, item) => sum + (getNumericPrice(item) || 0),
    0
  );

  const eveningTotal = eveningItems.reduce(
    (sum, item) => sum + (getNumericPrice(item) || 0),
    0
  );

  // Deduplicate by product ID so switching/moving never double-counts
  const uniqueMap = new Map();
  [...morningItems, ...eveningItems].forEach((item) => {
    uniqueMap.set(item.id, item);
  });
  const uniqueItems = Array.from(uniqueMap.values());

  const routineTotal = uniqueItems.reduce(
    (sum, item) => sum + (getNumericPrice(item) || 0),
    0
  );

  const unpricedCount = uniqueItems.filter(
    (item) => getNumericPrice(item) === null
  ).length;

  const remainingBudget = budgetLimit - routineTotal;
  const isOverBudget = remainingBudget < 0;
  const overBudgetBy = isOverBudget ? Math.abs(remainingBudget) : 0;
  const percentUsed = budgetLimit > 0 ? Math.min((routineTotal / budgetLimit) * 100, 100) : 0;

  return {
    budgetLimit,
    morningItems,
    eveningItems,
    uniqueItems,
    morningTotal,
    eveningTotal,
    routineTotal,
    remainingBudget,
    isOverBudget,
    overBudgetBy,
    percentUsed,
    unpricedCount,
  };
}

const FATTY_ALCOHOLS = [
  'cetyl alcohol',
  'cetearyl alcohol',
  'stearyl alcohol',
  'behenyl alcohol',
];

const AVOID_SYNONYMS = {
  fragrance: ['fragrance', 'parfum', 'perfume'],
  alcohol: ['alcohol denat', 'sd alcohol', 'isopropyl alcohol', 'ethanol', 'benzyl alcohol'],
  'essential oils': ['essential oil', 'lavender oil', 'tea tree', 'citrus essential', 'peppermint oil'],
  'artificial dyes': ['artificial dye', 'ci 19140', 'ci 42090', 'ci 15985', 'ci 17200', 'red 40', 'yellow 5', 'blue 1'],
};

export function findAvoidMatches(ingredients, avoidList) {
  if (!Array.isArray(ingredients) || !Array.isArray(avoidList) || avoidList.length === 0) {
    return [];
  }

  return ingredients.filter((ingredient) => {
    const ingLower = String(ingredient).toLowerCase();

    return avoidList.some((rawAvoid) => {
      const avoidLower = String(rawAvoid).trim().toLowerCase();
      if (!avoidLower) return false;

      if (avoidLower === 'alcohol') {
        if (FATTY_ALCOHOLS.some((fatty) => ingLower.includes(fatty))) {
          return false;
        }
        return (
          AVOID_SYNONYMS.alcohol.some((term) => ingLower.includes(term)) ||
          ingLower === 'alcohol'
        );
      }

      const synonyms = AVOID_SYNONYMS[avoidLower];
      if (synonyms) {
        return synonyms.some((term) => ingLower.includes(term));
      }

      return ingLower.includes(avoidLower);
    });
  });
}
