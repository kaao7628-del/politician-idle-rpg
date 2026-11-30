// High-Craft Cel-Shaded Chibi Vector Illustration Engine (620x620 master -> 310x310 PNG)
// Matches the 2.1-head-tall 3/4 Cookie-Run / Seven-Knights chibi style of our AI sprites.

export const INK = '#121326';
export const INK_SOFT = '#3b2434';

// Hex color helpers for rich automatic cel-shading ramps
function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function rgbToHex(r, g, b) {
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [clamp(r), clamp(g), clamp(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
export function mixHex(a, b, t) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  return rgbToHex(r1 + (r2 - r1) * t, g1 + (g2 - g1) * t, b1 + (b2 - b1) * t);
}
export function ramp(base) {
  return {
    hi: mixHex(base, '#ffffff', 0.34),
    base,
    sh: mixHex(base, '#1c1438', 0.28),
    deep: mixHex(base, '#0e0b22', 0.5),
  };
}

// Shared SVG <defs> for gradients, blushes, and luminous glow filters
function buildDefs(cfg) {
  const skin = cfg.skin || '#ffe0c7';
  const skinHi = mixHex(skin, '#fffaf4', 0.45);
  const skinSh = mixHex(skin, '#d4745c', 0.32);
  const skinDeep = mixHex(skin, '#9f4a3c', 0.48);

  const hair = ramp(cfg.hairColor || '#23263a');
  const hairHi = cfg.hairHi || mixHex(cfg.hairColor || '#23263a', '#d8e4ff', 0.42);
  const outfit = ramp(cfg.outfitColor || '#1e3a8a');
  const accent = ramp(cfg.accentColor || '#ef4444');
  const pants = ramp(cfg.pantsColor || '#1e293b');
  const shoe = ramp(cfg.shoeColor || '#1f2937');
  const aura = cfg.auraColor || '#38bdf8';
  const eyeTop = cfg.eyeColor ? mixHex(cfg.eyeColor, '#0b0a18', 0.55) : '#1a1124';
  const eyeMid = cfg.eyeColor || '#4a2c2a';
  const eyeBot = cfg.eyeColor ? mixHex(cfg.eyeColor, '#ffd6a5', 0.55) : '#b56c49';

  return `
  <defs>
    <radialGradient id="gSkin" cx="56%" cy="38%" r="64%">
      <stop offset="0%" stop-color="${skinHi}"/>
      <stop offset="62%" stop-color="${skin}"/>
      <stop offset="100%" stop-color="${skinSh}"/>
    </radialGradient>
    <linearGradient id="gSkinSh" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${skinSh}" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="${skinDeep}" stop-opacity="0.45"/>
    </linearGradient>
    <radialGradient id="gBlush" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${cfg.blushColor || '#ff6b8b'}" stop-opacity="${cfg.blushOpacity ?? 0.58}"/>
      <stop offset="65%" stop-color="${cfg.blushColor || '#ff6b8b'}" stop-opacity="${(cfg.blushOpacity ?? 0.58) * 0.4}"/>
      <stop offset="100%" stop-color="${cfg.blushColor || '#ff6b8b'}" stop-opacity="0"/>
    </radialGradient>

    <linearGradient id="gHair" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="${hair.hi}"/>
      <stop offset="32%" stop-color="${hair.base}"/>
      <stop offset="82%" stop-color="${hair.sh}"/>
      <stop offset="100%" stop-color="${hair.deep}"/>
    </linearGradient>
    <linearGradient id="gHairBack" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${hair.base}"/>
      <stop offset="60%" stop-color="${hair.sh}"/>
      <stop offset="100%" stop-color="${hair.deep}"/>
    </linearGradient>
    <linearGradient id="gHairShine" x1="0" y1="0" x2="1" y2="0.3">
      <stop offset="0%" stop-color="${hairHi}" stop-opacity="0.15"/>
      <stop offset="35%" stop-color="${hairHi}" stop-opacity="0.85"/>
      <stop offset="65%" stop-color="#ffffff" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="${hairHi}" stop-opacity="0.1"/>
    </linearGradient>

    <linearGradient id="gOutfit" x1="0.15" y1="0" x2="0.85" y2="1">
      <stop offset="0%" stop-color="${outfit.hi}"/>
      <stop offset="38%" stop-color="${outfit.base}"/>
      <stop offset="85%" stop-color="${outfit.sh}"/>
      <stop offset="100%" stop-color="${outfit.deep}"/>
    </linearGradient>
    <linearGradient id="gAccent" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="${accent.hi}"/>
      <stop offset="45%" stop-color="${accent.base}"/>
      <stop offset="100%" stop-color="${accent.sh}"/>
    </linearGradient>
    <linearGradient id="gPants" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${pants.hi}"/>
      <stop offset="45%" stop-color="${pants.base}"/>
      <stop offset="100%" stop-color="${pants.deep}"/>
    </linearGradient>
    <linearGradient id="gShoe" x1="0.2" y1="0" x2="0.8" y2="1">
      <stop offset="0%" stop-color="${shoe.hi}"/>
      <stop offset="45%" stop-color="${shoe.base}"/>
      <stop offset="100%" stop-color="${shoe.deep}"/>
    </linearGradient>

    <linearGradient id="gEye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${eyeTop}"/>
      <stop offset="52%" stop-color="${eyeMid}"/>
      <stop offset="88%" stop-color="${eyeBot}"/>
      <stop offset="100%" stop-color="${mixHex(eyeBot, '#ffffff', 0.4)}"/>
    </linearGradient>

    <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fff7b2"/>
      <stop offset="32%" stop-color="#facc15"/>
      <stop offset="72%" stop-color="#f59e0b"/>
      <stop offset="100%" stop-color="#b45309"/>
    </linearGradient>
    <linearGradient id="gSilver" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="38%" stop-color="#e2e8f0"/>
      <stop offset="78%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <linearGradient id="gWhite" x1="0" y1="0" x2="0.6" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="65%" stop-color="#f1f5f9"/>
      <stop offset="100%" stop-color="#cbd5e1"/>
    </linearGradient>
    <radialGradient id="gAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${aura}" stop-opacity="0.44"/>
      <stop offset="48%" stop-color="${aura}" stop-opacity="0.14"/>
      <stop offset="82%" stop-color="${aura}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${aura}" stop-opacity="0"/>
    </radialGradient>

    <filter id="fGlow" x="-35%" y="-35%" width="170%" height="170%">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <filter id="fSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="5" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="clipHead">
      <path d="M ${cfg.cx - 98} ${cfg.hy + 6}
               C ${cfg.cx - 102} ${cfg.hy - 62}, ${cfg.cx - 56} ${cfg.hy - 98}, ${cfg.cx + 4} ${cfg.hy - 98}
               C ${cfg.cx + 68} ${cfg.hy - 98}, ${cfg.cx + 104} ${cfg.hy - 56}, ${cfg.cx + 102} ${cfg.hy + 8}
               C ${cfg.cx + 100} ${cfg.hy + 66}, ${cfg.cx + 62} ${cfg.hy + 96}, ${cfg.cx + 12} ${cfg.hy + 97}
               C ${cfg.cx - 46} ${cfg.hy + 98}, ${cfg.cx - 94} ${cfg.hy + 66}, ${cfg.cx - 98} ${cfg.hy + 6} Z"/>
    </clipPath>
    <clipPath id="clipTorso">
      <path d="M ${cfg.cx - 32} 326 C ${cfg.cx - 58} 328, ${cfg.cx - 72} 342, ${cfg.cx - 70} 374 L ${cfg.cx - 72} 450 C ${cfg.cx - 72} 462, ${cfg.cx - 58} 466, ${cfg.cx - 38} 466 L ${cfg.cx + 40} 466 C ${cfg.cx + 60} 466, ${cfg.cx + 74} 462, ${cfg.cx + 74} 450 L ${cfg.cx + 70} 374 C ${cfg.cx + 72} 342, ${cfg.cx + 58} 328, ${cfg.cx + 34} 326 Z"/>
    </clipPath>
  </defs>`;
}

// Reusable cute 4-point sparkle
export function sparkle(x, y, r = 14, color = '#fff7b2', stroke = '#f59e0b') {
  const ir = r * 0.28;
  return `<path d="M ${x} ${y - r} Q ${x + ir} ${y - ir} ${x + r} ${y} Q ${x + ir} ${y + ir} ${x} ${y + r} Q ${x - ir} ${y + ir} ${x - r} ${y} Q ${x - ir} ${y - ir} ${x} ${y - r} Z" fill="${color}" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round"/>`;
}

// Reusable glossy heart
export function heart(x, y, s = 18, fill = '#ff6b9d', stroke = INK) {
  return `<path d="M ${x} ${y + s * 0.72} C ${x - s * 1.15} ${y + s * 0.05}, ${x - s * 1.05} ${y - s * 0.85}, ${x} ${y - s * 0.22} C ${x + s * 1.05} ${y - s * 0.85}, ${x + s * 1.15} ${y + s * 0.05}, ${x} ${y + s * 0.72} Z" fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/>`;
}

// Back Hair Layer (rendered BEHIND head & ears for authentic 3D chibi volume!)
function renderBackHair(cfg) {
  const { cx, hy, hairStyle, hairColor } = cfg;
  const hair = ramp(hairColor || '#23263a');

  switch (hairStyle) {
    case 'long_wavy_glam':
      return `
        <path d="M ${cx - 114} ${hy - 30}
                 C ${cx - 150} ${hy + 22}, ${cx - 128} ${hy + 74}, ${cx - 144} ${hy + 128}
                 C ${cx - 156} ${hy + 174}, ${cx - 124} ${hy + 216}, ${cx - 88} ${hy + 222}
                 C ${cx - 64} ${hy + 224}, ${cx - 48} ${hy + 206}, ${cx - 38} ${hy + 196}
                 L ${cx + 72} ${hy + 196}
                 C ${cx + 106} ${hy + 218}, ${cx + 144} ${hy + 188}, ${cx + 132} ${hy + 132}
                 C ${cx + 124} ${hy + 92}, ${cx + 142} ${hy + 44}, ${cx + 122} ${hy - 18}
                 C ${cx + 106} ${hy - 84}, ${cx + 52} ${hy - 134}, ${cx - 12} ${hy - 130}
                 C ${cx - 74} ${hy - 126}, ${cx - 106} ${hy - 78}, ${cx - 114} ${hy - 30} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 122} ${hy + 60} C ${cx - 104} ${hy + 104}, ${cx - 132} ${hy + 150}, ${cx - 94} ${hy + 198}"
              fill="none" stroke="${hair.deep}" stroke-width="6" stroke-linecap="round"/>
        <path d="M ${cx + 112} ${hy + 56} C ${cx + 126} ${hy + 106}, ${cx + 104} ${hy + 152}, ${cx + 114} ${hy + 186}"
              fill="none" stroke="${hair.deep}" stroke-width="6" stroke-linecap="round"/>
        <path d="M ${cx - 128} ${hy + 22} Q ${cx - 136} ${hy + 78} ${cx - 122} ${hy + 134}"
              fill="none" stroke="${hair.hi}" stroke-width="7.5" stroke-linecap="round" opacity="0.58"/>`;

    case 'long_idol_ribbon':
      return `
        <path d="M ${cx - 118} ${hy - 28}
                 C ${cx - 150} ${hy + 50}, ${cx - 144} ${hy + 168}, ${cx - 112} ${hy + 242}
                 C ${cx - 84} ${hy + 258}, ${cx - 56} ${hy + 236}, ${cx - 40} ${hy + 214}
                 L ${cx + 80} ${hy + 214}
                 C ${cx + 114} ${hy + 242}, ${cx + 138} ${hy + 212}, ${cx + 138} ${hy + 146}
                 C ${cx + 140} ${hy + 68}, ${cx + 128} ${hy - 32}, ${cx + 92} ${hy - 84}
                 C ${cx + 42} ${hy - 138}, ${cx - 88} ${hy - 128}, ${cx - 118} ${hy - 28} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 124} ${hy + 70} Q ${cx - 136} ${hy + 150} ${cx - 102} ${hy + 220}"
              fill="none" stroke="${hair.hi}" stroke-width="8" stroke-linecap="round" opacity="0.5"/>
        <path d="M ${cx + 122} ${hy + 58} Q ${cx + 130} ${hy + 138} ${cx + 106} ${hy + 204}"
              fill="none" stroke="${hair.hi}" stroke-width="7" stroke-linecap="round" opacity="0.45"/>`;

    case 'long_sweet_brown':
      return `
        <path d="M ${cx - 112} ${hy - 22}
                 C ${cx - 136} ${hy + 44}, ${cx - 134} ${hy + 138}, ${cx - 104} ${hy + 198}
                 Q ${cx - 72} ${hy + 214} ${cx - 42} ${hy + 190}
                 L ${cx + 76} ${hy + 190}
                 Q ${cx + 108} ${hy + 206} ${cx + 124} ${hy + 156}
                 C ${cx + 134} ${hy + 90}, ${cx + 124} ${hy - 20}, ${cx + 88} ${hy - 78}
                 C ${cx + 38} ${hy - 130}, ${cx - 82} ${hy - 120}, ${cx - 112} ${hy - 22} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 112} ${hy + 66} Q ${cx - 118} ${hy + 132} ${cx - 94} ${hy + 182}"
              fill="none" stroke="${hair.hi}" stroke-width="7" stroke-linecap="round" opacity="0.5"/>`;

    case 'long_straight_cap':
      return `
        <path d="M ${cx - 106} ${hy - 14}
                 C ${cx - 122} ${hy + 48}, ${cx - 120} ${hy + 130}, ${cx - 106} ${hy + 182}
                 L ${cx - 60} ${hy + 180} L ${cx + 72} ${hy + 178}
                 L ${cx + 114} ${hy + 174}
                 C ${cx + 122} ${hy + 116}, ${cx + 120} ${hy + 32}, ${cx + 104} ${hy - 20} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 104} ${hy + 50} L ${cx - 98} ${hy + 168}" stroke="${hair.hi}" stroke-width="6" stroke-linecap="round" opacity="0.45"/>`;

    case 'voluminous_bob_oh':
      // Iconic Oh Eun-young voluminous lion-mane wavy bob!
      return `
        <path d="M ${cx - 124} ${hy - 48}
                 C ${cx - 166} ${hy - 14}, ${cx - 174} ${hy + 58}, ${cx - 146} ${hy + 116}
                 C ${cx - 130} ${hy + 148}, ${cx - 92} ${hy + 156}, ${cx - 56} ${hy + 136}
                 L ${cx + 80} ${hy + 136}
                 C ${cx + 124} ${hy + 152}, ${cx + 154} ${hy + 118}, ${cx + 154} ${hy + 64}
                 C ${cx + 156} ${hy + 8}, ${cx + 142} ${hy - 56}, ${cx + 94} ${hy - 98}
                 C ${cx + 38} ${hy - 146}, ${cx - 88} ${hy - 136}, ${cx - 124} ${hy - 48} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 146} ${hy + 18} Q ${cx - 156} ${hy + 68} ${cx - 126} ${hy + 108}" fill="none" stroke="${hair.hi}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>
        <path d="M ${cx + 136} ${hy + 16} Q ${cx + 144} ${hy + 66} ${cx + 118} ${hy + 106}" fill="none" stroke="${hair.hi}" stroke-width="7" stroke-linecap="round" opacity="0.55"/>
        <path d="M ${cx - 132} ${hy + 70} Q ${cx - 108} ${hy + 122} ${cx - 78} ${hy + 126}" fill="none" stroke="${hair.deep}" stroke-width="6" stroke-linecap="round"/>`;

    case 'sleek_bob':
    case 'chic_shoulder': {
      const len = hairStyle === 'chic_shoulder' ? 148 : 118;
      return `
        <path d="M ${cx - 114} ${hy - 28}
                 C ${cx - 136} ${hy + 22}, ${cx - 134} ${hy + len - 22}, ${cx - 102} ${hy + len}
                 Q ${cx - 68} ${hy + len + 12} ${cx - 44} ${hy + len - 12}
                 L ${cx + 76} ${hy + len - 12}
                 Q ${cx + 110} ${hy + len + 4} ${cx + 122} ${hy + len - 32}
                 C ${cx + 132} ${hy + 32}, ${cx + 122} ${hy - 32}, ${cx + 88} ${hy - 84}
                 C ${cx + 36} ${hy - 132}, ${cx - 86} ${hy - 122}, ${cx - 114} ${hy - 28} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 118} ${hy + 34} Q ${cx - 122} ${hy + 78} ${cx - 98} ${hy + len - 16}" fill="none" stroke="${hair.hi}" stroke-width="6.5" stroke-linecap="round" opacity="0.5"/>`;
    }

    case 'high_ponytail':
      return `
        <!-- High bouncy ponytail swooping back-left -->
        <path d="M ${cx - 48} ${hy - 94}
                 C ${cx - 112} ${hy - 128}, ${cx - 178} ${hy - 78}, ${cx - 176} ${hy + 14}
                 C ${cx - 174} ${hy + 76}, ${cx - 150} ${hy + 124}, ${cx - 112} ${hy + 136}
                 C ${cx - 128} ${hy + 94}, ${cx - 118} ${hy + 44}, ${cx - 94} ${hy + 14}
                 C ${cx - 82} ${hy - 12}, ${cx - 62} ${hy - 50}, ${cx - 32} ${hy - 72} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 92} ${hy - 88} C ${cx - 144} ${hy - 62}, ${cx - 158} ${hy + 10}, ${cx - 138} ${hy + 86}"
              fill="none" stroke="${hair.hi}" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
        <!-- Hair tie scrunchie -->
        <ellipse cx="${cx - 56}" cy="${hy - 88}" rx="18" ry="12" transform="rotate(-35 ${cx - 56} ${hy - 88})"
                 fill="url(#gAccent)" stroke="${INK}" stroke-width="6"/>`;

    case 'neat_bun':
      return `
        <!-- Sculpted glossy bun behind upper-left crown -->
        <circle cx="${cx - 72}" cy="${hy - 82}" r="42" fill="url(#gHairBack)" stroke="${INK}" stroke-width="11"/>
        <path d="M ${cx - 98} ${hy - 94} Q ${cx - 76} ${hy - 116} ${cx - 48} ${hy - 96}" fill="none" stroke="${hair.hi}" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
        <!-- Hairpin accent -->
        <line x1="${cx - 118}" y1="${hy - 98}" x2="${cx - 28}" y2="${hy - 68}" stroke="url(#gGold)" stroke-width="7" stroke-linecap="round"/>
        <circle cx="${cx - 118}" cy="${hy - 98}" r="8" fill="url(#gAccent)" stroke="${INK}" stroke-width="4"/>`;

    case 'scruffy_streamer':
      // Messy shaggy male streamer nape tufts (NOT a female bob!)
      return `
        <path d="M ${cx - 104} ${hy + 22} L ${cx - 118} ${hy + 44} L ${cx - 98} ${hy + 54} L ${cx - 108} ${hy + 74} L ${cx - 82} ${hy + 72}
                 L ${cx + 88} ${hy + 70} L ${cx + 112} ${hy + 62} L ${cx + 104} ${hy + 42} L ${cx + 116} ${hy + 26} L ${cx + 98} ${hy - 8} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>`;

    case 'permed_auntie':
      return `
        <path d="M ${cx - 118} ${hy - 34}
                 C ${cx - 146} ${hy - 2}, ${cx - 146} ${hy + 54}, ${cx - 116} ${hy + 92}
                 Q ${cx - 92} ${hy + 114} ${cx - 62} ${hy + 98}
                 L ${cx + 82} ${hy + 98}
                 Q ${cx + 124} ${hy + 108} ${cx + 132} ${hy + 54}
                 C ${cx + 136} ${hy - 6}, ${cx + 116} ${hy - 66}, ${cx + 76} ${hy - 94} Z"
              fill="url(#gHairBack)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>`;

    default:
      return '';
  }
}

// Front Hair Crown, Sculpted Bangs & Glossy Anime Hair-Shine Arcs
function renderFrontHair(cfg) {
  const { cx, hy, hairStyle, hairColor } = cfg;
  const hair = ramp(hairColor || '#23263a');

  if (hairStyle === 'shiny_bald') {
    // Gleaming bald head highlight (Kim Egg!)
    return `
      <path d="M ${cx - 48} ${hy - 66} Q ${cx - 8} ${hy - 86} ${cx + 36} ${hy - 66}"
            fill="none" stroke="#ffffff" stroke-width="13" stroke-linecap="round" opacity="0.88"/>
      <ellipse cx="${cx - 18}" cy="${hy - 68}" rx="18" ry="8" transform="rotate(-14 ${cx - 18} ${hy - 68})" fill="#ffffff" opacity="0.92"/>
      ${sparkle(cx + 46, hy - 80, 18, '#ffffff', '#f59e0b')}`;
  }

  if (hairStyle === 'delivery_helmet' || hairStyle === 'raincoat_hood') {
    // Handled inside renderHeadwear after hair
    return `
      <path d="M ${cx - 96} ${hy - 12} Q ${cx - 54} ${hy - 62} ${cx + 6} ${hy - 64} Q ${cx + 66} ${hy - 62} ${cx + 98} ${hy - 14}
               L ${cx + 82} ${hy - 22} Q ${cx + 48} ${hy - 46} ${cx + 22} ${hy - 20}
               Q ${cx - 8} ${hy - 48} ${cx - 44} ${hy - 18} Q ${cx - 72} ${hy - 40} ${cx - 96} ${hy - 12} Z"
            fill="url(#gHair)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
  }

  // Forehead bangs cast shadow onto skin (clipped inside head!)
  const bangShadow = `
    <g clip-path="url(#clipHead)">
      <path d="M ${cx - 108} ${hy - 18} Q ${cx - 48} ${hy - 28} ${cx + 8} ${hy - 16} Q ${cx + 64} ${hy - 28} ${cx + 108} ${hy - 14}
               L ${cx + 110} ${hy - 110} L ${cx - 110} ${hy - 110} Z"
            fill="#8c4438" opacity="0.16"/>
    </g>`;

  // Classic curved anime glossy hair-shine arc across crown
  const shineArc = (yOff = -58) => `
    <path d="M ${cx - 56} ${hy + yOff + 8} Q ${cx - 14} ${hy + yOff - 16} ${cx + 28} ${hy + yOff - 4}
             Q ${cx - 12} ${hy + yOff - 2} ${cx - 52} ${hy + yOff + 18} Z"
          fill="url(#gHairShine)" opacity="0.82"/>
    <path d="M ${cx + 42} ${hy + yOff + 2} Q ${cx + 64} ${hy + yOff + 10} ${cx + 76} ${hy + yOff + 22}
             Q ${cx + 58} ${hy + yOff + 18} ${cx + 38} ${hy + yOff + 10} Z"
          fill="url(#gHairShine)" opacity="0.72"/>`;

  switch (hairStyle) {
    case 'long_wavy_glam':
    case 'long_idol_ribbon':
    case 'long_sweet_brown':
    case 'sleek_bob':
    case 'chic_shoulder':
    case 'high_ponytail':
    case 'neat_bun': {
      // Sculpted anime female crown + airy parted bangs + cute side cheek-framing locks!
      const isBangsAiry = hairStyle === 'long_sweet_brown' || hairStyle === 'sleek_bob' || hairStyle === 'high_ponytail';
      const crown = `
        <path d="M ${cx - 104} ${hy + 22}
                 C ${cx - 114} ${hy - 56}, ${cx - 66} ${hy - 118}, ${cx + 8} ${hy - 118}
                 C ${cx + 78} ${hy - 118}, ${cx + 114} ${hy - 62}, ${cx + 108} ${hy + 20}
                 C ${cx + 104} ${hy + 44}, ${cx + 98} ${hy + 58}, ${cx + 92} ${hy + 66}
                 C ${cx + 96} ${hy + 24}, ${cx + 94} ${hy - 18}, ${cx + 80} ${hy - 40}
                 ${isBangsAiry
                   ? `C ${cx + 68} ${hy - 12}, ${cx + 58} ${hy - 4}, ${cx + 48} ${hy - 4}
                      C ${cx + 52} ${hy - 22}, ${cx + 44} ${hy - 42}, ${cx + 30} ${hy - 48}
                      C ${cx + 22} ${hy - 16}, ${cx + 8} ${hy - 2}, ${cx - 4} ${hy - 4}
                      C ${cx} ${hy - 24}, ${cx - 8} ${hy - 44}, ${cx - 24} ${hy - 48}
                      C ${cx - 34} ${hy - 18}, ${cx - 48} ${hy - 4}, ${cx - 64} ${hy - 8}
                      C ${cx - 72} ${hy - 28}, ${cx - 82} ${hy - 32}, ${cx - 86} ${hy - 14}`
                   : `C ${cx + 62} ${hy - 56}, ${cx + 38} ${hy - 68}, ${cx + 18} ${hy - 72}
                      C ${cx - 8} ${hy - 38}, ${cx - 42} ${hy - 18}, ${cx - 82} ${hy - 16}`}
                 C ${cx - 90} ${hy + 12}, ${cx - 92} ${hy + 48}, ${cx - 88} ${hy + 74}
                 C ${cx - 102} ${hy + 58}, ${cx - 106} ${hy + 40}, ${cx - 104} ${hy + 22} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>
        <path d="M ${cx - 42} ${hy - 98} Q ${cx - 4} ${hy - 86} ${cx + 24} ${hy - 68}" fill="none" stroke="${hair.deep}" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>`;

      const ribbon = hairStyle === 'long_idol_ribbon' ? `
        <!-- Lucky Vicky iconic giant glossy satin bow ribbon! -->
        <g transform="translate(${cx - 38}, ${hy - 104}) rotate(-14)">
          <path d="M -8 6 C -48 -28, -74 8, -46 32 C -26 42, -8 24, 0 12 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
          <path d="M 8 6 C 48 -28, 74 8, 46 32 C 26 42, 8 24, 0 12 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
          <path d="M -12 18 L -28 58 L -8 46 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <path d="M 12 18 L 28 58 L 8 46 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
          <rect x="-14" y="-4" width="28" height="24" rx="10" fill="${mixHex(cfg.accentColor || '#f472b6', '#ffffff', 0.3)}" stroke="${INK}" stroke-width="6.5"/>
          <circle cx="0" cy="8" r="5" fill="#fff7b2"/>
        </g>` : '';

      return bangShadow + crown + shineArc(-68) + ribbon;
    }

    case 'long_straight_cap':
      return bangShadow + `
        <path d="M ${cx - 104} ${hy + 12}
                 C ${cx - 106} ${hy - 42}, ${cx - 60} ${hy - 96}, ${cx + 6} ${hy - 96}
                 C ${cx + 72} ${hy - 96}, ${cx + 106} ${hy - 42}, ${cx + 104} ${hy + 14}
                 L ${cx + 96} ${hy + 74} L ${cx + 88} ${hy + 22}
                 C ${cx + 84} ${hy - 28}, ${cx + 42} ${hy - 48}, ${cx + 4} ${hy - 46}
                 C ${cx - 36} ${hy - 48}, ${cx - 82} ${hy - 28}, ${cx - 88} ${hy + 24}
                 L ${cx - 94} ${hy + 80} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;

    case 'voluminous_bob_oh':
      return bangShadow + `
        <path d="M ${cx - 114} ${hy + 16}
                 C ${cx - 128} ${hy - 62}, ${cx - 72} ${hy - 130}, ${cx + 8} ${hy - 128}
                 C ${cx + 88} ${hy - 126}, ${cx + 132} ${hy - 64}, ${cx + 118} ${hy + 16}
                 C ${cx + 112} ${hy + 44}, ${cx + 100} ${hy + 58}, ${cx + 92} ${hy + 52}
                 C ${cx + 96} ${hy - 8}, ${cx + 82} ${hy - 52}, ${cx + 38} ${hy - 66}
                 C ${cx + 2} ${hy - 32}, ${cx - 38} ${hy - 22}, ${cx - 84} ${hy - 18}
                 C ${cx - 96} ${hy + 12}, ${cx - 98} ${hy + 42}, ${cx - 114} ${hy + 16} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 76} ${hy - 88} Q ${cx - 12} ${hy - 114} ${cx + 58} ${hy - 82}" fill="none" stroke="${hair.hi}" stroke-width="9" stroke-linecap="round" opacity="0.65"/>` + shineArc(-74);

    case 'permed_auntie':
      return bangShadow + `
        <path d="M ${cx - 108} ${hy + 8}
                 C ${cx - 122} ${hy - 58}, ${cx - 74} ${hy - 120}, ${cx + 6} ${hy - 120}
                 C ${cx + 82} ${hy - 120}, ${cx + 120} ${hy - 60}, ${cx + 108} ${hy + 8}
                 C ${cx + 96} ${hy - 28}, ${cx + 76} ${hy - 54}, ${cx + 46} ${hy - 54}
                 Q ${cx + 22} ${hy - 34} ${cx - 2} ${hy - 52}
                 Q ${cx - 32} ${hy - 30} ${cx - 64} ${hy - 46}
                 Q ${cx - 92} ${hy - 24} ${cx - 108} ${hy + 8} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>` + shineArc(-68);

    case 'elder_combed':
    case 'retro_pomade': {
      const sleek = hairStyle === 'retro_pomade';
      return bangShadow + `
        <path d="M ${cx - 102} ${hy + 6}
                 C ${cx - 116} ${hy - 58}, ${cx - 76} ${hy - 118}, ${cx + 10} ${hy - 120}
                 C ${cx + 78} ${hy - 122}, ${cx + 114} ${hy - 78}, ${cx + 106} ${hy - 16}
                 C ${cx + 100} ${hy - 44}, ${cx + 82} ${hy - 66}, ${cx + 42} ${hy - 72}
                 C ${cx + 6} ${hy - 76}, ${cx - 34} ${hy - 64}, ${cx - 58} ${hy - 42}
                 C ${cx - 78} ${hy - 24}, ${cx - 86} ${hy + 2}, ${cx - 94} ${hy + 20} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>
        <!-- Swept comb waves -->
        <path d="M ${cx - 62} ${hy - 76} Q ${cx + 4} ${hy - 102} ${cx + 72} ${hy - 78}" fill="none" stroke="${sleek ? hair.hi : '#ffffff'}" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
        <path d="M ${cx - 76} ${hy - 54} Q ${cx - 10} ${hy - 84} ${cx + 62} ${hy - 60}" fill="none" stroke="${hair.deep}" stroke-width="4.5" stroke-linecap="round" opacity="0.5"/>`;
    }

    case 'blonde_wavy':
      return bangShadow + `
        <path d="M ${cx - 104} ${hy + 10}
                 C ${cx - 122} ${hy - 54}, ${cx - 72} ${hy - 124}, ${cx + 14} ${hy - 124}
                 C ${cx + 88} ${hy - 124}, ${cx + 124} ${hy - 68}, ${cx + 108} ${hy - 8}
                 C ${cx + 96} ${hy - 44}, ${cx + 72} ${hy - 64}, ${cx + 42} ${hy - 56}
                 C ${cx + 24} ${hy - 32}, ${cx - 4} ${hy - 26}, ${cx - 24} ${hy - 42}
                 C ${cx - 48} ${hy - 20}, ${cx - 78} ${hy - 22}, ${cx - 94} ${hy + 16} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>
        <path d="M ${cx - 42} ${hy - 104} Q ${cx + 18} ${hy - 134} ${cx + 74} ${hy - 94}" fill="none" stroke="#fffbeb" stroke-width="8" stroke-linecap="round" opacity="0.8"/>` + shineArc(-72);

    case 'esports_bangs':
    case 'scruffy_streamer':
      return bangShadow + `
        <path d="M ${cx - 104} ${hy + 12}
                 C ${cx - 118} ${hy - 58}, ${cx - 68} ${hy - 120}, ${cx + 8} ${hy - 118}
                 C ${cx + 82} ${hy - 116}, ${cx + 116} ${hy - 58}, ${cx + 106} ${hy + 10}
                 L ${cx + 94} ${hy - 14}
                 C ${cx + 84} ${hy - 40}, ${cx + 68} ${hy - 46}, ${cx + 54} ${hy - 16}
                 C ${cx + 46} ${hy - 44}, ${cx + 28} ${hy - 50}, ${cx + 10} ${hy - 12}
                 C ${cx + 2} ${hy - 44}, ${cx - 18} ${hy - 48}, ${cx - 34} ${hy - 14}
                 C ${cx - 46} ${hy - 40}, ${cx - 68} ${hy - 38}, ${cx - 84} ${hy - 8}
                 L ${cx - 96} ${hy + 22} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>` + shineArc(-68);

    case 'spiky_trot':
    case 'spiky_gym':
      return bangShadow + `
        <path d="M ${cx - 102} ${hy + 6}
                 C ${cx - 122} ${hy - 48}, ${cx - 96} ${hy - 96}, ${cx - 56} ${hy - 106}
                 L ${cx - 40} ${hy - 132} L ${cx - 10} ${hy - 114}
                 L ${cx + 24} ${hy - 138} L ${cx + 48} ${hy - 112}
                 L ${cx + 96} ${hy - 122} L ${cx + 92} ${hy - 82}
                 C ${cx + 118} ${hy - 58}, ${cx + 114} ${hy - 18}, ${cx + 102} ${hy + 6}
                 C ${cx + 90} ${hy - 38}, ${cx + 64} ${hy - 56}, ${cx + 34} ${hy - 46}
                 L ${cx + 18} ${hy - 22} L ${cx + 2} ${hy - 50}
                 L ${cx - 28} ${hy - 22} L ${cx - 46} ${hy - 50}
                 C ${cx - 72} ${hy - 38}, ${cx - 88} ${hy - 18}, ${cx - 94} ${hy + 14} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>` + shineArc(-76);

    case 'sharp_part':
    default:
      // Classic crisp Korean chibi parted hair (just like oh_sh.png & han_dh.png!)
      return bangShadow + `
        <path d="M ${cx - 102} ${hy + 8}
                 C ${cx - 118} ${hy - 58}, ${cx - 76} ${hy - 120}, ${cx + 12} ${hy - 122}
                 C ${cx + 78} ${hy - 124}, ${cx + 118} ${hy - 78}, ${cx + 108} ${hy - 14}
                 C ${cx + 104} ${hy - 46}, ${cx + 88} ${hy - 68}, ${cx + 62} ${hy - 70}
                 C ${cx + 44} ${hy - 50}, ${cx + 24} ${hy - 58}, ${cx + 4} ${hy - 66}
                 C ${cx - 28} ${hy - 58}, ${cx - 64} ${hy - 44}, ${cx - 86} ${hy - 10}
                 L ${cx - 94} ${hy + 20} Z"
              fill="url(#gHair)" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>
        <path d="M ${cx - 44} ${hy - 94} Q ${cx + 14} ${hy - 110} ${cx + 68} ${hy - 86}" fill="none" stroke="${hair.deep}" stroke-width="4.5" stroke-linecap="round" opacity="0.55"/>` + shineArc(-74);
  }
}

// Expressive Anime/Chibi Eyes, Brows, Nose, Mouth, Facial Hair
function renderFace(cfg) {
  const { cx, hy, gender, expr, facialHair, age } = cfg;
  const isFemale = gender === 'F';
  const lx = cx - 22;
  const rx = cx + 52;
  const ey = hy + 18;
  const browColor = cfg.browColor || (age === 'elder' ? '#64748b' : mixHex(cfg.hairColor || '#1e293b', '#0f172a', 0.4));

  // Cheek rosy blush + glossy anime highlight pills
  const blush = `
    <ellipse cx="${cx - 56}" cy="${hy + 48}" rx="28" ry="16" fill="url(#gBlush)"/>
    <ellipse cx="${cx + 76}" cy="${hy + 46}" rx="22" ry="14" fill="url(#gBlush)"/>
    <ellipse cx="${cx - 64}" cy="${hy + 40}" rx="8" ry="4.5" transform="rotate(-14 ${cx - 64} ${hy + 40})" fill="#ffffff" opacity="0.72"/>
    <ellipse cx="${cx + 81}" cy="${hy + 39}" rx="6" ry="3.5" transform="rotate(14 ${cx + 81} ${hy + 39})" fill="#ffffff" opacity="0.65"/>`;

  // Eyes renderer
  const drawSingleEye = (x, y, scaleX, isLeft) => {
    if (expr === 'wink' && !isLeft) {
      return `
        <path d="M ${x - 20 * scaleX} ${y + 2} Q ${x} ${y - 16} ${x + 20 * scaleX} ${y + 4}"
              fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>
        ${isFemale ? `<path d="M ${x + 15 * scaleX} ${y + 1} L ${x + 25 * scaleX} ${y - 6}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` : ''}`;
    }
    if (expr === 'warm_closed') {
      return `
        <path d="M ${x - 20 * scaleX} ${y + 4} Q ${x} ${y - 14} ${x + 20 * scaleX} ${y + 4}"
              fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
    }

    const w = (isFemale ? 23 : 21) * scaleX;
    const h = isFemale ? 24 : (expr === 'shocked' ? 23 : 19);
    const irisR = isFemale ? 15.8 : (expr === 'shocked' ? 10.5 : 13.5);
    const irisX = x + 3 * scaleX;
    const irisY = y + (isFemale ? 2 : 1);

    // Winged eyelashes for female anime eyes!
    const lashes = isFemale
      ? (isLeft
        ? `<path d="M ${x - w - 3} ${y - 5} C ${x - w * 0.4} ${y - h - 7}, ${x + w * 0.5} ${y - h - 6}, ${x + w + 2} ${y - 5}" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
           <path d="M ${x - w - 1} ${y - 6} L ${x - w - 11} ${y - 15}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
           <path d="M ${x - w + 4} ${y - 13} L ${x - w - 4} ${y - 22}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`
        : `<path d="M ${x - w - 2} ${y - 5} C ${x - w * 0.4} ${y - h - 6}, ${x + w * 0.5} ${y - h - 7}, ${x + w + 3} ${y - 5}" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>
           <path d="M ${x + w + 1} ${y - 6} L ${x + w + 11} ${y - 15}" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
           <path d="M ${x + w - 4} ${y - 13} L ${x + w + 4} ${y - 22}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`)
      : `<path d="M ${x - w - 2} ${y - 3} Q ${x} ${y - h - 7} ${x + w + 2} ${y - 3}" fill="none" stroke="${INK}" stroke-width="7.5" stroke-linecap="round"/>`;

    // Clean seamless half-lidded smug eyelid matching face skin!
    const skinTone = cfg.skin || '#ffe0c7';
    const smugLid = expr === 'smug'
      ? `<path d="M ${x - w - 2} ${y - 2} A ${w + 2} ${h + 2} 0 0 1 ${x + w + 2} ${y - 2} Q ${x} ${y + 2} ${x - w - 2} ${y - 2} Z" fill="${skinTone}"/>
         <path d="M ${x - w - 3} ${y - 2} Q ${x} ${y + 2} ${x + w + 3} ${y - 2}" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>`
      : '';

    return `
      <!-- Sclera -->
      <ellipse cx="${x}" cy="${y + 1}" rx="${w}" ry="${h}" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
      <!-- Soft upper sclera shadow strictly inside the ellipse! -->
      <path d="M ${x - w + 3} ${y - 4} A ${w - 3} ${h - 3} 0 0 1 ${x + w - 3} ${y - 4} Q ${x} ${y - h + 11} ${x - w + 3} ${y - 4} Z" fill="#cbd5e1" opacity="0.52"/>
      <!-- Vibrant gradient iris -->
      <ellipse cx="${irisX}" cy="${irisY}" rx="${irisR * scaleX}" ry="${irisR}" fill="url(#gEye)" stroke="${INK}" stroke-width="2.2"/>
      <!-- Luminous lower-iris anime glow crescent -->
      <path d="M ${irisX - irisR * 0.65 * scaleX} ${irisY + irisR * 0.35} Q ${irisX} ${irisY + irisR * 0.92} ${irisX + irisR * 0.65 * scaleX} ${irisY + irisR * 0.35}"
            fill="none" stroke="#fff3d6" stroke-width="${isFemale ? 4.4 : 3.2}" stroke-linecap="round" opacity="0.78"/>
      <!-- Deep pupil -->
      <ellipse cx="${irisX}" cy="${irisY - 0.5}" rx="${irisR * 0.46 * scaleX}" ry="${irisR * 0.5}" fill="#0c0a18"/>
      <!-- Primary big white specular highlight -->
      <circle cx="${irisX - irisR * 0.38 * scaleX}" cy="${irisY - irisR * 0.38}" r="${isFemale ? 5.8 : 4.6}" fill="#ffffff"/>
      <!-- Secondary bottom-right sparkle highlight (iconic double specular!) -->
      <circle cx="${irisX + irisR * 0.38 * scaleX}" cy="${irisY + irisR * 0.34}" r="${isFemale ? 3.3 : 2.3}" fill="#ffffff" opacity="0.95"/>
      ${isFemale ? `<circle cx="${irisX + irisR * 0.42 * scaleX}" cy="${irisY - irisR * 0.44}" r="2.2" fill="#ffffff" opacity="0.85"/>` : ''}
      ${smugLid}
      ${lashes}
      <!-- Subtle lower lash accent -->
      <path d="M ${x - w * 0.55} ${y + h + 1} Q ${x} ${y + h + 4} ${x + w * 0.55} ${y + h + 1}" fill="none" stroke="${INK_SOFT}" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>`;
  };

  const eyes = drawSingleEye(lx, ey, 1.0, true) + drawSingleEye(rx, ey - 1, 0.88, false);

  // Eyebrows based on expression
  let brows = '';
  const bw = isFemale ? 6.5 : 10;
  if (expr === 'fierce' || expr === 'stern') {
    brows = `
      <path d="M ${lx - 26} ${ey - 34} Q ${lx} ${ey - 38} ${lx + 24} ${ey - 24}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx - 22} ${ey - 24} Q ${rx + 2} ${ey - 38} ${rx + 22} ${ey - 34}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  } else if (expr === 'nervous' || expr === 'shocked' || expr === 'squished') {
    brows = `
      <path d="M ${lx - 24} ${ey - 26} Q ${lx} ${ey - 40} ${lx + 22} ${ey - 38}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx - 20} ${ey - 38} Q ${rx + 2} ${ey - 40} ${rx + 22} ${ey - 26}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  } else {
    brows = `
      <path d="M ${lx - 24} ${ey - 30} Q ${lx} ${ey - 42} ${lx + 24} ${ey - 32}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>
      <path d="M ${rx - 20} ${ey - 32} Q ${rx + 2} ${ey - 42} ${rx + 22} ${ey - 30}" fill="none" stroke="${browColor}" stroke-width="${bw}" stroke-linecap="round"/>`;
  }

  // Subtle elder forehead/cheek lines
  const elderLines = age === 'elder' ? `
    <path d="M ${cx - 12} ${hy - 28} Q ${cx + 12} ${hy - 32} ${cx + 34} ${hy - 28}" fill="none" stroke="#9e634e" stroke-width="2.6" stroke-linecap="round" opacity="0.5"/>
    <path d="M ${cx - 46} ${hy + 52} Q ${cx - 40} ${hy + 66} ${cx - 30} ${hy + 74}" fill="none" stroke="#9e634e" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>
    <path d="M ${cx + 68} ${hy + 50} Q ${cx + 66} ${hy + 64} ${cx + 58} ${hy + 72}" fill="none" stroke="#9e634e" stroke-width="2.6" stroke-linecap="round" opacity="0.45"/>` : '';

  // Cute 3/4 chibi nose
  const nose = `<path d="M ${cx + 22} ${hy + 30} Q ${cx + 29} ${hy + 39} ${cx + 21} ${hy + 43}" fill="none" stroke="#9b5644" stroke-width="4" stroke-linecap="round"/>`;

  // Expressive Mouths
  const mx = cx + 18;
  const my = hy + 64;
  let mouth = '';
  switch (expr) {
    case 'big_toothy_grin': // Klinsmann huge gleaming Hollywood toothy grin!
      mouth = `
        <path d="M ${mx - 34} ${my - 6} Q ${mx} ${my + 2} ${mx + 34} ${my - 8}
                 C ${mx + 32} ${my + 26}, ${mx - 30} ${my + 26}, ${mx - 34} ${my - 6} Z"
              fill="#ffffff" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M ${mx - 26} ${my + 8} Q ${mx} ${my + 12} ${mx + 26} ${my + 7}" fill="none" stroke="#94a3b8" stroke-width="2.5" stroke-linecap="round"/>
        ${sparkle(mx + 38, my - 4, 14, '#ffffff', '#f59e0b')}`;
      break;
    case 'happy_open':
    case 'wink':
      mouth = `
        <path d="M ${mx - 22} ${my - 4} Q ${mx} ${my + 2} ${mx + 22} ${my - 6}
                 C ${mx + 20} ${my + 22}, ${mx - 18} ${my + 22}, ${mx - 22} ${my - 4} Z"
              fill="#b91c4b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M ${mx - 13} ${my + 9} Q ${mx} ${my + 2} ${mx + 13} ${my + 9} Q ${mx} ${my + 19} ${mx - 13} ${my + 9} Z"
              fill="#ff85a2"/>
        <path d="M ${mx - 17} ${my - 2} Q ${mx} ${my + 3} ${mx + 17} ${my - 3}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case 'fierce':
      mouth = `
        <path d="M ${mx - 24} ${my + 6} Q ${mx} ${my - 10} ${mx + 24} ${my + 4}
                 Q ${mx + 20} ${my + 22} ${mx} ${my + 20} Q ${mx - 20} ${my + 22} ${mx - 24} ${my + 6} Z"
              fill="#9f1239" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M ${mx - 16} ${my + 4} Q ${mx} ${my - 3} ${mx + 16} ${my + 3}" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>`;
      break;
    case 'stern':
      mouth = `
        <path d="M ${mx - 20} ${my + 4} Q ${mx} ${my - 2} ${mx + 20} ${my + 3}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
        <path d="M ${mx - 8} ${my + 12} Q ${mx} ${my + 15} ${mx + 8} ${my + 12}" fill="none" stroke="#9e634e" stroke-width="2.5" stroke-linecap="round"/>`;
      break;
    case 'smug':
      mouth = `
        <path d="M ${mx - 18} ${my + 3} Q ${mx + 4} ${my + 9} ${mx + 22} ${my - 4}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
      break;
    case 'shocked':
      mouth = `
        <path d="M ${mx - 22} ${my + 8} Q ${mx - 10} ${my - 10} ${mx} ${my - 4} Q ${mx + 10} ${my - 10} ${mx + 22} ${my + 8}
                 Q ${mx + 14} ${my + 24} ${mx} ${my + 22} Q ${mx - 14} ${my + 24} ${mx - 22} ${my + 8} Z"
              fill="#881337" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M ${mx - 12} ${my + 14} Q ${mx} ${my + 8} ${mx + 12} ${my + 14} Q ${mx} ${my + 21} ${mx - 12} ${my + 14} Z" fill="#fb7185"/>`;
      break;
    case 'nervous':
    case 'squished':
      mouth = `
        <path d="M ${mx - 18} ${my + 6} Q ${mx - 9} ${my - 2} ${mx} ${my + 6} Q ${mx + 9} ${my - 2} ${mx + 18} ${my + 5}"
              fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      break;
    case 'glam_lips':
      mouth = `
        <path d="M ${mx - 18} ${my} Q ${mx - 7} ${my - 8} ${mx} ${my - 3} Q ${mx + 7} ${my - 8} ${mx + 18} ${my}
                 Q ${mx} ${my + 16} ${mx - 18} ${my} Z"
              fill="${cfg.lipColor || '#f43f5e'}" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
        <ellipse cx="${mx - 3}" cy="${my + 4}" rx="6" ry="2.2" fill="#ffffff" opacity="0.72"/>`;
      break;
    case 'shush':
      mouth = `<circle cx="${mx}" cy="${my + 3}" r="7" fill="#f472b6" stroke="${INK}" stroke-width="4"/>`;
      break;
    default: // cheerful warm chibi smile
      mouth = isFemale
        ? `<path d="M ${mx - 16} ${my} Q ${mx} ${my + 13} ${mx + 18} ${my - 2}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
           <path d="M ${mx - 9} ${my + 5} Q ${mx + 1} ${my + 11} ${mx + 10} ${my + 4}" fill="none" stroke="#fb7185" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>`
        : `<path d="M ${mx - 19} ${my} Q ${mx} ${my + 13} ${mx + 21} ${my - 2}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`;
      break;
  }

  // Facial hair (Chimchakman scruffy beard / Kim Egg flowing fake white wizard beard!)
  let beard = '';
  if (facialHair === 'scruffy') {
    beard = `
      <g clip-path="url(#clipHead)">
        <path d="M ${cx - 46} ${hy + 54} C ${cx - 42} ${hy + 94}, ${cx + 12} ${hy + 102}, ${cx + 68} ${hy + 86}
                 C ${cx + 76} ${hy + 70}, ${cx + 76} ${hy + 54}, ${cx + 70} ${hy + 50}
                 C ${cx + 56} ${hy + 78}, ${cx + 28} ${hy + 86}, ${cx + 14} ${hy + 84}
                 C ${cx - 10} ${hy + 86}, ${cx - 32} ${hy + 74}, ${cx - 46} ${hy + 54} Z"
              fill="#475569" opacity="0.3"/>
      </g>
      <!-- Mustache & chin scruff strokes -->
      <path d="M ${mx - 22} ${my - 11} Q ${mx} ${my - 16} ${mx + 22} ${my - 11}" fill="none" stroke="#1e293b" stroke-width="5" stroke-linecap="round"/>
      <path d="M ${mx - 14} ${my + 18} Q ${mx} ${my + 26} ${mx + 16} ${my + 17}" fill="none" stroke="#1e293b" stroke-width="5.5" stroke-linecap="round"/>
      <line x1="${mx - 24}" y1="${my + 10}" x2="${mx - 20}" y2="${my + 16}" stroke="#334155" stroke-width="3" stroke-linecap="round"/>
      <line x1="${mx + 24}" y1="${my + 9}" x2="${mx + 21}" y2="${my + 15}" stroke="#334155" stroke-width="3" stroke-linecap="round"/>`;
  } else if (facialHair === 'fake_white_beard') {
    // Kim Egg's iconic dramatic fake flowing pure-white beard!
    beard = `
      <path d="M ${cx - 56} ${hy + 44}
               C ${cx - 64} ${hy + 92}, ${cx - 46} ${hy + 154}, ${cx - 12} ${hy + 182}
               L ${cx - 2} ${hy + 160} L ${cx + 18} ${hy + 194}
               L ${cx + 36} ${hy + 162} L ${cx + 52} ${hy + 180}
               C ${cx + 82} ${hy + 144}, ${cx + 90} ${hy + 90}, ${cx + 82} ${hy + 42}
               Q ${cx + 50} ${hy + 60} ${cx + 18} ${hy + 48}
               Q ${cx - 20} ${hy + 62} ${cx - 56} ${hy + 44} Z"
            fill="url(#gWhite)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <path d="M ${cx - 18} ${hy + 90} Q ${cx - 8} ${hy + 134} ${cx - 4} ${hy + 158}" fill="none" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M ${cx + 18} ${hy + 88} Q ${cx + 22} ${hy + 134} ${cx + 18} ${hy + 174}" fill="none" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M ${cx + 48} ${hy + 86} Q ${cx + 54} ${hy + 124} ${cx + 46} ${hy + 158}" fill="none" stroke="#94a3b8" stroke-width="4.5" stroke-linecap="round"/>
      <!-- Big fluffy mustache -->
      <path d="M ${mx - 42} ${my - 4} C ${mx - 26} ${my - 22}, ${mx - 4} ${my - 14}, ${mx} ${my - 6}
               C ${mx + 6} ${my - 14}, ${mx + 28} ${my - 22}, ${mx + 44} ${my - 4}
               C ${mx + 30} ${my + 14}, ${mx + 8} ${my + 10}, ${mx} ${my + 4}
               C ${mx - 8} ${my + 10}, ${mx - 30} ${my + 14}, ${mx - 42} ${my - 4} Z"
            fill="#ffffff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  }

  return blush + elderLines + eyes + brows + nose + (facialHair === 'fake_white_beard' ? beard : mouth + beard);
}

// Accessories: glasses, tinted glasses, sport wraparound sunglasses, designer shades, hoop earrings, sweat drops, headset, caps, visors, helmet, hood
function renderAccessories(cfg) {
  const { cx, hy } = cfg;
  const lx = cx - 22;
  const rx = cx + 52;
  const ey = hy + 18;
  const list = Array.isArray(cfg.accessories) ? cfg.accessories : [];
  let svg = '';

  for (const acc of list) {
    if (acc === 'round_glasses') {
      svg += `
        <g stroke="${INK}" stroke-width="5.5" fill="#e0f2fe" fill-opacity="0.22">
          <circle cx="${lx}" cy="${ey + 1}" r="28"/>
          <circle cx="${rx}" cy="${ey}" r="25"/>
          <path d="M ${lx + 28} ${ey} Q ${cx + 15} ${ey - 8} ${rx - 25} ${ey}" fill="none"/>
          <line x1="${lx - 28}" y1="${ey - 2}" x2="${cx - 96}" y2="${ey - 10}"/>
        </g>
        <path d="M ${lx - 14} ${ey - 14} L ${lx - 4} ${ey - 18}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
        <path d="M ${rx - 10} ${ey - 14} L ${rx} ${ey - 18}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>`;
    } else if (acc === 'rect_glasses') {
      svg += `
        <g stroke="${INK}" stroke-width="6" fill="#dbeafe" fill-opacity="0.2">
          <rect x="${lx - 29}" y="${ey - 21}" width="58" height="42" rx="11"/>
          <rect x="${rx - 25}" y="${ey - 21}" width="51" height="41" rx="11"/>
          <line x1="${lx + 29}" y1="${ey - 4}" x2="${rx - 25}" y2="${ey - 4}"/>
          <line x1="${lx - 29}" y1="${ey - 6}" x2="${cx - 98}" y2="${ey - 12}"/>
        </g>
        <line x1="${lx - 18}" y1="${ey - 12}" x2="${lx - 8}" y2="${ey - 12}" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85"/>`;
    } else if (acc === 'tinted_glasses') {
      // Park Ji-won signature dark tinted amber/charcoal intel glasses!
      svg += `
        <g stroke="#1e293b" stroke-width="6.5">
          <rect x="${lx - 31}" y="${ey - 22}" width="62" height="44" rx="13" fill="#3b2f2f" fill-opacity="0.72"/>
          <rect x="${rx - 26}" y="${ey - 22}" width="54" height="43" rx="13" fill="#3b2f2f" fill-opacity="0.72"/>
          <line x1="${lx + 31}" y1="${ey - 4}" x2="${rx - 26}" y2="${ey - 4}"/>
          <line x1="${lx - 31}" y1="${ey - 6}" x2="${cx - 98}" y2="${ey - 12}"/>
        </g>
        <path d="M ${lx - 20} ${ey - 12} L ${lx - 2} ${ey - 12} L ${lx - 14} ${ey + 6}" fill="none" stroke="#fde68a" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>
        <path d="M ${rx - 15} ${ey - 12} L ${rx + 2} ${ey - 12}" fill="none" stroke="#fde68a" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>`;
    } else if (acc === 'sport_sunglasses') {
      // Kim Egg iconic black wraparound sport sunglasses!
      svg += `
        <path d="M ${cx - 100} ${ey - 12} L ${lx - 34} ${ey - 20}
                 C ${lx} ${ey - 28}, ${cx + 15} ${ey - 24}, ${rx + 28} ${ey - 20}
                 C ${rx + 36} ${ey + 4}, ${rx + 24} ${ey + 24}, ${rx - 6} ${ey + 22}
                 C ${cx + 22} ${ey + 20}, ${cx + 18} ${ey + 4}, ${cx + 12} ${ey + 4}
                 C ${cx + 6} ${ey + 4}, ${cx} ${ey + 22}, ${lx - 18} ${ey + 22}
                 C ${lx - 42} ${ey + 22}, ${lx - 44} ${ey - 4}, ${lx - 34} ${ey - 20} Z"
              fill="#0f172a" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/>
        <path d="M ${lx - 24} ${ey - 10} L ${lx + 6} ${ey - 12} L ${lx - 12} ${ey + 8} Z" fill="#38bdf8" opacity="0.5"/>
        <path d="M ${rx - 12} ${ey - 10} L ${rx + 18} ${ey - 12} L ${rx + 2} ${ey + 8} Z" fill="#38bdf8" opacity="0.5"/>`;
    } else if (acc === 'chic_sunglasses') {
      // Daechi Mom oversized designer cat-eye shades!
      svg += `
        <g stroke="#1e1b4b" stroke-width="6">
          <path d="M ${lx - 36} ${ey - 20} C ${lx - 18} ${ey - 30}, ${lx + 24} ${ey - 26}, ${lx + 30} ${ey - 8} C ${lx + 28} ${ey + 24}, ${lx - 24} ${ey + 28}, ${lx - 36} ${ey - 20} Z" fill="#1e1b4b" fill-opacity="0.88"/>
          <path d="M ${rx - 26} ${ey - 8} C ${rx - 20} ${ey - 26}, ${rx + 18} ${ey - 30}, ${rx + 34} ${ey - 20} C ${rx + 26} ${ey + 28}, ${rx - 24} ${ey + 24}, ${rx - 26} ${ey - 8} Z" fill="#1e1b4b" fill-opacity="0.88"/>
          <line x1="${lx + 28}" y1="${ey - 8}" x2="${rx - 24}" y2="${ey - 8}" stroke="url(#gGold)" stroke-width="5"/>
          <line x1="${lx - 34}" y1="${ey - 12}" x2="${cx - 98}" y2="${ey - 12}" stroke="url(#gGold)" stroke-width="6"/>
        </g>
        <path d="M ${lx - 22} ${ey - 12} L ${lx + 6} ${ey - 14} L ${lx - 8} ${ey + 8}" fill="none" stroke="#f9a8d4" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>
        <path d="M ${rx - 10} ${ey - 12} L ${rx + 16} ${ey - 14}" fill="none" stroke="#f9a8d4" stroke-width="4.5" stroke-linecap="round" opacity="0.65"/>`;
    } else if (acc === 'hoop_earrings') {
      // Lee Young-ji big gold hoop earrings!
      svg += `
        <circle cx="${cx - 104}" cy="${hy + 50}" r="18" fill="none" stroke="${INK}" stroke-width="11"/>
        <circle cx="${cx - 104}" cy="${hy + 50}" r="18" fill="none" stroke="url(#gGold)" stroke-width="6"/>
        <path d="M ${cx - 116} ${hy + 42} Q ${cx - 114} ${hy + 34} ${cx - 104} ${hy + 33}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>`;
    } else if (acc === 'pearl_earrings') {
      svg += `<circle cx="${cx - 102}" cy="${hy + 40}" r="8" fill="url(#gWhite)" stroke="${INK}" stroke-width="4"/>`;
    } else if (acc === 'headset') {
      svg += `
        <path d="M ${cx - 106} ${hy + 16} C ${cx - 124} ${hy - 78}, ${cx - 56} ${hy - 130}, ${cx + 12} ${hy - 128} C ${cx + 68} ${hy - 126}, ${cx + 106} ${hy - 92}, ${cx + 110} ${hy - 28}"
              fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
        <path d="M ${cx - 106} ${hy + 16} C ${cx - 124} ${hy - 78}, ${cx - 56} ${hy - 130}, ${cx + 12} ${hy - 128}"
              fill="none" stroke="#475569" stroke-width="5" stroke-linecap="round"/>
        <ellipse cx="${cx - 106}" cy="${hy + 22}" rx="15" ry="22" fill="#334155" stroke="${INK}" stroke-width="6"/>
        <path d="M ${cx - 98} ${hy + 38} Q ${cx - 44} ${hy + 82} ${cx + 4} ${hy + 70}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
        <ellipse cx="${cx + 6}" cy="${hy + 70}" rx="9" ry="6" fill="#0f172a" stroke="${INK}" stroke-width="4"/>`;
    } else if (acc === 'sweat_drops') {
      svg += `
        <path d="M ${cx - 82} ${hy - 12} Q ${cx - 96} ${hy + 14} ${cx - 82} ${hy + 22} Q ${cx - 68} ${hy + 14} ${cx - 82} ${hy - 12} Z"
              fill="#38bdf8" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="${cx - 86}" cy="${hy + 10}" r="3.5" fill="#ffffff"/>
        <path d="M ${cx + 96} ${hy - 36} Q ${cx + 85} ${hy - 14} ${cx + 96} ${hy - 8} Q ${cx + 107} ${hy - 14} ${cx + 96} ${hy - 36} Z"
              fill="#7dd3fc" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`;
    } else if (acc === 'la_cap') {
      // Min Hee-jin iconic royal-blue "LA" baseball cap!!
      svg += `
        <path d="M ${cx - 110} ${hy - 32}
                 C ${cx - 114} ${hy - 114}, ${cx - 56} ${hy - 142}, ${cx + 8} ${hy - 140}
                 C ${cx + 76} ${hy - 138}, ${cx + 112} ${hy - 96}, ${cx + 106} ${hy - 34} Z"
              fill="#1d4ed8" stroke="${INK}" stroke-width="10.5" stroke-linejoin="round"/>
        <path d="M ${cx - 86} ${hy - 98} Q ${cx - 12} ${hy - 132} ${cx + 58} ${hy - 104}" fill="none" stroke="#60a5fa" stroke-width="8" stroke-linecap="round" opacity="0.6"/>
        <!-- Cap brim sweeping forward-right -->
        <path d="M ${cx - 84} ${hy - 34} C ${cx - 24} ${hy - 62}, ${cx + 96} ${hy - 62}, ${cx + 158} ${hy - 22}
                 C ${cx + 118} ${hy - 10}, ${cx + 22} ${hy - 22}, ${cx - 84} ${hy - 34} Z"
              fill="#1e40af" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <circle cx="${cx + 4}" cy="${hy - 140}" r="9" fill="#1e3a8a" stroke="${INK}" stroke-width="5"/>
        <!-- Iconic white LA monogram -->
        <text x="${cx + 16}" y="${hy - 66}" text-anchor="middle" font-family="Georgia, serif" font-weight="900" font-size="44" fill="#ffffff" stroke="${INK}" stroke-width="3">LA</text>`;
    } else if (acc === 'pd_cap' || acc === 'worker_cap') {
      const capCol = cfg.capColor || '#1e293b';
      const capR = ramp(capCol);
      svg += `
        <path d="M ${cx - 108} ${hy - 34} C ${cx - 110} ${hy - 112}, ${cx - 54} ${hy - 138}, ${cx + 8} ${hy - 136}
                 C ${cx + 72} ${hy - 134}, ${cx + 108} ${hy - 96}, ${cx + 104} ${hy - 36} Z"
              fill="${capR.base}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M ${cx - 72} ${hy - 36} C ${cx - 10} ${hy - 58}, ${cx + 96} ${hy - 56}, ${cx + 148} ${hy - 22}
                 C ${cx + 108} ${hy - 12}, ${cx + 20} ${hy - 24}, ${cx - 72} ${hy - 36} Z"
              fill="${capR.sh}" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
        <path d="M ${cx - 70} ${hy - 98} Q ${cx} ${hy - 126} ${cx + 58} ${hy - 98}" fill="none" stroke="${capR.hi}" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
        ${cfg.capBadge ? `<text x="${cx + 16}" y="${hy - 68}" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="28" fill="#fef08a" stroke="${INK}" stroke-width="2.5">${cfg.capBadge}</text>` : ''}`;
    } else if (acc === 'sport_visor') {
      // Park runner athletic visor!
      svg += `
        <path d="M ${cx - 104} ${hy - 36} Q ${cx + 4} ${hy - 70} ${cx + 106} ${hy - 36} L ${cx + 100} ${hy - 16} Q ${cx + 4} ${hy - 46} ${cx - 100} ${hy - 16} Z"
              fill="url(#gAccent)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M ${cx - 64} ${hy - 28} C ${cx + 8} ${hy - 54}, ${cx + 106} ${hy - 52}, ${cx + 154} ${hy - 16}
                 C ${cx + 114} ${hy - 4}, ${cx + 24} ${hy - 18}, ${cx - 64} ${hy - 28} Z"
              fill="${mixHex(cfg.accentColor || '#fb7185', '#ffffff', 0.2)}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
    } else if (acc === 'headband') {
      svg += `
        <path d="M ${cx - 100} ${hy - 32} Q ${cx + 6} ${hy - 56} ${cx + 102} ${hy - 30} L ${cx + 98} ${hy - 12} Q ${cx + 6} ${hy - 36} ${cx - 98} ${hy - 14} Z"
              fill="url(#gAccent)" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>`;
    } else if (acc === 'delivery_helmet') {
      // Glossy mint/cyan full-face delivery helmet with open visor!
      svg += `
        <path d="M ${cx - 114} ${hy + 44}
                 C ${cx - 134} ${hy - 48}, ${cx - 80} ${hy - 136}, ${cx + 8} ${hy - 136}
                 C ${cx + 94} ${hy - 136}, ${cx + 132} ${hy - 56}, ${cx + 114} ${hy + 38}
                 L ${cx + 92} ${hy + 26} C ${cx + 100} ${hy - 28}, ${cx + 76} ${hy - 62}, ${cx + 12} ${hy - 62}
                 C ${cx - 56} ${hy - 62}, ${cx - 92} ${hy - 20}, ${cx - 86} ${hy + 36} Z"
              fill="url(#gOutfit)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <!-- Glossy translucent lifted visor -->
        <path d="M ${cx - 88} ${hy - 42} C ${cx - 42} ${hy - 98}, ${cx + 58} ${hy - 98}, ${cx + 112} ${hy - 36}
                 Q ${cx + 16} ${hy - 58} ${cx - 88} ${hy - 42} Z"
              fill="#0f172a" fill-opacity="0.72" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M ${cx - 54} ${hy - 102} Q ${cx + 10} ${hy - 126} ${cx + 70} ${hy - 98}" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round" opacity="0.72"/>
        <!-- Racing stripe -->
        <path d="M ${cx - 14} ${hy - 136} L ${cx + 14} ${hy - 136} L ${cx + 10} ${hy - 80} L ${cx - 10} ${hy - 80} Z" fill="#facc15" stroke="${INK}" stroke-width="4"/>`;
    } else if (acc === 'raincoat_hood') {
      // Bright yellow raincoat hood wrapping head!
      svg += `
        <path d="M ${cx - 116} ${hy + 92}
                 C ${cx - 142} ${hy + 12}, ${cx - 122} ${hy - 124}, ${cx + 6} ${hy - 130}
                 C ${cx + 102} ${hy - 134}, ${cx + 132} ${hy - 42}, ${cx + 114} ${hy + 56}
                 L ${cx + 96} ${hy + 44} C ${cx + 108} ${hy - 26}, ${cx + 82} ${hy - 92}, ${cx + 8} ${hy - 94}
                 C ${cx - 66} ${hy - 96}, ${cx - 104} ${hy - 24}, ${cx - 94} ${hy + 76} Z"
              fill="url(#gOutfit)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
        <path d="M ${cx - 68} ${hy - 102} Q ${cx + 8} ${hy - 124} ${cx + 74} ${hy - 92}" fill="none" stroke="#fef9c3" stroke-width="8" stroke-linecap="round" opacity="0.78"/>`;
    } else if (acc === 'cherry_beret') {
      svg += `
        <path d="M ${cx - 102} ${hy - 48} C ${cx - 114} ${hy - 122}, ${cx - 18} ${hy - 146}, ${cx + 68} ${hy - 112}
                 C ${cx + 108} ${hy - 96}, ${cx + 114} ${hy - 56}, ${cx + 88} ${hy - 44}
                 Q ${cx} ${hy - 72} ${cx - 102} ${hy - 48} Z"
              fill="#fbcfe8" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
        <path d="M ${cx - 4} ${hy - 130} L ${cx + 4} ${hy - 144}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <path d="M ${cx - 66} ${hy - 96} Q ${cx} ${hy - 120} ${cx + 56} ${hy - 94}" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.7"/>`;
    }
  }

  return svg;
}

// Sculpted chibi hand at (x, y)
export function chibiHand(x, y, skin, angle = 0, grip = false) {
  const skinHi = mixHex(skin || '#ffe0c7', '#ffffff', 0.35);
  const skinSh = mixHex(skin || '#ffe0c7', '#c26d53', 0.3);
  return `
    <g transform="translate(${x}, ${y}) rotate(${angle})">
      <ellipse cx="0" cy="0" rx="22" ry="19" fill="${skin || '#ffe0c7'}" stroke="${INK}" stroke-width="8.5"/>
      <path d="M -14 8 Q 0 18 16 10" fill="none" stroke="${skinSh}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      <ellipse cx="-6" cy="-7" rx="8" ry="4.5" fill="${skinHi}" opacity="0.75"/>
      ${grip ? `
        <path d="M -8 -14 C -18 -20, -24 -6, -12 0" fill="${skin || '#ffe0c7'}" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
        <line x1="2" y1="-4" x2="12" y2="-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <line x1="2" y1="5" x2="12" y2="5" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`
      : `
        <path d="M -10 -12 C -22 -18, -22 -2, -10 2" fill="${skin || '#ffe0c7'}" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>`}
    </g>`;
}

// Body, Outfit, Arms, Legs, Shoes
function renderBody(cfg) {
  const { cx, outfitType, outfitColor, accentColor, pantsColor, skin, gender, armPose } = cfg;
  const outfit = ramp(outfitColor || '#1e3a8a');
  const accent = ramp(accentColor || '#ef4444');
  const skinCol = skin || '#ffe0c7';
  const skinSh = mixHex(skinCol, '#c26d53', 0.35);
  const isSkirt = outfitType === 'idol_skirt' || outfitType === 'cardigan_skirt' || outfitType === 'spring_dress';

  // ---- LEGS & SHOES ----
  let legs = '';
  if (isSkirt) {
    // Cute chibi legs + socks + mary-janes/boots
    legs = `
      <!-- Left leg -->
      <path d="M ${cx - 38} 454 L ${cx - 48} 526 L ${cx - 22} 526 L ${cx - 12} 454 Z" fill="${skinCol}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Right leg -->
      <path d="M ${cx + 16} 454 L ${cx + 24} 526 L ${cx + 50} 526 L ${cx + 42} 454 Z" fill="${skinCol}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
      <!-- Cute white socks -->
      <rect x="${cx - 50}" y="498" width="30" height="30" rx="5" fill="url(#gWhite)" stroke="${INK}" stroke-width="7"/>
      <rect x="${cx + 22}" y="498" width="30" height="30" rx="5" fill="url(#gWhite)" stroke="${INK}" stroke-width="7"/>`;
  } else {
    legs = `
      <!-- Left trouser leg -->
      <path d="M ${cx - 50} 444 L ${cx - 60} 526 L ${cx - 18} 526 L ${cx - 4} 448 Z" fill="url(#gPants)" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
      <!-- Right trouser leg -->
      <path d="M ${cx + 4} 448 L ${cx + 18} 526 L ${cx + 60} 526 L ${cx + 52} 444 Z" fill="url(#gPants)" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
      <line x1="${cx - 38}" y1="484" x2="${cx - 26}" y2="490" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
      <line x1="${cx + 36}" y1="484" x2="${cx + 24}" y2="490" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>`;
  }

  const shoes = `
    <!-- Left shoe -->
    <path d="M ${cx - 66} 524 C ${cx - 72} 546, ${cx - 62} 558, ${cx - 32} 558 C ${cx - 10} 558, ${cx - 4} 546, ${cx - 14} 524 Z"
          fill="url(#gShoe)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <ellipse cx="${cx - 44}" cy="536" rx="11" ry="4" fill="#ffffff" opacity="0.45"/>
    <!-- Right shoe (pointing slightly right) -->
    <path d="M ${cx + 14} 524 C ${cx + 10} 546, ${cx + 18} 558, ${cx + 50} 558 C ${cx + 76} 558, ${cx + 80} 542, ${cx + 62} 524 Z"
          fill="url(#gShoe)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <ellipse cx="${cx + 48}" cy="536" rx="13" ry="4.5" fill="#ffffff" opacity="0.45"/>`;

  // ---- BACK-LEFT ARM ----
  const sleeveFill = outfitType === 'gym_tank' ? skinCol : (outfitType === 'striped_tee' ? '#ffffff' : 'url(#gOutfit)');
  let leftArm = '';
  if (armPose === 'both_raised' || armPose === 'dancer') {
    leftArm = `
      <path d="M ${cx - 58} 348 C ${cx - 98} 336, ${cx - 122} 308, ${cx - 124} 282 L ${cx - 94} 286 C ${cx - 90} 306, ${cx - 72} 320, ${cx - 50} 330 Z"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
      ${chibiHand(cx - 110, 276, skinCol, -25, false)}`;
  } else if (armPose === 'dual_hold' || armPose === 'dumbbell' || armPose === 'tray_two_hands') {
    leftArm = `
      <path d="M ${cx - 56} 344 C ${cx - 96} 354, ${cx - 122} 380, ${cx - 118} 412 L ${cx - 86} 406 C ${cx - 88} 388, ${cx - 70} 374, ${cx - 50} 368 Z"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
      ${chibiHand(cx - 106, 404, skinCol, -18, true)}`;
  } else {
    // Classic confident chibi left arm resting slightly back/on hip
    leftArm = `
      <path d="M ${cx - 56} 342 C ${cx - 92} 360, ${cx - 104} 398, ${cx - 86} 428 L ${cx - 56} 418 C ${cx - 68} 398, ${cx - 64} 378, ${cx - 46} 364 Z"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
      ${chibiHand(cx - 74, 428, skinCol, 15, false)}`;
  }

  // ---- TORSO OUTFIT (soft rounded sloping chibi shoulders!) ----
  const torsoPath = `M ${cx - 32} 326 C ${cx - 58} 328, ${cx - 72} 342, ${cx - 70} 374 L ${cx - 72} 450 C ${cx - 72} 462, ${cx - 58} 466, ${cx - 38} 466 L ${cx + 40} 466 C ${cx + 60} 466, ${cx + 74} 462, ${cx + 74} 450 L ${cx + 70} 374 C ${cx + 72} 342, ${cx + 58} 328, ${cx + 34} 326 Z`;
  const blousePath = `M ${cx - 30} 326 C ${cx - 54} 328, ${cx - 64} 342, ${cx - 62} 372 L ${cx - 58} 414 L ${cx + 62} 414 L ${cx + 64} 372 C ${cx + 66} 342, ${cx + 54} 328, ${cx + 32} 326 Z`;
  let torso = '';
  switch (outfitType) {
    case 'striped_tee':
      // Min Hee-jin iconic green & white horizontal striped oversized tee!
      torso = `
        <path d="${torsoPath}" fill="#ffffff" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <g clip-path="url(#clipTorso)">
          ${[342, 368, 394, 420, 446].map((y) => `<rect x="${cx - 84}" y="${y}" width="170" height="14" fill="${outfitColor || '#16a34a'}"/>`).join('')}
          <path d="M ${cx - 76} 330 L ${cx - 32} 330 L ${cx - 42} 468 L ${cx - 80} 468 Z" fill="#0f172a" opacity="0.14"/>
        </g>
        <path d="${torsoPath}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M ${cx - 26} 328 Q ${cx + 2} 348 ${cx + 28} 328" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
      break;

    case 'tracksuit':
      // Hong Myung-bo athletic football coach tracksuit with twin sleeve/shoulder stripes + whistle!
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <!-- High zip collar -->
        <path d="M ${cx - 32} 322 L ${cx + 34} 322 L ${cx + 26} 348 L ${cx - 24} 348 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        <line x1="${cx + 4}" y1="346" x2="${cx + 4}" y2="462" stroke="#e2e8f0" stroke-width="5"/>
        <!-- White sport stripes -->
        <path d="M ${cx - 56} 348 L ${cx - 46} 456" stroke="#ffffff" stroke-width="7" opacity="0.88"/>
        <path d="M ${cx + 54} 348 L ${cx + 48} 456" stroke="#ffffff" stroke-width="7" opacity="0.88"/>
        <!-- Emblem patch -->
        <circle cx="${cx + 28}" cy="378" r="11" fill="url(#gAccent)" stroke="#ffffff" stroke-width="3"/>
        <!-- Coach whistle on lanyard! -->
        <path d="M ${cx - 18} 346 Q ${cx + 4} 394 ${cx + 24} 346" fill="none" stroke="#facc15" stroke-width="5" stroke-linecap="round"/>
        <path d="M ${cx - 6} 392 L ${cx + 16} 392 L ${cx + 18} 404 L ${cx + 6} 408 A 10 10 0 1 1 ${cx - 6} 392 Z" fill="url(#gSilver)" stroke="${INK}" stroke-width="5"/>`;
      break;

    case 'esports_jersey':
      // Faker black-crimson pro jersey with gold geometric V-trim!
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <g clip-path="url(#clipTorso)">
          <!-- Bold crimson shoulder & chest chevron -->
          <path d="M ${cx - 72} 340 L ${cx + 2} 392 L ${cx + 76} 340 L ${cx + 76} 366 L ${cx + 2} 418 L ${cx - 72} 366 Z"
                fill="url(#gAccent)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
          <path d="M ${cx - 68} 374 L ${cx + 2} 426 L ${cx + 72} 374" fill="none" stroke="url(#gGold)" stroke-width="6" stroke-linecap="round"/>
        </g>
        <path d="${torsoPath}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <!-- Crisp collar -->
        <path d="M ${cx - 28} 326 L ${cx + 2} 352 L ${cx + 30} 326" fill="#0f172a" stroke="#facc15" stroke-width="5" stroke-linejoin="round"/>
        <!-- Centered crisp gold GOAT emblem! -->
        <text x="${cx + 2}" y="446" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="22" fill="#facc15" stroke="${INK}" stroke-width="2">GOAT</text>`;
      break;

    case 'hoodie':
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <!-- Cozy folded hood collar -->
        <path d="M ${cx - 48} 336 Q ${cx} 364 ${cx + 50} 336 Q ${cx + 38} 314 ${cx} 322 Q ${cx - 38} 314 ${cx - 48} 336 Z"
              fill="${outfit.sh}" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>
        <!-- Drawstrings -->
        <path d="M ${cx - 12} 352 Q ${cx - 16} 380 ${cx - 10} 396" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <path d="M ${cx + 16} 352 Q ${cx + 20} 380 ${cx + 14} 396" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <!-- Kangaroo front pocket -->
        <path d="M ${cx - 38} 410 L ${cx + 42} 410 L ${cx + 50} 448 L ${cx - 46} 448 Z" fill="${outfit.sh}" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>`;
      break;

    case 'apron':
      // Chef / Auntie / Store apron over shirt!
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <!-- Crisp apron bib & skirt -->
        <path d="M ${cx - 34} 348 L ${cx + 36} 348 L ${cx + 46} 394 L ${cx + 60} 462 Q ${cx} 474 ${cx - 58} 462 L ${cx - 44} 394 Z"
              fill="url(#gAccent)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <!-- Apron straps -->
        <line x1="${cx - 28}" y1="330" x2="${cx - 28}" y2="352" stroke="${accent.sh}" stroke-width="7" stroke-linecap="round"/>
        <line x1="${cx + 30}" y1="330" x2="${cx + 30}" y2="352" stroke="${accent.sh}" stroke-width="7" stroke-linecap="round"/>
        <!-- Apron front pocket -->
        <rect x="${cx - 28}" y="410" width="58" height="32" rx="8" fill="${mixHex(accentColor || '#ffffff', '#ffffff', 0.3)}" stroke="${INK}" stroke-width="5"/>`;
      break;

    case 'idol_skirt':
    case 'cardigan_skirt':
    case 'spring_dress': {
      // Adorable glossy pastel female idol / cardigan / spring outfit with pleated skirt!
      torso = `
        <!-- Top blouse / cardigan with soft rounded shoulders -->
        <path d="${blousePath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
        <!-- Inner cream blouse & cute bow/collar -->
        <path d="M ${cx - 22} 328 L ${cx + 2} 388 L ${cx + 26} 328 Z" fill="url(#gWhite)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <path d="M ${cx - 18} 352 L ${cx + 2} 364 L ${cx + 22} 352 L ${cx + 16} 372 L ${cx + 2} 364 L ${cx - 12} 372 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
        <!-- Gold pearl buttons -->
        <circle cx="${cx + 2}" cy="382" r="4.5" fill="url(#gGold)" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="${cx + 2}" cy="398" r="4.5" fill="url(#gGold)" stroke="${INK}" stroke-width="2.5"/>
        <!-- Flared pleated chibi skirt -->
        <path d="M ${cx - 58} 406 L ${cx + 62} 406 L ${cx + 80} 466 Q ${cx + 2} 480 ${cx - 76} 466 Z"
              fill="url(#gAccent)" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
        <line x1="${cx - 26}" y1="412" x2="${cx - 38}" y2="466" stroke="${INK}" stroke-width="4.5" opacity="0.5"/>
        <line x1="${cx + 4}" y1="412" x2="${cx + 4}" y2="470" stroke="${INK}" stroke-width="4.5" opacity="0.5"/>
        <line x1="${cx + 34}" y1="412" x2="${cx + 46}" y2="466" stroke="${INK}" stroke-width="4.5" opacity="0.5"/>`;
      break;
    }

    case 'sequin_glam':
      // Sparkling sequined glam jacket (Pungja & Campaign Trot!)
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M ${cx - 28} 328 L ${cx + 4} 398 L ${cx + 34} 328 Z" fill="#111827" stroke="${INK}" stroke-width="6"/>
        <!-- Dramatic shiny lapels -->
        <path d="M ${cx - 28} 330 L ${cx - 46} 374 L ${cx + 4} 404 L ${cx - 10} 364 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M ${cx + 34} 330 L ${cx + 50} 374 L ${cx + 4} 404 L ${cx + 16} 364 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <!-- Glittering sequin sparkles -->
        ${sparkle(cx - 40, 412, 9, '#ffffff', '#f59e0b')}
        ${sparkle(cx + 42, 418, 9, '#ffffff', '#f59e0b')}
        ${sparkle(cx - 26, 444, 7, '#fef08a', '#f59e0b')}
        ${sparkle(cx + 32, 444, 7, '#fef08a', '#f59e0b')}
        <circle cx="${cx + 4}" cy="420" r="6" fill="url(#gGold)" stroke="${INK}" stroke-width="3"/>`;
      break;

    case 'hi_vis_vest':
    case 'store_vest':
    case 'cargo_vest': {
      // Shirt + Utility / Store / High-Visibility Reflective Vest!
      torso = `
        <path d="${torsoPath}" fill="#334155" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <g clip-path="url(#clipTorso)">
          <path d="M ${cx - 64} 328 L ${cx - 14} 328 L ${cx + 2} 378 L ${cx + 18} 328 L ${cx + 68} 328 L ${cx + 76} 468 L ${cx - 72} 468 Z"
                fill="url(#gOutfit)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
          <line x1="${cx + 2}" y1="378" x2="${cx + 2}" y2="466" stroke="${INK}" stroke-width="5.5"/>
          ${outfitType === 'hi_vis_vest'
            ? `<rect x="${cx - 74}" y="408" width="152" height="14" fill="#e2e8f0" stroke="${INK}" stroke-width="4"/>
               <rect x="${cx - 74}" y="432" width="152" height="14" fill="#e2e8f0" stroke="${INK}" stroke-width="4"/>
               <rect x="${cx - 42}" y="330" width="14" height="80" fill="#e2e8f0" stroke="${INK}" stroke-width="3.5"/>
               <rect x="${cx + 32}" y="330" width="14" height="80" fill="#e2e8f0" stroke="${INK}" stroke-width="3.5"/>`
            : outfitType === 'store_vest'
            ? `<rect x="${cx - 74}" y="388" width="152" height="14" fill="url(#gAccent)"/>
               <rect x="${cx - 74}" y="406" width="152" height="10" fill="#ffffff"/>
               <rect x="${cx + 18}" y="356" width="28" height="16" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="3.5"/>`
            : `<rect x="${cx - 48}" y="394" width="32" height="28" rx="5" fill="${outfit.sh}" stroke="${INK}" stroke-width="4.5"/>
               <rect x="${cx + 18}" y="394" width="32" height="28" rx="5" fill="${outfit.sh}" stroke="${INK}" stroke-width="4.5"/>
               <rect x="${cx + 18}" y="356" width="26" height="18" rx="4" fill="#fef08a" stroke="${INK}" stroke-width="3.5"/>`}
        </g>
        <path d="${torsoPath}" fill="none" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`;
      break;
    }

    case 'rain_poncho':
      // Campaign dancer translucent glossy rain poncho over outfit!
      torso = `
        <path d="${torsoPath}" fill="url(#gAccent)" stroke="${INK}" stroke-width="8.5"/>
        <path d="M ${cx - 38} 324 C ${cx - 68} 330, ${cx - 86} 364, ${cx - 90} 458 Q ${cx} 478 ${cx + 96} 458 C ${cx + 90} 364, ${cx + 72} 330, ${cx + 40} 324 Z"
              fill="${outfitColor || '#38bdf8'}" fill-opacity="0.62" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
        <path d="M ${cx - 54} 354 L ${cx - 66} 444" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity="0.55"/>
        <path d="M ${cx + 58} 358 L ${cx + 72} 444" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.45"/>`;
      break;

    case 'winter_coat':
    case 'raincoat':
      // Puffer/winter anchor coat + cozy scarf OR yellow raincoat!
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <line x1="${cx + 4}" y1="358" x2="${cx + 4}" y2="464" stroke="${INK}" stroke-width="6"/>
        <circle cx="${cx + 22}" cy="390" r="6" fill="${outfit.deep}" stroke="${INK}" stroke-width="3"/>
        <circle cx="${cx + 22}" cy="422" r="6" fill="${outfit.deep}" stroke="${INK}" stroke-width="3"/>
        ${outfitType === 'winter_coat' ? `
          <!-- Cozy thick knit winter scarf -->
          <path d="M ${cx - 54} 332 Q ${cx + 2} 364 ${cx + 56} 332 Q ${cx + 52} 358 ${cx + 2} 372 Q ${cx - 48} 358 ${cx - 54} 332 Z"
                fill="url(#gAccent)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
          <path d="M ${cx + 12} 358 L ${cx + 38} 354 L ${cx + 44} 420 L ${cx + 16} 418 Z"
                fill="url(#gAccent)" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>` : ''}`;
      break;

    case 'gym_tank':
    case 'casual_tee':
    case 'compression_tee':
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M ${cx - 28} 328 Q ${cx + 2} 354 ${cx + 30} 328" fill="${skinCol}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
        ${outfitType === 'gym_tank' ? `
          <!-- Buff shoulders -->
          <circle cx="${cx - 62}" cy="356" r="22" fill="${skinCol}" stroke="${INK}" stroke-width="9"/>
          <circle cx="${cx + 64}" cy="356" r="22" fill="${skinCol}" stroke="${INK}" stroke-width="9"/>
          <text x="${cx + 2}" y="410" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="24" fill="url(#gAccent)">3대500</text>` : ''}
        ${outfitType === 'compression_tee' ? `
          <path d="M ${cx - 38} 374 Q ${cx + 2} 396 ${cx + 42} 374" fill="none" stroke="${outfit.hi}" stroke-width="5" opacity="0.5"/>
          <path d="M ${cx - 28} 412 Q ${cx + 2} 426 ${cx + 32} 412" fill="none" stroke="${outfit.hi}" stroke-width="4" opacity="0.45"/>` : ''}`;
      break;

    case 'lady_blazer':
      // Pastel tailored ladies' suit blazer (Oh Eun-young, Joo Hyun-young, Party Desk, Daechi Mom!)
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <!-- Crisp blouse V -->
        <path d="M ${cx - 26} 328 L ${cx + 4} 396 L ${cx + 32} 328 Z" fill="url(#gWhite)" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/>
        <!-- Lapels -->
        <path d="M ${cx - 26} 330 L ${cx - 44} 366 L ${cx + 4} 398 L ${cx - 12} 362 Z" fill="${outfit.hi}" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M ${cx + 32} 330 L ${cx + 48} 366 L ${cx + 4} 398 L ${cx + 16} 362 Z" fill="${outfit.hi}" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        ${cfg.necklace === 'pearl'
          ? [-18, -9, 0, 9, 18].map((dx) => `<circle cx="${cx + 3 + dx}" cy="${346 + Math.abs(dx) * 0.25}" r="4.8" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/>`).join('')
          : `<path d="M ${cx - 16} 348 L ${cx + 4} 360 L ${cx + 22} 348 L ${cx + 12} 376 L ${cx + 4} 360 L ${cx - 4} 376 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`}
        <circle cx="${cx + 4}" cy="414" r="5.5" fill="url(#gGold)" stroke="${INK}" stroke-width="3"/>`;
      break;

    case 'pinstripe_suit':
    case 'suit':
    default:
      // Crisp tailored Korean statesman / prosecutor / office suit!
      torso = `
        <path d="${torsoPath}" fill="url(#gOutfit)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        ${outfitType === 'pinstripe_suit' ? `
          <g clip-path="url(#clipTorso)" opacity="0.35">
            ${[-48, -28, -8, 12, 32, 52].map((dx) => `<line x1="${cx + dx}" y1="330" x2="${cx + dx}" y2="466" stroke="#fde047" stroke-width="3"/>`).join('')}
          </g>` : ''}
        <!-- Crisp white shirt & tie -->
        <path d="M ${cx - 26} 328 L ${cx + 4} 404 L ${cx + 34} 328 Z" fill="url(#gWhite)" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/>
        <path d="M ${cx - 4} 336 L ${cx + 12} 336 L ${cx + 15} 394 L ${cx + 4} 408 L ${cx - 7} 394 Z" fill="url(#gAccent)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <polygon points="${cx - 6},334 ${cx + 14},334 ${cx + 10},348 ${cx - 2},348" fill="${accent.hi}" stroke="${INK}" stroke-width="4.5"/>
        <!-- Sharp tailored lapels -->
        <path d="M ${cx - 28} 330 L ${cx - 46} 366 L ${cx - 26} 372 L ${cx + 2} 404" fill="${outfit.hi}" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M ${cx + 34} 330 L ${cx + 52} 366 L ${cx + 32} 372 L ${cx + 6} 404" fill="${outfit.hi}" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <!-- Gold lapel pin / badge + suit buttons -->
        <circle cx="${cx + 32}" cy="364" r="5.5" fill="url(#gGold)" stroke="${INK}" stroke-width="3"/>
        <circle cx="${cx + 4}" cy="422" r="5" fill="${outfit.deep}" stroke="${INK}" stroke-width="3"/>
        <circle cx="${cx + 4}" cy="442" r="5" fill="${outfit.deep}" stroke="${INK}" stroke-width="3"/>`;
      break;
  }

  // ---- FRONT-RIGHT ARM (smooth organic rounded shoulder cap + curved sleeve!) ----
  const shoulderBlend = '';
  let rightArm = '';
  if (armPose === 'shush') {
    // Librarian gentle shush finger to lips!
    rightArm = `
      <path d="M ${cx + 56} 344 C ${cx + 90} 348, ${cx + 96} 320, ${cx + 64} 296 L ${cx + 44} 312 C ${cx + 64} 328, ${cx + 60} 342, ${cx + 46} 346 Z"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
  } else if (armPose === 'stop_palm') {
    // Oh Eun-young calm open stopping hand!
    rightArm = `
      <path d="M ${cx + 58} 346 C ${cx + 94} 352, ${cx + 124} 346, ${cx + 148} 334 L ${cx + 142} 364 C ${cx + 114} 378, ${cx + 82} 382, ${cx + 54} 374"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${shoulderBlend}`;
  } else if (armPose === 'subway_strap') {
    // Line 9 commuter reaching high right to grip yellow subway strap cleanly clear of face!
    rightArm = `
      <path d="M ${cx + 58} 344 C ${cx + 102} 334, ${cx + 144} 302, ${cx + 158} 262 L ${cx + 130} 260 C ${cx + 116} 290, ${cx + 84} 314, ${cx + 54} 328"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${shoulderBlend}
      ${chibiHand(cx + 146, 256, skinCol, 20, true)}`;
  } else if (armPose === 'raised_high' || armPose === 'dancer') {
    rightArm = `
      <path d="M ${cx + 56} 344 C ${cx + 92} 334, ${cx + 122} 302, ${cx + 126} 266 L ${cx + 98} 268 C ${cx + 92} 294, ${cx + 74} 314, ${cx + 52} 328"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${shoulderBlend}
      ${chibiHand(cx + 114, 260, skinCol, 20, true)}`;
  } else if (armPose === 'thumbs_up') {
    rightArm = `
      <path d="M ${cx + 58} 344 C ${cx + 96} 354, ${cx + 122} 366, ${cx + 142} 356 L ${cx + 132} 386 C ${cx + 106} 396, ${cx + 80} 390, ${cx + 54} 376"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${shoulderBlend}`;
  } else {
    // Dynamic forward-extended chibi prop-holding arm with seamless shoulder curve!
    rightArm = `
      <path d="M ${cx + 58} 344 C ${cx + 94} 356, ${cx + 118} 374, ${cx + 134} 382 L ${cx + 120} 408 C ${cx + 98} 404, ${cx + 76} 390, ${cx + 54} 374"
            fill="${sleeveFill}" stroke="${INK}" stroke-width="9.5" stroke-linecap="round" stroke-linejoin="round"/>
      ${shoulderBlend}`;
  }

  // Soft ground shadow oval under feet (subtle, gives figure grounded pop!)
  const groundShadow = `<ellipse cx="${cx + 4}" cy="560" rx="88" ry="14" fill="#0f172a" opacity="0.18"/>`;

  return groundShadow + legs + shoes + leftArm + torso + rightArm;
}

// Assemble full Cel-Shaded Chibi SVG!
export function renderChibiSvg(cfg, propFn) {
  const fullCfg = {
    cx: 266,
    hy: 212,
    skin: '#ffe0c7',
    gender: 'M',
    expr: 'smile',
    hairStyle: 'sharp_part',
    outfitType: 'suit',
    ...cfg,
  };
  const { cx, hy, skin } = fullCfg;
  const skinSh = mixHex(skin, '#c26d53', 0.36);

  // Get back-layer VFX and front-layer prop from hero's bespoke prop renderer
  const propParts = propFn ? propFn(fullCfg) : { back: '', front: '' };

  // Tighter smooth luminous aura so it fades naturally to 0 inside crop bounds
  const auraGlow = `
    <circle cx="${cx + 14}" cy="314" r="176" fill="url(#gAura)"/>`;

  // Head + Left Ear + Neck with rich cel-shading
  const headLayer = `
    <!-- Cute Chibi Neck + deep chin cast shadow -->
    <path d="M ${cx - 18} 296 L ${cx + 24} 296 L ${cx + 26} 336 Q ${cx + 4} 346 ${cx - 20} 336 Z"
          fill="${skin}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
    <path d="M ${cx - 16} 298 L ${cx + 22} 298 L ${cx + 22} 318 Q ${cx + 4} 324 ${cx - 16} 316 Z" fill="${skinSh}" opacity="0.78"/>

    <!-- Left 3/4 Ear -->
    <path d="M ${cx - 94} ${hy + 4} C ${cx - 122} ${hy - 4}, ${cx - 126} ${hy + 42}, ${cx - 94} ${hy + 46} Z"
          fill="url(#gSkin)" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
    <path d="M ${cx - 102} ${hy + 14} C ${cx - 112} ${hy + 18}, ${cx - 110} ${hy + 34}, ${cx - 98} ${hy + 34}"
          fill="none" stroke="${skinSh}" stroke-width="5" stroke-linecap="round"/>

    <!-- Plump 3/4 Anime Chibi Head -->
    <path d="M ${cx - 98} ${hy + 6}
             C ${cx - 102} ${hy - 62}, ${cx - 56} ${hy - 98}, ${cx + 4} ${hy - 98}
             C ${cx + 68} ${hy - 98}, ${cx + 104} ${hy - 56}, ${cx + 102} ${hy + 8}
             C ${cx + 100} ${hy + 66}, ${cx + 62} ${hy + 96}, ${cx + 12} ${hy + 97}
             C ${cx - 46} ${hy + 98}, ${cx - 94} ${hy + 66}, ${cx - 98} ${hy + 6} Z"
          fill="url(#gSkin)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
    <!-- Left-jaw cel-shadow crescent (clipped to head) -->
    <g clip-path="url(#clipHead)">
      <path d="M ${cx - 104} ${hy - 40} C ${cx - 86} ${hy + 48}, ${cx - 42} ${hy + 90}, ${cx + 28} ${hy + 96}
               L ${cx - 110} ${hy + 108} Z" fill="url(#gSkinSh)" opacity="0.34"/>
    </g>`;

  // Optional right hand gripping prop (unless prop renders its own custom hand/shush/stop_palm/thumbs_up)
  const defaultRightHand =
    fullCfg.customRightHand || fullCfg.armPose === 'raised_high' || fullCfg.armPose === 'dancer' || fullCfg.armPose === 'subway_strap'
      ? ''
      : chibiHand(cx + 132, 392, skin, 8, true);

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="620" height="620" viewBox="0 0 620 620">
  ${buildDefs(fullCfg)}
  ${auraGlow}
  ${propParts.back || ''}
  ${renderBackHair(fullCfg)}
  ${renderBody(fullCfg)}
  ${headLayer}
  ${renderFace(fullCfg)}
  ${renderFrontHair(fullCfg)}
  ${renderAccessories(fullCfg)}
  ${defaultRightHand}
  ${propParts.front || ''}
</svg>`;
}
