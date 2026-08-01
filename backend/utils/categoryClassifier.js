/**
 * categoryClassifier.js
 * Suggests an issue category from the title + description text.
 *
 * This is a rule-based keyword classifier — explainable and instant, with no
 * model to train or host. It's structured so `classifyCategory()` could be
 * swapped for a real image classification model (e.g. a small CNN or a
 * vision API call on the uploaded photo) without touching the routes or
 * frontend — see README "What AI is doing here" for the upgrade path.
 */

const CATEGORY_KEYWORDS = {
  "Pothole": ["pothole", "road hole", "crater", "broken road", "pot hole"],
  "Garbage": ["garbage", "trash", "waste", "litter", "dump", "rubbish"],
  "Streetlight": ["streetlight", "street light", "lamp post", "lamppost", "dark street", "light not working"],
  "Water Leakage": ["water leak", "pipe burst", "leaking pipe", "water pipeline", "water logging", "waterlogging"],
  "Sewage": ["sewage", "drain", "drainage", "manhole", "gutter overflow", "sewer"],
  "Road Damage": ["road damage", "cracked road", "road crack", "broken pavement", "footpath damage"],
  "Public Property Damage": ["broken bench", "vandalism", "damaged property", "broken gate", "park damage"],
};

function classifyCategory(text) {
  const lower = (text || "").toLowerCase();
  let bestCategory = "Other";
  let bestScore = 0;

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    const matches = keywords.filter((k) => lower.includes(k));
    if (matches.length > bestScore) {
      bestScore = matches.length;
      bestCategory = category;
    }
  }

  return {
    category: bestCategory,
    confidence: bestScore > 0 ? Math.min(0.5 + bestScore * 0.2, 0.95) : 0.3,
    matched: bestScore > 0,
  };
}

module.exports = { classifyCategory };
