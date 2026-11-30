// Dedicated Bespoke Full-Body Cel-Shaded Mascot Chibis:
// 1) yeouido_cat (adorable fluffy orange tabby cat mascot chibi holding a glossy Churu treat!)
// 2) shredder_bot (cute boxy office paper-shredder robot chibi chomping receipts!)

import { INK, sparkle, heart } from './engine.mjs';

export function renderYeouidoCatSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="620" height="620" viewBox="0 0 620 620">
  <defs>
    <radialGradient id="catAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fde047" stop-opacity="0.55"/>
      <stop offset="60%" stop-color="#fb923c" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="catFur" cx="52%" cy="34%" r="65%">
      <stop offset="0%" stop-color="#fed7aa"/>
      <stop offset="42%" stop-color="#fb923c"/>
      <stop offset="86%" stop-color="#ea580c"/>
      <stop offset="100%" stop-color="#c2410c"/>
    </radialGradient>
    <linearGradient id="catCream" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fffbeb"/>
      <stop offset="70%" stop-color="#fef3c7"/>
      <stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>
    <linearGradient id="catEye" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#14532d"/>
      <stop offset="48%" stop-color="#16a34a"/>
      <stop offset="88%" stop-color="#bef264"/>
      <stop offset="100%" stop-color="#fef08a"/>
    </linearGradient>
    <radialGradient id="catBlush" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ff6b8b" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#ff6b8b" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="churuPink" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbcfe8"/>
      <stop offset="35%" stop-color="#f43f5e"/>
      <stop offset="85%" stop-color="#be123c"/>
      <stop offset="100%" stop-color="#881337"/>
    </linearGradient>
    <linearGradient id="churuGold" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fef9c3"/>
      <stop offset="45%" stop-color="#facc15"/>
      <stop offset="100%" stop-color="#d97706"/>
    </linearGradient>
    <filter id="fGlow" x="-30%" y="-30%" width="160%" height="160%">
      <feGaussianBlur stdDeviation="7" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <!-- Warm magical aura -->
  <circle cx="304" cy="316" r="228" fill="url(#catAura)"/>
  <!-- Ground shadow -->
  <ellipse cx="290" cy="558" rx="110" ry="16" fill="#0f172a" opacity="0.18"/>

  <!-- Big fluffy curled striped tabby tail swooping left -->
  <path d="M 218 468 C 138 476, 84 422, 102 356 C 114 314, 152 308, 166 336 C 176 356, 146 376, 154 406 C 164 432, 200 434, 232 426 Z"
        fill="url(#catFur)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
  <!-- Tail tabby stripes -->
  <path d="M 108 386 Q 134 380 148 394" fill="none" stroke="#9a3412" stroke-width="9" stroke-linecap="round"/>
  <path d="M 118 348 Q 142 346 156 360" fill="none" stroke="#9a3412" stroke-width="9" stroke-linecap="round"/>
  <path d="M 148 432 Q 168 416 184 426" fill="none" stroke="#9a3412" stroke-width="9" stroke-linecap="round"/>
  <!-- Creamy fluffy tail tip -->
  <path d="M 112 328 C 128 310, 158 312, 166 336 C 154 342, 134 344, 112 328 Z" fill="url(#catCream)"/>

  <!-- Chubby standing cat feet -->
  <ellipse cx="238" cy="534" rx="40" ry="26" fill="url(#catCream)" stroke="${INK}" stroke-width="10.5"/>
  <path d="M 222 528 L 222 548 M 242 530 L 242 552" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="344" cy="534" rx="40" ry="26" fill="url(#catCream)" stroke="${INK}" stroke-width="10.5"/>
  <path d="M 334 530 L 334 552 M 354 528 L 354 548" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>

  <!-- Plump fluffy pear-shaped cat body -->
  <path d="M 218 358 C 194 404, 186 488, 224 526 C 260 546, 326 546, 360 526 C 396 490, 388 402, 360 356 Z"
        fill="url(#catFur)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
  <!-- Cozy cream belly patch -->
  <ellipse cx="294" cy="456" rx="64" ry="70" fill="url(#catCream)"/>
  <!-- Cute red National Assembly ribbon collar + golden bell! -->
  <path d="M 218 362 Q 292 396 364 362 L 356 384 Q 292 414 226 384 Z" fill="#ef4444" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
  <circle cx="294" cy="402" r="18" fill="url(#churuGold)" stroke="${INK}" stroke-width="7"/>
  <line x1="282" y1="406" x2="306" y2="406" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
  <circle cx="294" cy="402" r="4" fill="${INK}"/>
  <circle cx="288" cy="395" r="4" fill="#ffffff" opacity="0.85"/>

  <!-- Left fluffy cat ear -->
  <path d="M 164 206 C 144 134, 152 84, 190 90 C 218 96, 240 132, 246 154 Z"
        fill="url(#catFur)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
  <path d="M 176 184 C 166 144, 172 114, 194 118 C 210 122, 222 142, 224 156 Z"
        fill="#fda4af" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>

  <!-- Right fluffy cat ear -->
  <path d="M 340 152 C 350 124, 376 86, 408 88 C 444 92, 444 148, 418 208 Z"
        fill="url(#catFur)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>
  <path d="M 358 156 C 366 136, 382 114, 400 116 C 420 120, 418 152, 404 186 Z"
        fill="#fda4af" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>

  <!-- Big adorable fluffy round tabby head with cheek fur tufts! -->
  <path d="M 152 246
           C 146 178, 206 130, 294 130
           C 382 130, 438 178, 430 246
           L 446 266 L 424 278 L 438 298 L 410 306
           C 390 352, 344 374, 294 374
           C 242 374, 194 352, 174 306
           L 144 298 L 160 278 L 138 264 Z"
        fill="url(#catFur)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>

  <!-- Soft cream muzzle & lower cheek fluff -->
  <ellipse cx="298" cy="316" rx="92" ry="52" fill="url(#catCream)"/>

  <!-- Classic cute orange tabby forehead "M" stripes + cheek stripes -->
  <path d="M 294 134 L 294 182" stroke="#9a3412" stroke-width="13" stroke-linecap="round"/>
  <path d="M 256 142 Q 268 164 264 186" fill="none" stroke="#9a3412" stroke-width="11" stroke-linecap="round"/>
  <path d="M 332 142 Q 320 164 324 186" fill="none" stroke="#9a3412" stroke-width="11" stroke-linecap="round"/>
  <path d="M 164 238 L 196 244 M 158 264 L 194 266" stroke="#9a3412" stroke-width="9" stroke-linecap="round"/>
  <path d="M 420 238 L 390 244 M 422 264 L 390 266" stroke="#9a3412" stroke-width="9" stroke-linecap="round"/>
  <!-- Crown glossy fur shine -->
  <path d="M 218 158 Q 252 142 282 148" fill="none" stroke="#fff7ed" stroke-width="9" stroke-linecap="round" opacity="0.72"/>

  <!-- Rosy blush cheeks -->
  <ellipse cx="206" cy="296" rx="32" ry="18" fill="url(#catBlush)"/>
  <ellipse cx="388" cy="296" rx="30" ry="18" fill="url(#catBlush)"/>

  <!-- Huge glistening sparkling anime cat eyes! -->
  <!-- Left eye -->
  <ellipse cx="240" cy="252" rx="32" ry="34" fill="#ffffff" stroke="${INK}" stroke-width="6.5"/>
  <ellipse cx="243" cy="254" rx="24" ry="26" fill="url(#catEye)"/>
  <ellipse cx="243" cy="252" rx="12" ry="18" fill="#0c0a18"/>
  <circle cx="232" cy="240" r="9.5" fill="#ffffff"/>
  <circle cx="254" cy="266" r="5" fill="#ffffff"/>
  <circle cx="255" cy="242" r="3.5" fill="#ffffff" opacity="0.85"/>
  <path d="M 206 238 Q 240 206 274 238" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>

  <!-- Right eye -->
  <ellipse cx="352" cy="252" rx="30" ry="34" fill="#ffffff" stroke="${INK}" stroke-width="6.5"/>
  <ellipse cx="350" cy="254" rx="22" ry="26" fill="url(#catEye)"/>
  <ellipse cx="350" cy="252" rx="11" ry="18" fill="#0c0a18"/>
  <circle cx="340" cy="240" r="9" fill="#ffffff"/>
  <circle cx="360" cy="266" r="4.8" fill="#ffffff"/>
  <circle cx="361" cy="242" r="3.2" fill="#ffffff" opacity="0.85"/>
  <path d="M 320 238 Q 352 206 384 238" fill="none" stroke="${INK}" stroke-width="8.5" stroke-linecap="round"/>

  <!-- Cute pink triangle cat nose & adorable :3 smile! -->
  <path d="M 288 286 L 310 286 L 299 298 Z" fill="#fb7185" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
  <path d="M 264 306 C 272 324, 294 322, 299 304 C 304 322, 326 324, 334 306"
        fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M 288 318 Q 299 336 310 318 Z" fill="#fb7185" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
  <!-- Cute whisker lines -->
  <path d="M 164 282 L 118 274 M 164 302 L 116 306" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>
  <path d="M 426 282 L 472 274 M 426 302 L 474 306" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>

  <!-- Glossy Pink-Gold CHURU Cat Treat Tube clutched happily! -->
  <g transform="translate(426, 378) rotate(24)" filter="url(#fGlow)">
    <!-- Torn open crimped top -->
    <polygon points="-24,-108 24,-108 20,-90 -20,-90" fill="url(#churuGold)" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <!-- Creamy delicious Churu puree dab squeezing out top! -->
    <path d="M -14 -106 C -22 -136, 8 -146, 14 -128 C 24 -124, 20 -106, 14 -106 Z"
          fill="#fef3c7" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="-4" cy="-124" r="4" fill="#ffffff"/>
    <!-- Glossy metallic pink-red Churu packet body -->
    <rect x="-28" y="-92" width="56" height="176" rx="10" fill="url(#churuPink)" stroke="${INK}" stroke-width="8.5"/>
    <!-- Gold band & cute fish icon -->
    <rect x="-25" y="-56" width="50" height="44" fill="url(#churuGold)" stroke="${INK}" stroke-width="4.5"/>
    <text x="0" y="-24" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="22" fill="#9f1239">츄르</text>
    <!-- Cute white fish badge on bottom -->
    <ellipse cx="-2" cy="30" rx="14" ry="9" fill="#ffffff" stroke="${INK}" stroke-width="3.5"/>
    <polygon points="10,30 20,22 20,38" fill="#ffffff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
    <!-- Packet specular shine stripe -->
    <line x1="-15" y1="-80" x2="-15" y2="72" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.48"/>
    <!-- Bottom crimp -->
    <rect x="-28" y="76" width="56" height="14" rx="4" fill="url(#churuGold)" stroke="${INK}" stroke-width="6"/>
  </g>

  <!-- Chubby cat paws hugging the Churu! -->
  <ellipse cx="238" cy="434" rx="28" ry="24" transform="rotate(24 238 434)" fill="url(#catCream)" stroke="${INK}" stroke-width="9.5"/>
  <ellipse cx="372" cy="422" rx="30" ry="24" transform="rotate(-18 372 422)" fill="url(#catCream)" stroke="${INK}" stroke-width="9.5"/>
  <circle cx="372" cy="426" r="8" fill="#fda4af"/>
  <circle cx="360" cy="414" r="4.5" fill="#fda4af"/>
  <circle cx="372" cy="410" r="4.5" fill="#fda4af"/>
  <circle cx="384" cy="414" r="4.5" fill="#fda4af"/>

  <!-- Floating hearts & sparkles -->
  ${heart(492, 232, 22, '#ff6b9d', INK)}
  ${heart(130, 212, 16, '#fb7185', INK)}
  ${sparkle(486, 304, 18, '#fef08a', '#f59e0b')}
  ${sparkle(154, 128, 16, '#ffffff', '#f59e0b')}
  ${sparkle(458, 152, 15, '#fef08a', '#f59e0b')}
</svg>`;
}

export function renderShredderBotSvg() {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="620" height="620" viewBox="0 0 620 620">
  <defs>
    <radialGradient id="botAura" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.48"/>
      <stop offset="62%" stop-color="#6366f1" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="botShell" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="45%" stop-color="#e2e8f0"/>
      <stop offset="85%" stop-color="#94a3b8"/>
      <stop offset="100%" stop-color="#64748b"/>
    </linearGradient>
    <linearGradient id="botNavy" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#475569"/>
      <stop offset="50%" stop-color="#1e293b"/>
      <stop offset="100%" stop-color="#0f172a"/>
    </linearGradient>
    <linearGradient id="botScreen" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="55%" stop-color="#1e1b4b"/>
      <stop offset="100%" stop-color="#090d16"/>
    </linearGradient>
    <linearGradient id="botRed" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fca5a5"/>
      <stop offset="45%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#991b1b"/>
    </linearGradient>
    <linearGradient id="botPaper" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="75%" stop-color="#fefce8"/>
      <stop offset="100%" stop-color="#fde68a"/>
    </linearGradient>
    <filter id="ledGlow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <circle cx="310" cy="316" r="228" fill="url(#botAura)"/>
  <ellipse cx="304" cy="560" rx="130" ry="16" fill="#0f172a" opacity="0.2"/>

  <!-- Red Warning Beacon Siren Antenna on Top! -->
  <rect x="292" y="102" width="20" height="44" rx="6" fill="url(#botNavy)" stroke="${INK}" stroke-width="8"/>
  <path d="M 276 110 C 276 74, 328 74, 328 110 Z" fill="url(#botRed)" stroke="${INK}" stroke-width="9" filter="url(#ledGlow)"/>
  <ellipse cx="294" cy="92" rx="8" ry="5" fill="#ffffff" opacity="0.8"/>
  <!-- Little side antenna -->
  <line x1="196" y1="154" x2="178" y2="112" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
  <circle cx="174" cy="104" r="14" fill="#38bdf8" stroke="${INK}" stroke-width="7" filter="url(#ledGlow)"/>

  <!-- Stubby Cute Robot Legs & Boots -->
  <rect x="208" y="476" width="54" height="54" rx="14" fill="url(#botNavy)" stroke="${INK}" stroke-width="10"/>
  <path d="M 190 524 C 186 550, 198 560, 236 560 C 266 560, 274 548, 266 524 Z" fill="url(#botShell)" stroke="${INK}" stroke-width="9.5"/>
  <rect x="342" y="476" width="54" height="54" rx="14" fill="url(#botNavy)" stroke="${INK}" stroke-width="10"/>
  <path d="M 332 524 C 328 550, 340 560, 378 560 C 408 560, 418 546, 408 524 Z" fill="url(#botShell)" stroke="${INK}" stroke-width="9.5"/>

  <!-- Left stubby articulated robot arm waving! -->
  <path d="M 164 328 C 118 332, 92 298, 96 264 L 130 272 C 128 292, 144 302, 168 302 Z"
        fill="url(#botNavy)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
  <path d="M 88 268 C 72 250, 82 224, 102 232 L 106 250 L 122 232 C 142 232, 146 258, 128 274 Z"
        fill="url(#botShell)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>

  <!-- Right stubby robot arm stuffing a receipt into mouth! -->
  <path d="M 442 328 C 488 334, 514 360, 504 396 L 470 384 C 476 364, 464 354, 438 352 Z"
        fill="url(#botNavy)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>

  <!-- Main Cute Rounded-Boxy Office Shredder Chassis (3/4 perspective bevel!) -->
  <!-- 3D side panel -->
  <path d="M 156 176 L 196 144 L 444 144 L 464 176 L 464 474 C 464 494, 448 508, 426 508 L 184 508 C 166 508, 156 494, 156 474 Z"
        fill="url(#botShell)" stroke="${INK}" stroke-width="11.5" stroke-linejoin="round"/>
  <!-- Top lid metallic trim -->
  <path d="M 156 184 C 156 154, 178 142, 206 142 L 414 142 C 444 142, 464 156, 464 184 L 464 206 L 156 206 Z"
        fill="url(#botNavy)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>
  <!-- Glossy top highlight bar -->
  <line x1="196" y1="164" x2="366" y2="164" stroke="#94a3b8" stroke-width="7" stroke-linecap="round" opacity="0.65"/>

  <!-- Glossy Dark Visor Face Screen -->
  <rect x="184" y="220" width="252" height="106" rx="26" fill="url(#botScreen)" stroke="${INK}" stroke-width="9"/>
  <!-- Screen glass reflection -->
  <path d="M 206 232 L 268 232 L 236 278 L 200 278 Z" fill="#ffffff" opacity="0.1"/>

  <!-- Glowing Cyan Mischievous Happy Anime LED Eyes + Rosy LED Cheeks! -->
  <g filter="url(#ledGlow)">
    <!-- Left cyan glowing anime eye -->
    <path d="M 218 278 C 224 244, 266 244, 272 278" fill="none" stroke="#38bdf8" stroke-width="14" stroke-linecap="round"/>
    <path d="M 224 274 C 230 250, 260 250, 266 274" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
    <!-- Right cyan glowing anime eye -->
    <path d="M 342 278 C 348 244, 390 244, 396 278" fill="none" stroke="#38bdf8" stroke-width="14" stroke-linecap="round"/>
    <path d="M 348 274 C 354 250, 384 250, 390 274" fill="none" stroke="#e0f2fe" stroke-width="5" stroke-linecap="round"/>
    <!-- Cute glowing pink LED cheeks -->
    <ellipse cx="216" cy="298" rx="16" ry="9" fill="#fb7185" opacity="0.82"/>
    <ellipse cx="398" cy="298" rx="16" ry="9" fill="#fb7185" opacity="0.82"/>
    <!-- Small glowing green status LEDs -->
    <circle cx="436" cy="242" r="7" fill="#22c55e" stroke="${INK}" stroke-width="3"/>
    <circle cx="436" cy="264" r="7" fill="#facc15" stroke="${INK}" stroke-width="3"/>
  </g>

  <!-- CHOMPING SHREDDER SLOT MOUTH with sharp steel teeth! -->
  <rect x="184" y="346" width="252" height="62" rx="16" fill="#090d16" stroke="${INK}" stroke-width="9"/>
  <!-- Upper jagged metal shredder blades -->
  <polygon points="196,350 218,376 240,350 262,376 284,350 306,376 328,350 350,376 372,350 394,376 416,350 426,368 426,350"
           fill="#e2e8f0" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>
  <!-- Lower jagged metal shredder blades -->
  <polygon points="196,404 218,382 240,404 262,382 284,404 306,382 328,404 350,382 372,404 394,382 416,404 426,386 426,404"
           fill="#cbd5e1" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>

  <!-- Half-chomped Receipt ("영수증 / 특활비") being happily eaten right in the jaws! -->
  <g transform="translate(338, 376) rotate(12)">
    <path d="M -52 -6 L 56 -6 L 64 96 L 46 84 L 28 98 L 10 84 L -8 98 L -26 84 L -46 96 Z"
          fill="url(#botPaper)" stroke="${INK}" stroke-width="7.5" stroke-linejoin="round"/>
    <!-- Red "특활비" stamp + receipt lines -->
    <rect x="-34" y="10" width="76" height="26" rx="4" fill="none" stroke="#ef4444" stroke-width="4.5"/>
    <text x="4" y="30" text-anchor="middle" font-family="Malgun Gothic, Arial, sans-serif" font-weight="900" font-size="18" fill="#dc2626">영수증</text>
    <line x1="-30" y1="50" x2="38" y2="50" stroke="#64748b" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="-30" y1="64" x2="26" y2="64" stroke="#64748b" stroke-width="4.5" stroke-linecap="round"/>
    <line x1="-30" y1="78" x2="40" y2="78" stroke="#94a3b8" stroke-width="4" stroke-linecap="round"/>
  </g>

  <!-- Right claw gripping receipt edge -->
  <path d="M 468 386 C 482 368, 514 374, 512 396 C 510 416, 480 420, 466 404 Z"
        fill="url(#botShell)" stroke="${INK}" stroke-width="8.5" stroke-linejoin="round"/>

  <!-- Lower Shredded Paper Bin Window + Curly Shreds Bursting Out! -->
  <rect x="206" y="428" width="136" height="58" rx="12" fill="#1e293b" stroke="${INK}" stroke-width="7"/>
  <!-- Curly shredded paper strips shooting out! -->
  <path d="M 222 442 Q 214 472 228 498 Q 238 520 220 536" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>
  <path d="M 222 442 Q 214 472 228 498 Q 238 520 220 536" fill="none" stroke="${INK}" stroke-width="3.5" stroke-dasharray="1 0" opacity="0.35"/>
  <path d="M 252 444 Q 266 476 250 506 Q 242 528 260 544" fill="none" stroke="#fef9c3" stroke-width="11" stroke-linecap="round"/>
  <path d="M 284 442 Q 274 478 292 510 Q 302 528 286 546" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>
  <path d="M 314 446 Q 328 474 316 502" fill="none" stroke="#fef08a" stroke-width="10" stroke-linecap="round"/>

  <!-- Flying loose paper confetti shreds around robot -->
  <path d="M 106 392 Q 134 382 146 408" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
  <path d="M 106 392 Q 134 382 146 408" fill="none" stroke="${INK}" stroke-width="3" opacity="0.4"/>
  <path d="M 488 262 Q 518 250 530 278" fill="none" stroke="#fef9c3" stroke-width="10" stroke-linecap="round"/>
  <path d="M 516 320 Q 542 308 552 332" fill="none" stroke="#ffffff" stroke-width="9" stroke-linecap="round"/>

  <!-- Tech Sparkles -->
  ${sparkle(492, 186, 17, '#e0f2fe', '#0284c7')}
  ${sparkle(136, 172, 15, '#fef08a', '#f59e0b')}
  ${sparkle(456, 482, 14, '#e0f2fe', '#0284c7')}
</svg>`;
}
