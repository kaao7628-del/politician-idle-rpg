const SHORT_UNITS = ['', 'K', 'M', 'B', 'T'];

/**
 * Seven Knights Idle style infinite number formatter:
 * 950 -> "950"
 * 12_450 -> "12.4K"
 * 1_500_000 -> "1.50M"
 * 1e15 -> "1.00AA", 1e18 -> "1.00AB", ... up to ZZ and beyond.
 */
export function formatNum(value: number): string {
  if (Number.isNaN(value)) return '0';
  if (!Number.isFinite(value)) return 'MAX';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);

  if (abs < 1000) {
    return `${sign}${Math.floor(abs).toLocaleString('ko-KR')}`;
  }

  const tier = Math.floor(Math.log10(abs) / 3);
  if (tier < SHORT_UNITS.length) {
    const scaled = abs / Math.pow(1000, tier);
    const fixed = scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2);
    return `${sign}${fixed}${SHORT_UNITS[tier]}`;
  }

  // AA ~ ZZ notation starting at 10^15 (tier 5 -> AA)
  const alphaIdx = tier - SHORT_UNITS.length;
  const first = Math.floor(alphaIdx / 26);
  const second = alphaIdx % 26;
  const suffix =
    first < 26
      ? String.fromCharCode(65 + first) + String.fromCharCode(65 + second)
      : `E${tier * 3}`;

  const scaled = abs / Math.pow(1000, tier);
  const fixed = scaled >= 100 ? scaled.toFixed(0) : scaled >= 10 ? scaled.toFixed(1) : scaled.toFixed(2);
  return `${sign}${fixed}${suffix}`;
}

export function formatMult(value: number): string {
  if (Number.isNaN(value)) return '1.00';
  if (!Number.isFinite(value)) return 'MAX';
  if (value < 100) return value.toFixed(2);
  if (value < 1000) return value.toFixed(1);
  return formatNum(value);
}

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}시간 ${m}분`;
  if (m > 0) return `${m}분 ${sec}초`;
  return `${sec}초`;
}
