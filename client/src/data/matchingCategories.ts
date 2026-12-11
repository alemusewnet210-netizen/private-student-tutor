export const defaultMatchingCategories = [
  'Mathematics',
  'Languages',
  'Technology',
  'Test preparation',
  'Arts & design',
  'Professional skills',
];

export const defaultEnabledMatchingCategories = defaultMatchingCategories.filter((item) => item !== 'Arts & design');

export function readStoredStringList(key: string, fallback: string[]) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null') as unknown;
    return Array.isArray(stored) && stored.every((item) => typeof item === 'string') ? stored : fallback;
  } catch {
    return fallback;
  }
}
