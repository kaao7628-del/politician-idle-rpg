import { useSyncExternalStore } from 'react';

export type WikiFormParam = 'pro' | 'anti';

export type Route =
  | { name: 'landing' }
  | { name: 'download' }
  | { name: 'patch'; version?: string }
  | { name: 'wiki'; heroId?: string; form?: WikiFormParam }
  | { name: 'play'; code?: string };

export const INVITE_CODE =
  (import.meta.env?.VITE_ACCESS_CODE as string | undefined) || 'yeouido777';

export const PENDING_INVITE_CODE_KEY = 'politician_idle_pending_code_v1';
const LOCAL_SAVE_KEY = 'politician_idle_save_v1';

/** Resolves a public root asset path safely across both `/` and `./` Vite `base`. */
export function resolvePublicAsset(path: string): string {
  const base = import.meta.env?.BASE_URL || '/';
  if (path.startsWith('/') && base !== '/') {
    const cleanBase = base.endsWith('/') ? base : `${base}/`;
    if (cleanBase !== './' && path.startsWith(cleanBase)) {
      return path;
    }
    return `${cleanBase}${path.slice(1)}`;
  }
  return path;
}

export function parseHash(hash: string): Route {
  const cleaned = (hash || '').replace(/^#/, '');
  const [rawPath = '', query = ''] = cleaned.split('?');
  const q = new URLSearchParams(query);
  const seg = rawPath.split('/').filter(Boolean);

  switch (seg[0]) {
    case 'download':
      return { name: 'download' };
    case 'patch':
      return {
        name: 'patch',
        version: seg[1] ? decodeURIComponent(seg[1]) : undefined,
      };
    case 'wiki': {
      const formRaw = (q.get('form') || '').toLowerCase();
      const form: WikiFormParam | undefined =
        formRaw === 'pro' || formRaw === 'anti' ? formRaw : undefined;
      return {
        name: 'wiki',
        heroId: seg[1] ? decodeURIComponent(seg[1]) : undefined,
        form,
      };
    }
    case 'play': {
      const searchParams =
        typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
      return {
        name: 'play',
        code: q.get('code') || searchParams?.get('code') || undefined,
      };
    }
    default: {
      if (seg.length === 0) {
        const searchParams =
          typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
        const rootCode = q.get('code') || searchParams?.get('code') || undefined;
        if (rootCode) {
          return { name: 'play', code: rootCode };
        }
      }
      return { name: 'landing' };
    }
  }
}

function normalizePath(to: string): string {
  const stripped = to.replace(/^#/, '');
  return stripped.startsWith('/') ? stripped : `/${stripped}`;
}

/** Returns a hash href string suitable for `<a href={...}>`. */
export function hrefFor(to: string): string {
  return `#${normalizePath(to)}`;
}

/** Builds the playable game route URL (optionally including the friend invite code). */
export function getPlayHref(includeInvite = true): string {
  if (includeInvite && INVITE_CODE) {
    return `#/play?code=${encodeURIComponent(INVITE_CODE)}`;
  }
  return '#/play';
}

/** Programmatic hash navigation. */
export function go(to: string, opts?: { replace?: boolean }): void {
  if (typeof window === 'undefined') return;
  const target = hrefFor(to);
  if (opts?.replace) {
    window.location.replace(target);
  } else {
    window.location.hash = target;
  }
}

/** Returns true on Capacitor native Android/iOS or installed standalone PWA. */
export function shouldAutoEnterGame(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
  }).Capacitor;
  if (cap?.isNativePlatform?.()) return true;
  if (window.matchMedia?.('(display-mode: standalone)').matches) return true;
  if ((window.navigator as unknown as { standalone?: boolean }).standalone === true) return true;
  return false;
}

/** Stashes an invite code from `#/play?code=…` into sessionStorage for AccessGate auto-unlock. */
export function stashInviteCode(code: string): void {
  if (typeof window === 'undefined') return;
  const trimmed = code.trim();
  if (!trimmed) return;
  try {
    window.sessionStorage.setItem(PENDING_INVITE_CODE_KEY, trimmed);
  } catch {
    // Ignore storage errors
  }

  // If the code matches and an existing local save is locked, unlock it seamlessly.
  if (trimmed.toLowerCase() === INVITE_CODE.trim().toLowerCase()) {
    try {
      const raw = window.localStorage.getItem(LOCAL_SAVE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        if (parsed && typeof parsed === 'object' && typeof parsed.playerId === 'string') {
          if (!parsed.accessGranted) {
            parsed.accessGranted = true;
            window.localStorage.setItem(LOCAL_SAVE_KEY, JSON.stringify(parsed));
          }
        }
      }
    } catch {
      // Ignore malformed save
    }
  }
}

export function peekInviteCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(PENDING_INVITE_CODE_KEY);
  } catch {
    return null;
  }
}

export function consumeInviteCode(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.sessionStorage.getItem(PENDING_INVITE_CODE_KEY);
    if (val) window.sessionStorage.removeItem(PENDING_INVITE_CODE_KEY);
    return val;
  } catch {
    return null;
  }
}

/** Strips `?code=…` from `#/play?code=…` without adding a history entry. */
export function stripPlayCodeFromUrl(): void {
  if (typeof window === 'undefined') return;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.has('code')) searchParams.delete('code');
    const cleanSearch = searchParams.toString();
    const base = window.location.pathname + (cleanSearch ? `?${cleanSearch}` : '');
    window.history.replaceState(window.history.state, '', `${base}#/play`);
  } catch {
    // Ignore history API errors
  }
}

// Referentially stable snapshot cache for useSyncExternalStore
let cachedRouteKey = '__uninit__';
let cachedRoute: Route = { name: 'landing' };

function getRouteSnapshot(): Route {
  if (typeof window === 'undefined') return cachedRoute;
  const currentHash = window.location.hash;
  const currentKey = `${window.location.search}${currentHash}`;
  if (currentKey !== cachedRouteKey) {
    cachedRouteKey = currentKey;
    cachedRoute = parseHash(currentHash);
  }
  return cachedRoute;
}

function subscribeRoute(onStoreChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('hashchange', onStoreChange);
  window.addEventListener('popstate', onStoreChange);
  return () => {
    window.removeEventListener('hashchange', onStoreChange);
    window.removeEventListener('popstate', onStoreChange);
  };
}

export function useHashRoute(): Route {
  return useSyncExternalStore(subscribeRoute, getRouteSnapshot, () => ({ name: 'landing' }));
}
