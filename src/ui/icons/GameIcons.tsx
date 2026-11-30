import React from 'react';

export interface GameIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

const baseProps = (size: number | string, className?: string) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  xmlns: 'http://www.w3.org/2000/svg',
  'aria-hidden': true as const,
  className: `inline-block shrink-0 ${className ?? ''}`.trim(),
});

/* ============================================================================
 * 1. CURRENCIES (세비 · 특활비 · 지지율 · 여론조사 주사위 · 당원 포인트)
 * ============================================================================ */

/** 세비 — 한국 엽전 (금색 원판 + 중앙 사각 구멍 + 하이라이트) */
export const GoldCoin: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="12" r="10.2" fill="#6b520c" />
    <circle cx="12" cy="11.6" r="9.4" fill="#d19a1c" />
    <circle cx="12" cy="11.6" r="7.6" fill="#f2c94c" />
    <path d="M6.2 8.2a6.8 6.8 0 0 1 9.6-2.2" stroke="#fff6d6" strokeWidth="1.6" strokeLinecap="round" />
    <rect x="8.8" y="8.4" width="6.4" height="6.4" rx="0.8" fill="#6b520c" />
    <rect x="9.6" y="9.2" width="4.8" height="4.8" rx="0.4" fill="#1a1204" />
  </svg>
);

/** 특활비 — 청록 다면체 다이아 보석 */
export const DiaGem: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <polygon points="12,1.8 21.2,9.5 12,22.2 2.8,9.5" fill="#1c6486" />
    <polygon points="12,2.6 20.2,9.5 12,21.2 3.8,9.5" fill="#3bb2db" />
    <polygon points="12,2.6 16.5,9.5 12,21.2 7.5,9.5" fill="#6fd3f5" />
    <polygon points="12,2.6 7.5,9.5 3.8,9.5" fill="#b7eeff" />
    <polygon points="12,2.6 16.5,9.5 12,11.2 7.5,9.5" fill="#e5f9ff" />
    <polygon points="12,21.2 16.5,9.5 20.2,9.5" fill="#2178a0" />
  </svg>
);

/** 지지율 (EXP) — 청동 녹청 투표함 + 기표 투표용지 */
export const ApprovalExp: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    {/* Ballot box body */}
    <rect x="3" y="9.5" width="18" height="11.5" rx="2" fill="#17473e" />
    <rect x="3.8" y="10.2" width="16.4" height="9.8" rx="1.4" fill="#2c7d6b" />
    <rect x="3.8" y="10.2" width="16.4" height="3.2" rx="1" fill="#56b8a1" />
    {/* Ballot slot */}
    <rect x="6.5" y="11" width="11" height="2" rx="0.8" fill="#091f1a" />
    {/* Ballot paper */}
    <path d="M8 2.6h8v9.2H8z" fill="#f7f1e3" stroke="#17473e" strokeWidth="1.1" strokeLinejoin="round" />
    {/* Red vote stamp */}
    <circle cx="12" cy="7" r="2.1" stroke="#c0392b" strokeWidth="1.2" />
    <path d="M12 5.4v3.2M10.8 7h2.4" stroke="#c0392b" strokeWidth="1.1" strokeLinecap="round" />
    {/* Highlight */}
    <path d="M5.5 16h5" stroke="#b9eadd" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
  </svg>
);

/** 여론조사 주사위 — 한지색 정육면체 + 상단 막대그래프 3줄 */
export const PollDice: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    {/* Isometric cube */}
    <polygon points="12,2.2 21,7 12,11.8 3,7" fill="#fff6d6" />
    <polygon points="3,7 12,11.8 12,21.5 3,16.7" fill="#cbbd9c" />
    <polygon points="21,7 12,11.8 12,21.5 21,16.7" fill="#9c8a66" />
    <polygon
      points="12,2.2 21,7 21,16.7 12,21.5 3,16.7 3,7"
      stroke="#3b2d12"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* 3 mini poll bars on top face */}
    <path d="M8.5 7.4l2-1.1" stroke="#3fa08a" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M10.7 8.5l3.2-1.7" stroke="#c9a227" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M13 9.7l2.6-1.4" stroke="#c0392b" strokeWidth="1.8" strokeLinecap="round" />
    {/* Side pips */}
    <circle cx="6.2" cy="12.5" r="1.15" fill="#2a1f05" />
    <circle cx="9.2" cy="16.4" r="1.15" fill="#2a1f05" />
    <circle cx="16.5" cy="14.2" r="1.2" fill="#2a1f05" />
  </svg>
);

/** 당원 포인트 — 국회 금배지(무궁화 로제트) */
export const PartyPoint: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M12 2.2l2.4 2.1 3.2-.4 1 3.1 2.8 1.6-1.1 3 1.1 3-2.8 1.6-1 3.1-3.2-.4L12 21.8l-2.4-2.1-3.2.4-1-3.1-2.8-1.6 1.1-3-1.1-3 2.8-1.6 1-3.1 3.2.4L12 2.2z"
      fill="#c9a227"
      stroke="#5c4208"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="12" r="6.3" fill="#f7e2a1" />
    <circle cx="12" cy="12" r="4.5" fill="#2c7d6b" />
    <path d="M12 8.7l1 2.2 2.3.3-1.7 1.6.4 2.3L12 14l-2 1.1.4-2.3-1.7-1.6 2.3-.3 1-2.2z" fill="#fff6d6" />
  </svg>
);

/* ============================================================================
 * 2. YEOUIDO DISH INGREDIENTS (소주 · 삼겹살 · 김밥 · 한우)
 * ============================================================================ */

/** 소주 — 초록 소주병 + 한지 라벨 */
export const SojuIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    {/* Cap */}
    <rect x="9.6" y="1.8" width="4.8" height="2.4" rx="0.7" fill="#56b8a1" stroke="#0c2a24" strokeWidth="1" />
    {/* Bottle silhouette */}
    <path
      d="M10 4.2h4v3.4c0 .9 2.6 2 2.6 4.2v8.4c0 1.1-.9 2-2 2H9.4c-1.1 0-2-.9-2-2v-8.4c0-2.2 2.6-3.3 2.6-4.2V4.2z"
      fill="#238a56"
      stroke="#0b2e1c"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Gloss highlight */}
    <path d="M9.4 11.4v8.2" stroke="#7feab2" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
    {/* Paper label */}
    <rect x="8.2" y="12.2" width="7.6" height="5.6" rx="0.8" fill="#f7f1e3" />
    <path d="M9.6 14.3h4.8M10.4 16.2h3.2" stroke="#238a56" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

/** 삼겹살 — 마블링 삼겹살 구이 */
export const PorkIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M4.2 14.8c-.8-2.2.8-5.6 4.4-8.4 3.4-2.6 7.4-3.3 9.8-1.5 2.2 1.7 1.8 5.6-1.8 9.2-3.6 3.5-8.4 5.2-10.8 3.6-.8-.6-1.3-1.7-1.6-2.9z"
      fill="#c0392b"
      stroke="#4a110b"
      strokeWidth="1.2"
    />
    {/* Fat marbling layers */}
    <path
      d="M6.2 14.2c1.6-2.8 5.8-6.4 10.6-7.6"
      stroke="#f7f1e3"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M8.8 16.2c2.2-1.8 5.4-4.6 8.2-6.8"
      stroke="#f7e2a1"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    {/* Grill sear marks */}
    <path d="M9.5 7.5l2.2 2.4M13.2 5.8l2 2.2M7.2 11.4l2.2 2.3" stroke="#5c1710" strokeWidth="1.1" strokeLinecap="round" />
  </svg>
);

/** 김밥 — 김밥 단면 */
export const KimbapIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="12" r="9.6" fill="#161d2f" stroke="#07090f" strokeWidth="1.2" />
    <circle cx="12" cy="12" r="7.5" fill="#f7f1e3" />
    {/* Fillings */}
    <rect x="8.2" y="8.4" width="3.4" height="3.4" rx="0.8" fill="#f2c94c" />
    <circle cx="14.4" cy="10.2" r="2" fill="#3fa08a" />
    <rect x="11.6" y="12.4" width="3.8" height="2.6" rx="0.8" fill="#e3604f" />
    <circle cx="9.6" cy="14" r="1.6" fill="#c9853b" />
    {/* Seaweed specular sheen */}
    <path d="M5.6 7.5a8 8 0 0 1 6.4-3.3" stroke="#475569" strokeWidth="1.1" strokeLinecap="round" />
  </svg>
);

/** 한우 — 1++ 마블링 한우 등심 + 별 반짝임 */
export const HanwooIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M3.5 13.4c0-4.4 4.1-8.4 9.2-8.4 4.5 0 7.8 2.4 7.8 6.4 0 3.7-2.6 7.6-7.6 7.6-5.5 0-9.4-1.8-9.4-5.6z"
      fill="#9c1f19"
      stroke="#3f0b08"
      strokeWidth="1.2"
    />
    <path
      d="M5.4 13.2c0-3.2 3.1-6.2 7.2-6.2 3.5 0 5.9 1.7 5.9 4.5 0 2.7-1.9 5.5-5.8 5.5-4.1 0-7.3-1.2-7.3-3.8z"
      fill="#c7352b"
    />
    {/* Fine snowflake marbling */}
    <path
      d="M7.6 12.6c1.4-1.6 3.2-2.6 5.4-2.8M8.8 14.8c2-.8 4.4-1.8 6.6-3.4M10.5 9.2l1.4 3.4M14 8.6l1.1 2.8"
      stroke="#fff3d6"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* A++ Gold Sparkle */}
    <path d="M18.8 3.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8z" fill="#fff1b8" />
  </svg>
);

/* ============================================================================
 * 3. RPG COMBAT, ROLES, POLITICAL WORLD & UI ICONS
 * ============================================================================ */

/** 검 (공격 / 근딜 / 모험) */
export const SwordIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M19.8 3.2l-1.5 5.4-7.6 7.6-2.9-2.9 7.6-7.6 4.4-2.5z" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M19 4l-8.4 8.4" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M6.4 11.4l6.2 6.2-1.4 1.4-6.2-6.2 1.4-1.4z" fill="#e9c46a" stroke="#6b520c" strokeWidth="1" />
    <path d="M7.8 16.2l-3.4 3.4a1.1 1.1 0 0 1-1.5 0l-.1-.1a1.1 1.1 0 0 1 0-1.5l3.4-3.4" fill="#9c7a17" stroke="#3b2b05" strokeWidth="1.1" />
  </svg>
);

/** 방패 (방어 / 탱커 / 편성) */
export const ShieldIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M12 2.4l7.8 3.1v5.9c0 5-3.2 8.7-7.8 10.4-4.6-1.7-7.8-5.4-7.8-10.4V5.5L12 2.4z"
      fill="#2c7d6b"
      stroke="#e9c46a"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path d="M12 4v16c3.4-1.5 6-4.5 6-8.6V6.6L12 4z" fill="#1d5c50" />
    <polygon points="12,7.5 14.2,11.5 12,15.5 9.8,11.5" fill="#f7e2a1" />
  </svg>
);

/** 왕관 (전설/랭킹/대통령/칭호) */
export const CrownIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M3 17.8L4.5 7.4l4.4 4.2L12 5.4l3.1 6.2 4.4-4.2L21 17.8H3z"
      fill="#f2c94c"
      stroke="#6b520c"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <rect x="3.5" y="17.8" width="17" height="2.8" rx="1" fill="#c9a227" stroke="#5c4208" strokeWidth="1" />
    <circle cx="12" cy="5" r="1.4" fill="#fff6d6" />
    <circle cx="12" cy="14" r="1.5" fill="#c0392b" />
    <circle cx="7.6" cy="14.4" r="1.1" fill="#3fa08a" />
    <circle cx="16.4" cy="14.4" r="1.1" fill="#3fa08a" />
  </svg>
);

/** 의사봉 (국회 / 의결 통과 / 본회의) */
export const GavelIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M11.6 3.4l5.8 5.8-2.6 2.6-5.8-5.8 2.6-2.6z"
      fill="#b57c3a"
      stroke="#4a2b0d"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M10.4 4.6l5.8 5.8" stroke="#f7e2a1" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M11.8 9.4l-6.6 6.6a1.4 1.4 0 0 0 2 2l6.6-6.6" fill="#8f5b25" stroke="#3a2007" strokeWidth="1.2" />
    <rect x="11.5" y="18.2" width="9.5" height="2.6" rx="1" fill="#e9c46a" stroke="#6b520c" strokeWidth="1" />
  </svg>
);

/** 화염 (성장 / 공격력 / FEVER) */
export const FlameIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M12.6 2.2c.6 3.4-1.8 5.1-2.5 6.8-.5 1.1-.1 2.2.8 2.6.9.4 1.9-.3 2.4-1.5 2.4 1.6 4.7 4.2 4.7 7.2 0 3.3-2.7 5.2-6 5.2s-6.2-2.2-6.2-5.7c0-3.4 2.3-6 4.1-8.5 1.3-1.8 2.4-3.7 2.7-6.1z"
      fill="#e3604f"
      stroke="#6d170f"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path
      d="M12.2 12c1.6 1.2 2.8 2.8 2.8 4.8 0 1.9-1.4 3.2-3 3.2s-3-1.3-3-3.2c0-1.9 1.5-3.4 3.2-4.8z"
      fill="#f7e2a1"
    />
  </svg>
);

/** 별·달 (승급 ★1~5 황금별 / ★6~10 붉은별 / 🌙11~15 달 등급) */
export const StarIcon: React.FC<
  GameIconProps & { filled?: boolean; crimson?: boolean; moon?: boolean }
> = ({ size = 16, filled = true, crimson = false, moon = false, className, ...rest }) => {
  if (moon) {
    return (
      <svg {...baseProps(size, className)} {...rest}>
        <path
          d="M15.6 3.2A8.8 8.8 0 1 0 20.8 16.4 7.1 7.1 0 0 1 15.6 3.2z"
          fill={filled ? '#38bdf8' : 'transparent'}
          stroke={filled ? '#fef08a' : '#525b6e'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {filled && (
          <circle cx="16.8" cy="7.2" r="1.7" fill="#fef08a" />
        )}
      </svg>
    );
  }
  return (
    <svg {...baseProps(size, className)} {...rest}>
      <path
        d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.4z"
        fill={filled ? (crimson ? '#e3604f' : '#f2c94c') : 'transparent'}
        stroke={filled ? (crimson ? '#f7e2a1' : '#7a5909') : '#525b6e'}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {filled && (
        <path d="M12 4.8l1.6 3.5 3.6.6-2.5 2.4" stroke="#fff6d6" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      )}
    </svg>
  );
};

/** 자물쇠 (잠재력 잠금 / 당헌 미해금) */
export const LockIcon: React.FC<GameIconProps & { unlocked?: boolean }> = ({
  size = 18,
  unlocked = false,
  className,
  ...rest
}) => (
  <svg {...baseProps(size, className)} {...rest}>
    {unlocked ? (
      <path
        d="M8 10.5V7a4 4 0 0 1 7.6-1.6"
        stroke="#b9bfcc"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ) : (
      <path
        d="M8 10.5V7.2a4 4 0 0 1 8 0v3.3"
        stroke="#e9c46a"
        strokeWidth="2"
        strokeLinecap="round"
      />
    )}
    <rect
      x="5"
      y="10.2"
      width="14"
      height="10.5"
      rx="2"
      fill={unlocked ? '#2c3856' : '#c9a227'}
      stroke={unlocked ? '#525b6e' : '#5c4208'}
      strokeWidth="1.3"
    />
    <circle cx="12" cy="14.8" r="1.4" fill={unlocked ? '#b9bfcc' : '#2a1f05'} />
    <path d="M12 16v2.2" stroke={unlocked ? '#b9bfcc' : '#2a1f05'} strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** 두루마리 (임무 / 당헌·당규 / 패치노트) */
export const ScrollIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M6.5 4h11a2 2 0 0 1 2 2v1.5h-2V18a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"
      fill="#efe6d2"
      stroke="#6b520c"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <rect x="4.5" y="17" width="12.5" height="3" rx="1.2" fill="#e9c46a" stroke="#6b520c" strokeWidth="1.1" />
    <path d="M8.5 8.5h6M8.5 11.8h6M8.5 15h3.8" stroke="#6b520c" strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="14.8" cy="14.8" r="1.5" fill="#c0392b" />
  </svg>
);

/** 시위 트럭 (여의도 트럭 이벤트) */
export const TruckIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    {/* LED Billboard box */}
    <rect x="2.2" y="5" width="12.6" height="9.2" rx="1.2" fill="#161d2f" stroke="#e9c46a" strokeWidth="1.4" />
    <rect x="4" y="6.8" width="9" height="5.4" rx="0.6" fill="#f2c94c" />
    <path d="M5.4 9.5h6.2" stroke="#7e1d14" strokeWidth="1.6" strokeLinecap="round" />
    {/* Cab */}
    <path d="M14.8 8.4h3.9l2.7 3.2v4.6h-6.6V8.4z" fill="#3fa08a" stroke="#0c2a24" strokeWidth="1.2" strokeLinejoin="round" />
    <polygon points="16.2,9.8 18.4,9.8 20,11.8 16.2,11.8" fill="#b9eadd" />
    {/* Chassis */}
    <rect x="2.2" y="14.2" width="19.2" height="2.4" rx="0.6" fill="#202a42" />
    {/* Wheels */}
    <circle cx="6.8" cy="17.8" r="2.2" fill="#0d111c" stroke="#cbbd9c" strokeWidth="1.3" />
    <circle cx="17.4" cy="17.8" r="2.2" fill="#0d111c" stroke="#cbbd9c" strokeWidth="1.3" />
  </svg>
);

/** 하트 (체력 / 맷집) */
export const HeartIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M12 20.5s-7.8-4.7-9.2-9.4C1.8 7.6 4.4 4.4 7.8 4.4c1.9 0 3.4 1 4.2 2.4.8-1.4 2.3-2.4 4.2-2.4 3.4 0 6 3.2 5 6.7-1.4 4.7-9.2 9.4-9.2 9.4z"
      fill="#c0392b"
      stroke="#5c120b"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M6.4 8.2a2.5 2.5 0 0 1 2.4-1.7" stroke="#f7b2a9" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** 조준경 (원딜 / 치명 확률) */
export const CrosshairIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="12" r="7.5" stroke="#e9c46a" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="2.4" fill="#e3604f" />
    <path d="M12 2v3.5M12 18.5V22M2 12h3.5M18.5 12H22" stroke="#f7e2a1" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** 서폿 (회복 / 보급 / 지원) */
export const SupportIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="12" r="9" fill="#1d5c50" stroke="#7fd1bd" strokeWidth="1.5" />
    <path d="M12 6.8v10.4M6.8 12h10.4" stroke="#f7f1e3" strokeWidth="2.8" strokeLinecap="round" />
  </svg>
);

/** 달력 (7일 출석) */
export const CalendarIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="3.2" y="5" width="17.6" height="15.8" rx="2" fill="#161d2f" stroke="#c9a227" strokeWidth="1.4" />
    <rect x="3.2" y="5" width="17.6" height="4.6" rx="1.6" fill="#c0392b" />
    <path d="M8 3.2v3.2M16 3.2v3.2" stroke="#f7e2a1" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M8.4 14.8l2.4 2.3 5-5" stroke="#7fd1bd" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 지역구 핀 (지역구 파견) */
export const MapPinIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M12 2.4c-4.3 0-7.6 3.3-7.6 7.5 0 5.3 7.6 11.9 7.6 11.9s7.6-6.6 7.6-11.9c0-4.2-3.3-7.5-7.6-7.5z"
      fill="#3fa08a"
      stroke="#0c2a24"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
    <circle cx="12" cy="9.8" r="3.2" fill="#f7e2a1" />
  </svg>
);

/** 회식 (여의도 회식 돔 덮개) */
export const DishIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="6.2" r="1.6" fill="#f7e2a1" />
    <path
      d="M4.2 16.4c0-4.6 3.5-8.4 7.8-8.4s7.8 3.8 7.8 8.4H4.2z"
      fill="#e9c46a"
      stroke="#6b520c"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M7.6 12.6a4.8 4.8 0 0 1 4-2.8" stroke="#fff6d6" strokeWidth="1.4" strokeLinecap="round" />
    <rect x="2.4" y="16.4" width="19.2" height="2.4" rx="1.1" fill="#c9a227" stroke="#5c4208" strokeWidth="1" />
  </svg>
);

/** 월드보스 / 보스 경고 크레스트 */
export const SkullBossIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M5 10.5C5 6.4 8.1 3.4 12 3.4s7 3 7 7.1c0 2.6-1.2 4.6-2.8 5.7v2.6a1.4 1.4 0 0 1-1.4 1.4H9.2a1.4 1.4 0 0 1-1.4-1.4v-2.6C6.2 15.1 5 13.1 5 10.5z"
      fill="#202a42"
      stroke="#e3604f"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <polygon points="7.8,11 10.8,12 8.4,13.4" fill="#e3604f" />
    <polygon points="16.2,11 13.2,12 15.6,13.4" fill="#e3604f" />
    <path d="M10 17.2v2.4M12 17.2v2.4M14 17.2v2.4" stroke="#f7e2a1" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

/** 트로피 (결투장 / 랭킹) */
export const TrophyIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M6.5 4.2h11v5.6a5.5 5.5 0 0 1-11 0V4.2z" fill="#f2c94c" stroke="#6b520c" strokeWidth="1.2" />
    <path d="M6.5 6H4.2a2.2 2.2 0 0 0 2.3 3.8M17.5 6h2.3a2.2 2.2 0 0 1-2.3 3.8" stroke="#e9c46a" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="10.6" y="14.8" width="2.8" height="3.2" fill="#c9a227" />
    <rect x="7.5" y="17.8" width="9" height="2.6" rx="0.8" fill="#e9c46a" stroke="#6b520c" strokeWidth="1" />
  </svg>
);

/** 소환 스파클 */
export const SparkleIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M12 2.2l2.3 6.5L21 11l-6.7 2.3L12 20l-2.3-6.7L3 11l6.7-2.3L12 2.2z"
      fill="#f7e2a1"
      stroke="#9c7a17"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <path d="M18.4 3.4l.7 1.7 1.7.7-1.7.7-.7 1.7-.7-1.7-1.7-.7 1.7-.7.7-1.7z" fill="#7fd1bd" />
  </svg>
);

/** 공천장 봉투 (밀랍 도장 — 소환 개봉 연출) */
export const EnvelopeIcon: React.FC<GameIconProps> = ({ size = 20, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="2.5" y="5" width="19" height="14" rx="2" fill="#efe6d2" stroke="#9c7a17" strokeWidth="1.4" />
    <path d="M3 6l9 6.6L21 6" stroke="#9c7a17" strokeWidth="1.4" strokeLinejoin="round" />
    <circle cx="12" cy="12.5" r="2.6" fill="#c0392b" stroke="#f7e2a1" strokeWidth="1" />
  </svg>
);

/** 번개 (전투력 / 공격속도) */
export const BoltIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <polygon
      points="13.5,2.2 5,13.4 11.4,13.4 10.2,21.8 19,10.4 12.6,10.4"
      fill="#f2c94c"
      stroke="#6b520c"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** 시계 (타이머 / 오프라인 / 쿨타임) */
export const ClockIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="12" cy="12" r="8.8" fill="#161d2f" stroke="#e9c46a" strokeWidth="1.6" />
    <path d="M12 7.2V12l3.4 2.2" stroke="#f7e2a1" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 선물함 (보상 / 출석) */
export const GiftIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <rect x="4" y="10.2" width="16" height="10.2" rx="1.4" fill="#c0392b" stroke="#5c120b" strokeWidth="1.2" />
    <rect x="3" y="7.2" width="18" height="3.6" rx="1" fill="#e3604f" stroke="#5c120b" strokeWidth="1.1" />
    <rect x="10.6" y="7.2" width="2.8" height="13.2" fill="#f2c94c" />
    <path d="M12 7.2c-2.8-3-6.2-1.8-5 0.5h5zm0 0c2.8-3 6.2-1.8 5 0.5h-5z" fill="#f7e2a1" stroke="#6b520c" strokeWidth="1" />
  </svg>
);

/** 도감 / 위키 책 */
export const BookIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M4 5.2A2.2 2.2 0 0 1 6.2 3h13.3v16.4H6.2A2.2 2.2 0 0 0 4 21.4V5.2z"
      fill="#1d5c50"
      stroke="#e9c46a"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="M4 18.8h15.5" stroke="#efe6d2" strokeWidth="1.4" />
    <path d="M8.5 8h7M8.5 11.4h5" stroke="#f7e2a1" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** 유물 옥새 */
export const RelicIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M9.5 8.5c0-2.6 5-2.6 5 0v2h-5v-2z" fill="#e9c46a" stroke="#6b520c" strokeWidth="1.2" />
    <rect x="5" y="10.5" width="14" height="7.5" rx="1.2" fill="#c9a227" stroke="#5c4208" strokeWidth="1.3" />
    <rect x="4" y="17.8" width="16" height="2.6" rx="0.8" fill="#c0392b" />
    <path d="M8.5 14h7" stroke="#fff6d6" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

/** AUTO 순환 화살표 */
export const AutoIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path
      d="M18.5 8.4A7.4 7.4 0 0 0 5.6 7.5M5.5 15.6a7.4 7.4 0 0 0 12.9.9"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <polyline points="18.8,4.6 18.8,8.6 14.8,8.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <polyline points="5.2,19.4 5.2,15.4 9.2,15.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 배속 */
export const SpeedIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <polygon points="4,6 12,12 4,18" fill="currentColor" />
    <polygon points="12.5,6 20.5,12 12.5,18" fill="currentColor" />
  </svg>
);

/** 사운드 */
export const SoundIcon: React.FC<GameIconProps & { muted?: boolean }> = ({
  size = 18,
  muted = false,
  className,
  ...rest
}) => (
  <svg {...baseProps(size, className)} {...rest}>
    <polygon points="4,9.5 8.5,9.5 13.5,5.2 13.5,18.8 8.5,14.5 4,14.5" fill="currentColor" />
    {muted ? (
      <path d="M16.5 9.2l4.2 5.6M20.7 9.2l-4.2 5.6" stroke="#e3604f" strokeWidth="2" strokeLinecap="round" />
    ) : (
      <>
        <path d="M16.4 8.8a4.5 4.5 0 0 1 0 6.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M19 6.4a7.8 7.8 0 0 1 0 11.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </>
    )}
  </svg>
);

/** 메뉴 3선 */
export const MenuIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M4.5 6.8h15M4.5 12h15M4.5 17.2h15" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
  </svg>
);

/** 닫기 X */
export const CloseIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/** 체크 */
export const CheckIcon: React.FC<GameIconProps> = ({ size = 16, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M4.5 12.6l4.8 4.8 10.2-10.6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 좌측 화살표 */
export const ChevronLeftIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M14.8 5.2L8 12l6.8 6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 우측 화살표 */
export const ChevronRightIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M9.2 5.2L16 12l-6.8 6.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 다운로드 */
export const DownloadIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <path d="M12 3.8v11.4M7.5 11.4L12 15.8l4.5-4.4M4.5 19.2h15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** 공유 */
export const ShareIcon: React.FC<GameIconProps> = ({ size = 18, className, ...rest }) => (
  <svg {...baseProps(size, className)} {...rest}>
    <circle cx="17.5" cy="5.5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="6.5" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="17.5" cy="18.5" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    <path d="M8.8 10.7l6.4-3.8M8.8 13.3l6.4 3.8" stroke="currentColor" strokeWidth="1.7" />
  </svg>
);

/* ============================================================================
 * 4. ALIASES (§1.5.15 CurrencyIcons names) & DYNAMIC HELPERS
 * ============================================================================ */

export const CoinIcon = GoldCoin;
export const DiaIcon = DiaGem;
export const ExpIcon = ApprovalExp;
export const DiceIcon = PollDice;
export const PartyPointIcon = PartyPoint;

export type IngredientIconId = 'soju' | 'pork' | 'kimbap' | 'hanwoo';

export const IngredientIcon: React.FC<GameIconProps & { id: IngredientIconId }> = ({
  id,
  ...rest
}) => {
  switch (id) {
    case 'soju':
      return <SojuIcon {...rest} />;
    case 'pork':
      return <PorkIcon {...rest} />;
    case 'kimbap':
      return <KimbapIcon {...rest} />;
    case 'hanwoo':
      return <HanwooIcon {...rest} />;
  }
};

export type RoleIconType = 'TANK' | 'MELEE' | 'RANGED' | 'SUPPORT';

export const RoleIcon: React.FC<GameIconProps & { role: RoleIconType }> = ({
  role,
  ...rest
}) => {
  switch (role) {
    case 'TANK':
      return <ShieldIcon {...rest} />;
    case 'MELEE':
      return <SwordIcon {...rest} />;
    case 'RANGED':
      return <CrosshairIcon {...rest} />;
    case 'SUPPORT':
      return <SupportIcon {...rest} />;
  }
};
