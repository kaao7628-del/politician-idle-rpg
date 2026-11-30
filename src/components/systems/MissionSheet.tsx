import React, { useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  DAILY_ALL_CLEAR_REWARD,
  TITLE_CATALOG,
} from '../../data/missions';
import { getStageEnemyStats } from '../../data/monsters';
import { haptic } from '../../hooks/useHoldRepeat';
import { GUIDE_QUESTS, useGame } from '../../state/gameStore';
import {
  canClaimDailyAllClear,
  countClaimableAchievements,
  countClaimableDailyMissions,
  getActiveDailyMissions,
  getUnlockedTitles,
  isAchievementClaimable,
  isDailyMissionClaimable,
} from '../../systems/missions';
import { IngredientId, RewardBundle } from '../../types/game';
import {
  BottomSheet,
  Button,
  CheckIcon,
  CoinIcon,
  CrownIcon,
  DiaIcon,
  DiceIcon,
  ExpIcon,
  GiftIcon,
  IngredientIcon,
  LockIcon,
  PartyPointIcon,
  ScrollIcon,
} from '../../ui';
import { formatNum } from '../../utils/format';

type MissionTab = 'DAILY' | 'ACHIEVEMENT' | 'GUIDE';

const GUIDE_NAV_TARGETS: string[] = [
  'GROW:upgrade', // 0: 언변력 Lv.10
  'SUMMON', // 1: 소환 30회
  'DECK', // 2: 덱 8명
  'BATTLE', // 3: 스테이지 3
  'SUMMON', // 4: 긴급 추경 1회
  'SUMMON', // 5: 소환 Lv.6
  'SUMMON', // 6: 소환 Lv.8
  'ADVENTURE:dungeon', // 7: 무한의 탑 5층
  'BATTLE', // 8: 스테이지 15
  'HEROES', // 9: 잠재력 리롤 1회
  'GROW:trait', // 10: 당헌 특성 1포인트
  'DISH', // 11: 여의도 회식 1회
  'ADVENTURE:worldboss', // 12: 월드보스 1회
];

const RewardPillRow: React.FC<{ bundle: RewardBundle }> = ({ bundle }) => {
  const ingEntries = bundle.ingredients
    ? (Object.entries(bundle.ingredients) as Array<[IngredientId, number]>).filter(
        ([, n]) => n && n > 0
      )
    : [];

  return (
    <div className="flex flex-wrap items-center gap-1">
      {bundle.partyPoints ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-200">
          <PartyPointIcon size={12} />
          <span className="num">+{bundle.partyPoints}P</span>
        </span>
      ) : null}
      {bundle.dice ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-100">
          <DiceIcon size={12} />
          <span className="num">+{bundle.dice}</span>
        </span>
      ) : null}
      {bundle.dia ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-cur-dia">
          <DiaIcon size={12} />
          <span className="num">{formatNum(bundle.dia)}</span>
        </span>
      ) : null}
      {bundle.gold ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-gold-300">
          <CoinIcon size={12} />
          <span className="num">{formatNum(bundle.gold)}</span>
        </span>
      ) : null}
      {bundle.exp ? (
        <span className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-patina-200">
          <ExpIcon size={12} />
          <span className="num">{formatNum(bundle.exp)}</span>
        </span>
      ) : null}
      {ingEntries.map(([id, n]) => (
        <span
          key={id}
          className="ui-slot px-1.5 py-0.5 inline-flex items-center gap-1 text-badge text-tx-hi"
        >
          <IngredientIcon id={id} size={12} />
          <span className="num">+{n}</span>
        </span>
      ))}
    </div>
  );
};

export const MissionSheet: React.FC<{
  open: boolean;
  onClose: () => void;
  onNavigate?: (target: string) => void;
}> = ({ open, onClose, onNavigate }) => {
  const {
    state,
    claimMission,
    claimAllMissions,
    claimAchievement,
    claimGuideQuest,
    equipTitle,
  } = useGame();

  const [tab, setTab] = useState<MissionTab>('DAILY');

  const stageStats = useMemo(
    () => getStageEnemyStats(Math.max(1, state.maxStage)),
    [state.maxStage]
  );

  const activeDaily = useMemo(() => getActiveDailyMissions(state), [state]);
  const dailyClaimable = countClaimableDailyMissions(state);
  const achClaimable = countClaimableAchievements(state);
  const allClearReady = canClaimDailyAllClear(state);

  const currentGuide = GUIDE_QUESTS[state.questStep] ?? null;
  const currentGuideProgress = currentGuide ? currentGuide.progress(state) : 0;
  const guideClaimable = Boolean(currentGuide && currentGuideProgress >= currentGuide.target);

  const unlockedTitles = useMemo(() => getUnlockedTitles(state), [state]);
  const unlockedTitleSet = useMemo(
    () => new Set(unlockedTitles.map((t) => t.title)),
    [unlockedTitles]
  );

  const sortedAchievements = useMemo(() => {
    return [...ACHIEVEMENTS].sort((a, b) => {
      const aClaim = isAchievementClaimable(state, a.id) ? 1 : 0;
      const bClaim = isAchievementClaimable(state, b.id) ? 1 : 0;
      if (aClaim !== bClaim) return bClaim - aClaim;

      const aDone = (state.achievements[a.id] || 0) >= a.targets.length ? 1 : 0;
      const bDone = (state.achievements[b.id] || 0) >= b.targets.length ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;

      return 0;
    });
  }, [state]);

  const claimedDailyCount = activeDaily.filter((m) =>
    state.daily.claimed.includes(m.id)
  ).length;

  const handleNavigate = (target: string) => {
    haptic.tap();
    onClose();
    onNavigate?.(target);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      id="mission-sheet"
      title="임무 · 업적"
      tone="gold"
      height="tall"
      noPadding
    >
      <div className="h-full flex flex-col min-h-0">
        {/* Segmented Tabs: 일일 | 업적 | 가이드 (>=44px height) */}
        <div className="seg shrink-0 !h-[44px]" role="tablist" aria-label="임무 분류">
          {(
            [
              { id: 'DAILY' as const, label: '일일', badge: dailyClaimable },
              { id: 'ACHIEVEMENT' as const, label: '업적', badge: achClaimable },
              { id: 'GUIDE' as const, label: '가이드', badge: guideClaimable ? 1 : 0 },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => {
                haptic.tap();
                setTab(item.id);
              }}
              className="min-h-[44px] inline-flex items-center justify-center gap-1.5"
            >
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-dan-500 text-tx-hi text-badge num leading-none">
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Scrollable Tab Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll p-3 space-y-2.5">
          {/* ==================== TAB 1: DAILY ==================== */}
          {tab === 'DAILY' && (
            <>
              {/* 6-Stamp All-Clear Bar + Claim All */}
              <div className="ui-frame ui-frame--ornate p-3 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <GiftIcon size={18} />
                    <span className="font-display text-title text-gold-200 truncate">
                      일일 올클리어
                    </span>
                    <span className="num text-cap text-tx-md">
                      ({claimedDailyCount}/{activeDaily.length})
                    </span>
                  </div>

                  <Button
                    variant="gold"
                    size="sm"
                    disabled={dailyClaimable === 0}
                    onClick={() => {
                      const res = claimAllMissions();
                      if (res) haptic.celebrate();
                    }}
                    className="min-h-[44px] px-3.5 shrink-0"
                  >
                    모두 받기
                  </Button>
                </div>

                {/* 6 Stamp Dots */}
                <div className="grid grid-cols-6 gap-1.5">
                  {activeDaily.map((m, i) => {
                    const done = state.daily.claimed.includes(m.id);
                    const ready = !done && m.progress(state) >= m.target;
                    return (
                      <div
                        key={m.id}
                        className={`h-9 rounded-sm border flex flex-col items-center justify-center ${
                          done
                            ? 'bg-dan-700/70 border-dan-400 text-gold-100'
                            : ready
                              ? 'bg-gold-900/60 border-gold-400 text-gold-200'
                              : 'ui-slot border-ink-700 text-tx-dim'
                        }`}
                      >
                        {done ? (
                          <CheckIcon size={15} />
                        ) : (
                          <span className="num text-badge">{i + 1}</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* All-Clear Reward Row */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <RewardPillRow bundle={DAILY_ALL_CLEAR_REWARD} />
                  {state.daily.allClearClaimed ? (
                    <span className="px-2 py-1 rounded-xs bg-patina-900/70 border border-patina-500/60 text-badge text-patina-200 shrink-0">
                      수령 완료
                    </span>
                  ) : allClearReady ? (
                    <Button
                      variant="gold"
                      size="sm"
                      onClick={() => {
                        const res = claimMission('d_all');
                        if (res) haptic.celebrate();
                      }}
                      className="min-h-[44px] px-3 shrink-0"
                    >
                      올클리어
                    </Button>
                  ) : (
                    <span className="text-badge text-tx-lo shrink-0">6종 완료 보상</span>
                  )}
                </div>
              </div>

              {/* 6 Daily Mission Rows */}
              <div className="space-y-2">
                {activeDaily.map((m) => {
                  const prog = m.progress(state);
                  const claimed = state.daily.claimed.includes(m.id);
                  const claimable = isDailyMissionClaimable(state, m.id);
                  const pct = Math.min(100, Math.round((prog / Math.max(1, m.target)) * 100));
                  const reward = m.reward(stageStats.goldReward, stageStats.expReward);

                  return (
                    <div
                      key={m.id}
                      className={`ui-frame p-2.5 flex items-center justify-between gap-2.5 ${
                        claimed
                          ? 'opacity-60'
                          : claimable
                            ? 'border-gold-400 shadow-[0_0_12px_rgba(233,196,106,0.18)]'
                            : ''
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-label text-tx-hi truncate">
                            {m.title}
                          </span>
                          <span className="num text-cap text-tx-md shrink-0">
                            {formatNum(Math.min(prog, m.target))} / {formatNum(m.target)}
                          </span>
                        </div>
                        <div className="ui-bar h-1.5">
                          <div
                            className={`ui-bar__fill ${
                              claimed || claimable
                                ? 'bg-gradient-to-r from-gold-500 to-gold-200'
                                : 'bg-gradient-to-r from-patina-600 to-patina-300'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <RewardPillRow bundle={reward} />
                      </div>

                      <div className="shrink-0">
                        {claimed ? (
                          <span className="min-w-[68px] min-h-[44px] px-2 rounded-sm ui-slot inline-flex items-center justify-center gap-1 text-cap text-patina-300">
                            <CheckIcon size={14} />
                            완료
                          </span>
                        ) : claimable ? (
                          <Button
                            variant="gold"
                            size="sm"
                            onClick={() => {
                              const r = claimMission(m.id);
                              if (r) haptic.upgrade();
                            }}
                            className="min-w-[68px] min-h-[44px]"
                          >
                            받기
                          </Button>
                        ) : (
                          <Button
                            variant="ink"
                            size="sm"
                            onClick={() => handleNavigate(m.navTarget)}
                            className="min-w-[68px] min-h-[44px]"
                          >
                            이동
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ==================== TAB 2: ACHIEVEMENTS ==================== */}
          {tab === 'ACHIEVEMENT' && (
            <>
              {/* Unlockable Titles Strip */}
              <div className="ui-frame p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-cap font-bold text-gold-200">
                    <CrownIcon size={15} />
                    업적 칭호 ({unlockedTitles.length}/{TITLE_CATALOG.length})
                  </span>
                  <span className="text-badge text-patina-300 truncate max-w-[160px]">
                    장착: {state.equippedTitle ?? '없음'}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {TITLE_CATALOG.map((item) => {
                    const unlocked = unlockedTitleSet.has(item.title);
                    const equipped = state.equippedTitle === item.title;
                    return (
                      <button
                        key={item.title}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          haptic.tap();
                          equipTitle(equipped ? null : item.title);
                        }}
                        className={`min-h-[44px] px-2.5 py-1 rounded-sm border text-left transition-colors flex flex-col justify-center ${
                          equipped
                            ? 'bg-gold-900/75 border-gold-400 text-gold-100'
                            : unlocked
                              ? 'bg-ink-900 border-patina-500/70 text-tx-hi active:bg-ink-800'
                              : 'ui-slot border-ink-800 text-tx-dim opacity-65 cursor-not-allowed'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 text-cap font-bold leading-tight">
                          {unlocked ? <CrownIcon size={12} /> : <LockIcon size={11} />}
                          {item.title}
                        </span>
                        <span className="text-badge text-tx-lo leading-tight">
                          {equipped ? '장착 중 · 탭 해제' : unlocked ? '탭하여 장착' : item.sourceLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 10 Tiered Achievements */}
              <div className="space-y-2">
                {sortedAchievements.map((ach) => {
                  const claimedStep = state.achievements[ach.id] || 0;
                  const allDone = claimedStep >= ach.targets.length;
                  const prog = ach.progress(state);
                  const nextStepOneBased = Math.min(ach.targets.length, claimedStep + 1);
                  const target = ach.targets[nextStepOneBased - 1];
                  const claimable = isAchievementClaimable(state, ach.id);
                  const pct = allDone
                    ? 100
                    : Math.min(100, Math.round((prog / Math.max(1, target)) * 100));
                  const nextReward = ach.reward(nextStepOneBased);

                  return (
                    <div
                      key={ach.id}
                      className={`ui-frame p-2.5 space-y-2 ${
                        allDone
                          ? 'opacity-65'
                          : claimable
                            ? 'ui-frame--ornate border-gold-400'
                            : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-label text-tx-hi">{ach.name}</span>
                            {/* Progress Tier Dots */}
                            <div className="inline-flex items-center gap-1">
                              {ach.targets.map((t, i) => {
                                const stepDone = i < claimedStep;
                                const stepReady = i === claimedStep && claimable;
                                return (
                                  <span
                                    key={t}
                                    className={`w-2.5 h-2.5 rounded-full border ${
                                      stepDone
                                        ? 'bg-gold-400 border-gold-200'
                                        : stepReady
                                          ? 'bg-patina-400 border-patina-200'
                                          : 'bg-ink-950 border-ink-600'
                                    }`}
                                  />
                                );
                              })}
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-cap text-tx-lo gap-2">
                            <span className="truncate">{ach.desc}</span>
                            <span className="num text-tx-md shrink-0">
                              {allDone
                                ? '전체 완료'
                                : `${formatNum(Math.min(prog, target))} / ${formatNum(target)}`}
                            </span>
                          </div>

                          <div className="ui-bar h-1.5">
                            <div
                              className={`ui-bar__fill ${
                                claimable
                                  ? 'bg-gradient-to-r from-gold-500 to-gold-200'
                                  : 'bg-gradient-to-r from-patina-600 to-patina-300'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="shrink-0">
                          {allDone ? (
                            <span className="min-w-[68px] min-h-[44px] px-2 rounded-sm ui-slot inline-flex items-center justify-center gap-1 text-cap text-gold-300">
                              <CheckIcon size={14} />
                              달성
                            </span>
                          ) : (
                            <Button
                              variant={claimable ? 'gold' : 'ink'}
                              size="sm"
                              disabled={!claimable}
                              onClick={() => {
                                const r = claimAchievement(ach.id);
                                if (r) haptic.celebrate();
                              }}
                              className="min-w-[68px] min-h-[44px]"
                            >
                              {claimable ? '받기' : `${nextStepOneBased}단계`}
                            </Button>
                          )}
                        </div>
                      </div>

                      {!allDone && (
                        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-ink-700/60">
                          <RewardPillRow bundle={nextReward} />
                          {ach.titleGrant && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-xs bg-gold-900/60 border border-gold-600/60 text-badge text-gold-200">
                              <CrownIcon size={11} />
                              {ach.titleGrant.step}단계 칭호 [{ach.titleGrant.title}]
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ==================== TAB 3: GUIDE QUESTS (13) ==================== */}
          {tab === 'GUIDE' && (
            <>
              <div className="ui-frame ui-frame--patina p-3 space-y-2">
                <div className="flex items-center justify-between text-cap">
                  <span className="inline-flex items-center gap-1.5 font-bold text-patina-200">
                    <ScrollIcon size={16} />
                    여의도 입성 가이드
                  </span>
                  <span className="num text-gold-200">
                    {Math.min(state.questStep, GUIDE_QUESTS.length)} / {GUIDE_QUESTS.length}
                  </span>
                </div>
                <div className="ui-bar h-2">
                  <div
                    className="ui-bar__fill bg-gradient-to-r from-patina-600 to-gold-300"
                    style={{
                      width: `${Math.round(
                        (Math.min(state.questStep, GUIDE_QUESTS.length) / GUIDE_QUESTS.length) *
                          100
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                {GUIDE_QUESTS.map((q, idx) => {
                  const completed = idx < state.questStep;
                  const isCurrent = idx === state.questStep;
                  const prog = q.progress(state);
                  const ready = isCurrent && prog >= q.target;
                  const pct = completed
                    ? 100
                    : Math.min(100, Math.round((prog / Math.max(1, q.target)) * 100));
                  const navTarget = GUIDE_NAV_TARGETS[idx] ?? 'BATTLE';

                  return (
                    <div
                      key={idx}
                      className={`ui-frame p-2.5 flex items-center justify-between gap-2.5 ${
                        isCurrent
                          ? 'ui-frame--ornate border-gold-400'
                          : completed
                            ? 'opacity-60'
                            : 'opacity-70'
                      }`}
                    >
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-1.5 py-0.5 rounded-xs text-badge num leading-none ${
                              completed
                                ? 'bg-patina-800 text-patina-200'
                                : isCurrent
                                  ? 'bg-gold-500 text-ink-950'
                                  : 'bg-ink-800 text-tx-lo'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-bold text-body text-tx-hi truncate">
                            {q.title}
                          </span>
                        </div>

                        {isCurrent && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-badge text-tx-lo">
                              <span>진행도</span>
                              <span className="num text-gold-200">
                                {formatNum(Math.min(prog, q.target))} / {formatNum(q.target)}
                              </span>
                            </div>
                            <div className="ui-bar h-1.5">
                              <div
                                className="ui-bar__fill bg-gradient-to-r from-gold-500 to-gold-200"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}

                        <RewardPillRow
                          bundle={{
                            dia: q.rewardDia,
                            gold: q.rewardGold,
                            dice: q.rewardDice,
                          }}
                        />
                      </div>

                      <div className="shrink-0">
                        {completed ? (
                          <span className="min-w-[68px] min-h-[44px] px-2 rounded-sm ui-slot inline-flex items-center justify-center gap-1 text-cap text-patina-300">
                            <CheckIcon size={14} />
                            완료
                          </span>
                        ) : ready ? (
                          <Button
                            variant="gold"
                            size="sm"
                            onClick={() => {
                              haptic.celebrate();
                              claimGuideQuest();
                            }}
                            className="min-w-[68px] min-h-[44px]"
                          >
                            받기
                          </Button>
                        ) : isCurrent ? (
                          <Button
                            variant="ink"
                            size="sm"
                            onClick={() => handleNavigate(navTarget)}
                            className="min-w-[68px] min-h-[44px]"
                          >
                            이동
                          </Button>
                        ) : (
                          <span className="min-w-[68px] min-h-[44px] px-2 rounded-sm ui-slot inline-flex items-center justify-center text-badge text-tx-dim">
                            대기
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </BottomSheet>
  );
};
