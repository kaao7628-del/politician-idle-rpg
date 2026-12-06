import React, { useEffect, useRef, useState } from 'react';
import { haptic } from '../hooks/useHoldRepeat';
import { useBattleHud, useGame } from '../state/gameStore';
import { FlameIcon, ShieldIcon, SparkleIcon } from '../ui';
import { HeroAvatar } from './HeroAvatar';

/**
 * Interactive 10-Hero (5×2) Battle Skill Dock (v1.1 P1 Fix).
 * - Left: 44px circular AUTO toggle button
 * - Center: 2 rows × 5 columns = ALL 10 deployed heroes' live Ultimate cooldowns & tap-cast buttons
 * - Right: 48px circular conic-gradient FEVER gauge/trigger button
 */
export const SkillDock: React.FC = () => {
  const { state, toggleAutoSkill, triggerFever, triggerHeroSkill } = useGame();
  const { hud } = useBattleHud();

  const prevReadySetRef = useRef<Set<string>>(new Set());
  const [punchedIds, setPunchedIds] = useState<Record<string, number>>({});
  const prevWbPhaseRef = useRef<number | undefined>(undefined);
  const [feverBurstKey, setFeverBurstKey] = useState(0);

  useEffect(() => {
    const prev = prevReadySetRef.current;
    const next = new Set<string>();
    const newlyReady: string[] = [];

    for (const slot of hud.skillSlots) {
      if (slot.isReady) {
        next.add(slot.heroId);
        if (!prev.has(slot.heroId)) {
          newlyReady.push(slot.heroId);
        }
      }
    }
    prevReadySetRef.current = next;

    if (newlyReady.length > 0) {
      const stamp = Date.now();
      setPunchedIds((cur) => {
        const updated = { ...cur };
        for (const id of newlyReady) updated[id] = stamp;
        return updated;
      });
    }
  }, [hud.skillSlots]);

  useEffect(() => {
    if (hud.mode === 'WORLD_BOSS') {
      if (hud.wbPhase === 3 && prevWbPhaseRef.current !== 3) {
        setFeverBurstKey((k) => k + 1);
      }
      prevWbPhaseRef.current = hud.wbPhase;
    } else {
      prevWbPhaseRef.current = undefined;
    }
  }, [hud.mode, hud.wbPhase]);

  const feverPct = Math.max(0, Math.min(100, hud.feverPct));
  const feverOn = hud.feverActiveSec > 0;
  const feverReady = feverPct >= 100 && !feverOn;

  const isWorldBoss = hud.mode === 'WORLD_BOSS';
  const elapsedWbSec =
    isWorldBoss && hud.timerSec !== undefined ? Math.max(0, 60 - hud.timerSec) : 0;
  const showWbShieldWarn =
    isWorldBoss && hud.wbPhase === 2 && (hud.timerSec === undefined || elapsedWbSec <= 38);
  const showWbBurstCue = isWorldBoss && hud.wbPhase === 3;

  // All 10 deployed hero slots rendered in a crisp 5x2 grid
  const paddedSlots = Array.from({ length: 10 }, (_, idx) => hud.skillSlots[idx] ?? null);

  return (
    <div className="absolute bottom-1 left-1.5 right-1.5 z-20 flex flex-col gap-1 pointer-events-none">
      {showWbShieldWarn && (
        <div className="self-center px-2.5 py-0.5 rounded-sm bg-ink-950/95 border border-rr-rare/80 shadow-frame inline-flex items-center gap-1.5">
          <ShieldIcon size={13} />
          <span className="text-badge text-rr-rare">방어막 가동 — 궁극기 대기</span>
        </div>
      )}
      {showWbBurstCue && (
        <div className="self-center px-2.5 py-0.5 rounded-sm bg-dan-700/95 border border-gold-300/80 shadow-frame inline-flex items-center gap-1.5">
          <FlameIcon size={13} />
          <span className="text-badge text-gold-100">속보 폭주 — 피해 1.5배 총공격</span>
        </div>
      )}

      <div className="ui-frame bg-ink-950/95 px-1.5 py-1 flex items-center justify-between gap-1.5 pointer-events-auto">
        {/* Left: 44px Circular AUTO Skill Toggle (crisp 10.5px readable label) */}
        <button
          type="button"
          onClick={() => {
            haptic.tap();
            toggleAutoSkill();
          }}
          aria-label={state.autoSkill ? '자동 궁극기 켜짐' : '자동 궁극기 꺼짐'}
          aria-pressed={state.autoSkill}
          className="relative w-11 h-11 shrink-0 grid place-items-center active:scale-95 transition-transform"
        >
          <span
            className={`relative w-11 h-11 rounded-md flex flex-col items-center justify-center border-2 transition-colors ${
              state.autoSkill
                ? 'bg-patina-900/95 border-patina-400 text-patina-100 shadow-[0_0_10px_rgba(63,160,138,0.45)]'
                : 'bg-ink-900 border-ink-600 text-tx-lo'
            }`}
          >
            <span className="text-[10.5px] font-extrabold tracking-tight leading-[1.1] text-center">
              자동
              <br />
              스킬
            </span>
          </span>
        </button>

        {/* Center: 5×2 Full 10-Hero Ultimate Portrait Grid */}
        <div className="grid grid-cols-5 gap-1 flex-1 max-w-[216px] mx-auto">
          {paddedSlots.map((slot, idx) => {
            if (!slot) {
              return (
                <div
                  key={`empty-${idx}`}
                  className="ui-slot aspect-square w-full min-h-[30px] border border-ink-700/50 grid place-items-center"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-ink-700/60" />
                </div>
              );
            }

            const remainingPct = Math.max(0, Math.min(100, 100 - slot.readyPct));
            const punchStamp = punchedIds[slot.heroId];

            return (
              <button
                key={slot.heroId}
                type="button"
                onClick={() => {
                  haptic.tap();
                  triggerHeroSkill(slot.heroId);
                }}
                aria-label={`${slot.name} 궁극기 ${slot.skillName} ${slot.isReady ? '사용 가능' : '충전 중'}`}
                title={`${slot.name}: ${slot.skillName}`}
                data-rarity={slot.rarity}
                className={`rarity-frame relative aspect-square w-full min-h-[30px] overflow-hidden active:translate-y-[1px] transition-transform ${
                  slot.isReady
                    ? 'ring-1 ring-gold-300/95 shadow-[0_0_10px_rgba(242,201,76,0.5)]'
                    : 'opacity-90'
                }`}
              >
                <div
                  key={punchStamp ? `p-${punchStamp}` : 'idle'}
                  className={`w-full h-full ${slot.isReady && punchStamp ? 'animate-punch' : ''}`}
                >
                  <HeroAvatar
                    heroId={slot.heroId}
                    className={`w-full h-full p-0.5 transition-transform duration-150 ${
                      slot.isReady ? 'scale-105' : 'scale-100'
                    }`}
                  />
                </div>

                {!slot.isReady && (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 pointer-events-none bg-[#07090f]/80 origin-bottom transition-transform duration-150"
                    style={{
                      transform: `scaleY(${(remainingPct / 100).toFixed(3)})`,
                    }}
                  />
                )}

                {slot.isReady && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-gold-400/95 border border-ink-950 grid place-items-center shadow"
                  >
                    <SparkleIcon size={8} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Right: 48px Circular GPU-Composited FEVER Gauge & Trigger (zero conic-gradient repaint!) */}
        <button
          key={feverBurstKey > 0 ? `fb-${feverBurstKey}` : 'fever-btn'}
          type="button"
          onClick={() => {
            if (!feverReady) return;
            haptic.celebrate();
            triggerFever();
          }}
          disabled={!feverReady}
          aria-label={
            feverOn
              ? `FEVER 활성 ${hud.feverActiveSec.toFixed(1)}초 남음`
              : feverReady
                ? 'FEVER 발동 가능'
                : `FEVER 충전 ${Math.floor(feverPct)}%`
          }
          className={`relative w-[48px] h-[48px] shrink-0 rounded-full p-[2.5px] overflow-hidden bg-ink-850 border border-gold-500/70 transition-transform active:scale-95 disabled:cursor-default ${
            feverBurstKey > 0 && (feverReady || feverOn) ? 'animate-punch' : ''
          }`}
          style={{
            boxShadow:
              feverReady || feverOn
                ? '0 0 14px rgba(242, 201, 76, 0.55)'
                : '0 2px 6px rgba(0, 0, 0, 0.65)',
          }}
        >
          {!feverOn && !feverReady && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gold-500 via-gold-300 to-amber-200 origin-bottom transition-transform duration-150"
              style={{ transform: `scaleY(${(feverPct / 100).toFixed(3)})` }}
            />
          )}
          <span
            className={`relative z-10 w-full h-full rounded-full flex flex-col items-center justify-center border ${
              feverOn
                ? 'bg-gradient-to-b from-dan-500 to-dan-700 border-gold-200 text-gold-100'
                : feverReady
                  ? 'bg-gradient-to-b from-gold-200 via-gold-400 to-gold-600 border-gold-100 text-ink-950'
                  : 'bg-ink-950/90 border-ink-700 text-gold-200'
            }`}
          >
            <FlameIcon size={14} />
            <span className="num text-badge leading-none mt-0.5">
              {feverOn
                ? `${hud.feverActiveSec.toFixed(1)}s`
                : feverReady
                  ? 'FEVER'
                  : `${Math.floor(feverPct)}%`}
            </span>
          </span>
        </button>
      </div>
    </div>
  );
};
