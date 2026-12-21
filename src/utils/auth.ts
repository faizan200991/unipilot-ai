// Public demo has no accounts, passwords or persisted session tokens.
// Only remove obsolete authentication records, never silently delete old academic data.
export function clearLegacyAuth(): void {
  for (const key of ['unipilot_active_user_v1', 'unipilot_registered_users_v1']) {
    try { localStorage.removeItem(key); } catch { /* storage may be unavailable */ }
  }
}
