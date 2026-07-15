export function maskSecret(value: string | undefined): string | undefined {
  if (!value) return value;
  if (value.length <= 8) return '***';
  return `${value.slice(0, 4)}...${value.slice(-4)}`;
}

export function deepMerge<T extends Record<string, unknown>>(target: T, source: Partial<T>): T {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    const s = source[key as keyof Partial<T>];
    const t = result[key as keyof T];
    if (isPlainObject(t) && isPlainObject(s)) {
      (result as any)[key] = deepMerge(t as Record<string, unknown>, s as Record<string, unknown>);
    } else if (s !== undefined) {
      (result as any)[key] = s;
    }
  }
  return result;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
