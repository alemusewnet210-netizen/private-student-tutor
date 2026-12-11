export function readPrototypeSettings(): Record<string, boolean> {
  try {
    const saved = JSON.parse(localStorage.getItem('sb_admin_settings') || '{}') as unknown;
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return {};
    return Object.fromEntries(Object.entries(saved).filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'));
  } catch {
    return {};
  }
}

export function readPrototypeSetting(name: string, fallback: boolean) {
  return readPrototypeSettings()[name] ?? fallback;
}

export function writePrototypeSetting(name: string, enabled: boolean) {
  const updated = { ...readPrototypeSettings(), [name]: enabled };
  localStorage.setItem('sb_admin_settings', JSON.stringify(updated));
  return updated;
}
