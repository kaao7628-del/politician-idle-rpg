import React, { useEffect, useState } from 'react';
import { HeroPortrait } from '../components/HeroPortrait';
import { CHARACTERS, CHARACTER_MAP } from '../data/characters';
import { LATEST_PATCH } from '../data/patchNotes';
import { getPlayHref, hrefFor, resolvePublicAsset } from '../router';
import { HeroVariant, RARITY_META } from '../types/game';
import { SectionHeader } from '../ui/SectionHeader';
import { TitlePlate } from '../ui/TitlePlate';
import {
  AutoIcon,
  ChevronRightIcon,
  CrownIcon,
  DownloadIcon,
  FlameIcon,
  ScrollIcon,
  ShieldIcon,
  SkullBossIcon,
  SwordIcon,
  TrophyIcon,
} from '../ui/icons/GameIcons';

const HERO_LINEUP = [
  { id: 'park_jh', size: 'w-[74px] h-[74px] sm:w-[96px] sm:h-[96px]', extra: '-mr-4 sm:-mr-5 mb-1' },
  { id: 'roh_mh', size: 'w-[84px] h-[84px] sm:w-[110px] sm:h-[110px]', extra: '-mr-4 sm:-mr-5 mb-2' },
  {
    id: 'sejong',
    size: 'w-[104px] h-[104px] sm:w-[136px] sm:h-[136px]',
    extra: 'z-10 animate-float drop-shadow-[0_10px_22px_rgba(233,196,106,0.45)]',
  },
  { id: 'yi_ss', size: 'w-[84px] h-[84px] sm:w-[110px] sm:h-[110px]', extra: '-ml-4 sm:-ml-5 mb-2' },
  { id: 'min_hj', size: 'w-[74px] h-[74px] sm:w-[96px] sm:h-[96px]', extra: '-ml-4 sm:-ml-5 mb-1' },
];

const DEMO_HERO_IDS = ['roh_mh', 'kim_gu'] as const;

export const LandingPage: React.FC = () => {
  const [parallaxY, setParallaxY] = useState(0);
  const [demoVariant, setDemoVariant] = useState<HeroVariant>('PRO');

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const onScroll = () => {
      const y = Math.min(window.scrollY * 0.28, 120);
      setParallaxY(y);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const playHref = getPlayHref(true);
  const bgUrl = resolvePublicAsset('/assets/bg/bg_yeouido.webp');

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-gold-700/50 min-h-[calc(100svh-56px)] md:min-h-[580px] flex items-center">
        {/* Parallax Key Art Background */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage: `url(${bgUrl})`,
            transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)`,
          }}
          className="absolute inset-0 bg-cover bg-center will-change-transform opacity-45"
        />
        {/* Lacquer & Patina Atmospheric Vignettes */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-ink-950/75 via-ink-950/55 to-ink-950"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(65%_50%_at_50%_38%,rgba(63,160,138,0.18),transparent_70%)]"
        />

        <div className="relative z-10 max-w-[960px] mx-auto w-full px-4 py-10 md:py-14 flex flex-col items-center text-center">
          {/* 5-Hero Caricature Lineup */}
          <div className="flex items-end justify-center mb-4 select-none pointer-events-none">
            {HERO_LINEUP.map((item) => (
              <div key={item.id} className={`${item.size} ${item.extra}`}>
                <HeroPortrait heroId={item.id} variant="ANTI" className="w-full h-full" />
              </div>
            ))}
          </div>

          <TitlePlate size="sm" tone="patina" ornate className="mb-3">
            여의도 무한대전 · v{LATEST_PATCH.version}
          </TitlePlate>

          <h1 className="font-display text-[42px] sm:text-[58px] leading-[1.08] tracking-tight num-gold">
            정치인 키우기
          </h1>

          <p className="mt-3 max-w-[460px] text-label sm:text-title font-medium text-paper-200/90 leading-relaxed">
            {CHARACTERS.length}인 정치인 수집 · 10인 군중 난투 · 여의도 방치형 RPG
          </p>

          {/* Primary CTAs */}
          <div className="mt-7 w-full max-w-[420px] flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <a href={playHref} className="btn btn-gold btn-lg flex-1">
              <SwordIcon size={18} />
              <span>웹에서 바로 플레이</span>
            </a>
            <a href={hrefFor('/download')} className="btn btn-ink btn-lg sm:min-w-[172px]">
              <DownloadIcon size={18} />
              <span>안드로이드 APK</span>
            </a>
          </div>

          <a
            href={hrefFor('/download')}
            className="mt-4 inline-flex items-center gap-1 min-h-tap px-3 text-body text-patina-300 hover:text-patina-200 transition-colors"
          >
            <span>아이폰은 홈 화면에 추가</span>
            <ChevronRightIcon size={15} />
          </a>
        </div>
      </section>

      <div className="max-w-[960px] mx-auto px-4 py-10 space-y-12">
        {/* 2. FEATURE 3-CARDS */}
        <section>
          <SectionHeader
            title="여의도 핵심 재미"
            subtitle="세나키급 방치형 성장에 정치 풍자 한 스푼"
            icon={<CrownIcon size={18} />}
            className="mb-5"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1: 10인 난투 */}
            <article className="ui-frame ui-frame--ornate p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-9 h-9 rounded-sm bg-ink-800 border border-gold-600/70 grid place-items-center">
                    <FlameIcon size={20} />
                  </span>
                  <h2 className="font-display text-h2 text-gold-200">10인 난투</h2>
                </div>
                <p className="text-body text-tx-md leading-relaxed">
                  10명이 전·중·후열 3×3 전술 진형과 여의도 장착품(토핑) 세트로 맞붙는 60FPS 방치형
                  전투. 12종 시너지와 14종 인연 도감으로 스테이지를 돌파하세요.
                </p>
              </div>
              <div className="ui-slot px-3 py-2 flex items-center justify-between text-cap">
                <span className="text-tx-lo">편성 슬롯</span>
                <span className="num text-gold-300 text-label">최대 10인 동시 출전</span>
              </div>
            </article>

            {/* Card 2: 지지 ✨ / 풍자 🌶️ Interactive Mini-Demo */}
            <article className="ui-frame ui-frame--ornate p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h2 className="font-display text-h2 text-gold-200">지지 ✨ / 풍자 🌶️</h2>
                  <button
                    type="button"
                    onClick={() => setDemoVariant((v) => (v === 'PRO' ? 'ANTI' : 'PRO'))}
                    className="btn btn-sm btn-patina !min-h-[32px] px-2.5 text-cap"
                  >
                    <AutoIcon size={14} />
                    <span>{demoVariant === 'PRO' ? '풍자 보기' : '지지 보기'}</span>
                  </button>
                </div>
                <p className="text-body text-tx-md leading-relaxed mb-3">
                  초월·신화·전설 상위 {CHARACTERS.filter((c) => Boolean(c.dualForm)).length}인 전원 두 가지 폼 완비! 아래 초상화를 눌러 일러스트와 칭호가 즉시 바뀌는 모습을
                  체험해 보세요.
                </p>

                <button
                  type="button"
                  onClick={() => setDemoVariant((v) => (v === 'PRO' ? 'ANTI' : 'PRO'))}
                  aria-label="지지 및 풍자 폼 전환 미리보기"
                  className="w-full ui-slot p-2.5 grid grid-cols-2 gap-2.5 text-left cursor-pointer hover:brightness-110 transition"
                >
                  {DEMO_HERO_IDS.map((heroId) => {
                    const hero = CHARACTER_MAP[heroId];
                    if (!hero) return null;
                    const formTitle = hero.dualForm
                      ? demoVariant === 'PRO'
                        ? hero.dualForm.proTitle
                        : hero.dualForm.antiTitle
                      : hero.title;
                    return (
                      <div key={heroId} className="flex flex-col items-center text-center">
                        <HeroPortrait
                          heroId={heroId}
                          variant={demoVariant}
                          showRarityFrame
                          className="w-16 h-16 p-1"
                        />
                        <span className="mt-1.5 text-body font-bold text-tx-hi">{hero.name}</span>
                        <span className="text-badge text-gold-300 truncate max-w-full">
                          {formTitle}
                        </span>
                      </div>
                    );
                  })}
                </button>
              </div>
              <div className="flex items-center justify-between text-cap text-tx-lo">
                <span>현재 미리보기</span>
                <span className="font-bold text-patina-300">
                  {demoVariant === 'PRO' ? '✨ 지지 모드' : '🌶️ 풍자 모드'}
                </span>
              </div>
            </article>

            {/* Card 3: 친구 랭킹 & 월드보스 */}
            <article className="ui-frame ui-frame--ornate p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-9 h-9 rounded-sm bg-ink-800 border border-dan-500/70 grid place-items-center">
                    <SkullBossIcon size={20} />
                  </span>
                  <h2 className="font-display text-h2 text-gold-200">친구 랭킹 & 보스</h2>
                </div>
                <p className="text-body text-tx-md leading-relaxed">
                  지인 덱과 10:10 결투장 서열전을 벌이고, 60초 월드보스 「거대 언론 카르텔 메카」
                  누적 피해량으로 SSS 도장과 랭킹 1위에 도전하세요.
                </p>
              </div>
              <div className="ui-slot px-3 py-2 flex items-center justify-between text-cap">
                <span className="inline-flex items-center gap-1 text-tx-lo">
                  <TrophyIcon size={14} /> 경쟁 콘텐츠
                </span>
                <span className="num text-patina-300 text-label">10v10 · 60초 딜체크</span>
              </div>
            </article>
          </div>
        </section>

        {/* 3. HERO ROSTER MARQUEE */}
        <section>
          <SectionHeader
            title={`${CHARACTERS.length}인 풀 로스터`}
            subtitle="초월 4 · 신화 16 · 전설 23 · 에픽 22 · 레어 19 · 노말 24"
            icon={<ShieldIcon size={18} />}
            right={
              <a
                href={hrefFor('/wiki')}
                className="inline-flex items-center gap-1 min-h-tap px-2 text-body font-bold text-gold-300 hover:text-gold-100"
              >
                <span>전체 위키 보기</span>
                <ChevronRightIcon size={15} />
              </a>
            }
            className="mb-4"
          />

          <div className="portal-marquee-wrap relative overflow-hidden py-2">
            {/* Soft horizontal edge masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 z-10 bg-gradient-to-r from-ink-950 to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 z-10 bg-gradient-to-l from-ink-950 to-transparent"
            />

            <div className="portal-marquee-track gap-3">
              {[...CHARACTERS, ...CHARACTERS].map((hero, idx) => (
                <a
                  key={`${hero.id}-${idx}`}
                  href={hrefFor(`/wiki/${hero.id}`)}
                  className="w-[96px] shrink-0 group flex flex-col items-center text-center"
                >
                  <HeroPortrait
                    heroId={hero.id}
                    variant="PRO"
                    showRarityFrame
                    loading="lazy"
                    className="w-[88px] h-[88px] p-1.5 group-hover:scale-[1.04] transition-transform"
                  />
                  <span className="mt-1.5 text-body font-bold text-tx-hi truncate w-full group-hover:text-gold-200">
                    {hero.name}
                  </span>
                  <span className="text-badge text-tx-lo">
                    {RARITY_META[hero.rarity].label}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* 4. LATEST PATCH CARD */}
        <section>
          <article className="ui-frame ui-frame--patina ui-frame--ornate p-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-patina-700/60">
              <div className="flex flex-wrap items-center gap-2">
                <TitlePlate size="sm" tone="patina">
                  v{LATEST_PATCH.version}
                </TitlePlate>
                <h2 className="font-display text-h2 text-paper-100">
                  「{LATEST_PATCH.title}」
                </h2>
              </div>
              <span className="text-cap text-patina-300 num">{LATEST_PATCH.date}</span>
            </div>

            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {LATEST_PATCH.highlights.map((line, i) => (
                <li
                  key={i}
                  className="ui-slot px-3 py-2.5 flex items-start gap-2 text-body text-tx-hi leading-relaxed"
                >
                  <span className="w-1.5 h-1.5 rotate-45 bg-patina-400 shrink-0 mt-1.5" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex justify-end">
              <a
                href={hrefFor(`/patch/${LATEST_PATCH.version}`)}
                className="btn btn-patina btn-sm"
              >
                <ScrollIcon size={15} />
                <span>패치노트 전체 보기</span>
                <ChevronRightIcon size={15} />
              </a>
            </div>
          </article>
        </section>

        {/* 5. INSTALL SUMMARY STRIP */}
        <section>
          <SectionHeader
            title="어디서나 바로 시작"
            subtitle="안드로이드 APK · 아이폰 PWA · PC 브라우저 모두 지원"
            icon={<DownloadIcon size={18} />}
            className="mb-4"
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href={hrefFor('/download')}
              className="ui-frame p-4 hover:border-gold-400 transition-colors flex flex-col gap-1.5"
            >
              <span className="text-badge text-gold-300 tracking-wider">ANDROID</span>
              <span className="font-display text-title text-tx-hi">안드로이드 APK</span>
              <span className="text-cap text-tx-lo leading-relaxed">
                네이티브 앱으로 설치해 전체화면·뒤로가기 지원
              </span>
            </a>

            <a
              href={hrefFor('/download')}
              className="ui-frame p-4 hover:border-patina-400 transition-colors flex flex-col gap-1.5"
            >
              <span className="text-badge text-patina-300 tracking-wider">IPHONE · IPAD</span>
              <span className="font-display text-title text-tx-hi">아이폰 홈 화면 추가</span>
              <span className="text-cap text-tx-lo leading-relaxed">
                Safari 공유 → 홈 화면에 추가로 앱처럼 실행
              </span>
            </a>

            <a
              href={playHref}
              className="ui-frame p-4 hover:border-gold-400 transition-colors flex flex-col gap-1.5"
            >
              <span className="text-badge text-cur-dia tracking-wider">PC · WEB</span>
              <span className="font-display text-title text-tx-hi">브라우저 즉시 실행</span>
              <span className="text-cap text-tx-lo leading-relaxed">
                설치 없이 초대 링크 하나로 지금 바로 플레이
              </span>
            </a>
          </div>
        </section>
      </div>
    </div>
  );
};
