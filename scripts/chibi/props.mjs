// 50 Bespoke Cel-Shaded Hero Props & VFX Renderers for scripts/render_remaining_52.mjs
import { INK, chibiHand, sparkle, heart } from './engine.mjs';

export const PROPS = {
  // 1. syngman_rhee — Founding Constitution Scroll + Vintage Fountain Pen + Golden Laurel Aura
  syngman_rhee: ({ cx }) => ({
    back: `
      <circle cx="${cx + 150}" cy="356" r="78" fill="#fde047" opacity="0.22" filter="url(#fGlow)"/>
      ${sparkle(cx + 196, 260, 15, '#fef08a', '#d97706')}
      ${sparkle(cx - 118, 280, 12, '#fef08a', '#d97706')}`,
    front: `
      <g transform="translate(${cx + 158}, 368) rotate(-12)">
        <!-- Rolled parchment constitution scroll -->
        <rect x="-44" y="-66" width="88" height="128" rx="14" fill="#fef3c7" stroke="${INK}" stroke-width="8.5"/>
        <ellipse cx="0" cy="-66" rx="44" ry="13" fill="#fde68a" stroke="${INK}" stroke-width="7.5"/>
        <ellipse cx="0" cy="62" rx="44" ry="13" fill="#f59e0b" stroke="${INK}" stroke-width="7.5"/>
        <line x1="-26" y1="-34" x2="26" y2="-34" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
        <line x1="-26" y1="-12" x2="22" y2="-12" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
        <line x1="-26" y1="10" x2="24" y2="10" stroke="#92400e" stroke-width="5" stroke-linecap="round"/>
        <circle cx="14" cy="34" r="13" fill="#dc2626" stroke="${INK}" stroke-width="4.5"/>
        <!-- Gold fountain pen -->
        <g transform="translate(46, -24) rotate(26)">
          <rect x="-8" y="-58" width="16" height="92" rx="6" fill="url(#gGold)" stroke="${INK}" stroke-width="6"/>
          <polygon points="-7,34 7,34 0,58" fill="#1e293b" stroke="${INK}" stroke-width="4.5"/>
        </g>
      </g>`,
  }),

  // 2. min_hj — Fiery Blazing Press-Conference Microphone!!
  min_hj: ({ cx }) => ({
    back: `
      <!-- Dramatic blazing fire glow behind fiery mic -->
      <path d="M ${cx + 166} 214 C ${cx + 216} 254, ${cx + 236} 316, ${cx + 194} 376 C ${cx + 162} 396, ${cx + 124} 372, ${cx + 118} 322 C ${cx + 114} 274, ${cx + 138} 244, ${cx + 166} 214 Z"
            fill="#f97316" opacity="0.45" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 158}, 346) rotate(22)">
        <!-- Blazing cartoon flames leaping off the mic head! -->
        <path d="M -38 -42 C -58 -84, -22 -118, -8 -144 C 4 -110, 26 -138, 34 -102 C 56 -96, 56 -56, 34 -34 Z"
              fill="#ef4444" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round" filter="url(#fSoftGlow)"/>
        <path d="M -22 -44 C -30 -78, -6 -98, 2 -118 C 12 -92, 26 -98, 24 -64 C 34 -56, 28 -38, 16 -34 Z"
              fill="#facc15"/>
        <path d="M -10 -44 C -12 -66, 2 -78, 6 -90 C 14 -72, 16 -52, 8 -40 Z" fill="#fffbeb"/>
        <!-- Mic handle -->
        <path d="M -14 -12 L 14 -12 L 10 86 C 10 94, -10 94, -10 86 Z" fill="#1e293b" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <rect x="-12" y="18" width="24" height="14" rx="4" fill="#ef4444" stroke="${INK}" stroke-width="4"/>
        <!-- Glossy chrome mesh mic sphere -->
        <circle cx="0" cy="-34" r="32" fill="url(#gSilver)" stroke="${INK}" stroke-width="8.5"/>
        <line x1="-30" y1="-34" x2="30" y2="-34" stroke="${INK}" stroke-width="6"/>
        <path d="M -22 -52 Q 0 -42 22 -52 M -20 -18 Q 0 -26 20 -18" fill="none" stroke="#475569" stroke-width="3.5"/>
        <ellipse cx="-11" cy="-46" rx="8" ry="5" fill="#ffffff" opacity="0.85"/>
      </g>
      ${sparkle(cx + 228, 238, 16, '#fef08a', '#ef4444')}
      ${sparkle(cx + 122, 224, 13, '#fde047', '#ea580c')}`,
  }),

  // 3. hong_mb — Blank Tactical Whiteboard + Dry-Erase Marker + "?" Sparkles!
  hong_mb: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 178}, 356) rotate(-6)">
        <!-- Whiteboard frame -->
        <rect x="-78" y="-92" width="156" height="136" rx="14" fill="#cbd5e1" stroke="${INK}" stroke-width="9"/>
        <!-- Completely BLANK gleaming white magnetic board! -->
        <rect x="-66" y="-80" width="132" height="112" rx="6" fill="#ffffff" stroke="#94a3b8" stroke-width="4"/>
        <!-- Subtle blank shine -->
        <path d="M -52 -66 L -12 -66 L -48 -24 Z" fill="#e0f2fe" opacity="0.65"/>
        <!-- Tiny faint solitary '?' in dead center to sell the blank-tactics meme! -->
        <text x="0" y="-8" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="56" fill="#cbd5e1">?</text>
        <!-- Marker tray + black dry-erase marker -->
        <rect x="-56" y="42" width="112" height="14" rx="5" fill="#64748b" stroke="${INK}" stroke-width="5.5"/>
        <rect x="12" y="34" width="44" height="10" rx="4" fill="#ef4444" stroke="${INK}" stroke-width="4"/>
        <!-- Wooden easel peg -->
        <line x1="-22" y1="56" x2="-30" y2="96" stroke="#64748b" stroke-width="9" stroke-linecap="round"/>
        <line x1="22" y1="56" x2="30" y2="96" stroke="#64748b" stroke-width="9" stroke-linecap="round"/>
      </g>
      <text x="${cx + 116}" y="220" font-family="Arial, sans-serif" font-weight="900" font-size="38" fill="#38bdf8" stroke="${INK}" stroke-width="4">?</text>`,
  }),

  // 4. klinsmann — Rolling Travel Suitcase w/ Airplane/Palm Stickers + Sparkles!
  klinsmann: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 184}, 456) rotate(8)">
        <!-- Retractable handle rising cleanly into his hand! -->
        <path d="M -22 -142 L -22 -72 M 22 -142 L 22 -72" stroke="#475569" stroke-width="9" stroke-linecap="round"/>
        <rect x="-32" y="-154" width="64" height="18" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="6.5"/>
        <!-- Glossy coral/sky rolling hardshell suitcase -->
        <rect x="-56" y="-76" width="112" height="148" rx="22" fill="#0ea5e9" stroke="${INK}" stroke-width="9.5"/>
        <!-- Ribbed suitcase ridges -->
        <line x1="-30" y1="-58" x2="-30" y2="54" stroke="#0369a1" stroke-width="6" stroke-linecap="round"/>
        <line x1="0" y1="-58" x2="0" y2="54" stroke="#0369a1" stroke-width="6" stroke-linecap="round"/>
        <line x1="30" y1="-58" x2="30" y2="54" stroke="#0369a1" stroke-width="6" stroke-linecap="round"/>
        <!-- Travel stickers (USA / LA!) -->
        <rect x="-42" y="-34" width="46" height="28" rx="6" transform="rotate(-12 -19 -20)" fill="#facc15" stroke="${INK}" stroke-width="4"/>
        <text x="-19" y="-13" text-anchor="middle" transform="rotate(-12 -19 -20)" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="#1e293b">USA</text>
        <circle cx="24" cy="20" r="22" fill="#fb7185" stroke="${INK}" stroke-width="4.5"/>
        <text x="24" y="27" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="18" fill="#ffffff">LA</text>
        <!-- Gloss highlight -->
        <path d="M -42 -60 L -42 36" stroke="#bae6fd" stroke-width="6" stroke-linecap="round" opacity="0.65"/>
        <!-- Spinner wheels -->
        <circle cx="-34" cy="82" r="14" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
        <circle cx="34" cy="82" r="14" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
      </g>
      ${sparkle(cx + 234, 314, 17, '#fef08a', '#f59e0b')}`,
  }),

  // 5. chung_mg — Giant Golden Iron Rice-Bowl Shield (황금 철밥통 방패) + Soccer Ball!
  chung_mg: ({ cx }) => ({
    back: '',
    front: `
      <!-- Classic black-and-white soccer ball resting near foot/left -->
      <g transform="translate(${cx - 102}, 484)">
        <circle cx="0" cy="0" r="46" fill="url(#gWhite)" stroke="${INK}" stroke-width="9"/>
        <polygon points="0,-16 15,-5 9,13 -9,13 -15,-5" fill="#1e293b"/>
        <polygon points="0,-46 14,-34 -14,-34" fill="#1e293b"/>
        <polygon points="44,-14 32,-2 36,16 46,6" fill="#1e293b"/>
        <polygon points="-44,-14 -32,-2 -36,16 -46,6" fill="#1e293b"/>
        <polygon points="-16,42 -4,30 16,30 22,42" fill="#1e293b"/>
        <line x1="0" y1="-16" x2="0" y2="-34" stroke="${INK}" stroke-width="4"/>
        <line x1="15" y1="-5" x2="32" y2="-2" stroke="${INK}" stroke-width="4"/>
        <line x1="-15" y1="-5" x2="-32" y2="-2" stroke="${INK}" stroke-width="4"/>
        <ellipse cx="-16" cy="-22" rx="10" ry="5" transform="rotate(-30 -16 -22)" fill="#ffffff" opacity="0.8"/>
      </g>
      <!-- Giant Gleaming GOLDEN IRON RICE-BOWL SHIELD! -->
      <g transform="translate(${cx + 168}, 380) rotate(-6)" filter="url(#fSoftGlow)">
        <!-- Ornate shield rim -->
        <path d="M -78 -72 Q 0 -102 78 -72 L 72 18 C 66 78, 28 110, 0 122 C -28 110, -66 78, -72 18 Z"
              fill="url(#gGold)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
        <path d="M -58 -56 Q 0 -78 58 -56 L 54 14 C 48 60, 20 84, 0 94 C -20 84, -48 60, -54 14 Z"
              fill="#b45309" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <!-- Iconic gleaming iron rice-bowl emblem in center! -->
        <path d="M -40 -2 C -40 42, -22 58, 0 58 C 22 58, 40 42, 40 -2 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="6.5"/>
        <ellipse cx="0" cy="-2" rx="40" ry="12" fill="#fef08a" stroke="${INK}" stroke-width="6"/>
        <!-- Fluffy rice dome + iron lid knob -->
        <path d="M -32 -6 C -26 -38, 26 -38, 32 -6 Z" fill="#ffffff" stroke="${INK}" stroke-width="5.5"/>
        <rect x="-18" y="56" width="36" height="12" rx="5" fill="url(#gGold)" stroke="${INK}" stroke-width="5"/>
        <line x1="-44" y1="-44" x2="-20" y2="-56" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
      </g>
      ${sparkle(cx + 242, 294, 18, '#fff7b2', '#d97706')}`,
  }),

  // 6. gwajeup_sy — Juicy Orange/Peach Fruit Sparkles + Stylish Crosswalk Vibe!
  gwajeup_sy: ({ cx }) => ({
    back: `
      <!-- Stylish Beverly-Hills crosswalk diagonal zebra stripes backdrop accent! -->
      <g transform="translate(${cx + 12}, 512)" opacity="0.85">
        <path d="M -164 46 L -128 12 L -74 12 L -110 46 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M -68 46 L -32 12 L 22 12 L -14 46 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M 28 46 L 64 12 L 118 12 L 82 46 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <path d="M 124 46 L 160 12 L 214 12 L 178 46 Z" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
      </g>`,
    front: `
      <!-- Glossy Juicy Orange Citrus Slice floating right! -->
      <g transform="translate(${cx + 178}, 342) rotate(14)" filter="url(#fSoftGlow)">
        <circle cx="0" cy="0" r="56" fill="#fb923c" stroke="${INK}" stroke-width="8.5"/>
        <circle cx="0" cy="0" r="46" fill="#fff7ed"/>
        <circle cx="0" cy="0" r="39" fill="#f97316"/>
        ${[0, 60, 120, 180, 240, 300].map((a) => `<line x1="0" y1="0" x2="${Math.cos((a * Math.PI) / 180) * 41}" y2="${Math.sin((a * Math.PI) / 180) * 41}" stroke="#fff7ed" stroke-width="5" stroke-linecap="round"/>`).join('')}
        <circle cx="0" cy="0" r="7" fill="#fff7ed"/>
        <path d="M -26 -24 Q -10 -38 14 -32" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.75"/>
      </g>
      <!-- Plump Rosy Peach fruit floating neatly on the left! -->
      <g transform="translate(${cx - 144}, 306) rotate(-14)" filter="url(#fSoftGlow)">
        <path d="M 0 38 C -36 28, -42 -14, -18 -30 C -6 -38, 0 -26, 0 -22 C 0 -26, 6 -38, 18 -30 C 42 -14, 36 28, 0 38 Z"
              fill="#fda4af" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M 2 -28 C 12 -46, 34 -44, 30 -24 C 22 -18, 8 -22, 2 -28 Z" fill="#4ade80" stroke="${INK}" stroke-width="5.5"/>
        <ellipse cx="-14" cy="-8" rx="9" ry="5" transform="rotate(-35 -14 -8)" fill="#ffffff" opacity="0.72"/>
      </g>
      <!-- Juicy fruit juice droplets + glam camera flash sparkles -->
      ${sparkle(cx + 226, 250, 20, '#fef08a', '#f97316')}
      ${sparkle(cx + 150, 444, 15, '#fed7aa', '#fb7185')}
      ${sparkle(cx - 142, 224, 16, '#ffffff', '#f472b6')}`,
  }),

  // 7. lucky_vicky — Glowing Golden 4-Leaf Clovers + Sparkling Idol Aura!
  lucky_vicky: ({ cx }) => {
    const clover = (x, y, s, rot) => `
      <g transform="translate(${x}, ${y}) rotate(${rot})" filter="url(#fSoftGlow)">
        ${[0, 90, 180, 270].map((a) => `
          <path d="M 0 0 C ${-s * 0.55} ${-s * 0.45}, ${-s * 0.48} ${-s * 1.15}, 0 ${-s * 0.9} C ${s * 0.48} ${-s * 1.15}, ${s * 0.55} ${-s * 0.45}, 0 0 Z"
                transform="rotate(${a})" fill="url(#gGold)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>`).join('')}
        <path d="M 0 4 Q 10 ${s * 0.8} 20 ${s * 1.15}" fill="none" stroke="#eab308" stroke-width="6" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="${s * 0.18}" fill="#ffffff"/>
      </g>`;
    return {
      back: `
        <circle cx="${cx + 10}" cy="296" r="190" fill="#fef08a" opacity="0.2" filter="url(#fGlow)"/>
        ${clover(cx - 134, 240, 32, -18)}`,
      front: `
        ${clover(cx + 178, 344, 48, 12)}
        ${clover(cx + 132, 224, 26, 26)}
        ${sparkle(cx + 228, 278, 20, '#ffffff', '#eab308')}
        ${sparkle(cx - 120, 340, 17, '#fef08a', '#f472b6')}
        ${sparkle(cx + 196, 446, 16, '#ffffff', '#eab308')}
        ${heart(cx + 114, 150, 14, '#f472b6', INK)}`,
    };
  },

  // 8. oh_ey — Calm Open Stopping Hand w/ Luminous Soothing Heart Aura!
  oh_ey: ({ cx, skin }) => ({
    back: `
      <!-- Radiant soothing pastel pink-gold halo aura -->
      <circle cx="${cx + 172}" cy="336" r="96" fill="#f9a8d4" opacity="0.38" filter="url(#fGlow)"/>
      <circle cx="${cx + 172}" cy="336" r="68" fill="#fef08a" opacity="0.34" filter="url(#fGlow)"/>`,
    front: `
      <!-- Iconic Calm Open Stopping Palm! -->
      <g transform="translate(${cx + 168}, 334) rotate(-8)">
        <path d="M -32 34 L -36 -16 C -38 -36, -20 -40, -18 -18 L -16 -38 C -16 -58, 2 -58, 2 -38 L 4 -42 C 6 -62, 24 -60, 22 -38 L 24 -28 C 28 -46, 44 -42, 40 -18 L 36 22 C 34 46, 14 56, -6 54 C -24 54, -36 46, -32 34 Z"
              fill="${skin}" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <!-- Thumb -->
        <path d="M -30 24 C -54 14, -56 -8, -38 -12 C -26 -14, -22 2, -24 14"
              fill="${skin}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <!-- Gentle palm crease -->
        <path d="M -14 14 Q 6 6 22 18" fill="none" stroke="#c26d53" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
      </g>
      <!-- Radiating soothing heart aura -->
      ${heart(cx + 226, 260, 20, '#f472b6', INK)}
      ${heart(cx + 128, 238, 15, '#fb7185', INK)}
      ${heart(cx + 220, 412, 16, '#f9a8d4', INK)}
      ${sparkle(cx + 172, 224, 18, '#ffffff', '#ec4899')}`,
  }),

  // 9. jung_cr — Giant Glowing Legislative Gavel Slam!
  jung_cr: ({ cx }) => ({
    back: `
      <circle cx="${cx + 178}" cy="316" r="90" fill="#fbbf24" opacity="0.35" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 164}, 344) rotate(28)" filter="url(#fSoftGlow)">
        <!-- Thick glossy gavel handle -->
        <rect x="-12" y="-36" width="24" height="156" rx="10" fill="#92400e" stroke="${INK}" stroke-width="8.5"/>
        <rect x="-14" y="64" width="28" height="16" rx="4" fill="url(#gGold)" stroke="${INK}" stroke-width="5"/>
        <!-- GIANT glowing wooden + gold-banded mallet head! -->
        <rect x="-78" y="-92" width="156" height="68" rx="18" fill="#b45309" stroke="${INK}" stroke-width="9.5"/>
        <rect x="-66" y="-94" width="22" height="72" rx="6" fill="url(#gGold)" stroke="${INK}" stroke-width="6"/>
        <rect x="44" y="-94" width="22" height="72" rx="6" fill="url(#gGold)" stroke="${INK}" stroke-width="6"/>
        <line x1="-34" y1="-74" x2="34" y2="-74" stroke="#fde68a" stroke-width="7" stroke-linecap="round" opacity="0.7"/>
      </g>
      <!-- Dramatic slam shockwave arcs -->
      <path d="M ${cx + 216} 214 Q ${cx + 258} 254 ${cx + 242} 312" fill="none" stroke="#facc15" stroke-width="8" stroke-linecap="round" filter="url(#fSoftGlow)"/>
      ${sparkle(cx + 236, 228, 20, '#fef08a', '#f59e0b')}
      ${sparkle(cx + 124, 210, 15, '#ffffff', '#f59e0b')}`,
  }),

  // 10. park_jw — Glowing Golden Intel Files ("대외비 / 첩보")!
  park_jw: ({ cx }) => ({
    back: `
      <circle cx="${cx + 168}" cy="378" r="84" fill="#facc15" opacity="0.28" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 168}, 382) rotate(10)" filter="url(#fSoftGlow)">
        <!-- Back folder -->
        <rect x="-46" y="-68" width="106" height="132" rx="10" transform="rotate(-12)" fill="#fef08a" stroke="${INK}" stroke-width="7.5"/>
        <!-- Front gleaming golden intel dossier -->
        <path d="M -52 -74 L -8 -74 L 6 -56 L 58 -56 L 58 68 L -52 68 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <!-- Crisp red "대외비" confidential stamp! -->
        <rect x="-38" y="-26" width="82" height="34" rx="6" transform="rotate(-10 3 -9)" fill="#ffffff" fill-opacity="0.88" stroke="#dc2626" stroke-width="5"/>
        <text x="3" y="-1" text-anchor="middle" transform="rotate(-10 3 -9)" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="22" fill="#dc2626">대외비</text>
        <line x1="-34" y1="28" x2="38" y2="28" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
        <line x1="-34" y1="44" x2="24" y2="44" stroke="#78350f" stroke-width="5" stroke-linecap="round"/>
      </g>
      ${sparkle(cx + 224, 294, 17, '#ffffff', '#f59e0b')}`,
  }),

  // 11. baek_jw — Giant Glossy Ladle Cascading Sparkling White Sugar!
  baek_jw: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 356) rotate(-14)">
        <!-- Shiny stainless steel ladle handle -->
        <path d="M -42 54 L 22 -52" stroke="${INK}" stroke-width="20" stroke-linecap="round"/>
        <path d="M -42 54 L 22 -52" stroke="url(#gSilver)" stroke-width="10" stroke-linecap="round"/>
        <!-- Ladle scoop bowl -->
        <path d="M -6 -66 C 8 -88, 66 -74, 72 -42 C 74 -12, 30 6, -4 -14 C -24 -26, -18 -50, -6 -66 Z"
              fill="url(#gSilver)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <!-- Mountain of sparkling white sugar in the ladle! -->
        <path d="M 0 -58 C 14 -92, 54 -84, 62 -50 Z" fill="#ffffff" stroke="${INK}" stroke-width="5.5"/>
        <!-- CASCADING sparkling sugar waterfall pouring down! -->
        <path d="M 48 -42 C 76 -6, 84 68, 72 138 L 36 138 C 46 66, 42 4, 24 -36 Z"
              fill="#ffffff" opacity="0.9" stroke="#bae6fd" stroke-width="4" filter="url(#fSoftGlow)"/>
        <!-- Sparkling sugar crystals & cubes tumbling down -->
        <rect x="44" y="8" width="12" height="12" rx="2" transform="rotate(20 50 14)" fill="#ffffff" stroke="#38bdf8" stroke-width="3"/>
        <rect x="64" y="46" width="14" height="14" rx="2" transform="rotate(-15 71 53)" fill="#ffffff" stroke="#38bdf8" stroke-width="3"/>
        <rect x="34" y="82" width="12" height="12" rx="2" transform="rotate(35 40 88)" fill="#ffffff" stroke="#38bdf8" stroke-width="3"/>
        <rect x="58" y="108" width="13" height="13" rx="2" transform="rotate(10 64 114)" fill="#ffffff" stroke="#38bdf8" stroke-width="3"/>
      </g>
      ${sparkle(cx + 244, 344, 18, '#ffffff', '#38bdf8')}
      ${sparkle(cx + 218, 456, 15, '#fef08a', '#f59e0b')}`,
  }),

  // 12. faker_goat — 4 Floating Glowing Golden Crowns (4x Worlds GOAT!) + Red-Gold Aura!
  faker_goat: ({ cx, hy }) => {
    const crown = (x, y, s, rot) => `
      <g transform="translate(${x}, ${y}) rotate(${rot})" filter="url(#fSoftGlow)">
        <path d="M ${-s} ${s * 0.45} L ${-s * 1.1} ${-s * 0.45} L ${-s * 0.45} ${-s * 0.05} L 0 ${-s * 0.72} L ${s * 0.45} ${-s * 0.05} L ${s * 1.1} ${-s * 0.45} L ${s} ${s * 0.45} Z"
              fill="url(#gGold)" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <circle cx="0" cy="${s * 0.08}" r="${s * 0.16}" fill="#ef4444" stroke="${INK}" stroke-width="2.5"/>
        <circle cx="0" cy="${-s * 0.76}" r="${s * 0.13}" fill="#fffbeb"/>
      </g>`;
    return {
      back: `
        <!-- Red-gold champion halo ring -->
        <circle cx="${cx + 8}" cy="${hy + 40}" r="186" fill="none" stroke="#ef4444" stroke-width="6" stroke-dasharray="22 14" opacity="0.55" filter="url(#fGlow)"/>`,
      front: `
        <!-- 4 Floating Golden Crowns orbiting Faker! -->
        ${crown(cx - 122, hy - 86, 30, -18)}
        ${crown(cx + 148, hy - 94, 32, 16)}
        ${crown(cx + 186, hy + 56, 30, 12)}
        ${crown(cx - 134, hy + 72, 26, -14)}
        <!-- Subtle glowing red-gold champion energy orb in right hand -->
        <circle cx="${cx + 152}" cy="382" r="24" fill="#ef4444" stroke="${INK}" stroke-width="6" filter="url(#fGlow)"/>
        <circle cx="${cx + 146}" cy="376" r="9" fill="#fef08a"/>
        ${sparkle(cx + 196, hy - 20, 17, '#fef08a', '#ef4444')}
        ${sparkle(cx - 128, hy - 10, 14, '#fef08a', '#f59e0b')}`,
    };
  },

  // 13. lee_yj — Glowing Stage Mic + Iconic Green Bottle ("차쥐뿔")!
  lee_yj: ({ cx }) => ({
    back: '',
    front: `
      <!-- Iconic emerald-green bottle held in left hand! -->
      <g transform="translate(${cx - 114}, 370) rotate(-14)">
        <path d="M -10 -78 L 10 -78 L 12 -46 C 26 -34, 28 -14, 28 10 L 28 70 C 28 80, -28 80, -28 70 L -28 10 C -28 -14, -26 -34, -12 -46 Z"
              fill="#16a34a" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <rect x="-12" y="-86" width="24" height="14" rx="4" fill="#e2e8f0" stroke="${INK}" stroke-width="5"/>
        <rect x="-24" y="-8" width="48" height="44" rx="4" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
        <circle cx="0" cy="14" r="11" fill="#22c55e"/>
        <line x1="-15" y1="-34" x2="-15" y2="54" stroke="#86efac" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      </g>
      <!-- Glowing Hip-Hop Stage Mic in right hand! -->
      <g transform="translate(${cx + 158}, 354) rotate(22)" filter="url(#fSoftGlow)">
        <path d="M -12 -10 L 12 -10 L 9 78 C 9 86, -9 86, -9 78 Z" fill="#1e293b" stroke="${INK}" stroke-width="7.5"/>
        <circle cx="0" cy="-30" r="28" fill="url(#gGold)" stroke="${INK}" stroke-width="8"/>
        <line x1="-26" y1="-30" x2="26" y2="-30" stroke="${INK}" stroke-width="5.5"/>
        <ellipse cx="-9" cy="-40" rx="7" ry="4" fill="#ffffff" opacity="0.85"/>
      </g>
      ${sparkle(cx + 206, 282, 17, '#fef08a', '#22c55e')}`,
  }),

  // 14. joo_hy — Reporter Spiral Notepad + Press Mic!
  joo_hy: ({ cx }) => ({
    back: '',
    front: `
      <!-- Spiral Reporter Notepad in left hand -->
      <g transform="translate(${cx - 108}, 394) rotate(-10)">
        <rect x="-36" y="-48" width="72" height="94" rx="8" fill="#ffffff" stroke="${INK}" stroke-width="7.5"/>
        <rect x="-36" y="-56" width="72" height="16" rx="5" fill="#6366f1" stroke="${INK}" stroke-width="5.5"/>
        <line x1="-22" y1="-16" x2="22" y2="-16" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
        <line x1="-22" y1="2" x2="18" y2="2" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
        <line x1="-22" y1="20" x2="24" y2="20" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
      </g>
      <!-- Press Interview Mic w/ cube flag in right hand -->
      <g transform="translate(${cx + 158}, 356) rotate(20)">
        <rect x="-10" y="-10" width="20" height="84" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="7.5"/>
        <rect x="-24" y="-30" width="48" height="36" rx="7" fill="#38bdf8" stroke="${INK}" stroke-width="6.5"/>
        <text x="0" y="-5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="18" fill="#ffffff">LIVE</text>
        <ellipse cx="0" cy="-46" rx="22" ry="22" fill="#334155" stroke="${INK}" stroke-width="7.5"/>
      </g>`,
  }),

  // 15. tzuyang — Towering Sky-High Feast Tray (Tonkatsu, Ramen, Gimbap, Fried Shrimp!)
  tzuyang: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 172}, 386)" filter="url(#fSoftGlow)">
        <!-- Glossy wide serving tray -->
        <path d="M -88 32 L 88 32 L 74 54 L -74 54 Z" fill="#92400e" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <!-- Bottom tier: Steaming golden Ramen bowl -->
        <path d="M -68 -14 L 68 -14 C 64 28, 36 34, 0 34 C -36 34, -64 28, -68 -14 Z" fill="#ef4444" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <ellipse cx="0" cy="-14" rx="68" ry="16" fill="#fef08a" stroke="${INK}" stroke-width="6.5"/>
        <!-- Mid tier: Crispy Golden Tonkatsu + Gimbap rolls! -->
        <ellipse cx="-24" cy="-38" rx="44" ry="22" fill="#d97706" stroke="${INK}" stroke-width="7"/>
        <line x1="-42" y1="-54" x2="-36" y2="-20" stroke="#78350f" stroke-width="4.5"/>
        <line x1="-22" y1="-56" x2="-18" y2="-18" stroke="#78350f" stroke-width="4.5"/>
        <line x1="-2" y1="-52" x2="0" y2="-20" stroke="#78350f" stroke-width="4.5"/>
        <!-- Gimbap stack -->
        <circle cx="42" cy="-42" r="18" fill="#1e293b" stroke="${INK}" stroke-width="6"/>
        <circle cx="42" cy="-42" r="11" fill="#ffffff"/>
        <circle cx="42" cy="-42" r="5" fill="#fb923c"/>
        <!-- Top tier: Giant Golden Fried Tempura Shrimp snugly stacked on feast! -->
        <path d="M -26 -58 C -14 -102, 42 -98, 48 -58 C 32 -46, -10 -44, -26 -58 Z" fill="#f59e0b" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>
        <polygon points="44,-62 68,-78 62,-48" fill="#ef4444" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <!-- Cute food steam swirls -->
        <path d="M -32 -98 Q -42 -118 -26 -134" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
        <path d="M 16 -104 Q 6 -124 22 -140" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
      </g>
      ${sparkle(cx + 244, 260, 18, '#fef08a', '#f59e0b')}
      ${sparkle(cx + 106, 250, 14, '#ffffff', '#fb7185')}`,
  }),

  // 16. frozen_cat — Anchor Press Mic + Cute Frosty Cat Walking on Mini Ice Block!
  frozen_cat: ({ cx }) => ({
    back: '',
    front: `
      <!-- Anchor press mic in right hand -->
      <g transform="translate(${cx + 148}, 344) rotate(18)">
        <rect x="-9" y="-6" width="18" height="72" rx="7" fill="#1e293b" stroke="${INK}" stroke-width="7"/>
        <rect x="-22" y="-26" width="44" height="30" rx="6" fill="#0284c7" stroke="${INK}" stroke-width="6"/>
        <text x="0" y="-5" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="14" fill="#ffffff">NEWS</text>
        <circle cx="0" cy="-42" r="19" fill="#334155" stroke="${INK}" stroke-width="7"/>
      </g>
      <!-- Mini Glistening Han River Ice Block + Adorable Frosty Cat walking across it! -->
      <g transform="translate(${cx + 174}, 498)" filter="url(#fSoftGlow)">
        <!-- Glistening crystalline blue ice floe -->
        <polygon points="-74,24 -58,-8 58,-8 78,24 54,48 -58,48" fill="#bae6fd" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <polygon points="-58,-8 58,-8 78,24 -74,24" fill="#e0f2fe" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>
        <line x1="-38" y1="4" x2="26" y2="4" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <!-- Cute tiny frosty gray-white tabby cat stepping carefully on the ice! -->
        <ellipse cx="4" cy="-34" rx="34" ry="22" fill="#e2e8f0" stroke="${INK}" stroke-width="7"/>
        <path d="M -26 -30 C -46 -42, -52 -66, -34 -74" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
        <path d="M -26 -30 C -46 -42, -52 -66, -34 -74" fill="none" stroke="#cbd5e1" stroke-width="6" stroke-linecap="round"/>
        <!-- Cat legs stepping -->
        <line x1="-14" y1="-16" x2="-18" y2="2" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
        <line x1="18" y1="-16" x2="26" y2="0" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
        <!-- Cute cat head + pointy ears -->
        <polygon points="10,-62 12,-88 30,-68" fill="#cbd5e1" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/>
        <polygon points="34,-68 50,-88 52,-60" fill="#cbd5e1" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/>
        <circle cx="32" cy="-54" r="24" fill="#f8fafc" stroke="${INK}" stroke-width="7.5"/>
        <circle cx="24" cy="-56" r="4" fill="${INK}"/>
        <circle cx="42" cy="-56" r="4" fill="${INK}"/>
        <circle cx="23" cy="-58" r="1.5" fill="#ffffff"/>
        <circle cx="41" cy="-58" r="1.5" fill="#ffffff"/>
        <path d="M 28 -48 Q 33 -44 38 -48" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <!-- Snowflakes! -->
      ${sparkle(cx + 224, 396, 16, '#e0f2fe', '#0284c7')}
      ${sparkle(cx + 108, 426, 13, '#ffffff', '#38bdf8')}`,
  }),

  // 17. maratang_girl — Spicy Red Maratang Bowl + Glossy Red Glazed Strawberry Tanghulu Skewer!
  maratang_girl: ({ cx }) => ({
    back: '',
    front: `
      <!-- Steaming Spicy Red Maratang Bowl in left hand! -->
      <g transform="translate(${cx - 118}, 394)">
        <path d="M -52 -8 L 52 -8 C 48 34, 28 42, 0 42 C -28 42, -48 34, -52 -8 Z" fill="#1e293b" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <ellipse cx="0" cy="-8" rx="52" ry="15" fill="#dc2626" stroke="${INK}" stroke-width="6"/>
        <!-- Spicy broth toppings: green bok choy, tofu skin, red chili! -->
        <ellipse cx="-18" cy="-12" rx="16" ry="9" fill="#4ade80" stroke="${INK}" stroke-width="4"/>
        <circle cx="14" cy="-14" r="11" fill="#fde68a" stroke="${INK}" stroke-width="4"/>
        <circle cx="-2" cy="-4" r="8" fill="#fb923c" stroke="${INK}" stroke-width="3.5"/>
        <path d="M -18 -34 Q -24 -50 -14 -62 M 12 -36 Q 6 -52 16 -64" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      </g>
      <!-- Glossy Red Glazed Strawberry TANGHULU Skewer in right hand! -->
      <g transform="translate(${cx + 168}, 334) rotate(18)" filter="url(#fSoftGlow)">
        <!-- Bamboo skewer stick -->
        <line x1="0" y1="-112" x2="0" y2="92" stroke="#d97706" stroke-width="9" stroke-linecap="round"/>
        <line x1="0" y1="-112" x2="0" y2="92" stroke="${INK}" stroke-width="3" stroke-linecap="round" opacity="0.35"/>
        <!-- 4 Glossy Candy-Glazed Strawberries! -->
        ${[-84, -44, -4, 34].map((y) => `
          <circle cx="0" cy="${y}" r="22" fill="#e11d48" stroke="${INK}" stroke-width="7"/>
          <ellipse cx="-7" cy="${y - 7}" rx="7" ry="4.5" transform="rotate(-30 -7 ${y - 7})" fill="#ffffff" opacity="0.9"/>
          <circle cx="6" cy="${y + 6}" r="3" fill="#fda4af"/>`).join('')}
        <!-- Crisp green strawberry calyx leaf on top berry -->
        <path d="M -14 -102 L 0 -94 L 14 -102 L 6 -112 L 0 -104 L -6 -112 Z" fill="#22c55e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
      </g>
      ${sparkle(cx + 216, 250, 18, '#ffffff', '#e11d48')}`,
  }),

  // 18. pungja_mc — Giant Gleaming Golden Fork ("또간집")!
  pungja_mc: ({ cx }) => ({
    back: `
      <circle cx="${cx + 174}" cy="336" r="86" fill="#facc15" opacity="0.28" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 168}, 332) rotate(18)" filter="url(#fSoftGlow)">
        <!-- Glam giant golden fork handle -->
        <path d="M -10 -12 L 10 -12 L 14 146 C 14 162, -14 162, -14 146 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <!-- Fork head + 4 shiny prongs -->
        <path d="M -38 -128 L -24 -128 L -22 -46 L -10 -46 L -10 -132 L 6 -132 L 6 -46 L 18 -46 L 20 -128 L 36 -128 L 34 -26 C 34 2, 16 14, 0 14 C -16 14, -34 2, -34 -26 Z"
              fill="url(#gGold)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <circle cx="0" cy="128" r="7" fill="#ec4899" stroke="${INK}" stroke-width="3.5"/>
        <line x1="-22" y1="-114" x2="-22" y2="-56" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round" opacity="0.8"/>
      </g>
      ${sparkle(cx + 226, 224, 20, '#ffffff', '#f59e0b')}
      ${sparkle(cx + 130, 214, 15, '#fef08a', '#ec4899')}`,
  }),

  // 19. chimchakman — Iconic Giant Smug Thumbs-Up!
  chimchakman: ({ cx, skin }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 362) rotate(-8)">
        <!-- Oversized hilarious smug chibi thumbs-up! -->
        <!-- Raised thumb -->
        <path d="M -18 -14 C -24 -56, -4 -78, 16 -72 C 32 -68, 28 -32, 22 -14 Z"
              fill="${skin}" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        <!-- Curled fist fingers -->
        <rect x="-26" y="-16" width="66" height="68" rx="22" fill="${skin}" stroke="${INK}" stroke-width="9"/>
        <line x1="12" y1="2" x2="36" y2="2" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
        <line x1="12" y1="20" x2="36" y2="20" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
        <line x1="12" y1="36" x2="34" y2="36" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>
        <!-- Cheeky thumb shine -->
        <ellipse cx="4" cy="-52" rx="6" ry="9" fill="#ffffff" opacity="0.72"/>
      </g>
      ${sparkle(cx + 206, 272, 20, '#fef08a', '#f59e0b')}
      ${sparkle(cx + 132, 290, 14, '#ffffff', '#eab308')}`,
  }),

  // 20. kim_egg — Heavy Chrome Dumbbells on BOTH Sides!
  kim_egg: ({ cx }) => {
    const db = (x, y, rot) => `
      <g transform="translate(${x}, ${y}) rotate(${rot})">
        <rect x="-48" y="-10" width="96" height="20" rx="6" fill="url(#gSilver)" stroke="${INK}" stroke-width="7"/>
        <rect x="-60" y="-36" width="22" height="72" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
        <rect x="-42" y="-28" width="16" height="56" rx="6" fill="#334155" stroke="${INK}" stroke-width="7"/>
        <rect x="38" y="-36" width="22" height="72" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
        <rect x="26" y="-28" width="16" height="56" rx="6" fill="#334155" stroke="${INK}" stroke-width="7"/>
        <line x1="-52" y1="-24" x2="-52" y2="16" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
        <line x1="46" y1="-24" x2="46" y2="16" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
      </g>`;
    return {
      back: '',
      front: `
        ${db(cx - 114, 404, -22)}
        ${db(cx + 158, 390, 18)}
        ${sparkle(cx + 216, 316, 18, '#fef08a', '#f59e0b')}`,
    };
  },

  // 21. lee_ny — Ornate Golden Ledger Book!
  lee_ny: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 378) rotate(8)" filter="url(#fSoftGlow)">
        <rect x="-54" y="-72" width="108" height="142" rx="12" fill="url(#gGold)" stroke="${INK}" stroke-width="9"/>
        <rect x="-38" y="-56" width="76" height="110" rx="6" fill="#78350f" stroke="${INK}" stroke-width="5"/>
        <rect x="-26" y="-36" width="52" height="32" rx="4" fill="#fef3c7" stroke="${INK}" stroke-width="4"/>
        <line x1="-18" y1="-24" x2="18" y2="-24" stroke="#78350f" stroke-width="4.5"/>
        <line x1="-18" y1="-12" x2="12" y2="-12" stroke="#78350f" stroke-width="4.5"/>
        <!-- Crimson satin bookmark ribbon -->
        <polygon points="10,70 28,70 28,106 19,96 10,106" fill="#dc2626" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
      </g>
      ${sparkle(cx + 226, 294, 16, '#fef08a', '#d97706')}`,
  }),

  // 22. won_hr — Giant Red "X" Shutter over Highway Blueprint!
  won_hr: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 174}, 362) rotate(6)">
        <!-- Rolled blue highway blueprint sheet -->
        <rect x="-64" y="-76" width="128" height="148" rx="10" fill="#1d4ed8" stroke="${INK}" stroke-width="8.5"/>
        <path d="M -46 -40 L 46 -40 M -46 0 L 46 0 M -46 40 L 46 40 M 0 -58 L 0 56" stroke="#93c5fd" stroke-width="3.5" stroke-dasharray="8 6" opacity="0.7"/>
        <path d="M -50 42 Q 0 -10 50 -48" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
        <!-- GIANT BOLD RED "X" CANCEL SHUTTER OVERLAY! -->
        <g filter="url(#fSoftGlow)">
          <line x1="-56" y1="-64" x2="56" y2="64" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>
          <line x1="56" y1="-64" x2="-56" y2="64" stroke="${INK}" stroke-width="30" stroke-linecap="round"/>
          <line x1="-56" y1="-64" x2="56" y2="64" stroke="#ef4444" stroke-width="17" stroke-linecap="round"/>
          <line x1="56" y1="-64" x2="-56" y2="64" stroke="#ef4444" stroke-width="17" stroke-linecap="round"/>
        </g>
      </g>`,
  }),

  // 23. kim_jp — Gleaming Swinging Golden Pocketwatch on Chain!
  kim_jp: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 162}, 380)">
        <!-- Hanging ornate gold chain -->
        <path d="M -26 -20 Q 12 -46 28 24" fill="none" stroke="url(#gGold)" stroke-width="7" stroke-dasharray="9 6" stroke-linecap="round"/>
        <!-- Gleaming Vintage Gold Pocketwatch -->
        <g transform="translate(26, 62)" filter="url(#fSoftGlow)">
          <circle cx="0" cy="-58" r="14" fill="none" stroke="url(#gGold)" stroke-width="8"/>
          <rect x="-10" y="-50" width="20" height="14" rx="4" fill="url(#gGold)" stroke="${INK}" stroke-width="5"/>
          <circle cx="0" cy="0" r="46" fill="url(#gGold)" stroke="${INK}" stroke-width="8.5"/>
          <circle cx="0" cy="0" r="34" fill="#fffbeb" stroke="${INK}" stroke-width="5"/>
          <!-- Clock hands -->
          <line x1="0" y1="0" x2="0" y2="-22" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>
          <line x1="0" y1="0" x2="18" y2="8" stroke="#dc2626" stroke-width="4.5" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="5" fill="${INK}"/>
        </g>
      </g>
      ${sparkle(cx + 228, 392, 16, '#fef08a', '#d97706')}`,
  }),

  // 24. roh_tw — Glowing Blue Water Energy Shield ("물")!
  roh_tw: ({ cx }) => ({
    back: `
      <circle cx="${cx + 174}" cy="378" r="92" fill="#38bdf8" opacity="0.34" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 174}, 380)" filter="url(#fSoftGlow)">
        <!-- Translucent luminous water barrier shield -->
        <path d="M -72 -74 Q 0 -98 72 -74 L 66 20 C 60 76, 24 106, 0 118 C -24 106, -60 76, -66 20 Z"
              fill="#38bdf8" fill-opacity="0.72" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        <path d="M -52 -56 Q 0 -74 52 -56 L 46 14 C 42 56, 16 78, 0 88 C -16 78, -42 56, -46 14 Z"
              fill="#bae6fd" fill-opacity="0.65" stroke="#ffffff" stroke-width="4"/>
        <!-- Glossy center water droplet emblem -->
        <path d="M 0 -38 C -28 2, -28 42, 0 42 C 28 42, 28 2, 0 -38 Z" fill="#0284c7" stroke="${INK}" stroke-width="6"/>
        <ellipse cx="-8" cy="14" rx="5" ry="10" transform="rotate(-15 -8 14)" fill="#ffffff" opacity="0.82"/>
      </g>
      ${sparkle(cx + 236, 294, 16, '#e0f2fe', '#0284c7')}`,
  }),

  // 25. ralo_coin — Crashing Red Candlestick Chart Plunging to Bold "2400"!
  ralo_coin: ({ cx }) => ({
    back: `
      <circle cx="${cx + 184}" cy="356" r="96" fill="#ef4444" opacity="0.32" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 178}, 356) rotate(-5)">
        <!-- Dark trading terminal chart screen -->
        <rect x="-82" y="-92" width="164" height="148" rx="14" fill="#0f172a" stroke="${INK}" stroke-width="9"/>
        <!-- Subtle chart grid -->
        <line x1="-68" y1="-44" x2="68" y2="-44" stroke="#1e293b" stroke-width="3"/>
        <line x1="-68" y1="-6" x2="68" y2="-6" stroke="#1e293b" stroke-width="3"/>
        <line x1="-68" y1="30" x2="68" y2="30" stroke="#1e293b" stroke-width="3"/>
        <!-- Plunging red & blue candlesticks crashing straight down! -->
        <rect x="-58" y="-76" width="14" height="24" fill="#22c55e" stroke="#ffffff" stroke-width="2"/>
        <rect x="-34" y="-62" width="14" height="30" fill="#ef4444" stroke="#fecaca" stroke-width="2"/>
        <rect x="-10" y="-38" width="14" height="36" fill="#ef4444" stroke="#fecaca" stroke-width="2"/>
        <rect x="14" y="-12" width="14" height="38" fill="#ef4444" stroke="#fecaca" stroke-width="2"/>
        <rect x="38" y="4" width="18" height="44" fill="#dc2626" stroke="#fef08a" stroke-width="3"/>
        <!-- Crashing arrow line -->
        <path d="M -52 -66 L -20 -44 L 8 -14 L 52 44" fill="none" stroke="#f87171" stroke-width="7" stroke-linecap="round"/>
        <polygon points="58,50 36,46 54,28" fill="#f87171"/>
        <!-- Bold iconic "2400" badge! -->
        <rect x="-66" y="-82" width="96" height="34" rx="7" fill="#dc2626" stroke="#fef08a" stroke-width="3.5"/>
        <text x="-18" y="-57" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="26" fill="#ffffff">2400</text>
      </g>`,
  }),

  // 26. mimiminu — College Exam ("수능") Megaphone w/ Hype Soundwaves!
  mimiminu: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 356) rotate(-14)">
        <!-- Handle -->
        <rect x="-34" y="16" width="22" height="58" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="7.5"/>
        <!-- Megaphone horn cone -->
        <polygon points="-50,-16 56,-64 56,56 -50,18" fill="#ef4444" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        <ellipse cx="56" cy="-4" rx="18" ry="60" fill="#facc15" stroke="${INK}" stroke-width="8"/>
        <ellipse cx="52" cy="-4" rx="8" ry="28" fill="#1e293b"/>
        <rect x="-60" y="-22" width="22" height="46" rx="8" fill="#facc15" stroke="${INK}" stroke-width="7"/>
        <text x="2" y="6" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="24" fill="#ffffff" stroke="${INK}" stroke-width="2">5수</text>
      </g>
      <!-- Energetic soundwave arcs -->
      <path d="M ${cx + 244} 296 Q ${cx + 272} 336 ${cx + 250} 380" fill="none" stroke="#facc15" stroke-width="9" stroke-linecap="round" filter="url(#fSoftGlow)"/>
      <path d="M ${cx + 266} 274 Q ${cx + 300} 332 ${cx + 274} 396" fill="none" stroke="#ef4444" stroke-width="7" stroke-linecap="round"/>`,
  }),

  // 27. campaign_trot — Chrome Retro Trot Mic + Floating Gold Music Notes!
  campaign_trot: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 158}, 352) rotate(18)" filter="url(#fSoftGlow)">
        <rect x="-9" y="14" width="18" height="72" rx="7" fill="url(#gGold)" stroke="${INK}" stroke-width="7"/>
        <!-- Vintage silver grill capsule -->
        <rect x="-26" y="-56" width="52" height="72" rx="26" fill="url(#gSilver)" stroke="${INK}" stroke-width="8.5"/>
        <line x1="-22" y1="-34" x2="22" y2="-34" stroke="${INK}" stroke-width="5"/>
        <line x1="-24" y1="-18" x2="24" y2="-18" stroke="${INK}" stroke-width="5"/>
        <line x1="-22" y1="-2" x2="22" y2="-2" stroke="${INK}" stroke-width="5"/>
      </g>
      <!-- Floating glittering gold music notes! -->
      <g transform="translate(${cx + 218}, 248)" fill="url(#gGold)" stroke="${INK}" stroke-width="5.5">
        <ellipse cx="-14" cy="24" rx="13" ry="10"/>
        <ellipse cx="22" cy="14" rx="13" ry="10"/>
        <path d="M -2 22 L -2 -26 L 34 -36 L 34 12" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M -2 22 L -2 -26 L 34 -36 L 34 12" fill="none" stroke="url(#gGold)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${sparkle(cx - 118, 250, 17, '#fef08a', '#f59e0b')}`,
  }),

  // 28. campaign_dancer — Big White/Red Numbered Campaign Gloves ("1" & "2") + Motion Arcs!
  campaign_dancer: ({ cx }) => {
    const glove = (x, y, num, bg, rot) => `
      <g transform="translate(${x}, ${y}) rotate(${rot})">
        <rect x="-32" y="-34" width="64" height="68" rx="24" fill="${bg}" stroke="${INK}" stroke-width="8.5"/>
        <ellipse cx="-32" cy="4" rx="14" ry="18" fill="${bg}" stroke="${INK}" stroke-width="7.5"/>
        <text x="2" y="14" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="38" fill="#ffffff" stroke="${INK}" stroke-width="3">${num}</text>
      </g>`;
    return {
      back: `
        <path d="M ${cx - 148} 226 Q ${cx - 168} 266 ${cx - 144} 308" fill="none" stroke="#38bdf8" stroke-width="8" stroke-linecap="round"/>
        <path d="M ${cx + 158} 206 Q ${cx + 186} 248 ${cx + 164} 296" fill="none" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/>`,
      front: `
        ${glove(cx - 114, 262, '1', '#2563eb', -16)}
        ${glove(cx + 118, 248, '2', '#ef4444', 18)}
        ${sparkle(cx + 178, 198, 17, '#fef08a', '#f59e0b')}`,
    };
  },

  // 29. rookie_prosecutor — Towering Wobbling Huge Case File Stack!
  rookie_prosecutor: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 362)">
        ${[
          { y: 52, rot: -3, c: '#fef3c7', r: '#2563eb' },
          { y: 20, rot: 4, c: '#e0f2fe', r: '#ef4444' },
          { y: -12, rot: -4, c: '#ffffff', r: '#2563eb' },
          { y: -44, rot: 5, c: '#fef9c3', r: '#ef4444' },
          { y: -76, rot: -6, c: '#f1f5f9', r: '#2563eb' },
          { y: -108, rot: 7, c: '#fee2e2', r: '#dc2626' },
        ].map((f) => `
          <g transform="translate(0, ${f.y}) rotate(${f.rot})">
            <rect x="-64" y="-16" width="128" height="32" rx="5" fill="${f.c}" stroke="${INK}" stroke-width="7"/>
            <rect x="-14" y="-16" width="28" height="32" fill="${f.r}" stroke="${INK}" stroke-width="4.5"/>
          </g>`).join('')}
      </g>
      ${sparkle(cx + 236, 224, 15, '#ffffff', '#2563eb')}`,
  }),

  // 30. policy_aide — Glowing Silver Laptop + Luminous Policy Binder!
  policy_aide: ({ cx }) => ({
    back: '',
    front: `
      <!-- Luminous glowing policy binder in left hand -->
      <g transform="translate(${cx - 112}, 394) rotate(-10)" filter="url(#fSoftGlow)">
        <rect x="-36" y="-52" width="74" height="102" rx="10" fill="#0ea5e9" stroke="${INK}" stroke-width="8"/>
        <rect x="-22" y="-32" width="46" height="28" rx="4" fill="#fef08a" stroke="${INK}" stroke-width="4"/>
        <line x1="-20" y1="14" x2="22" y2="14" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
        <line x1="-20" y1="30" x2="14" y2="30" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
      </g>
      <!-- Open Glowing Silver Laptop in right hand -->
      <g transform="translate(${cx + 174}, 372) rotate(-8)">
        <polygon points="-58,-54 58,-68 70,18 -46,28" fill="#1e293b" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <polygon points="-48,-44 48,-56 58,8 -38,18" fill="#38bdf8" filter="url(#fSoftGlow)"/>
        <line x1="-30" y1="-22" x2="30" y2="-30" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <line x1="-26" y1="-4" x2="18" y2="-10" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
        <!-- Keyboard base -->
        <polygon points="-56,28 72,18 92,42 -36,54" fill="url(#gSilver)" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
      </g>`,
  }),

  // 31. broadcast_pd — Giant Professional Broadcast TV Camera w/ Red ON AIR Light!
  broadcast_pd: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 162}, 334) rotate(-6)">
        <!-- Giant TV camera chassis -->
        <rect x="-66" y="-44" width="132" height="84" rx="14" fill="#1e293b" stroke="${INK}" stroke-width="9"/>
        <!-- Top carry handle + red ON AIR tally beacon! -->
        <path d="M -42 -44 L -32 -76 L 34 -76 L 44 -44" fill="none" stroke="#475569" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="20" y="-92" width="28" height="20" rx="6" fill="#ef4444" stroke="${INK}" stroke-width="5" filter="url(#fGlow)"/>
        <!-- Matte box & glossy blue-tinted telephoto lens! -->
        <polygon points="62,-32 108,-48 108,38 62,22" fill="#334155" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <ellipse cx="104" cy="-5" rx="14" ry="38" fill="#0284c7" stroke="${INK}" stroke-width="7"/>
        <ellipse cx="100" cy="-16" rx="5" ry="12" fill="#bae6fd" opacity="0.85"/>
        <!-- Side flip monitor + REC label -->
        <rect x="-46" y="-22" width="54" height="36" rx="6" fill="#0ea5e9" stroke="${INK}" stroke-width="5"/>
        <circle cx="32" cy="-12" r="9" fill="#ef4444"/>
        <text x="32" y="18" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="#fef08a">REC</text>
      </g>`,
  }),

  // 32. poll_expert — Glowing Tablet Displaying Colorful Pie Chart!
  poll_expert: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 172}, 368) rotate(-6)" filter="url(#fSoftGlow)">
        <rect x="-66" y="-82" width="132" height="164" rx="18" fill="#1e293b" stroke="${INK}" stroke-width="9"/>
        <rect x="-54" y="-66" width="108" height="128" rx="8" fill="#ffffff" stroke="#475569" stroke-width="4"/>
        <!-- Vivid multi-slice Pie Chart! -->
        <g transform="translate(0, -14)">
          <circle cx="0" cy="0" r="38" fill="#2563eb" stroke="${INK}" stroke-width="5.5"/>
          <path d="M 0 0 L 0 -38 A 38 38 0 0 1 36 12 Z" fill="#ef4444" stroke="${INK}" stroke-width="4.5"/>
          <path d="M 0 0 L 36 12 A 38 38 0 0 1 -10 36 Z" fill="#facc15" stroke="${INK}" stroke-width="4.5"/>
        </g>
        <!-- Legend bars -->
        <rect x="-40" y="36" width="32" height="12" rx="4" fill="#2563eb"/>
        <rect x="6" y="36" width="34" height="12" rx="4" fill="#ef4444"/>
      </g>`,
  }),

  // 33. coin_ant — Smartphone Chart + Orange-White Striped Rescue Lifebuoy Ring!
  coin_ant: ({ cx }) => ({
    back: `
      <!-- Back arc of rescue lifebuoy ring -->
      <ellipse cx="${cx + 2}" cy="442" rx="108" ry="34" fill="none" stroke="${INK}" stroke-width="38"/>
      <ellipse cx="${cx + 2}" cy="442" rx="108" ry="34" fill="none" stroke="#f97316" stroke-width="24"/>`,
    front: `
      <!-- Front arc of orange-white rescue lifebuoy ring around waist! -->
      <path d="M ${cx - 106} 442 A 108 34 0 0 0 ${cx + 110} 442" fill="none" stroke="${INK}" stroke-width="40" stroke-linecap="round"/>
      <path d="M ${cx - 106} 442 A 108 34 0 0 0 ${cx + 110} 442" fill="none" stroke="#f97316" stroke-width="26" stroke-linecap="round"/>
      <path d="M ${cx - 64} 468 A 108 34 0 0 0 ${cx - 22} 475" fill="none" stroke="#ffffff" stroke-width="24"/>
      <path d="M ${cx + 30} 474 A 108 34 0 0 0 ${cx + 72} 466" fill="none" stroke="#ffffff" stroke-width="24"/>
      <!-- Smartphone showing glowing green/red coin chart in right hand -->
      <g transform="translate(${cx + 162}, 362) rotate(12)">
        <rect x="-32" y="-56" width="64" height="112" rx="14" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
        <rect x="-24" y="-42" width="48" height="82" rx="5" fill="#0f172a"/>
        <path d="M -18 16 L -6 -12 L 6 12 L 18 -26" fill="none" stroke="#22c55e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="18" cy="-26" r="5" fill="#ef4444"/>
      </g>`,
  }),

  // 34. daechi_mom — Luxury Smart Car Key Fob + Stuffed Academy Tote Bag!
  daechi_mom: ({ cx }) => ({
    back: '',
    front: `
      <!-- Stuffed Daechi Academy Workbook Tote Bag on left side -->
      <g transform="translate(${cx - 114}, 420) rotate(-6)">
        <path d="M -26 -42 C -26 -74, 26 -74, 26 -42" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
        <!-- Workbooks peeking out top! -->
        <rect x="-36" y="-60" width="32" height="34" rx="4" transform="rotate(-10 -20 -43)" fill="#38bdf8" stroke="${INK}" stroke-width="5"/>
        <rect x="4" y="-62" width="32" height="36" rx="4" transform="rotate(8 20 -44)" fill="#facc15" stroke="${INK}" stroke-width="5"/>
        <path d="M -46 -42 L 46 -42 L 54 46 L -54 46 Z" fill="#fef3c7" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <text x="0" y="10" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="22" fill="#1e3a8a">수학</text>
      </g>
      <!-- Luxury Smart Car Key Fob held chicly in right hand! -->
      <g transform="translate(${cx + 162}, 368) rotate(18)" filter="url(#fSoftGlow)">
        <circle cx="0" cy="-54" r="16" fill="none" stroke="url(#gGold)" stroke-width="8"/>
        <rect x="-24" y="-36" width="48" height="78" rx="18" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
        <circle cx="0" cy="-12" r="12" fill="url(#gSilver)" stroke="${INK}" stroke-width="4"/>
        <rect x="-12" y="10" width="24" height="10" rx="4" fill="#94a3b8"/>
        <rect x="-12" y="24" width="24" height="10" rx="4" fill="#ef4444"/>
      </g>
      ${sparkle(cx + 210, 304, 17, '#ffffff', '#f59e0b')}`,
  }),

  // 35. protein_bro — Giant Neon-Black Protein Shaker Bottle + Gym Lightning!
  protein_bro: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 356) rotate(14)" filter="url(#fSoftGlow)">
        <!-- Shaker bottle body -->
        <path d="M -38 -56 L 38 -56 L 30 78 C 28 88, -28 88, -30 78 Z" fill="#1e293b" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        <!-- Neon lime measurement window & liquid -->
        <rect x="-24" y="-26" width="48" height="76" rx="8" fill="#a3e635" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="22" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="22" fill="#0f172a">PRO</text>
        <!-- Flip-top sports lid -->
        <rect x="-44" y="-76" width="88" height="26" rx="10" fill="#84cc16" stroke="${INK}" stroke-width="8"/>
        <rect x="-16" y="-96" width="32" height="22" rx="6" fill="#1e293b" stroke="${INK}" stroke-width="6.5"/>
      </g>
      <!-- Power gym lightning bolt! -->
      <polygon points="${cx + 236},250 ${cx + 206},304 ${cx + 228},304 ${cx + 202},364 ${cx + 258},294 ${cx + 232},294"
               fill="#facc15" stroke="${INK}" stroke-width="6" stroke-linejoin="round" filter="url(#fSoftGlow)"/>`,
  }),

  // 36. delivery_rider — Glossy Insulated Delivery Box + Crackling Yellow Lightning!
  delivery_rider: ({ cx }) => ({
    back: `
      <!-- Crackling speed lightning bolts behind rider! -->
      <polygon points="${cx - 148},242 ${cx - 102},284 ${cx - 128},294 ${cx - 88},346 ${cx - 156},298 ${cx - 130},288"
               fill="#facc15" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round" filter="url(#fSoftGlow)"/>`,
    front: `
      <g transform="translate(${cx + 174}, 376) rotate(-6)">
        <!-- Glossy mint-cyan insulated delivery box -->
        <rect x="-66" y="-60" width="132" height="118" rx="18" fill="#14b8a6" stroke="${INK}" stroke-width="9.5"/>
        <rect x="-70" y="-66" width="140" height="32" rx="12" fill="#2dd4bf" stroke="${INK}" stroke-width="8.5"/>
        <!-- White logo emblem + speed stripe -->
        <rect x="-48" y="-12" width="96" height="44" rx="10" fill="#ffffff" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="18" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="24" fill="#0f766e">번개배달</text>
      </g>
      <polygon points="${cx + 236},244 ${cx + 206},298 ${cx + 230},298 ${cx + 208},348 ${cx + 264},284 ${cx + 236},284"
               fill="#facc15" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round" filter="url(#fSoftGlow)"/>`,
  }),

  // 37. cherry_couple — Swirling Pink Cherry Blossoms & Glowing Heart Aura!
  cherry_couple: ({ cx }) => {
    const blossom = (x, y, r, rot) => `
      <g transform="translate(${x}, ${y}) rotate(${rot})">
        ${[0, 72, 144, 216, 288].map((a) => `
          <path d="M 0 0 C ${-r * 0.45} ${-r * 0.4}, ${-r * 0.42} ${-r}, 0 ${-r * 0.82} C ${r * 0.42} ${-r}, ${r * 0.45} ${-r * 0.4}, 0 0 Z"
                transform="rotate(${a})" fill="#fbcfe8" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>`).join('')}
        <circle cx="0" cy="0" r="${r * 0.22}" fill="#f43f5e"/>
      </g>`;
    return {
      back: `
        <circle cx="${cx + 12}" cy="306" r="196" fill="#fbcfe8" opacity="0.34" filter="url(#fGlow)"/>
        ${blossom(cx - 134, 236, 30, -15)}
        ${blossom(cx + 150, 212, 26, 22)}`,
      front: `
        <!-- Cute pink cherry blossom bouquet held in hand + swirling petals! -->
        <g transform="translate(${cx + 162}, 360) rotate(14)">
          <path d="M -4 88 L 4 -34" stroke="#78350f" stroke-width="10" stroke-linecap="round"/>
          ${blossom(-22, -24, 30, -10)}
          ${blossom(24, -18, 28, 20)}
          ${blossom(0, -56, 32, 5)}
        </g>
        ${heart(cx + 220, 256, 22, '#fb7185', INK)}
        ${heart(cx - 122, 344, 17, '#f472b6', INK)}
        ${sparkle(cx + 218, 434, 16, '#ffffff', '#f472b6')}`,
    };
  },

  // 38. convenience_alba — Oversized Delicious Triangle Kimbap (삼각김밥)!
  convenience_alba: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 362) rotate(8)" filter="url(#fSoftGlow)">
        <!-- Crisp dark nori wrapped triangle kimbap -->
        <path d="M 0 -78 C 12 -78, 78 36, 72 56 C 66 72, -66 72, -72 56 C -78 36, -12 -78, 0 -78 Z"
              fill="#1e293b" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>
        <!-- Glossy plastic wrapper shine + red center pull-tab stripe! -->
        <rect x="-11" y="-74" width="22" height="142" fill="#ef4444" stroke="${INK}" stroke-width="4.5"/>
        <circle cx="0" cy="-64" r="14" fill="#facc15" stroke="${INK}" stroke-width="4.5"/>
        <text x="0" y="-58" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="16" fill="${INK}">1</text>
        <!-- Flavor label badge ("참치") -->
        <ellipse cx="0" cy="18" rx="44" ry="26" fill="#ffffff" stroke="${INK}" stroke-width="5.5"/>
        <text x="0" y="27" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="24" fill="#dc2626">참치</text>
        <path d="M -38 22 L -16 -36" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.4"/>
      </g>
      ${sparkle(cx + 232, 286, 17, '#fef08a', '#22c55e')}`,
  }),

  // 39. stock_scammer — Giant Glowing Neon-Green Rising Arrow Pointer!
  stock_scammer: ({ cx }) => ({
    back: `
      <circle cx="${cx + 178}" cy="336" r="88" fill="#22c55e" opacity="0.34" filter="url(#fGlow)"/>`,
    front: `
      <g transform="translate(${cx + 166}, 354)" filter="url(#fSoftGlow)">
        <!-- Giant glowing neon-green rising chart arrow! -->
        <path d="M -52 72 L -14 20 L 14 38 L 62 -46 L 40 -54 L 94 -94 L 98 -28 L 78 -36 L 22 66 L -12 46 L -34 86 Z"
              fill="#22c55e" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <path d="M -42 66 L -12 28 L 16 46 L 68 -42" fill="none" stroke="#bbf7d0" stroke-width="6" stroke-linecap="round"/>
      </g>
      ${sparkle(cx + 244, 240, 20, '#fef08a', '#16a34a')}
      ${sparkle(cx + 124, 248, 15, '#bbf7d0', '#16a34a')}`,
  }),

  // 40. kiosk_auntie — Glossy Tray w/ Iced Coffee Cup & Classic Red Choco Pie!
  kiosk_auntie: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 174}, 396)">
        <!-- Serving tray -->
        <path d="M -84 22 L 84 22 L 70 44 L -70 44 Z" fill="#f59e0b" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <!-- Iced Americano Cup w/ green straw & ice cubes! -->
        <g transform="translate(-32, -26)">
          <path d="M -28 -44 L 28 -44 L 22 46 L -22 46 Z" fill="#78350f" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>
          <path d="M -26 -22 L 26 -22 L 22 46 L -22 46 Z" fill="#451a03" opacity="0.6"/>
          <rect x="-14" y="-32" width="14" height="14" rx="3" fill="#e0f2fe" opacity="0.75"/>
          <rect x="4" y="-24" width="12" height="12" rx="3" fill="#e0f2fe" opacity="0.75"/>
          <path d="M -32 -44 C -26 -70, 26 -70, 32 -44 Z" fill="#e0f2fe" fill-opacity="0.7" stroke="${INK}" stroke-width="6.5"/>
          <line x1="2" y1="-94" x2="10" y2="-44" stroke="#22c55e" stroke-width="9" stroke-linecap="round"/>
        </g>
        <!-- Classic Red-Wrapped Choco Pie ("情")! -->
        <g transform="translate(36, -6) rotate(8)">
          <rect x="-34" y="-26" width="68" height="48" rx="10" fill="#dc2626" stroke="${INK}" stroke-width="7.5"/>
          <circle cx="0" cy="-2" r="18" fill="#fef08a" stroke="${INK}" stroke-width="4.5"/>
          <text x="0" y="6" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="22" fill="#dc2626">정</text>
        </g>
      </g>
      ${sparkle(cx + 228, 294, 15, '#fef08a', '#f59e0b')}`,
  }),

  // 41. assembly_librarian — Cute "Shush!" Finger at Lips + Colorful Hardcover Book Stack!
  assembly_librarian: ({ cx, hy, skin }) => ({
    back: '',
    front: `
      <!-- Cute Shush Index Finger raised gently right over lips! -->
      <g transform="translate(${cx + 26}, ${hy + 74}) rotate(-8)">
        <ellipse cx="6" cy="24" rx="22" ry="18" fill="${skin}" stroke="${INK}" stroke-width="8"/>
        <rect x="-10" y="-32" width="18" height="54" rx="9" fill="${skin}" stroke="${INK}" stroke-width="7.5"/>
      </g>
      <!-- Colorful Hardcover Book Stack held neatly on the right/side! -->
      <g transform="translate(${cx + 166}, 410) rotate(-6)">
        <rect x="-56" y="16" width="112" height="32" rx="6" fill="#2563eb" stroke="${INK}" stroke-width="7.5"/>
        <rect x="-50" y="-16" width="104" height="32" rx="6" fill="#dc2626" stroke="${INK}" stroke-width="7.5"/>
        <rect x="-54" y="-48" width="108" height="32" rx="6" fill="#16a34a" stroke="${INK}" stroke-width="7.5"/>
        <rect x="-46" y="-80" width="96" height="32" rx="6" fill="#f59e0b" stroke="${INK}" stroke-width="7.5"/>
        <line x1="-38" y1="-64" x2="36" y2="-64" stroke="#fef9c3" stroke-width="4"/>
        <line x1="-42" y1="-32" x2="38" y2="-32" stroke="#bbf7d0" stroke-width="4"/>
        <line x1="-38" y1="0" x2="38" y2="0" stroke="#fecaca" stroke-width="4"/>
      </g>
      ${sparkle(cx + 76, hy + 46, 14, '#fef08a', '#6366f1')}`,
  }),

  // 42. party_desk — Radiant Welcome Sparkles + Glossy Gold Reception Bell & Tablet!
  party_desk: ({ cx }) => ({
    back: '',
    front: `
      <!-- Glossy Gold Reception Service Bell on neat tray -->
      <g transform="translate(${cx + 168}, 394)" filter="url(#fSoftGlow)">
        <ellipse cx="0" cy="22" rx="62" ry="18" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
        <path d="M -48 16 C -48 -42, 48 -42, 48 16 Z" fill="url(#gGold)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <rect x="-12" y="-36" width="24" height="12" rx="5" fill="url(#gSilver)" stroke="${INK}" stroke-width="5.5"/>
        <path d="M -28 -6 Q -14 -24 6 -20" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      </g>
      <!-- Radiant welcoming smile sparkles -->
      ${sparkle(cx + 220, 314, 19, '#fef08a', '#f59e0b')}
      ${sparkle(cx + 128, 224, 16, '#ffffff', '#38bdf8')}
      ${heart(cx + 216, 250, 15, '#f472b6', INK)}`,
  }),

  // 43. hearing_viewer — GIANT Red-White Striped Cinema Popcorn Bucket Overflowing!
  hearing_viewer: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 168}, 380) rotate(-6)">
        <!-- Overflowing fluffy golden buttery popcorn mound! -->
        ${[
          [-44, -68, 22], [-16, -84, 24], [18, -82, 23], [46, -64, 21],
          [-26, -54, 22], [4, -60, 25], [32, -52, 22], [-4, -100, 20],
        ].map(([px, py, pr]) => `
          <circle cx="${px}" cy="${py}" r="${pr}" fill="#fef08a" stroke="${INK}" stroke-width="7"/>
          <circle cx="${px - 5}" cy="${py - 5}" r="${pr * 0.45}" fill="#ffffff" opacity="0.8"/>`).join('')}
        <!-- Giant Red-White Striped Bucket -->
        <path d="M -66 -54 L 66 -54 L 50 78 L -50 78 Z" fill="#ffffff" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        <polygon points="-44,-50 -20,-50 -14,74 -34,74" fill="#ef4444"/>
        <polygon points="20,-50 44,-50 34,74 14,74" fill="#ef4444"/>
        <path d="M -66 -54 L 66 -54 L 50 78 L -50 78 Z" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>
        <!-- Popcorn Emblem -->
        <rect x="-46" y="-10" width="92" height="36" rx="8" fill="#facc15" stroke="${INK}" stroke-width="5.5"/>
        <text x="0" y="16" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="22" fill="#991b1b">POP</text>
      </g>
      <!-- Flying popped kernel! -->
      <circle cx="${cx + 228}" cy="242" r="14" fill="#fef08a" stroke="${INK}" stroke-width="6"/>
      ${sparkle(cx + 240, 276, 15, '#ffffff', '#f59e0b')}`,
  }),

  // 44. solo_protester — Tall Wooden-Handled Protest Picket Sign!
  solo_protester: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 172}, 338) rotate(5)">
        <!-- Tall wooden pole -->
        <rect x="-10" y="-20" width="20" height="218" rx="6" fill="#92400e" stroke="${INK}" stroke-width="8"/>
        <!-- Tall crisp white picket signboard -->
        <rect x="-74" y="-168" width="148" height="170" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="9.5"/>
        <!-- Bold graphic protest header + lines -->
        <rect x="-60" y="-152" width="120" height="42" rx="7" fill="#ef4444" stroke="${INK}" stroke-width="5"/>
        <text x="0" y="-122" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="26" fill="#ffffff">결사반대</text>
        <line x1="-48" y1="-84" x2="48" y2="-84" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
        <line x1="-48" y1="-56" x2="36" y2="-56" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
        <line x1="-48" y1="-28" x2="44" y2="-28" stroke="#2563eb" stroke-width="10" stroke-linecap="round"/>
      </g>`,
  }),

  // 45. banner_remover — Giant Cartoon Utility Knife + Rolled Colorful Campaign Banner!
  banner_remover: ({ cx }) => ({
    back: '',
    front: `
      <!-- Rolled colorful campaign banner tucked under left arm! -->
      <g transform="translate(${cx - 114}, 386) rotate(-24)">
        <rect x="-26" y="-88" width="52" height="168" rx="14" fill="#38bdf8" stroke="${INK}" stroke-width="8"/>
        <rect x="-26" y="-44" width="52" height="36" fill="#ef4444"/>
        <rect x="-26" y="14" width="52" height="30" fill="#facc15"/>
        <ellipse cx="0" cy="-88" rx="26" ry="10" fill="#ffffff" stroke="${INK}" stroke-width="6"/>
        <circle cx="0" cy="-88" r="6" fill="#1e293b"/>
      </g>
      <!-- GIANT Cartoon Yellow Retractable Utility Knife in right hand! -->
      <g transform="translate(${cx + 172}, 346) rotate(32)" filter="url(#fSoftGlow)">
        <!-- Gleaming segmented silver snap-off blade -->
        <polygon points="-16,-36 16,-36 16,-116 -16,-88" fill="url(#gSilver)" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>
        <line x1="-14" y1="-64" x2="14" y2="-84" stroke="#64748b" stroke-width="3.5"/>
        <line x1="-14" y1="-44" x2="14" y2="-64" stroke="#64748b" stroke-width="3.5"/>
        <!-- Bright yellow ergonomic cutter body -->
        <rect x="-24" y="-38" width="48" height="122" rx="12" fill="#facc15" stroke="${INK}" stroke-width="8.5"/>
        <rect x="-12" y="-14" width="24" height="34" rx="6" fill="#1e293b" stroke="${INK}" stroke-width="4.5"/>
      </g>
      ${sparkle(cx + 228, 250, 18, '#ffffff', '#38bdf8')}`,
  }),

  // 46. tongjang_nim — Warm Patterned Scarf + Wooden Neighborhood Clipboard!
  tongjang_nim: ({ cx }) => ({
    back: '',
    front: `
      <!-- Cozy colorful patterned scarf draped around neck! -->
      <path d="M ${cx - 52} 330 Q ${cx + 4} 364 ${cx + 56} 330 Q ${cx + 50} 358 ${cx + 4} 370 Q ${cx - 46} 358 ${cx - 52} 330 Z"
            fill="#f43f5e" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>
      <path d="M ${cx + 12} 356 L ${cx + 40} 352 L ${cx + 48} 418 L ${cx + 16} 416 Z"
            fill="#f43f5e" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <circle cx="${cx + 28}" cy="376" r="5" fill="#fef08a"/>
      <circle cx="${cx + 34}" cy="396" r="5" fill="#fef08a"/>
      <!-- Wooden Neighborhood Clipboard w/ Checkmarks -->
      <g transform="translate(${cx + 172}, 372) rotate(8)">
        <rect x="-54" y="-76" width="108" height="148" rx="12" fill="#b45309" stroke="${INK}" stroke-width="8.5"/>
        <rect x="-42" y="-56" width="84" height="114" rx="5" fill="#ffffff" stroke="${INK}" stroke-width="4.5"/>
        <rect x="-26" y="-84" width="52" height="24" rx="7" fill="url(#gSilver)" stroke="${INK}" stroke-width="6"/>
        <!-- Green checkmarks & checklist lines -->
        <path d="M -30 -24 L -22 -16 L -10 -32" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="-2" y1="-24" x2="32" y2="-24" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <path d="M -30 8 L -22 16 L -10 0" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="-2" y1="8" x2="32" y2="8" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
        <path d="M -30 38 L -22 46 L -10 30" fill="none" stroke="#16a34a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
        <line x1="-2" y1="38" x2="26" y2="38" stroke="#64748b" stroke-width="5" stroke-linecap="round"/>
      </g>`,
  }),

  // 47. line9_commuter — Overhead Seoul Line-9 Subway Hanging Strap + Briefcase + Squish Marks!
  line9_commuter: ({ cx }) => ({
    back: '',
    front: `
      <!-- Overhead Line-9 Subway Bar & Hanging Strap Handle gripped high & clear of face! -->
      <g transform="translate(${cx + 150}, 182)">
        <line x1="-54" y1="-72" x2="72" y2="-72" stroke="url(#gSilver)" stroke-width="14" stroke-linecap="round"/>
        <line x1="-54" y1="-72" x2="72" y2="-72" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.35"/>
        <rect x="-12" y="-72" width="24" height="62" rx="4" fill="#d97706" stroke="${INK}" stroke-width="7"/>
        <!-- Iconic triangular subway grab ring -->
        <path d="M -38 48 L -14 -12 L 14 -12 L 38 48 C 42 62, 32 72, 18 72 L -18 72 C -32 72, -42 62, -38 48 Z"
              fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/>
        <path d="M -38 48 L -14 -12 L 14 -12 L 38 48 C 42 62, 32 72, 18 72 L -18 72 C -32 72, -42 62, -38 48 Z"
              fill="none" stroke="#facc15" stroke-width="10" stroke-linejoin="round"/>
      </g>
      <!-- Squished commuter briefcase in left hand -->
      <g transform="translate(${cx - 102}, 456) rotate(8)">
        <rect x="-40" y="-28" width="80" height="58" rx="10" fill="#334155" stroke="${INK}" stroke-width="8"/>
        <path d="M -16 -28 L -16 -42 L 16 -42 L 16 -28" fill="none" stroke="${INK}" stroke-width="7"/>
        <rect x="-8" y="-4" width="16" height="12" rx="3" fill="url(#gGold)"/>
      </g>
      <!-- Line 9 Gold Express badge! -->
      <circle cx="${cx + 196}" cy="356" r="28" fill="#ca8a04" stroke="${INK}" stroke-width="7"/>
      <text x="${cx + 196}" y="367" text-anchor="middle" font-family="Arial, sans-serif" font-weight="900" font-size="30" fill="#ffffff">9</text>`,
  }),

  // 48. park_runner — Glossy Translucent Hydration Sports Bottle + Splash Sparkles!
  park_runner: ({ cx }) => ({
    back: '',
    front: `
      <g transform="translate(${cx + 162}, 362) rotate(16)" filter="url(#fSoftGlow)">
        <!-- Ergonomic glossy hydration sports bottle -->
        <path d="M -26 -58 L 26 -58 L 32 -12 L 24 12 L 30 68 C 28 80, -28 80, -30 68 L -24 12 L -32 -12 Z"
              fill="#38bdf8" fill-opacity="0.82" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>
        <!-- Water wave level inside -->
        <path d="M -26 6 Q 0 -6 26 6 L 28 66 C 26 76, -26 76, -28 66 Z" fill="#0284c7" opacity="0.65"/>
        <!-- Sport spout lid -->
        <rect x="-26" y="-76" width="52" height="20" rx="7" fill="#fb7185" stroke="${INK}" stroke-width="7"/>
        <rect x="-10" y="-94" width="20" height="20" rx="6" fill="#ffffff" stroke="${INK}" stroke-width="6"/>
        <line x1="-14" y1="-40" x2="-14" y2="54" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
      </g>
      <!-- Refreshing water droplets -->
      <path d="M ${cx + 216} 266 Q ${cx + 206} 288 ${cx + 216} 296 Q ${cx + 226} 288 ${cx + 216} 266 Z" fill="#7dd3fc" stroke="${INK}" stroke-width="4.5"/>
      ${sparkle(cx + 232, 336, 16, '#ffffff', '#0ea5e9')}`,
  }),

  // 49. flyer_alba — Fan of Flying White Paper Envelopes & Flyers!
  flyer_alba: ({ cx }) => {
    const env = (x, y, rot, s = 1) => `
      <g transform="translate(${x}, ${y}) rotate(${rot}) scale(${s})">
        <rect x="-42" y="-28" width="84" height="56" rx="7" fill="#ffffff" stroke="${INK}" stroke-width="7"/>
        <path d="M -40 -26 L 0 8 L 40 -26" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
        <circle cx="0" cy="6" r="7" fill="#ef4444"/>
      </g>`;
    return {
      back: `
        <path d="M ${cx + 122} 352 Q ${cx + 190} 294 ${cx + 242} 226" fill="none" stroke="#38bdf8" stroke-width="6" stroke-dasharray="14 10" stroke-linecap="round"/>`,
      front: `
        ${env(cx + 162, 378, -14, 0.92)}
        ${env(cx + 208, 304, 18, 0.85)}
        ${env(cx + 174, 226, -24, 0.72)}
        ${env(cx - 118, 342, 22, 0.74)}
        ${sparkle(cx + 242, 246, 15, '#fef08a', '#38bdf8')}`,
    };
  },

  // 50. parking_marshal — Glowing Crimson-Red LED Traffic Baton w/ Dramatic Light Trail!
  parking_marshal: ({ cx }) => ({
    back: `
      <!-- Dramatic glowing red LED wave motion trail! -->
      <path d="M ${cx + 122} 220 C ${cx + 196} 190, ${cx + 258} 236, ${cx + 248} 320"
            fill="none" stroke="#ef4444" stroke-width="26" stroke-linecap="round" opacity="0.45" filter="url(#fGlow)"/>
      <path d="M ${cx + 132} 226 C ${cx + 196} 202, ${cx + 246} 244, ${cx + 236} 312"
            fill="none" stroke="#fecaca" stroke-width="9" stroke-linecap="round" opacity="0.8"/>`,
    front: `
      <g transform="translate(${cx + 166}, 344) rotate(24)" filter="url(#fGlow)">
        <!-- Black textured handle + lanyard strap -->
        <rect x="-13" y="20" width="26" height="68" rx="8" fill="#1e293b" stroke="${INK}" stroke-width="8"/>
        <circle cx="0" cy="40" r="6" fill="#22c55e"/>
        <!-- Luminous Glowing Crimson-Red LED Traffic Baton Tube! -->
        <rect x="-17" y="-124" width="34" height="148" rx="16" fill="#ef4444" stroke="${INK}" stroke-width="8.5"/>
        <rect x="-7" y="-110" width="14" height="118" rx="7" fill="#fecaca" opacity="0.82"/>
        <line x1="-14" y1="-84" x2="14" y2="-84" stroke="#991b1b" stroke-width="3.5" opacity="0.5"/>
        <line x1="-14" y1="-44" x2="14" y2="-44" stroke="#991b1b" stroke-width="3.5" opacity="0.5"/>
      </g>
      ${sparkle(cx + 228, 224, 19, '#fecaca', '#ef4444')}`,
  }),
};
