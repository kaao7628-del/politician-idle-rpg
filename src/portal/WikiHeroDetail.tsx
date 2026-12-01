import React, { useEffect, useMemo, useState } from 'react';
import { HeroPortrait } from '../components/HeroPortrait';
import { CHARACTERS, CHARACTER_MAP } from '../data/characters';
import { resolveHeroCombatForm } from '../data/dualFormCombat';
import { resolveHeroPassive } from '../data/heroPassives';
import { getEffectLabel } from '../data/effectLabels';
import { SUMMON_LEVELS } from '../data/summonRates';
import { GLOBAL_TYCOON_IDS, KFA_TRIO_IDS, MEME_AVENGERS_IDS, SYNERGIES } from '../data/synergies';
import { getPlayHref, hrefFor, WikiFormParam } from '../router';
import {
  CharacterDef,
  Faction,
  HeroVariant,
  RARITY_META,
  Rarity,
  Role,
  SynergyDef,
} from '../types/game';
import { SectionHeader } from '../ui/SectionHeader';
import { TitlePlate } from '../ui/TitlePlate';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClockIcon,
  FlameIcon,
  RoleIcon,
  ScrollIcon,
  ShieldIcon,
  SparkleIcon,
  SwordIcon,
} from '../ui/icons/GameIcons';

const SUMMON_UNLOCK_LV: Record<Rarity, number> = {
  NORMAL: SUMMON_LEVELS.find((t) => t.rates.NORMAL > 0)?.level ?? 1,
  RARE: SUMMON_LEVELS.find((t) => t.rates.RARE > 0)?.level ?? 1,
  EPIC: SUMMON_LEVELS.find((t) => t.rates.EPIC > 0)?.level ?? 1,
  LEGEND: SUMMON_LEVELS.find((t) => t.rates.LEGEND > 0)?.level ?? 5,
  MYTHIC: SUMMON_LEVELS.find((t) => t.rates.MYTHIC > 0)?.level ?? 8,
  TRANSCENDENT: SUMMON_LEVELS.find((t) => t.rates.TRANSCENDENT > 0)?.level ?? 12,
};

const FACTION_LABEL: Record<Faction, { label: string; badgeClass: string }> = {
  CONSERVATIVE: {
    label: '보수',
    badgeClass: 'bg-fc-con/20 text-[#ff9f99] border border-fc-con/60',
  },
  PROGRESSIVE: {
    label: '진보',
    badgeClass: 'bg-fc-prog/20 text-[#99c2ff] border border-fc-prog/60',
  },
  THIRD_PARTY: {
    label: '제3지대',
    badgeClass: 'bg-fc-third/20 text-gold-200 border border-fc-third/60',
  },
  HISTORICAL: {
    label: '역사',
    badgeClass: 'bg-gold-900/80 text-gold-200 border border-gold-400/70',
  },
};

const ROLE_LABEL: Record<Role, string> = {
  TANK: '탱커',
  MELEE: '근딜',
  RANGED: '원딜',
  SUPPORT: '서폿',
};

const STAT_MAX = {
  baseAtk: Math.max(...CHARACTERS.map((c) => c.baseAtk)),
  baseHp: Math.max(...CHARACTERS.map((c) => c.baseHp)),
  baseDef: Math.max(...CHARACTERS.map((c) => c.baseDef)),
  attackRange: Math.max(...CHARACTERS.map((c) => c.attackRange)),
  attackSpeed: Math.max(...CHARACTERS.map((c) => c.attackSpeed)),
};

function hasFaction(hero: CharacterDef, f: Faction): boolean {
  return hero.faction === f || hero.subFaction === f;
}

/** Static determination of which SYNERGIES this hero contributes to (§3.8.2). */
function heroContributesTo(syn: SynergyDef, hero: CharacterDef): boolean {
  switch (syn.id) {
    case 'grand_coalition':
      return hasFaction(hero, 'CONSERVATIVE') || hasFaction(hero, 'PROGRESSIVE');
    case 'timeless_summit':
      return Boolean(hero.isSejong || hero.isPresident);
    case 'hearing_allstars':
      return hero.role === 'RANGED';
    case 'plenary_quorum':
      return true;
    case 'historical_legends':
      return hero.faction === 'HISTORICAL';
    case 'conservative_oneteam':
      return hasFaction(hero, 'CONSERVATIVE');
    case 'progressive_scrum':
      return hasFaction(hero, 'PROGRESSIVE');
    case 'casting_vote':
      return hasFaction(hero, 'THIRD_PARTY');
    case 'kfa_reform_committee':
      return KFA_TRIO_IDS.has(hero.id);
    case 'meme_avengers':
      return MEME_AVENGERS_IDS.has(hero.id);
    case 'transcendent_four':
      return hero.rarity === 'TRANSCENDENT';
    case 'global_tycoons':
      return GLOBAL_TYCOON_IDS.has(hero.id);
    case 'yeouido_underdog_strike':
      return hero.rarity === 'NORMAL' || hero.rarity === 'RARE';
    default:
      return false;
  }
}

interface WikiHeroDetailProps {
  heroId: string;
  initialForm?: WikiFormParam;
}

export const WikiHeroDetail: React.FC<WikiHeroDetailProps> = ({ heroId, initialForm }) => {
  const hero = CHARACTER_MAP[heroId];
  const [variant, setVariant] = useState<HeroVariant>(() => {
    if (initialForm === 'anti') return 'ANTI';
    if (initialForm === 'pro') return 'PRO';
    try {
      const saved = window.localStorage.getItem('wiki_form');
      if (saved === 'ANTI' || saved === 'anti') return 'ANTI';
    } catch {
      // Ignore storage errors
    }
    return 'PRO';
  });

  useEffect(() => {
    if (initialForm === 'pro') setVariant('PRO');
    else if (initialForm === 'anti') setVariant('ANTI');
  }, [initialForm, heroId]);

  const heroIndex = useMemo(
    () => CHARACTERS.findIndex((c) => c.id === heroId),
    [heroId]
  );

  if (!hero) {
    return (
      <div className="max-w-[960px] mx-auto px-4 py-16 text-center space-y-4">
        <TitlePlate tone="danger" size="lg">
          존재하지 않는 캐릭터
        </TitlePlate>
        <p className="text-body text-tx-md">
          요청한 영웅 ID(<code>{heroId}</code>)를 찾을 수 없습니다.
        </p>
        <a href={hrefFor('/wiki')} className="btn btn-gold">
          전체 위키로 돌아가기
        </a>
      </div>
    );
  }

  const prevHero = CHARACTERS[(heroIndex - 1 + CHARACTERS.length) % CHARACTERS.length];
  const nextHero = CHARACTERS[(heroIndex + 1) % CHARACTERS.length];

  const handleVariantChange = (next: HeroVariant) => {
    setVariant(next);
    const qForm = next === 'PRO' ? 'pro' : 'anti';
    try {
      window.localStorage.setItem('wiki_form', next);
      const base = window.location.pathname + window.location.search;
      window.history.replaceState(
        window.history.state,
        '',
        `${base}#/wiki/${encodeURIComponent(hero.id)}?form=${qForm}`
      );
    } catch {
      // Ignore history errors
    }
  };

  const formParam = variant === 'PRO' ? 'pro' : 'anti';
  const combatForm = resolveHeroCombatForm(hero, variant);
  const formTitle = hero.dualForm
    ? variant === 'PRO'
      ? hero.dualForm.proTitle
      : hero.dualForm.antiTitle
    : hero.title;

  const ultName = combatForm.skill.name;

  const dialogues = hero.defaultDialogues;
  const battleLines =
    variant === 'PRO'
      ? dialogues.proLines?.length
        ? dialogues.proLines
        : dialogues.battleLines
      : dialogues.antiLines?.length
        ? dialogues.antiLines
        : dialogues.battleLines;
  const ultLine =
    variant === 'PRO'
      ? dialogues.proUltLine || dialogues.ultLine
      : dialogues.antiUltLine || dialogues.ultLine;

  const effectiveHero: CharacterDef = { ...hero, role: combatForm.role };
  const relatedSynergies = SYNERGIES.filter((s) => heroContributesTo(s, effectiveHero));

  const statRows = [
    {
      label: '공격력',
      value: combatForm.baseAtk,
      max: STAT_MAX.baseAtk,
      display: `${combatForm.baseAtk}`,
    },
    {
      label: '체력',
      value: combatForm.baseHp,
      max: STAT_MAX.baseHp,
      display: `${combatForm.baseHp.toLocaleString()}`,
    },
    {
      label: '방어력',
      value: combatForm.baseDef,
      max: STAT_MAX.baseDef,
      display: `${combatForm.baseDef}`,
    },
    {
      label: '사거리',
      value: combatForm.attackRange,
      max: STAT_MAX.attackRange,
      display: `${combatForm.attackRange}`,
    },
    {
      label: '공격 속도',
      value: combatForm.attackSpeed,
      max: STAT_MAX.attackSpeed,
      display: `${combatForm.attackSpeed.toFixed(2)}/s`,
    },
  ];

  const rarityMeta = RARITY_META[hero.rarity];

  return (
    <div className="max-w-[960px] mx-auto px-4 py-6 space-y-6">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between gap-2">
        <a
          href={hrefFor(`/wiki?form=${formParam}`)}
          className="inline-flex items-center gap-1 min-h-tap px-2 -ml-2 text-label text-tx-md hover:text-gold-200 transition-colors"
        >
          <ChevronLeftIcon size={18} />
          <span>전체 위키 ({CHARACTERS.length}인)</span>
        </a>
        <span className="num text-cap text-tx-lo">
          #{String(heroIndex + 1).padStart(2, '0')} / {CHARACTERS.length}
        </span>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* LEFT: Portrait Showcase + Dual-Form Switcher (5 cols) */}
        <div className="md:col-span-5 space-y-3">
          <div className="ui-frame ui-frame--ornate p-4 flex flex-col items-center">
            <HeroPortrait
              heroId={hero.id}
              variant={variant}
              showRarityFrame
              className="w-full max-w-[300px] aspect-square p-3"
            />

            {/* Dual-Form Segment Switcher */}
            <div className="mt-4 w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={variant === 'PRO'}
                onClick={() => handleVariantChange('PRO')}
                className={`min-h-tap px-2.5 rounded-sm text-body font-bold transition-all ${
                  variant === 'PRO'
                    ? 'btn-patina shadow-bevel'
                    : 'bg-ink-950 text-tx-lo border border-ink-700 hover:text-tx-hi'
                }`}
              >
                <span className="block truncate">
                  ✨ {hero.dualForm ? hero.dualForm.proLabel : '지지 폼'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={variant === 'ANTI'}
                onClick={() => handleVariantChange('ANTI')}
                className={`min-h-tap px-2.5 rounded-sm text-body font-bold transition-all ${
                  variant === 'ANTI'
                    ? 'btn-red shadow-bevel'
                    : 'bg-ink-950 text-tx-lo border border-ink-700 hover:text-tx-hi'
                }`}
              >
                <span className="block truncate">
                  🌶️ {hero.dualForm ? hero.dualForm.antiLabel : '풍자 폼'}
                </span>
              </button>
            </div>

            {!hero.dualForm && (
              <p className="mt-2 text-badge text-tx-lo text-center">
                단일 일러스트 영웅 (지지·풍자 공통 외형)
              </p>
            )}
          </div>

          {/* Desktop Quick Play CTA */}
          <a href={getPlayHref(true)} className="hidden md:flex btn btn-gold btn-lg w-full">
            <SwordIcon size={18} />
            <span>게임에서 만나기</span>
          </a>
        </div>

        {/* RIGHT: Hero Identity, Base Stats, Ultimate, Dialogues, Synergies (7 cols) */}
        <div className="md:col-span-7 space-y-5">
          {/* Identity Card */}
          <section className="ui-frame p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className="text-badge px-2 py-0.5 rounded-xs bg-ink-950 border font-bold"
                style={{
                  color: rarityMeta.cssHex,
                  borderColor: `${rarityMeta.cssHex}88`,
                }}
              >
                {rarityMeta.label}
              </span>
              <span
                className={`text-badge px-2 py-0.5 rounded-xs ${FACTION_LABEL[hero.faction].badgeClass}`}
              >
                {FACTION_LABEL[hero.faction].label}
              </span>
              {hero.subFaction && (
                <span
                  className={`text-badge px-2 py-0.5 rounded-xs ${FACTION_LABEL[hero.subFaction].badgeClass}`}
                >
                  서브 · {FACTION_LABEL[hero.subFaction].label}
                </span>
              )}
              <span
                className={`text-badge px-2 py-0.5 rounded-xs border inline-flex items-center gap-1 ${
                  combatForm.roleChanged
                    ? 'bg-gold-900/80 text-gold-200 border-gold-400/75'
                    : 'bg-ink-850 text-tx-hi border-ink-600'
                }`}
              >
                <RoleIcon role={combatForm.role} size={12} />
                {ROLE_LABEL[combatForm.role]}
                {combatForm.roleChanged ? ' · 폼 전환' : ''}
              </span>
            </div>

            <div>
              <h1 className="font-display text-h1 sm:text-[32px] leading-tight text-paper-100">
                {hero.name}
              </h1>
              <p className="mt-1 text-title text-gold-300 font-bold">{formTitle}</p>
            </div>

            <div className="ui-slot px-3 py-2 flex items-center justify-between text-body">
              <span className="text-tx-lo inline-flex items-center gap-1.5">
                <SparkleIcon size={14} /> 획득 조건
              </span>
              <span className="font-bold text-patina-200">
                소환 Lv.{SUMMON_UNLOCK_LV[hero.rarity]}부터 등장
              </span>
            </div>
          </section>

          {/* Base Stat Bars vs 22-Hero Max */}
          <section className="ui-frame p-4 sm:p-5 space-y-3">
            <SectionHeader
              title="기본 능력치"
              subtitle={
                combatForm.statBiasLabel
                  ? `${combatForm.statBiasLabel} · ${CHARACTERS.length}인 최댓값 대비`
                  : `${CHARACTERS.length}인 전체 최댓값 대비 상대 지표`
              }
              icon={<FlameIcon size={17} />}
              tone="patina"
            />

            <div className="space-y-2.5 pt-1">
              {statRows.map((row) => {
                const pct = Math.max(8, Math.min(100, Math.round((row.value / row.max) * 100)));
                return (
                  <div key={row.label} className="grid grid-cols-12 items-center gap-2">
                    <span className="col-span-3 text-body font-bold text-tx-md">{row.label}</span>
                    <div className="col-span-6 ui-bar h-3">
                      <div
                        className="ui-bar__fill bg-gradient-to-r from-patina-600 to-patina-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="col-span-3 text-right num text-label text-gold-200">
                      {row.display}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Mythic / Transcendent Team Passive Card */}
          {(() => {
            const passive = resolveHeroPassive(hero.id, 0);
            if (!passive) return null;
            return (
              <section className="ui-frame ui-frame--patina p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-patina-600/40">
                  <div>
                    <span className="text-badge text-patina-300 tracking-wider">
                      고유 팀 패시브 (전장 오라 · 명함 ★0 즉시 발동)
                    </span>
                    <h2 className="font-display text-h2 text-gold-100 mt-0.5">{passive.name}</h2>
                  </div>
                  <span className="text-badge px-2 py-0.5 rounded-xs bg-gold-900/80 border border-gold-500/60 text-gold-200">
                    최대 ×2.4 (🌙5)
                  </span>
                </div>
                <p className="text-body text-tx-md">{passive.tagline}</p>
                <div className="ui-slot px-3 py-2 border border-patina-500/50 text-body font-extrabold text-patina-200">
                  {passive.effectText}
                </div>
              </section>
            );
          })()}

          {/* Ultimate Skill Card */}
          <section className="ui-frame ui-frame--ornate p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-gold-700/50">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-badge text-gold-400 tracking-wider">궁극기</span>
                  {hero.dualForm && (
                    <span
                      className={`text-badge px-1.5 py-0.5 rounded-xs border leading-none ${
                        variant === 'PRO'
                          ? 'bg-patina-900/90 border-patina-500/60 text-patina-200'
                          : 'bg-dan-900/70 border-dan-400/70 text-dan-200'
                      }`}
                    >
                      {variant === 'PRO' ? '✨ 지지 전용' : '🌶️ 풍자 전용'}
                    </span>
                  )}
                </div>
                <h2 className="font-display text-h2 text-gold-100 mt-0.5">{ultName}</h2>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="ui-slot px-2 py-1 text-cap text-tx-hi inline-flex items-center gap-1 num">
                  <ClockIcon size={13} />
                  {combatForm.skill.cooldownSec}초
                </span>
                <span className="ui-slot px-2 py-1 text-cap text-gold-300 num">
                  ×{combatForm.skill.damageMultiplier}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-badge px-2.5 py-1 rounded-xs bg-patina-900/90 text-patina-200 border border-patina-500/60">
                {getEffectLabel(combatForm.skill.effectType)}
              </span>
            </div>

            <p className="text-body sm:text-[13px] text-tx-hi leading-relaxed">
              {combatForm.skill.description}
            </p>
          </section>

          {/* Dialogues */}
          <section className="ui-frame p-4 sm:p-5 space-y-3">
            <SectionHeader
              title="대표 대사"
              subtitle={variant === 'PRO' ? '✨ 지지 모드 기준' : '🌶️ 풍자 모드 기준'}
              icon={<ScrollIcon size={17} />}
            />

            <div className="space-y-2 pt-1">
              <div className="ui-slot px-3.5 py-2.5">
                <span className="text-badge text-gold-300 block mb-0.5">궁극기 발동</span>
                <p className="text-body text-paper-100 leading-relaxed">&ldquo;{ultLine}&rdquo;</p>
              </div>

              <div className="ui-slot px-3.5 py-2.5">
                <span className="text-badge text-patina-300 block mb-0.5">소환 합류</span>
                <p className="text-body text-tx-hi leading-relaxed">
                  &ldquo;{dialogues.summonLine}&rdquo;
                </p>
              </div>

              <div className="space-y-1.5 pt-1">
                <span className="text-badge text-tx-lo block">전투 중 대사</span>
                {battleLines.map((line, i) => (
                  <div
                    key={i}
                    className="px-3 py-2 rounded-sm bg-ink-850/90 border border-ink-700/70 text-body text-tx-md leading-relaxed"
                  >
                    &ldquo;{line}&rdquo;
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Related Synergies */}
          <section className="ui-frame p-4 sm:p-5 space-y-3">
            <SectionHeader
              title="관련 시너지"
              subtitle={`편성 시 발동 기여 가능 (${relatedSynergies.length}종)`}
              icon={<ShieldIcon size={17} />}
              tone="patina"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {relatedSynergies.map((syn) => (
                <div key={syn.id} className="ui-slot p-3 space-y-1">
                  <p className="text-label text-gold-200">{syn.name}</p>
                  <p className="text-cap text-tx-lo">{syn.conditionText}</p>
                  <p className="text-cap font-bold text-patina-300">{syn.effectText}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Prev/Next Navigation & Mobile Play CTA */}
      <div className="pt-4 border-t border-gold-700/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
          <a
            href={hrefFor(`/wiki/${prevHero.id}?form=${formParam}`)}
            className="btn btn-ink btn-sm justify-start"
          >
            <ChevronLeftIcon size={16} />
            <span className="truncate">{prevHero.name}</span>
          </a>
          <a
            href={hrefFor(`/wiki/${nextHero.id}?form=${formParam}`)}
            className="btn btn-ink btn-sm justify-end"
          >
            <span className="truncate">{nextHero.name}</span>
            <ChevronRightIcon size={16} />
          </a>
        </div>

        <a href={getPlayHref(true)} className="btn btn-gold">
          <SwordIcon size={16} />
          <span>게임에서 만나기</span>
          <ChevronRightIcon size={15} />
        </a>
      </div>
    </div>
  );
};
