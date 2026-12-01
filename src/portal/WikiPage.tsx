import React, { useEffect, useMemo, useState } from 'react';
import { HeroPortrait } from '../components/HeroPortrait';
import { CHARACTERS } from '../data/characters';
import { resolveHeroCombatForm } from '../data/dualFormCombat';
import { hrefFor, WikiFormParam } from '../router';
import {
  CharacterDef,
  Faction,
  HeroVariant,
  RARITY_META,
  RARITY_ORDER,
  Rarity,
  Role,
} from '../types/game';
import { TitlePlate } from '../ui/TitlePlate';
import { AutoIcon, CloseIcon, RoleIcon } from '../ui/icons/GameIcons';

const WIKI_FORM_KEY = 'wiki_form';

const RARITY_DESC: Rarity[] = [...RARITY_ORDER].reverse();

const RARITY_SHORT_LABEL: Record<Rarity, string> = {
  TRANSCENDENT: '초월',
  MYTHIC: '신화',
  LEGEND: '전설',
  EPIC: '에픽',
  RARE: '레어',
  NORMAL: '노말',
};

const FACTION_CHIPS: Array<{ id: Faction; label: string; dotClass: string }> = [
  { id: 'CONSERVATIVE', label: '보수', dotClass: 'bg-fc-con' },
  { id: 'PROGRESSIVE', label: '진보', dotClass: 'bg-fc-prog' },
  { id: 'THIRD_PARTY', label: '제3지대', dotClass: 'bg-fc-third' },
  { id: 'HISTORICAL', label: '역사', dotClass: 'bg-fc-hist' },
];

const ROLE_CHIPS: Array<{ id: Role; label: string }> = [
  { id: 'TANK', label: '탱커' },
  { id: 'MELEE', label: '근딜' },
  { id: 'RANGED', label: '원딜' },
  { id: 'SUPPORT', label: '서폿' },
];

const FACTION_DOT: Record<Faction, string> = {
  CONSERVATIVE: 'bg-fc-con',
  PROGRESSIVE: 'bg-fc-prog',
  THIRD_PARTY: 'bg-fc-third',
  HISTORICAL: 'bg-fc-hist',
};

type SortKey = 'rarity' | 'name' | 'atk';

interface WikiPageProps {
  initialForm?: WikiFormParam;
}

function readStoredForm(): HeroVariant {
  if (typeof window === 'undefined') return 'PRO';
  try {
    const saved = window.localStorage.getItem(WIKI_FORM_KEY);
    if (saved === 'ANTI' || saved === 'anti') return 'ANTI';
  } catch {
    // Ignore storage errors
  }
  return 'PRO';
}

function getOfficialFormTitle(hero: CharacterDef, variant: HeroVariant): string {
  if (hero.dualForm) {
    return variant === 'PRO' ? hero.dualForm.proTitle : hero.dualForm.antiTitle;
  }
  return hero.title;
}

export const WikiPage: React.FC<WikiPageProps> = ({ initialForm }) => {
  const [globalForm, setGlobalForm] = useState<HeroVariant>(() => {
    if (initialForm === 'pro') return 'PRO';
    if (initialForm === 'anti') return 'ANTI';
    return readStoredForm();
  });

  // Per-card flip overrides (heroId -> flipped relative to globalForm)
  const [cardFlips, setCardFlips] = useState<Record<string, boolean>>({});
  const [selectedRarities, setSelectedRarities] = useState<Rarity[]>([]);
  const [selectedFactions, setSelectedFactions] = useState<Faction[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('rarity');

  // Keep synced if URL ?form= changes externally
  useEffect(() => {
    if (initialForm === 'pro') setGlobalForm('PRO');
    else if (initialForm === 'anti') setGlobalForm('ANTI');
  }, [initialForm]);

  const handleGlobalFormChange = (next: HeroVariant) => {
    setGlobalForm(next);
    setCardFlips({});
    try {
      window.localStorage.setItem(WIKI_FORM_KEY, next);
      const qForm = next === 'PRO' ? 'pro' : 'anti';
      const base = window.location.pathname + window.location.search;
      window.history.replaceState(window.history.state, '', `${base}#/wiki?form=${qForm}`);
    } catch {
      // Ignore history/storage errors
    }
  };

  const toggleItem = <T,>(list: T[], val: T, setter: React.Dispatch<React.SetStateAction<T[]>>) => {
    setter(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const hasActiveFilter =
    selectedRarities.length > 0 ||
    selectedFactions.length > 0 ||
    selectedRoles.length > 0 ||
    search.trim().length > 0;

  const resetFilters = () => {
    setSelectedRarities([]);
    setSelectedFactions([]);
    setSelectedRoles([]);
    setSearch('');
  };

  const filteredHeroes = useMemo(() => {
    const q = search.trim().toLowerCase();

    const list = CHARACTERS.filter((hero) => {
      const effectiveVariant: HeroVariant = cardFlips[hero.id]
        ? globalForm === 'PRO'
          ? 'ANTI'
          : 'PRO'
        : globalForm;
      const combatForm = resolveHeroCombatForm(hero, effectiveVariant);

      if (selectedRarities.length > 0 && !selectedRarities.includes(hero.rarity)) {
        return false;
      }
      if (
        selectedFactions.length > 0 &&
        !selectedFactions.some((f) => hero.faction === f || hero.subFaction === f)
      ) {
        return false;
      }
      if (selectedRoles.length > 0 && !selectedRoles.includes(combatForm.role)) {
        return false;
      }
      if (q) {
        const proForm = resolveHeroCombatForm(hero, 'PRO');
        const antiForm = resolveHeroCombatForm(hero, 'ANTI');
        const hay = [
          hero.name,
          hero.title,
          hero.dualForm?.proTitle ?? '',
          hero.dualForm?.antiTitle ?? '',
          hero.skill.name,
          proForm.skill.name,
          antiForm.skill.name,
          combatForm.skill.description,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const rarityRank = (r: Rarity) => RARITY_ORDER.indexOf(r);
    const resolvedAtk = (h: CharacterDef) => {
      const v: HeroVariant = cardFlips[h.id]
        ? globalForm === 'PRO'
          ? 'ANTI'
          : 'PRO'
        : globalForm;
      return resolveHeroCombatForm(h, v).baseAtk;
    };
    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'ko');
      if (sortBy === 'atk') return resolvedAtk(b) - resolvedAtk(a);
      const diff = rarityRank(b.rarity) - rarityRank(a.rarity);
      if (diff !== 0) return diff;
      return resolvedAtk(b) - resolvedAtk(a);
    });
  }, [selectedRarities, selectedFactions, selectedRoles, search, sortBy, globalForm, cardFlips]);

  const toggleCardFlip = (e: React.MouseEvent, heroId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setCardFlips((prev) => ({ ...prev, [heroId]: !prev[heroId] }));
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 py-7 space-y-5">
      {/* Header */}
      <div className="text-center">
        <TitlePlate size="lg" ornate>
          {CHARACTERS.length}인 정치인 위키
        </TitlePlate>
        <p className="mt-2.5 text-body text-tx-md">
          전설 등급 이상 {CHARACTERS.filter((c) => Boolean(c.dualForm)).length}인 전원 지지 ✨ / 풍자 🌶️ 듀얼 폼 완비 · 신화/초월 고유 전장 오라 · 능력치 · 궁극기 총정리
        </p>
      </div>

      {/* Global Dual-Form Toggle (52px tall prominent bar) */}
      <div
        role="group"
        aria-label="전역 폼 전환"
        className="ui-frame p-1.5 grid grid-cols-2 gap-1.5"
      >
        <button
          type="button"
          aria-pressed={globalForm === 'PRO'}
          onClick={() => handleGlobalFormChange('PRO')}
          className={`min-h-[48px] rounded-sm font-display text-title transition-all flex items-center justify-center gap-2 ${
            globalForm === 'PRO'
              ? 'btn-patina shadow-bevel'
              : 'bg-ink-950/70 text-tx-lo hover:text-tx-hi border border-ink-700/60'
          }`}
        >
          <span>✨ 지지 폼</span>
        </button>

        <button
          type="button"
          aria-pressed={globalForm === 'ANTI'}
          onClick={() => handleGlobalFormChange('ANTI')}
          className={`min-h-[48px] rounded-sm font-display text-title transition-all flex items-center justify-center gap-2 ${
            globalForm === 'ANTI'
              ? 'btn-red shadow-bevel'
              : 'bg-ink-950/70 text-tx-lo hover:text-tx-hi border border-ink-700/60'
          }`}
        >
          <span>🌶️ 풍자 폼</span>
        </button>
      </div>

      {/* Filter & Search Box */}
      <section className="ui-frame p-3.5 sm:p-4 space-y-3">
        {/* Search + Sort Row */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="이름, 칭호, 궁극기 검색..."
              aria-label="캐릭터 검색"
              className="w-full h-11 pl-3.5 pr-10 rounded-sm ui-slot text-body text-tx-hi placeholder:text-tx-dim focus:outline-none focus:ring-1 focus:ring-gold-400"
            />
            {search && (
              <button
                type="button"
                aria-label="검색어 지우기"
                onClick={() => setSearch('')}
                className="absolute right-0 top-0 w-11 h-11 grid place-items-center text-tx-lo hover:text-tx-hi"
              >
                <CloseIcon size={15} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="wiki-sort" className="text-cap text-tx-lo shrink-0">
              정렬
            </label>
            <select
              id="wiki-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="h-11 px-3 rounded-sm ui-slot text-body font-bold text-gold-200 focus:outline-none focus:ring-1 focus:ring-gold-400"
            >
              <option value="rarity" className="bg-ink-900">
                등급순
              </option>
              <option value="name" className="bg-ink-900">
                이름순
              </option>
              <option value="atk" className="bg-ink-900">
                공격력순
              </option>
            </select>
          </div>
        </div>

        {/* Rarity Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-badge text-tx-lo w-9 shrink-0">등급</span>
          {RARITY_DESC.map((r) => {
            const active = selectedRarities.includes(r);
            return (
              <button
                key={r}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(selectedRarities, r, setSelectedRarities)}
                className={`min-h-[34px] px-2.5 rounded-xs text-cap font-bold border transition-colors ${
                  active
                    ? 'bg-gold-900/90 text-gold-100 border-gold-400'
                    : 'bg-ink-950/80 text-tx-md border-ink-700 hover:border-gold-700'
                }`}
              >
                {RARITY_SHORT_LABEL[r]}
              </button>
            );
          })}
        </div>

        {/* Faction Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-badge text-tx-lo w-9 shrink-0">진영</span>
          {FACTION_CHIPS.map((f) => {
            const active = selectedFactions.includes(f.id);
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(selectedFactions, f.id, setSelectedFactions)}
                className={`min-h-[34px] px-2.5 rounded-xs text-cap font-bold border inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-patina-900/90 text-patina-200 border-patina-400'
                    : 'bg-ink-950/80 text-tx-md border-ink-700 hover:border-patina-700'
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${f.dotClass}`} />
                <span>{f.label}</span>
              </button>
            );
          })}
        </div>

        {/* Role Chips */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-badge text-tx-lo w-9 shrink-0">역할</span>
          {ROLE_CHIPS.map((role) => {
            const active = selectedRoles.includes(role.id);
            return (
              <button
                key={role.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleItem(selectedRoles, role.id, setSelectedRoles)}
                className={`min-h-[34px] px-2.5 rounded-xs text-cap font-bold border inline-flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-gold-900/90 text-gold-100 border-gold-400'
                    : 'bg-ink-950/80 text-tx-md border-ink-700 hover:border-gold-700'
                }`}
              >
                <RoleIcon role={role.id} size={13} />
                <span>{role.label}</span>
              </button>
            );
          })}
        </div>

        {/* Count & Reset Bar */}
        <div className="pt-2 border-t border-ink-800 flex items-center justify-between gap-2 text-cap">
          <span className="text-tx-md">
            검색 결과{' '}
            <strong className="num text-gold-200">
              {filteredHeroes.length} / {CHARACTERS.length}명
            </strong>
          </span>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[34px] px-2.5 rounded-xs text-cap font-bold text-dan-300 hover:text-dan-400 border border-dan-700/60 bg-ink-950/80"
            >
              필터 초기화
            </button>
          )}
        </div>
      </section>

      {/* 22-Hero Grid (Mobile 3 / Tablet 4 / Desktop 6) */}
      {filteredHeroes.length === 0 ? (
        <div className="ui-frame p-10 text-center space-y-3">
          <p className="text-title text-tx-md">조건에 일치하는 정치인이 없습니다.</p>
          <button type="button" onClick={resetFilters} className="btn btn-ink btn-sm">
            필터 초기화
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 sm:gap-3">
          {filteredHeroes.map((hero) => {
            const isOverridden = Boolean(cardFlips[hero.id]);
            const effectiveVariant: HeroVariant = isOverridden
              ? globalForm === 'PRO'
                ? 'ANTI'
                : 'PRO'
              : globalForm;
            const formParam = effectiveVariant === 'PRO' ? 'pro' : 'anti';
            const flippedToAnti = effectiveVariant === 'ANTI';

            return (
              <a
                key={hero.id}
                href={hrefFor(`/wiki/${hero.id}?form=${formParam}`)}
                className="group relative ui-frame p-1.5 sm:p-2 flex flex-col hover:border-gold-400 transition-colors"
              >
                {/* 3D Flip Portrait Box */}
                <div className="wiki-flip-scene relative aspect-square w-full">
                  <div
                    data-flipped={flippedToAnti ? 'true' : 'false'}
                    className="wiki-flip-inner w-full h-full"
                  >
                    {/* Front: PRO */}
                    <div className="wiki-flip-face w-full h-full">
                      <HeroPortrait
                        heroId={hero.id}
                        variant="PRO"
                        showRarityFrame
                        loading="lazy"
                        className="w-full h-full pt-5 pb-2 px-1.5"
                      />
                    </div>
                    {/* Back: ANTI */}
                    <div className="wiki-flip-face wiki-flip-face--back w-full h-full">
                      <HeroPortrait
                        heroId={hero.id}
                        variant="ANTI"
                        showRarityFrame
                        loading="lazy"
                        className="w-full h-full pt-5 pb-2 px-1.5"
                      />
                    </div>
                  </div>

                  {/* Per-Card Flip Button (top-right) */}
                  <button
                    type="button"
                    onClick={(e) => toggleCardFlip(e, hero.id)}
                    aria-label={`${hero.name} 지지/풍자 폼 뒤집기`}
                    title="이 카드만 폼 전환"
                    className={`absolute top-1 right-1 z-10 w-7 h-7 rounded-full grid place-items-center border shadow-md transition-transform active:scale-90 ${
                      hero.dualForm
                        ? 'bg-ink-950/90 border-gold-400/90 text-gold-200 hover:bg-gold-900'
                        : 'bg-ink-950/75 border-ink-600/80 text-tx-lo hover:text-tx-hi'
                    }`}
                  >
                    <AutoIcon size={13} />
                  </button>

                  {/* Rarity Pill (top-left) */}
                  <span
                    className="absolute top-1 left-1 z-10 px-1.5 py-0.5 rounded-xs bg-ink-950/85 text-badge leading-none border border-black/60"
                    style={{ color: RARITY_META[hero.rarity].cssHex }}
                  >
                    {RARITY_SHORT_LABEL[hero.rarity]}
                  </span>
                </div>

                {/* Official Name & Form Title */}
                <div className="mt-1.5 px-0.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h2 className="text-body sm:text-label text-tx-hi font-bold truncate group-hover:text-gold-200 transition-colors">
                      {hero.name}
                    </h2>
                    <p className="text-badge font-medium text-tx-lo truncate mt-0.5">
                      {getOfficialFormTitle(hero, effectiveVariant)}
                    </p>
                  </div>

                  {/* Faction Dot + Role Icon */}
                  <div className="mt-1.5 pt-1 border-t border-ink-800/90 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      <span
                        className={`w-2 h-2 rounded-full ${FACTION_DOT[hero.faction]}`}
                        title={hero.faction}
                      />
                      {hero.subFaction && (
                        <span
                          className={`w-2 h-2 rounded-full ${FACTION_DOT[hero.subFaction]} opacity-80`}
                          title={hero.subFaction}
                        />
                      )}
                      {hero.dualForm && (
                        <span className="text-badge text-gold-300/90 ml-0.5">
                          {effectiveVariant === 'PRO' ? '✨' : '🌶️'}
                        </span>
                      )}
                    </div>
                    <RoleIcon
                      role={resolveHeroCombatForm(hero, effectiveVariant).role}
                      size={13}
                    />
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
};
