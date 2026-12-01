/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '"Pretendard Variable"',
          'Pretendard',
          '"Noto Sans KR"',
          '"Apple SD Gothic Neo"',
          '"Malgun Gothic"',
          'system-ui',
          'sans-serif',
        ],
        display: [
          '"Black Han Sans"',
          '"Pretendard Variable"',
          'Pretendard',
          '"Noto Sans KR"',
          'sans-serif',
        ],
        num: [
          '"Pretendard Variable"',
          'Pretendard',
          '"Noto Sans KR"',
          '"Apple SD Gothic Neo"',
          '"Malgun Gothic"',
          'system-ui',
          'sans-serif',
        ],
      },
      colors: {
        ink: {
          950: '#07090f',
          900: '#0d111c',
          850: '#111726',
          800: '#161d2f',
          700: '#202a42',
          600: '#2c3856',
        },
        gold: {
          100: '#fff6d6',
          200: '#f7e2a1',
          300: '#f0d17a',
          400: '#e9c46a',
          500: '#c9a227',
          600: '#9c7a17',
          700: '#6b520c',
          900: '#2a1f05',
        },
        patina: {
          200: '#b9eadd',
          300: '#7fd1bd',
          400: '#56b8a1',
          500: '#3fa08a',
          600: '#2c7d6b',
          700: '#1d5c50',
          900: '#0c2a24',
        },
        dan: {
          300: '#f19a8e',
          400: '#e3604f',
          500: '#c0392b',
          700: '#7e1d14',
        },
        paper: {
          100: '#f7f1e3',
          200: '#efe6d2',
          400: '#cbbd9c',
        },
        tx: {
          hi: '#f4f1e8',
          md: '#b9bfcc',
          lo: '#7c8597',
          dim: '#525b6e',
        },
        fc: {
          con: '#d0342c',
          prog: '#2f6fd6',
          third: '#e3a21a',
          hist: '#e9c46a',
        },
        rr: {
          normal: '#8a94a6',
          rare: '#4aa3df',
          epic: '#9b6bdf',
          legend: '#e9b949',
          mythic: '#e2543a',
          trans: '#fff3b0',
        },
        cur: {
          gold: '#f2c94c',
          dia: '#6fd3f5',
          exp: '#7fd1bd',
          dice: '#f7e2a1',
        },
        // 레거시 호환 (점진 제거)
        assembly: {
          950: '#0b0e17',
          900: '#121826',
          800: '#1b2438',
          700: '#26324d',
        },
      },
      fontSize: {
        // 한글 가독 최소치: 10px 미만 금지 (15px 미만 굵기/행간 선명도 확보)
        badge: ['10px', { lineHeight: '13px', fontWeight: '700' }],
        cap: ['11px', { lineHeight: '14px' }],
        body: ['12px', { lineHeight: '16px' }],
        label: ['13px', { lineHeight: '17px', fontWeight: '700' }],
        title: ['15px', { lineHeight: '19px' }],
        h2: ['18px', { lineHeight: '22px' }],
        h1: ['24px', { lineHeight: '28px' }],
      },
      borderRadius: {
        xs: '3px',
        sm: '5px',
        md: '8px',
      },
      spacing: {
        tap: '44px',
        'safe-t': 'env(safe-area-inset-top)',
        'safe-b': 'env(safe-area-inset-bottom)',
      },
      boxShadow: {
        bevel:
          'inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,0,0,.25), 0 3px 0 var(--btn-edge, #6b520c), 0 5px 10px rgba(0,0,0,.45)',
        'bevel-pressed':
          'inset 0 1px 0 rgba(255,255,255,.35), inset 0 -1px 0 rgba(0,0,0,.25), 0 1px 0 var(--btn-edge, #6b520c), 0 2px 4px rgba(0,0,0,.4)',
        slot: 'inset 0 2px 6px rgba(0,0,0,.65), inset 0 0 0 1px rgba(0,0,0,.6), 0 1px 0 rgba(247,226,161,.10)',
        frame:
          'inset 0 0 0 1px rgba(0,0,0,.55), inset 0 1px 0 rgba(247,226,161,.14), 0 2px 0 rgba(0,0,0,.55)',
      },
      keyframes: {
        'cp-rise': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '15%': { opacity: '1', transform: 'translateY(0)' },
          '80%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'translateY(-10px)' },
        },
        punch: {
          '0%': { transform: 'scale(1)' },
          '40%': { transform: 'scale(1.18)' },
          '100%': { transform: 'scale(1)' },
        },
        'sheet-up': {
          from: { transform: 'translateY(100%)' },
          to: { transform: 'translateY(0)' },
        },
        'overlay-in': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        'modal-pop': {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'stamp-slam': {
          '0%': { opacity: '0', transform: 'scale(2.1) rotate(-14deg)' },
          '65%': { opacity: '1', transform: 'scale(0.94) rotate(-5deg)' },
          '100%': { opacity: '1', transform: 'scale(1) rotate(-6deg)' },
        },
      },
      animation: {
        'cp-rise': 'cp-rise 1.2s var(--ease-out) forwards',
        punch: 'punch .22s var(--ease-snap)',
        'sheet-up': 'sheet-up .24s var(--ease-out)',
        'overlay-in': 'overlay-in .18s ease-out',
        'modal-pop': 'modal-pop .22s var(--ease-out)',
        'stamp-slam': 'stamp-slam .34s var(--ease-snap) forwards',
      },
    },
  },
  plugins: [],
};
