export const APP_VERSION = '1.1.1';
export const APP_BUILD_NUMBER = 17;

export const REMOTE_VERSION_URL =
  'https://kaao7628-del.github.io/politician-idle-rpg/downloads/latest.json';

export const REMOTE_APK_URL =
  'https://kaao7628-del.github.io/politician-idle-rpg/downloads/politician-idle-v1.0.apk';

/**
 * Compare two semver strings (e.g. "1.8.3" vs "1.8.2").
 * Returns > 0 if a > b, < 0 if a < b, 0 if equal.
 */
export function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da - db;
  }
  return 0;
}
