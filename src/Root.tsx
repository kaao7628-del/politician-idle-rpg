import React, { Suspense, useEffect } from 'react';
import { CHARACTERS, CHARACTER_MAP } from './data/characters';
import { DownloadPage } from './portal/DownloadPage';
import { LandingPage } from './portal/LandingPage';
import { PatchNotesPage } from './portal/PatchNotesPage';
import { PortalLayout } from './portal/PortalLayout';
import { WikiHeroDetail } from './portal/WikiHeroDetail';
import { WikiPage } from './portal/WikiPage';
import {
  stashInviteCode,
  stripPlayCodeFromUrl,
  useHashRoute,
} from './router';
import { GavelIcon } from './ui/icons/GameIcons';

// Lazy-loaded ONLY on `#/play` so Phaser & gameStore NEVER enter the Portal bundle.
const LazyGameApp = React.lazy(() => import('./App'));

const GameBootSplash: React.FC = () => (
  <div className="game-root w-full h-[100dvh] flex items-center justify-center px-4">
    <div className="ui-frame ui-frame--ornate px-7 py-6 flex flex-col items-center gap-3 max-w-[300px] w-full text-center">
      <span className="w-12 h-12 rounded-full bg-ink-850 border-2 border-gold-400 grid place-items-center shadow-frame">
        <GavelIcon size={24} />
      </span>
      <p className="font-display text-h2 num-gold">여의도 본회의장 입장 중</p>
      <p className="text-cap text-tx-lo">전투 엔진과 영웅 데이터를 불러오고 있습니다...</p>
      <div className="w-full ui-bar h-2 mt-1">
        <div className="ui-bar__fill w-2/3 bg-gradient-to-r from-patina-600 via-gold-400 to-patina-300 animate-pulse" />
      </div>
    </div>
  </div>
);

const GamePlayMount: React.FC<{ hasCode: boolean }> = ({ hasCode }) => {
  useEffect(() => {
    if (!hasCode) return;
    // Strip `?code=` on the next frame so GameApp/AccessGate can read either
    // `location.hash` OR `consumeInviteCode()` cleanly on initial mount.
    const raf = window.requestAnimationFrame(() => {
      if (window.location.hash.includes('code=') || window.location.search.includes('code=')) {
        stripPlayCodeFromUrl();
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [hasCode]);

  return <LazyGameApp />;
};

export const Root: React.FC = () => {
  const route = useHashRoute();

  // Synchronously stash invite code before LazyGameApp mounts so AccessGate sees it immediately.
  if (route.name === 'play' && route.code) {
    stashInviteCode(route.code);
  }

  // Keep document.title synchronized with active route & scroll portal pages to top.
  useEffect(() => {
    switch (route.name) {
      case 'landing':
        document.title = '정치인 키우기: 여의도 무한대전';
        break;
      case 'download':
        document.title = '다운로드 · 설치 안내 — 정치인 키우기';
        break;
      case 'patch':
        document.title = route.version
          ? `패치노트 v${route.version} — 정치인 키우기`
          : '패치노트 — 정치인 키우기';
        break;
      case 'wiki': {
        const hero = route.heroId ? CHARACTER_MAP[route.heroId] : undefined;
        document.title = hero
          ? `위키 · ${hero.name} — 정치인 키우기`
          : `${CHARACTERS.length}인 캐릭터 위키 — 정치인 키우기`;
        break;
      }
      case 'play':
        document.title = '여의도 본회의장 — 정치인 키우기';
        break;
    }

    if (route.name !== 'play') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [route]);

  if (route.name === 'play') {
    return (
      <Suspense fallback={<GameBootSplash />}>
        <GamePlayMount hasCode={Boolean(route.code)} />
      </Suspense>
    );
  }

  return (
    <PortalLayout route={route}>
      {route.name === 'landing' && <LandingPage />}
      {route.name === 'download' && <DownloadPage />}
      {route.name === 'patch' && <PatchNotesPage version={route.version} />}
      {route.name === 'wiki' &&
        (route.heroId ? (
          <WikiHeroDetail heroId={route.heroId} initialForm={route.form} />
        ) : (
          <WikiPage initialForm={route.form} />
        ))}
    </PortalLayout>
  );
};
