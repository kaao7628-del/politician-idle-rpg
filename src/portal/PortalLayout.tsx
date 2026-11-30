import React from 'react';
import { CHARACTERS } from '../data/characters';
import { LATEST_PATCH } from '../data/patchNotes';
import { getPlayHref, hrefFor, Route } from '../router';
import { BookIcon, DownloadIcon, GavelIcon, ScrollIcon, SwordIcon } from '../ui/icons/GameIcons';
import './portal.css';

interface PortalLayoutProps {
  route: Route;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  key: 'download' | 'patch' | 'wiki';
  label: string;
  shortLabel: string;
  to: string;
}> = [
  { key: 'wiki', label: '캐릭터 위키', shortLabel: '위키', to: '/wiki' },
  { key: 'patch', label: '패치노트', shortLabel: '패치', to: '/patch' },
  { key: 'download', label: '다운로드', shortLabel: '설치', to: '/download' },
];

export const PortalLayout: React.FC<PortalLayoutProps> = ({ route, children }) => {
  const playHref = getPlayHref(true);

  return (
    <div className="portal-root flex flex-col min-h-[100dvh] text-tx-hi">
      {/* Sticky Top Header (56px) */}
      <header
        style={{ paddingTop: 'var(--safe-t)' }}
        className="sticky top-0 z-40 bg-ink-950/90 backdrop-blur-md border-b border-gold-700/50 shadow-[0_4px_20px_rgba(0,0,0,0.5)]"
      >
        <div className="max-w-[960px] mx-auto px-4 h-14 flex items-center justify-between gap-3">
          {/* Brand Wordmark */}
          <a
            href={hrefFor('/')}
            className="inline-flex items-center gap-2 min-h-tap py-1 group"
          >
            <span className="w-8 h-8 rounded-sm bg-ink-850 border border-gold-600/80 grid place-items-center shadow-frame group-hover:border-gold-400 transition-colors">
              <GavelIcon size={18} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-h2 num-gold tracking-tight">
                정치인 키우기
              </span>
              <span className="text-badge text-tx-lo tracking-wider mt-0.5">
                YEOUIDO v{LATEST_PATCH?.version || '1.1.0'}
              </span>
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav aria-label="포털 내비게이션" className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => {
              const active = route.name === item.key;
              return (
                <a
                  key={item.key}
                  href={hrefFor(item.to)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative px-3.5 h-11 inline-flex items-center text-label transition-colors ${
                    active ? 'text-gold-200' : 'text-tx-md hover:text-gold-100'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-3 right-3 bottom-0 h-[2.5px] bg-gradient-to-r from-transparent via-gold-400 to-transparent" />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Primary Play CTA */}
          <a href={playHref} className="btn btn-gold btn-sm shrink-0">
            <SwordIcon size={15} />
            <span>플레이</span>
          </a>
        </div>
      </header>

      {/* Main Scrollable Document Area */}
      <main className="flex-1 w-full">{children}</main>

      {/* Footer */}
      <footer
        style={{ paddingBottom: 'calc(76px + var(--safe-b))' }}
        className="md:!pb-10 mt-12 border-t border-gold-700/40 bg-ink-950/90"
      >
        <div className="max-w-[960px] mx-auto px-4 pt-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-ink-700/60">
            <div className="flex items-center gap-2">
              <GavelIcon size={18} />
              <span className="font-display text-title text-gold-200">
                정치인 키우기: 여의도 무한대전
              </span>
              <span className="text-badge px-2 py-0.5 rounded-xs bg-patina-900/80 text-patina-200 border border-patina-600/60">
                v{LATEST_PATCH?.version || '1.1.0'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-body text-tx-md">
              <a href={hrefFor('/wiki')} className="hover:text-gold-200 transition-colors">
                {CHARACTERS.length}인 위키
              </a>
              <a href={hrefFor('/patch')} className="hover:text-gold-200 transition-colors">
                패치노트
              </a>
              <a href={hrefFor('/download')} className="hover:text-gold-200 transition-colors">
                APK · PWA 설치
              </a>
              <a href={playHref} className="text-gold-300 font-bold hover:text-gold-100 transition-colors">
                웹 바로 플레이
              </a>
            </div>
          </div>

          <p className="mt-4 text-cap text-tx-lo leading-relaxed">
            본 게임은 비상업적 지인 공유용 풍자·패러디 창작물이며, 등장 인물의 실제 언행·견해와
            무관합니다. 캐릭터 이미지는 캐리커처입니다.
          </p>
          <p className="mt-2 text-badge text-tx-dim">
            v{LATEST_PATCH?.version || '1.1.0'} 「{LATEST_PATCH?.title || '여의도 대개편'}」 · 빌드 {LATEST_PATCH?.date || '2026-11-30'} · 비상업적 프라이빗 포털
          </p>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="모바일 포털 내비게이션"
        style={{ paddingBottom: 'var(--safe-b)' }}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-ink-950/95 backdrop-blur-md border-t border-gold-700/60 shadow-[0_-6px_20px_rgba(0,0,0,0.65)]"
      >
        <div className="grid grid-cols-4 h-14 max-w-[480px] mx-auto">
          <a
            href={hrefFor('/')}
            aria-current={route.name === 'landing' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-badge transition-colors ${
              route.name === 'landing' ? 'text-gold-200' : 'text-tx-lo'
            }`}
          >
            {route.name === 'landing' && (
              <span className="absolute top-0 left-4 right-4 h-[2px] bg-gold-400" />
            )}
            <GavelIcon size={18} />
            <span>홈</span>
          </a>

          <a
            href={hrefFor('/wiki')}
            aria-current={route.name === 'wiki' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-badge transition-colors ${
              route.name === 'wiki' ? 'text-gold-200' : 'text-tx-lo'
            }`}
          >
            {route.name === 'wiki' && (
              <span className="absolute top-0 left-4 right-4 h-[2px] bg-gold-400" />
            )}
            <BookIcon size={18} />
            <span>위키</span>
          </a>

          <a
            href={hrefFor('/patch')}
            aria-current={route.name === 'patch' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-badge transition-colors ${
              route.name === 'patch' ? 'text-gold-200' : 'text-tx-lo'
            }`}
          >
            {route.name === 'patch' && (
              <span className="absolute top-0 left-4 right-4 h-[2px] bg-gold-400" />
            )}
            <ScrollIcon size={18} />
            <span>패치노트</span>
          </a>

          <a
            href={hrefFor('/download')}
            aria-current={route.name === 'download' ? 'page' : undefined}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-badge transition-colors ${
              route.name === 'download' ? 'text-gold-200' : 'text-tx-lo'
            }`}
          >
            {route.name === 'download' && (
              <span className="absolute top-0 left-4 right-4 h-[2px] bg-gold-400" />
            )}
            <DownloadIcon size={18} />
            <span>다운로드</span>
          </a>
        </div>
      </nav>
    </div>
  );
};
