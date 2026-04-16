export function buildUniqueValue(prefix: string): string {
  const timestamp = new Date().toISOString().replace(/[-:.TZ]/g, '');
  const random = Math.random().toString(36).slice(2, 8);

  return `${prefix}_${timestamp}_${random}`.toLowerCase();
}
