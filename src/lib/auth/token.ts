const TOKEN_KEY = 'crm_access_token';

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(^|;\\s*)(' + name + ')=([^;]*)'));
  return match ? decodeURIComponent(match[3]) : null;
}

function setCookie(name: string, value: string, days = 7): void {
  if (typeof document === 'undefined') return;
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

export const tokenStorage = {
  get(): string | null {
    if (typeof window === 'undefined') return null;
    try {
      const localVal = localStorage.getItem(TOKEN_KEY);
      if (localVal && localVal !== 'undefined' && localVal !== 'null' && localVal.trim() !== '') {
        return localVal.trim();
      }

      // Fallback to cookie if localStorage was cleared or in an iframe/cross-context
      const cookieVal = getCookie(TOKEN_KEY);
      if (cookieVal && cookieVal !== 'undefined' && cookieVal !== 'null' && cookieVal.trim() !== '') {
        try {
          localStorage.setItem(TOKEN_KEY, cookieVal.trim());
        } catch {}
        return cookieVal.trim();
      }

      return null;
    } catch {
      return getCookie(TOKEN_KEY);
    }
  },

  has(): boolean {
    return !!this.get();
  },

  set(token: string): void {
    if (typeof window === 'undefined') return;
    const cleanToken = token.trim();
    try {
      localStorage.setItem(TOKEN_KEY, cleanToken);
    } catch {}
    setCookie(TOKEN_KEY, cleanToken);
  },

  clear(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {}
    deleteCookie(TOKEN_KEY);
  },
};
