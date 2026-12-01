import React, { useRef, useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { LATEST_PATCH } from '../data/patchNotes';
import { haptic } from '../hooks/useHoldRepeat';
import {
  hrefFor,
  peekInviteCode,
  resolvePublicAsset,
  shouldAutoEnterGame,
} from '../router';
import { ACCESS_CODE, useGame } from '../state/gameStore';
import {
  Button,
  ChevronLeftIcon,
  LockIcon,
  SwordIcon,
  TitlePlate,
} from '../ui';
import { HeroPortrait } from './HeroPortrait';

const SHOWCASE_HEROES = [
  { id: 'park_jh', cls: 'w-[76px] h-[76px] -mr-4 mb-1' },
  { id: 'roh_mh', cls: 'w-[86px] h-[86px] -mr-4 mb-2' },
  {
    id: 'park_gh',
    cls: 'w-[104px] h-[104px] z-10 animate-float drop-shadow-[0_8px_18px_rgba(233,196,106,0.45)]',
  },
  { id: 'lee_mb', cls: 'w-[86px] h-[86px] -ml-4 mb-2' },
  { id: 'yong_hi', cls: 'w-[76px] h-[76px] -ml-4 mb-1' },
];

/**
 * Lacquer-Gold Access Gate (§3.2, U26).
 * - ZERO exposed password hints or default code strings in UI or errors.
 * - Clean nickname input + collapsible "초대 코드가 있나요?" + link back to Portal `#/`.
 */
export const AccessGate: React.FC = () => {
  const { state, unlockAccess } = useGame();
  const [nickname, setNickname] = useState(state.nickname || '초선 당대표');
  const [showCodeField, setShowCodeField] = useState(false);
  const [code, setCode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const bgUrl = resolvePublicAsset('/assets/bg/bg_yeouido.webp');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedCode = code.trim();
    if (trimmedCode) {
      const ok = unlockAccess(trimmedCode, nickname);
      if (!ok) {
        haptic.error();
        setErrorMsg('초대 코드가 일치하지 않습니다. 공유받은 링크나 코드를 다시 확인해 주세요.');
      }
      return;
    }

    // Check if an invite code was stashed by the portal route or running as installed APK/PWA
    const stashed = peekInviteCode();
    if (stashed && unlockAccess(stashed, nickname)) {
      return;
    }
    if (shouldAutoEnterGame()) {
      unlockAccess(ACCESS_CODE, nickname);
      return;
    }

    // Direct web visit to bare #/play without invite link: expand code input cleanly (never leak code)
    haptic.tap();
    setShowCodeField(true);
    setErrorMsg('초대 코드를 입력하거나 포털에서 입장해 주세요.');
    window.setTimeout(() => codeInputRef.current?.focus(), 60);
  };

  return (
    <div
      className="relative w-full h-full flex flex-col justify-between px-4 pb-6 overflow-y-auto game-scroll text-tx-hi"
      style={{
        paddingTop: 'calc(var(--safe-t) + 12px)',
        paddingBottom: 'max(24px, var(--safe-b))',
        backgroundImage: `url(${bgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center top',
      }}
    >
      {/* Atmospheric Lacquer Vignette */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/85 to-ink-950/45 pointer-events-none"
      />

      {/* Top Navigation Back to Portal / Wiki */}
      <div className="relative z-10 flex items-center justify-between">
        <a
          href={hrefFor('/')}
          className="inline-flex items-center gap-1 min-h-tap px-3 rounded-sm bg-ink-950/80 border border-gold-700/60 text-body font-bold text-gold-200 active:translate-y-[1px] transition-transform"
        >
          <ChevronLeftIcon size={16} />
          <span>포털 · 위키</span>
        </a>
        <span className="text-badge px-2 py-1 rounded-xs bg-ink-950/80 border border-patina-700/70 text-patina-300">
          v{LATEST_PATCH.version}
        </span>
      </div>

      {/* Bottom Anchored Hero Showcase + Ornate Entry Card */}
      <div className="relative z-10 flex flex-col items-center mt-auto pt-4">
        <div className="flex items-end justify-center -mb-3 pointer-events-none select-none">
          {SHOWCASE_HEROES.map((item) => (
            <div key={item.id} className={item.cls}>
              <HeroPortrait heroId={item.id} variant="ANTI" className="w-full h-full" />
            </div>
          ))}
        </div>

        <div className="ui-frame ui-frame--ornate w-full max-w-[368px] p-5 bg-ink-900/95 backdrop-blur-md">
          <div className="text-center mb-4">
            <TitlePlate tone="patina" size="sm">
              여의도 무한대전
            </TitlePlate>
            <h1 className="font-display text-[32px] leading-tight tracking-tight num-gold mt-2">
              정치인 키우기
            </h1>
            <p className="text-cap text-tx-md mt-0.5">
              {CHARACTERS.length}인 정치인 수집 · 10인 군중 방치형 RPG
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            <div>
              <label
                htmlFor="gate-nickname"
                className="block text-cap font-bold text-tx-md mb-1"
              >
                국회 닉네임
              </label>
              <input
                id="gate-nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                maxLength={14}
                placeholder="닉네임 입력 (최대 14자)"
                className="ui-slot select-text w-full min-h-tap px-3.5 text-label text-tx-hi border border-ink-600 focus:border-gold-400 focus:outline-none"
              />
            </div>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              fullWidth
              hapticTap
              leftIcon={<SwordIcon size={18} />}
            >
              본회의장 입장
            </Button>

            {/* Collapsible Invite Code Input (§3.2) */}
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => {
                  haptic.tap();
                  setShowCodeField((v) => !v);
                  setErrorMsg(null);
                }}
                aria-expanded={showCodeField}
                className="w-full min-h-tap inline-flex items-center justify-center gap-1.5 text-body font-bold text-tx-md hover:text-gold-200 transition-colors"
              >
                <LockIcon size={14} unlocked={showCodeField} />
                <span>초대 코드가 있나요?</span>
              </button>

              {showCodeField && (
                <div className="mt-1.5 space-y-1.5">
                  <input
                    ref={codeInputRef}
                    type="password"
                    value={code}
                    onChange={(e) => {
                      setCode(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                    }}
                    placeholder="초대 코드 입력"
                    autoComplete="off"
                    className={`ui-slot select-text w-full min-h-tap px-3.5 text-label text-tx-hi border focus:outline-none transition-colors ${
                      errorMsg
                        ? 'border-dan-400'
                        : 'border-ink-600 focus:border-gold-400'
                    }`}
                  />
                </div>
              )}

              {errorMsg && (
                <p
                  role="alert"
                  className="text-cap font-bold text-dan-300 text-center mt-1.5"
                >
                  {errorMsg}
                </p>
              )}
            </div>
          </form>

          <div className="mt-3 pt-3 border-t border-gold-700/40 flex items-center justify-between gap-2 text-cap text-tx-lo">
            <span>비상업적 지인 공유용 풍자 게임</span>
            <a
              href={hrefFor('/')}
              className="min-h-tap inline-flex items-center font-bold text-patina-300 hover:text-patina-200 shrink-0"
            >
              포털로 이동
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
