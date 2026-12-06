import React, { useMemo, useState } from 'react';
import {
  TRAIT_BRANCH_META,
  TRAIT_BRANCH_ORDER,
  TRAIT_NODE_MAP,
  TRAIT_NODES,
  TRAIT_RESET_DIA_COST,
  TRAIT_TIER_REQ,
  TRAIT_UNLOCK_STAGE,
} from '../../data/traits';
import { haptic, useHoldRepeat } from '../../hooks/useHoldRepeat';
import { useGame } from '../../state/gameStore';
import {
  availablePartyPoints,
  branchSpent,
  canLevelTrait,
  isTraitTierUnlocked,
  maxAffordableTraitLevels,
  traitSpent,
} from '../../systems/traits';
import { TraitBranch, TraitNodeDef } from '../../types/game';
import {
  Button,
  CoinIcon,
  DiaIcon,
  FlameIcon,
  LockIcon,
  Overlay,
  PartyPointIcon,
  ShieldIcon,
  TitlePlate,
} from '../../ui';
import { formatNum } from '../../utils/format';

const BRANCH_THEME: Record<
  TraitBranch,
  {
    borderHex: string;
    glowRgba: string;
    bgTint: string;
    textClass: string;
    badgeBg: string;
  }
> = {
  HARD: {
    borderHex: '#c0392b',
    glowRgba: 'rgba(227, 96, 79, 0.45)',
    bgTint: 'rgba(192, 57, 43, 0.16)',
    textClass: 'text-dan-300',
    badgeBg: 'bg-dan-700/70 text-dan-300 border-dan-500/60',
  },
  TANK: {
    borderHex: '#3fa08a',
    glowRgba: 'rgba(63, 160, 138, 0.45)',
    bgTint: 'rgba(63, 160, 138, 0.16)',
    textClass: 'text-patina-300',
    badgeBg: 'bg-patina-900/80 text-patina-200 border-patina-500/60',
  },
  FUND: {
    borderHex: '#e9c46a',
    glowRgba: 'rgba(233, 196, 106, 0.45)',
    bgTint: 'rgba(233, 196, 106, 0.14)',
    textClass: 'text-gold-300',
    badgeBg: 'bg-gold-900/80 text-gold-200 border-gold-500/60',
  },
};

const BranchIcon: React.FC<{ branch: TraitBranch; size?: number }> = ({ branch, size = 16 }) => {
  switch (branch) {
    case 'HARD':
      return <FlameIcon size={size} />;
    case 'TANK':
      return <ShieldIcon size={size} />;
    case 'FUND':
      return <CoinIcon size={size} />;
  }
};

export const TraitTree: React.FC = () => {
  const { state, levelTrait, resetTraits } = useGame();
  const [selectedId, setSelectedId] = useState<string>(TRAIT_NODES[0].id);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const isUnlocked = state.maxStage >= TRAIT_UNLOCK_STAGE;
  const spent = traitSpent(state.traits);
  const avail = availablePartyPoints(state.partyPointsEarned, state.traits);

  const nodesByBranch = useMemo(() => {
    const map: Record<TraitBranch, TraitNodeDef[]> = { HARD: [], TANK: [], FUND: [] };
    for (const node of TRAIT_NODES) {
      map[node.branch].push(node);
    }
    return map;
  }, []);

  const selectedNode = TRAIT_NODE_MAP[selectedId] ?? TRAIT_NODES[0];
  const selectedLv = state.traits[selectedNode.id] || 0;
  const selectedCheck = canLevelTrait(state, selectedNode.id);
  const selectedMaxBuy = maxAffordableTraitLevels(state, selectedNode.id);
  const selectedBranchSpent = branchSpent(state.traits, selectedNode.branch);
  const selectedTheme = BRANCH_THEME[selectedNode.branch];

  const holdInvest = useHoldRepeat(() => levelTrait(selectedNode.id), {
    disabled: !isUnlocked || !selectedCheck.ok,
  });

  // Locked preview state (§2.2)
  if (!isUnlocked) {
    const pct = Math.min(100, Math.round((state.maxStage / TRAIT_UNLOCK_STAGE) * 100));
    return (
      <div className="h-full overflow-y-auto game-scroll p-3 space-y-3">
        <div className="ui-frame ui-frame--ornate p-4 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-ink-950 border border-gold-600/70 flex items-center justify-center shadow-slot">
            <LockIcon size={24} />
          </div>
          <TitlePlate size="md" tone="gold">
            당헌·당규 특성 트리
          </TitlePlate>
          <p className="text-body text-tx-md">
            스테이지 <span className="num text-gold-300">{TRAIT_UNLOCK_STAGE}</span> 돌파 시 계정 특성 트리가 열립니다.
          </p>
          <div className="w-full max-w-[260px] space-y-1.5">
            <div className="flex justify-between text-cap text-tx-lo">
              <span>해금 진행도</span>
              <span className="num text-gold-200">
                {state.maxStage} / {TRAIT_UNLOCK_STAGE}
              </span>
            </div>
            <div className="ui-bar h-2.5">
              <div
                className="ui-bar__fill bg-gradient-to-r from-patina-600 to-patina-300"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <div className="ui-slot px-3 py-1.5 inline-flex items-center gap-1.5 text-cap text-tx-md">
            <PartyPointIcon size={16} />
            <span>누적 확보 포인트</span>
            <span className="num text-gold-200">{state.partyPointsEarned}P</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {TRAIT_BRANCH_ORDER.map((branch) => {
            const meta = TRAIT_BRANCH_META[branch];
            const capstone = nodesByBranch[branch][nodesByBranch[branch].length - 1];
            const theme = BRANCH_THEME[branch];
            return (
              <div
                key={branch}
                style={{ borderColor: `${theme.borderHex}77` }}
                className="ui-frame p-2.5 flex flex-col items-center text-center gap-1.5 opacity-85"
              >
                <BranchIcon branch={branch} size={20} />
                <div className={`font-display text-label ${theme.textClass}`}>{meta.name}</div>
                <div className="text-badge text-tx-lo">{meta.subtitle}</div>
                <div className="ui-slot w-full px-1.5 py-1.5 text-badge text-tx-md mt-1">
                  최종: {capstone.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const isFreeReset = state.traitResetsUsed === 0;
  const canAffordReset = isFreeReset || state.diamonds >= TRAIT_RESET_DIA_COST;

  const handleConfirmReset = () => {
    const ok = resetTraits();
    if (ok) {
      haptic.tap();
      setConfirmResetOpen(false);
    }
  };

  return (
    <div className="h-full flex flex-col min-h-0">
      {/* Top Header: Available Party Points + Reset */}
      <div className="shrink-0 px-3 pt-2.5 pb-2 border-b border-gold-700/40 bg-ink-950/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="ui-slot px-2.5 py-1.5 flex items-center gap-1.5">
            <PartyPointIcon size={18} />
            <span className="num num-gold text-title">{avail}P</span>
          </div>
          <div className="min-w-0">
            <div className="text-cap font-bold text-tx-hi leading-tight truncate">
              당원 포인트
            </div>
            <div className="text-badge text-tx-lo leading-tight">
              투자 <span className="num text-tx-md">{spent}</span> / 누적{' '}
              <span className="num text-tx-md">{state.partyPointsEarned}</span>
            </div>
          </div>
        </div>

        <Button
          variant="ink"
          size="sm"
          disabled={spent === 0}
          onClick={() => setConfirmResetOpen(true)}
          hapticTap
          className="min-h-[44px] px-3 shrink-0"
        >
          노선 초기화
        </Button>
      </div>

      {/* Scrollable 3-Column Vertical Tree */}
      <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden game-scroll px-2.5 py-2.5">
        <div className="grid grid-cols-3 gap-2">
          {TRAIT_BRANCH_ORDER.map((branch) => {
            const meta = TRAIT_BRANCH_META[branch];
            const theme = BRANCH_THEME[branch];
            const bSpent = branchSpent(state.traits, branch);
            const nodes = nodesByBranch[branch];

            return (
              <div key={branch} className="flex flex-col items-center min-w-0">
                {/* Column Header */}
                <div
                  style={{
                    borderColor: `${theme.borderHex}99`,
                    background: `linear-gradient(180deg, ${theme.bgTint}, rgba(13,17,28,0.92))`,
                  }}
                  className="w-full rounded-sm border px-1.5 py-2 flex flex-col items-center text-center gap-0.5 mb-2"
                >
                  <div className="inline-flex items-center gap-1">
                    <BranchIcon branch={branch} size={15} />
                    <span className={`font-display text-label ${theme.textClass}`}>
                      {meta.name}
                    </span>
                  </div>
                  <div className="text-badge text-tx-lo leading-none">{meta.subtitle}</div>
                  <div className="num text-badge text-tx-hi mt-0.5">
                    {bSpent < 50 ? `${bSpent} / 50P` : `누적 ${bSpent}P ★`}
                  </div>
                </div>

                {/* 5 Vertical Chamfered Nodes + Connectors */}
                <div className="w-full flex flex-col items-center">
                  {nodes.map((node, idx) => {
                    const lv = state.traits[node.id] || 0;
                    const isMax = lv >= node.maxLv;
                    const tierUnlocked = isTraitTierUnlocked(state.traits, branch, node.tier);
                    const isSelected = selectedNode.id === node.id;
                    const reqPts = TRAIT_TIER_REQ[node.tier];
                    const showTierGate = idx > 0 && node.tier !== nodes[idx - 1].tier;
                    const prevHasInvestment = idx > 0 && (state.traits[nodes[idx - 1].id] || 0) > 0;
                    const connectorLit = showTierGate ? tierUnlocked : prevHasInvestment || lv > 0;

                    return (
                      <React.Fragment key={node.id}>
                        {/* Vertical Connector between nodes */}
                        {idx > 0 && (
                          <div className="flex flex-col items-center py-0.5">
                            <div
                              style={{
                                backgroundColor: connectorLit ? theme.borderHex : '#202a42',
                                boxShadow: connectorLit ? `0 0 8px ${theme.glowRgba}` : 'none',
                              }}
                              className="w-[3px] h-2.5 rounded-full transition-colors"
                            />
                            {showTierGate && (
                              <span
                                style={
                                  tierUnlocked
                                    ? {
                                        borderColor: theme.borderHex,
                                        color: '#f4f1e8',
                                        backgroundColor: theme.bgTint,
                                        boxShadow: `0 0 8px ${theme.glowRgba}`,
                                      }
                                    : undefined
                                }
                                className={`my-0.5 px-1.5 py-0.5 rounded-xs border text-badge num leading-none ${
                                  tierUnlocked
                                    ? ''
                                    : 'border-ink-700 bg-ink-950 text-tx-dim'
                                }`}
                              >
                                {reqPts}P
                              </span>
                            )}
                            {showTierGate && (
                              <div
                                style={{
                                  backgroundColor: tierUnlocked ? theme.borderHex : '#202a42',
                                  boxShadow: tierUnlocked ? `0 0 8px ${theme.glowRgba}` : 'none',
                                }}
                                className="w-[3px] h-2.5 rounded-full transition-colors"
                              />
                            )}
                          </div>
                        )}

                        {/* Chamfered Node Button (>=44px height) */}
                        <button
                          type="button"
                          onClick={() => {
                            haptic.tap();
                            setSelectedId(node.id);
                          }}
                          aria-pressed={isSelected}
                          style={{
                            filter: isSelected
                              ? `drop-shadow(0 0 8px ${theme.glowRgba})`
                              : undefined,
                          }}
                          className="w-full text-left focus:outline-none active:scale-[0.98] transition-transform"
                        >
                          <div
                            style={{
                              backgroundColor: isSelected
                                ? '#f7e2a1'
                                : isMax || lv > 0
                                  ? theme.borderHex
                                  : tierUnlocked
                                    ? '#2c3856'
                                    : '#161d2f',
                            }}
                            className="chamfer-sm p-[1.5px] w-full"
                          >
                            <div
                              style={{
                                background: !tierUnlocked
                                  ? '#0a0d16'
                                  : isMax
                                    ? `linear-gradient(180deg, ${theme.bgTint}, #111726)`
                                    : lv > 0
                                      ? `linear-gradient(180deg, ${theme.bgTint}, #0d111c)`
                                      : '#0d111c',
                              }}
                              className={`chamfer-sm w-full min-h-[58px] px-1.5 py-1.5 flex flex-col items-center justify-center text-center gap-0.5 ${
                                !tierUnlocked ? 'opacity-55' : ''
                              }`}
                            >
                              <div className="w-full flex items-center justify-between gap-0.5">
                                <span className="text-badge text-tx-lo leading-none">
                                  T{node.tier}
                                </span>
                                {!tierUnlocked ? (
                                  <LockIcon size={12} />
                                ) : isMax ? (
                                  <span className="text-badge text-gold-300 font-extrabold leading-none">
                                    MAX
                                  </span>
                                ) : (
                                  <span className="num text-badge text-tx-md leading-none">
                                    {lv}/{node.maxLv}
                                  </span>
                                )}
                              </div>
                              <div className="text-cap font-bold text-tx-hi leading-tight line-clamp-2 w-full">
                                {node.name}
                              </div>
                              {tierUnlocked && !isMax && (
                                <div className="w-full ui-bar h-1 mt-0.5">
                                  <div
                                    style={{
                                      width: `${Math.round((lv / node.maxLv) * 100)}%`,
                                      backgroundColor: theme.borderHex,
                                    }}
                                    className="ui-bar__fill"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Selected-Node Detail Bar */}
      <div className="shrink-0 p-2.5 border-t border-gold-600/60 bg-ink-950/95">
        <div className="ui-frame ui-frame--ornate p-2.5 space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`px-1.5 py-0.5 rounded-xs border text-badge leading-none ${selectedTheme.badgeBg}`}
                >
                  {TRAIT_BRANCH_META[selectedNode.branch].name} · T{selectedNode.tier}
                </span>
                <span className="font-display text-title text-tx-hi truncate">
                  {selectedNode.name}
                </span>
                <span className="num text-cap text-gold-300">
                  Lv.{selectedLv}/{selectedNode.maxLv}
                </span>
              </div>

              <div className="text-body text-tx-hi">
                {selectedLv > 0 ? (
                  <span>현재: {selectedNode.desc(selectedLv)}</span>
                ) : (
                  <span className="text-tx-lo">미투자 · {selectedNode.desc(1)}</span>
                )}
              </div>

              {selectedLv > 0 && selectedLv < selectedNode.maxLv && (
                <div className="text-cap text-patina-300">
                  다음 Lv.{selectedLv + 1}: {selectedNode.desc(selectedLv + 1)}
                </div>
              )}

              {!isTraitTierUnlocked(state.traits, selectedNode.branch, selectedNode.tier) && (
                <div className="text-cap text-dan-300">
                  {TRAIT_BRANCH_META[selectedNode.branch].name}{' '}
                  <span className="num">{TRAIT_TIER_REQ[selectedNode.tier]}P</span> 이상 투자 시 해금
                  (현재 <span className="num">{selectedBranchSpent}P</span>)
                </div>
              )}
            </div>

            {/* Hold-to-invest + Bulk +10 / MAX Buttons */}
            <div className="flex flex-col gap-1.5 shrink-0">
              <Button
                variant="gold"
                disabled={!selectedCheck.ok}
                className="min-h-[44px] px-3 shrink-0 touch-none"
                {...holdInvest}
              >
                {selectedCheck.ok ? (
                  <>
                    <PartyPointIcon size={15} />
                    <span>
                      +1 투자 · <span className="num">{selectedNode.costPerLv}P</span>
                    </span>
                  </>
                ) : (
                  <span>{selectedCheck.reason || '투자 불가'}</span>
                )}
              </Button>
              {selectedMaxBuy >= 2 && (
                <div className="grid grid-cols-2 gap-1">
                  <Button
                    variant="ink"
                    size="sm"
                    hapticTap
                    onClick={() => levelTrait(selectedNode.id, Math.min(10, selectedMaxBuy))}
                    className="!min-h-[32px] !px-2 text-badge num"
                  >
                    +{Math.min(10, selectedMaxBuy)}
                  </Button>
                  <Button
                    variant="patina"
                    size="sm"
                    hapticTap
                    onClick={() => levelTrait(selectedNode.id, selectedMaxBuy)}
                    className="!min-h-[32px] !px-2 text-badge num"
                  >
                    MAX (+{selectedMaxBuy})
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reset Confirmation Overlay (strictly inside frame via Overlay) */}
      <Overlay
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        align="center"
        ariaLabel="노선 초기화 확인"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="ui-frame ui-frame--ornate w-full max-w-[340px] p-4 space-y-3 animate-modal-pop"
        >
          <div className="flex justify-center">
            <TitlePlate size="sm" tone="danger">
              당헌 노선 초기화
            </TitlePlate>
          </div>
          <p className="text-body text-tx-md text-center">
            투자한 <span className="num text-gold-300">{spent}P</span>를 모두 회수하고 노선을
            초기화합니다.
          </p>
          <div className="ui-slot px-3 py-2 flex items-center justify-between text-body">
            <span className="text-tx-lo">초기화 비용</span>
            {isFreeReset ? (
              <span className="text-patina-300 font-bold">최초 1회 무료</span>
            ) : (
              <span className="inline-flex items-center gap-1 num text-cur-dia">
                <DiaIcon size={15} />
                {formatNum(TRAIT_RESET_DIA_COST)}
              </span>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button
              variant="ink"
              fullWidth
              onClick={() => setConfirmResetOpen(false)}
              hapticTap
            >
              취소
            </Button>
            <Button
              variant="red"
              fullWidth
              disabled={!canAffordReset}
              onClick={handleConfirmReset}
            >
              초기화
            </Button>
          </div>
        </div>
      </Overlay>
    </div>
  );
};
