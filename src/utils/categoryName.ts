/**
 * Category names are always lowercase with tidy spacing. The server enforces this when saving
 * (normalizeCategoryName in sololang-server); this mirrors it so the screen shows the name that
 * will actually be stored.
 */
export function normalizeCategoryName(name: string): string {
  return name
    .normalize('NFC')
    .split(/\s+/)
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}
