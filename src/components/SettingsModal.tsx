import React, { useEffect, useState } from 'react';
import { CASH_PACKAGE_MAP } from '../data/cashPackages';
import {
  CHARACTERS,
  CHARACTER_MAP,
  getDialoguePack,
  resetCustomDialoguePack,
  setCustomDialoguePack,
} from '../data/characters';
import { TITLE_CATALOG } from '../data/missions';
import { LATEST_PATCH } from '../data/patchNotes';
import { haptic } from '../hooks/useHoldRepeat';
import { go, resolvePublicAsset } from '../router';
import {
  SkinFilterStyle,
  SkinProcessOptions,
  skinService,
  stylizePhotoToGameHead,
} from '../services/skinService';
import {
  getMultiplayerBackendLabel,
  getSavedCloudId,
  isSupabaseConnected,
  loadFromCloudServer,
  saveToCloudServer,
} from '../services/storageAdapter';
import { useGame } from '../state/gameStore';
import { getUnlockedTitles } from '../systems/missions';
import {
  BottomSheet,
  Button,
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CrownIcon,
  DownloadIcon,
  FlameIcon,
  LockIcon,
  ScrollIcon,
  ShareIcon,
  ShieldIcon,
  SoundIcon,
  SparkleIcon,
} from '../ui';
import { getHeroAssetPath, getHeroDisplayName } from '../utils/sdRenderer';
import { HeroAvatar } from './HeroAvatar';

export type SettingsTabId = 'MENU' | 'PROFILE' | 'STUDIO' | 'DIALOGUES';

export interface SettingsModalProps {
  open?: boolean;
  initialTab?: SettingsTabId;
  onClose: () => void;
  onOpenPatchNotes?: () => void;
  onOpenShop?: () => void;
}

const STYLE_PRESETS: Array<{ id: SkinFilterStyle; label: string; desc: string }> = [
  { id: 'PIXEL_DOT', label: '16비트 도트', desc: '레트로 RPG 픽셀 아트 변환' },
  { id: 'CEL_SHADE', label: '카툰 셀셰이드', desc: '잉크 외곽선과 선명한 채색' },
  { id: 'BOBBLE_3D', label: '3D 피규어', desc: '입체 광택 대두 피규어' },
  { id: 'CLEAN_HD', label: '원본 HD', desc: '고화질 캐리커처 합성' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open = true,
  initialTab = 'MENU',
  onClose,
  onOpenPatchNotes,
  onOpenShop,
}) => {
  const {
    state,
    updateNickname,
    equipTitle,
    toggleGlobalSatireMode,
    toggleSfx,
    toggleBgm,
    cycleVoiceMode,
    toggleScreenShake,
    toggleEcoMode,
    exportSaveCode,
    importSaveCode,
    saveNow,
    resetSaveData,
    showToast,
    bumpSkinVersion,
  } = useGame();

  const [tab, setTab] = useState<SettingsTabId>(initialTab);
  const [nickInput, setNickInput] = useState(state.nickname);
  const [pendingSatireTarget, setPendingSatireTarget] = useState<'PRO' | 'ANTI' | null>(null);

  // Save code export / import & 24/7 Cloud Save
  const [exportedCode, setExportedCode] = useState<string | null>(null);
  const [importInput, setImportInput] = useState('');
  const [confirmImport, setConfirmImport] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [cloudIdInput, setCloudIdInput] = useState(() => getSavedCloudId());
  const [cloudBusy, setCloudBusy] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<string | null>(null);

  // Dialogue JSON pack
  const [dialogueJson, setDialogueJson] = useState(() =>
    JSON.stringify(getDialoguePack(), null, 2)
  );

  // Photo -> Pixel / 3D Studio
  const [editingHeroId, setEditingHeroId] = useState<string | null>(null);
  const [rawUploadUrl, setRawUploadUrl] = useState<string | null>(null);
  const [previewHeadUrl, setPreviewHeadUrl] = useState<string | null>(null);
  const [customNameInput, setCustomNameInput] = useState('');
  const [opts, setOpts] = useState<SkinProcessOptions>({
    style: 'PIXEL_DOT',
    zoom: 1.2,
    offsetX: 0,
    offsetY: 0,
    pixelSize: 28,
  });

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setNickInput(state.nickname);
      setPendingSatireTarget(null);
      setConfirmImport(false);
      setConfirmReset(false);
      setImportError(null);
    }
  }, [open, initialTab, state.nickname]);

  useEffect(() => {
    if (!rawUploadUrl) return;
    let cancelled = false;
    stylizePhotoToGameHead(rawUploadUrl, opts).then((res) => {
      if (!cancelled) setPreviewHeadUrl(res);
    });
    return () => {
      cancelled = true;
    };
  }, [rawUploadUrl, opts]);

  const customVariantCount = Object.keys(state.heroVariants || {}).length;
  const unlockedTitles = getUnlockedTitles(state);
  const unlockedTitleSet = new Set(unlockedTitles.map((t) => t.title));

  const handleRequestGlobalSatire = (targetMode: 'PRO' | 'ANTI') => {
    if (state.satireMode === targetMode && customVariantCount === 0) return;
    haptic.tap();
    if (customVariantCount > 0) {
      setPendingSatireTarget(targetMode);
      return;
    }
    if (state.satireMode !== targetMode) {
      toggleGlobalSatireMode(targetMode);
    }
  };

  const handleConfirmSatireSwitch = () => {
    const target = pendingSatireTarget;
    setPendingSatireTarget(null);
    if (target) {
      toggleGlobalSatireMode(target);
    }
  };

  const handleCloudUpload = async () => {
    if (cloudBusy) return;
    setCloudBusy(true);
    setCloudStatusMsg(null);
    const code = exportSaveCode();
    const res = await saveToCloudServer(cloudIdInput, code, state.nickname, state.maxStage);
    setCloudBusy(false);
    if (res.ok) {
      haptic.celebrate();
      setCloudStatusMsg(`✅ 클라우드 저장 완료 (${cloudIdInput.trim()})`);
      showToast('24/7 클라우드 서버에 세이브가 백업되었습니다!');
    } else {
      haptic.error();
      setCloudStatusMsg(`❌ ${res.error || '저장 실패'}`);
    }
  };

  const handleCloudDownload = async () => {
    if (cloudBusy) return;
    setCloudBusy(true);
    setCloudStatusMsg(null);
    const res = await loadFromCloudServer(cloudIdInput);
    setCloudBusy(false);
    if (!res.ok || !res.saveCode) {
      haptic.error();
      setCloudStatusMsg(`❌ ${res.error || '불러오기 실패'}`);
      return;
    }
    const imported = importSaveCode(res.saveCode);
    if (imported.ok) {
      haptic.celebrate();
      showToast(`☁️ 클라우드 세이브 복원 완료! (${res.nickname || cloudIdInput.trim()})`);
      onClose();
    } else {
      haptic.error();
      setCloudStatusMsg(`❌ ${imported.error || '세이브 코드 검증 실패'}`);
    }
  };

  const handleExportSave = async () => {
    const code = exportSaveCode();
    setExportedCode(code);
    try {
      await navigator.clipboard.writeText(code);
      haptic.celebrate();
      showToast('세이브 코드가 클립보드에 복사되었습니다.');
    } catch {
      showToast('아래 세이브 코드를 길게 눌러 복사하세요.');
    }
  };

  const handleConfirmImport = () => {
    setImportError(null);
    const res = importSaveCode(importInput);
    if (res.ok) {
      haptic.celebrate();
      setImportInput('');
      setConfirmImport(false);
      onClose();
    } else {
      haptic.error();
      setImportError(res.error || '세이브 코드를 해석할 수 없습니다.');
      setConfirmImport(false);
    }
  };

  const handleExitToPortal = () => {
    haptic.tap();
    saveNow();
    onClose();
    go('/');
  };

  const openHeroStudio = (heroId: string) => {
    const def = CHARACTER_MAP[heroId];
    setEditingHeroId(heroId);
    setRawUploadUrl(null);
    setPreviewHeadUrl(skinService.getSkinUrl(heroId));
    setCustomNameInput(def ? getHeroDisplayName(def) : '');
  };

  const handleSelectPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRawUploadUrl(String(reader.result));
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveStudio = async () => {
    if (!editingHeroId) return;
    const def = CHARACTER_MAP[editingHeroId];
    if (previewHeadUrl) {
      await skinService.setStylizedSkin(editingHeroId, previewHeadUrl);
    }
    if (def && customNameInput.trim() && customNameInput.trim() !== def.name) {
      skinService.setCustomName(editingHeroId, customNameInput.trim());
    }
    bumpSkinVersion();
    haptic.celebrate();
    showToast(`${customNameInput || def?.name} 커스텀 스킨이 전장에 반영되었습니다.`);
    setEditingHeroId(null);
  };

  const handleRemoveSkin = (heroId: string) => {
    skinService.removeUploadedSkin(heroId);
    bumpSkinVersion();
    showToast('기본 일러스트로 복원되었습니다.');
  };

  const handleApplyDialogues = () => {
    const res = setCustomDialoguePack(dialogueJson);
    if (res.ok) {
      haptic.celebrate();
      showToast(`커스텀 대사팩 적용 완료 (${res.count}명 반영)`);
    } else {
      haptic.error();
      showToast(`JSON 오류: ${res.error}`);
    }
  };

  const handleResetDialogues = () => {
    resetCustomDialoguePack();
    setDialogueJson(JSON.stringify(getDialoguePack(), null, 2));
    showToast('기본 풍자 대사팩으로 복원되었습니다.');
  };

  const editingDef = editingHeroId ? CHARACTER_MAP[editingHeroId] : null;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      id="settings-sheet"
      title="메뉴 · 설정"
      height="tall"
      noPadding
    >
      {/* Top Segmented Tabs */}
      <div className="seg shrink-0" role="tablist" aria-label="설정 분류">
        {(
          [
            { id: 'MENU', label: '메뉴' },
            { id: 'PROFILE', label: '프로필' },
            { id: 'STUDIO', label: '스튜디오' },
            { id: 'DIALOGUES', label: '대사팩' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              haptic.tap();
              setTab(t.id);
              if (t.id !== 'STUDIO') setEditingHeroId(null);
            }}
            className="min-h-tap"
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-3.5 space-y-3">
        {/* ==================== TAB 1: MENU ==================== */}
        {tab === 'MENU' && (
          <>
            {/* Global Satire / Pro Mode Toggle with Custom Variant Guard (U3/Q6) */}
            <div className="ui-frame p-3">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="text-label text-tx-hi">전체 일러스트 모드</div>
                  <div className="text-cap text-tx-lo">
                    전원 지지 미화 버전 또는 풍자 캐리커처로 일괄 전환
                  </div>
                </div>
                {customVariantCount > 0 && (
                  <span className="text-badge px-1.5 py-0.5 rounded-xs bg-gold-900 border border-gold-600 text-gold-200 shrink-0">
                    개별 {customVariantCount}명
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleRequestGlobalSatire('PRO')}
                  aria-pressed={state.satireMode === 'PRO'}
                  className={`min-h-tap px-3 rounded-sm border font-extrabold text-body flex items-center justify-center gap-1.5 transition-colors ${
                    state.satireMode === 'PRO'
                      ? 'bg-patina-900 border-patina-400 text-patina-200 shadow-frame'
                      : 'bg-ink-950 border-ink-700 text-tx-lo'
                  }`}
                >
                  <SparkleIcon size={15} />
                  <span>지지 모드</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestGlobalSatire('ANTI')}
                  aria-pressed={state.satireMode === 'ANTI'}
                  className={`min-h-tap px-3 rounded-sm border font-extrabold text-body flex items-center justify-center gap-1.5 transition-colors ${
                    state.satireMode === 'ANTI'
                      ? 'bg-dan-700/80 border-dan-400 text-paper-100 shadow-frame'
                      : 'bg-ink-950 border-ink-700 text-tx-lo'
                  }`}
                >
                  <FlameIcon size={15} />
                  <span>풍자 모드</span>
                </button>
              </div>

              {pendingSatireTarget && (
                <div className="ui-slot mt-2.5 p-2.5 border border-dan-400/70 space-y-2">
                  <p className="text-cap text-dan-300 font-bold leading-snug">
                    영웅별 개별 폼 설정({customVariantCount}명)이 초기화되고 전원이{' '}
                    {pendingSatireTarget === 'PRO' ? '지지 모드' : '풍자 모드'}로 전환됩니다. 진행할까요?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      size="sm"
                      variant="ink"
                      onClick={() => setPendingSatireTarget(null)}
                    >
                      취소
                    </Button>
                    <Button
                      size="sm"
                      variant="red"
                      onClick={handleConfirmSatireSwitch}
                    >
                      초기화 후 전환
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Audio & Free VIP Toggles */}
            <div className="ui-frame divide-y divide-gold-700/35">
              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SoundIcon size={18} muted={state.bgmEnabled === false} className="text-patina-300" />
                  <div>
                    <div className="text-label text-tx-hi">배경음악 (BGM)</div>
                    <div className="text-cap text-tx-lo">챕터 필드 · 야간 · 보스전 테마곡</div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={state.bgmEnabled !== false ? 'patina' : 'ink'}
                  onClick={toggleBgm}
                  hapticTap
                  className="min-w-[74px]"
                >
                  {state.bgmEnabled !== false ? '켜짐' : '꺼짐'}
                </Button>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SoundIcon size={18} muted={!state.sfxEnabled} className="text-gold-200" />
                  <div>
                    <div className="text-label text-tx-hi">전투 효과음</div>
                    <div className="text-cap text-tx-lo">타격음·궁극기·소환 사운드</div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={state.sfxEnabled ? 'patina' : 'ink'}
                  onClick={toggleSfx}
                  hapticTap
                  className="min-w-[74px]"
                >
                  {state.sfxEnabled ? '켜짐' : '꺼짐'}
                </Button>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <SoundIcon
                    size={18}
                    muted={state.voiceMode === 'OFF' || !state.sfxEnabled}
                    className="text-amber-300 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="text-label text-tx-hi">정치인 육성 · 보이스 빈도</div>
                    <div className="text-cap text-tx-lo">
                      {(state.voiceMode || 'HIGHLIGHT') === 'HIGHLIGHT'
                        ? '보스·수동스킬 + 35초 쿨타임 실제 육성 하이라이트 (피로도 방지)'
                        : state.voiceMode === 'IMPORTANT'
                          ? '자동전투 보이스 생략 · 보스 등장/수동스킬/소환만 재생'
                          : '음성 대사 완전 끄기 (타격·스킬 효과음만 유지)'}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={
                    (state.voiceMode || 'HIGHLIGHT') === 'HIGHLIGHT'
                      ? 'gold'
                      : state.voiceMode === 'IMPORTANT'
                        ? 'patina'
                        : 'ink'
                  }
                  onClick={cycleVoiceMode}
                  hapticTap
                  className="min-w-[84px] shrink-0"
                >
                  {(state.voiceMode || 'HIGHLIGHT') === 'HIGHLIGHT'
                    ? '하이라이트'
                    : state.voiceMode === 'IMPORTANT'
                      ? '핵심만'
                      : '음성 OFF'}
                </Button>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldIcon size={18} className="text-patina-300" />
                  <div>
                    <div className="text-label text-tx-hi">화면 흔들림 방지</div>
                    <div className="text-cap text-tx-lo">
                      {state.screenShakeEnabled === false
                        ? '카메라 진동 · 섬광 비활성화됨 (눈 편한 모드)'
                        : '전투 카메라 진동 · 섬광 · 소환문 흔들림 끄기'}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={state.screenShakeEnabled === false ? 'patina' : 'ink'}
                  aria-pressed={state.screenShakeEnabled === false}
                  aria-label="화면 흔들림 방지 토글"
                  onClick={toggleScreenShake}
                  hapticTap
                  className="min-w-[74px]"
                >
                  {state.screenShakeEnabled === false ? '방지 ON' : '방지 OFF'}
                </Button>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SparkleIcon size={18} className="text-patina-300" />
                  <div>
                    <div className="text-label text-tx-hi">절전 · 발열 방지 모드</div>
                    <div className="text-cap text-tx-lo">
                      {state.ecoMode
                        ? '30FPS · 저해상도 · 경량 이펙트 가동중 (배터리/발열 최소화)'
                        : '모바일 발열·렉 감소 (30FPS · 이펙트 경량화 · 배경 루프 정지)'}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant={state.ecoMode ? 'patina' : 'ink'}
                  aria-pressed={Boolean(state.ecoMode)}
                  aria-label="절전 발열 방지 모드 토글"
                  onClick={toggleEcoMode}
                  hapticTap
                  className="min-w-[74px]"
                >
                  {state.ecoMode ? '절전 ON' : '절전 OFF'}
                </Button>
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CrownIcon size={18} />
                  <div>
                    <div className="text-label text-tx-hi">광고제거 · 3배속 패스</div>
                    <div className="text-cap text-tx-lo">
                      {state.vipPassActive
                        ? '3배속 · 자동 FEVER · 보상 +50% 영구 적용중'
                        : `일일 후원금(₩${(CASH_PACKAGE_MAP.pkg_ad_remove_vip?.priceWon ?? 19_000).toLocaleString()})으로 패키지 상점에서 해금`}
                    </div>
                  </div>
                </div>
                {state.vipPassActive ? (
                  <Button size="sm" variant="patina" disabled className="min-w-[74px]">
                    적용중
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="gold"
                    onClick={() => {
                      haptic.tap();
                      onClose();
                      onOpenShop?.();
                    }}
                    hapticTap
                    className="min-w-[74px]"
                  >
                    상점 이동
                  </Button>
                )}
              </div>
            </div>

            {/* Portal / Wiki & Patch Notes Navigation (§3.1) */}
            <div className="ui-frame ui-frame--patina p-3 space-y-2">
              <Button
                variant="patina"
                fullWidth
                hapticTap
                onClick={handleExitToPortal}
                leftIcon={<ShareIcon size={16} />}
                rightIcon={<ChevronRightIcon size={16} />}
              >
                포털 / 위키로 나가기
              </Button>
              <p className="text-cap text-tx-lo text-center">
                현재 진행 상황을 즉시 저장하고 APK 다운로드 · {CHARACTERS.length}인 캐릭터 위키로 이동합니다.
              </p>
              {onOpenPatchNotes && (
                <Button
                  variant="ink"
                  size="sm"
                  fullWidth
                  hapticTap
                  onClick={onOpenPatchNotes}
                  leftIcon={<ScrollIcon size={15} />}
                >
                  v{LATEST_PATCH?.version || '1.1.0'} 새 소식 보기
                </Button>
              )}
            </div>

            {/* Ranking Adapter Status */}
            <div className="ui-slot p-3 border border-ink-700 text-cap text-tx-lo space-y-1">
              <div className="text-body font-bold text-tx-md">멀티 랭킹 · 서버 연결 상태</div>
              <div>
                현재 모드:{' '}
                <strong
                  className={isSupabaseConnected() ? 'text-patina-300' : 'text-gold-200'}
                >
                  {getMultiplayerBackendLabel()}
                </strong>
              </div>
            </div>
          </>
        )}

        {/* ==================== TAB 2: PROFILE & SAVE ==================== */}
        {tab === 'PROFILE' && (
          <>
            {/* Nickname */}
            <div className="ui-frame p-3">
              <label
                htmlFor="settings-nickname"
                className="block text-label text-tx-hi mb-1.5"
              >
                국회 닉네임
              </label>
              <div className="flex gap-2">
                <input
                  id="settings-nickname"
                  type="text"
                  value={nickInput}
                  onChange={(e) => setNickInput(e.target.value)}
                  maxLength={14}
                  className="ui-slot select-text flex-1 min-h-tap px-3 text-body font-bold text-tx-hi border border-ink-600 focus:border-gold-400 focus:outline-none"
                />
                <Button
                  variant="gold"
                  hapticTap
                  onClick={() => updateNickname(nickInput)}
                >
                  저장
                </Button>
              </div>
            </div>

            {/* Title Selector (§2.6.4) */}
            <div className="ui-frame p-3">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5">
                  <CrownIcon size={16} />
                  <span className="text-label text-tx-hi">칭호 장착</span>
                </div>
                <span className="text-badge text-patina-300 num">
                  {unlockedTitles.length}/{TITLE_CATALOG.length} 해금
                </span>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    haptic.tap();
                    equipTitle(null);
                  }}
                  className={`w-full min-h-tap px-3 py-2 rounded-sm border flex items-center justify-between text-left transition-colors ${
                    state.equippedTitle === null
                      ? 'bg-patina-900/80 border-patina-400 text-patina-200'
                      : 'bg-ink-950 border-ink-700 text-tx-md'
                  }`}
                >
                  <span className="text-body font-bold">칭호 표시 안 함</span>
                  {state.equippedTitle === null && <CheckIcon size={15} />}
                </button>

                {TITLE_CATALOG.map((t) => {
                  const unlocked = unlockedTitleSet.has(t.title);
                  const equipped = state.equippedTitle === t.title;
                  return (
                    <button
                      key={t.title}
                      type="button"
                      disabled={!unlocked}
                      onClick={() => {
                        if (!unlocked) return;
                        haptic.tap();
                        equipTitle(t.title);
                      }}
                      className={`w-full min-h-tap px-3 py-2 rounded-sm border flex items-center justify-between gap-2 text-left transition-colors ${
                        equipped
                          ? 'bg-gold-900/75 border-gold-400 text-gold-200'
                          : unlocked
                            ? 'bg-ink-950 border-gold-700/50 text-tx-hi'
                            : 'bg-ink-950/60 border-ink-800 text-tx-dim cursor-not-allowed'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-body font-bold truncate">{t.title}</div>
                        <div className="text-badge text-tx-lo">{t.sourceLabel}</div>
                      </div>
                      {equipped ? (
                        <span className="inline-flex items-center gap-1 text-badge text-gold-200 shrink-0">
                          <CheckIcon size={14} /> 장착중
                        </span>
                      ) : unlocked ? (
                        <span className="text-badge text-patina-300 shrink-0">선택</span>
                      ) : (
                        <LockIcon size={14} className="shrink-0 opacity-70" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 24/7 Cloud Save Sync */}
            <div className="ui-frame ui-frame--patina p-3 space-y-2.5">
              <div>
                <div className="text-label text-patina-200">☁️ 24/7 클라우드 세이브 (웹 ↔ APK 원터치 연동)</div>
                <div className="text-cap text-tx-lo">
                  나만의 클라우드 ID(예: 기범777)만 입력하면 PC가 꺼져 있어도 웹·APK 어디서든 진행도를 바로 이어받습니다.
                </div>
              </div>
              <input
                type="text"
                value={cloudIdInput}
                onChange={(e) => {
                  setCloudIdInput(e.target.value);
                  setCloudStatusMsg(null);
                }}
                placeholder="나만의 클라우드 ID 입력 (예: 기범777)"
                maxLength={24}
                className="ui-slot select-text w-full min-h-tap px-3 text-body font-bold text-tx-hi border border-patina-700/70 focus:border-patina-400 focus:outline-none"
              />
              {cloudStatusMsg && (
                <p className="text-cap font-bold text-patina-200">{cloudStatusMsg}</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="patina"
                  size="sm"
                  disabled={cloudBusy || cloudIdInput.trim().length < 2}
                  onClick={handleCloudUpload}
                >
                  {cloudBusy ? '통신 중...' : '클라우드 백업'}
                </Button>
                <Button
                  variant="gold"
                  size="sm"
                  disabled={cloudBusy || cloudIdInput.trim().length < 2}
                  onClick={handleCloudDownload}
                >
                  {cloudBusy ? '통신 중...' : '클라우드 불러오기'}
                </Button>
              </div>
            </div>

            {/* Save Code Export / Import (§2.9) */}
            <div className="ui-frame p-3 space-y-2.5">
              <div>
                <div className="text-label text-tx-hi">세이브 코드 (APK ↔ 웹 이전)</div>
                <div className="text-cap text-tx-lo">
                  체크섬 검증 코드로 기기·브라우저 간 진행도를 옮길 수 있습니다.
                </div>
              </div>

              <Button
                variant="patina"
                fullWidth
                hapticTap
                onClick={handleExportSave}
                leftIcon={<DownloadIcon size={15} />}
              >
                내 세이브 코드 내보내기 · 복사
              </Button>

              {exportedCode && (
                <textarea
                  readOnly
                  value={exportedCode}
                  onFocus={(e) => e.currentTarget.select()}
                  rows={2}
                  className="ui-slot select-text w-full p-2 text-cap font-mono text-patina-200 border border-patina-700/70 resize-none"
                />
              )}

              <div className="pt-1 border-t border-gold-700/35 space-y-2">
                <textarea
                  value={importInput}
                  onChange={(e) => {
                    setImportInput(e.target.value);
                    setImportError(null);
                    setConfirmImport(false);
                  }}
                  placeholder="전달받은 세이브 코드를 여기에 붙여넣기..."
                  rows={2}
                  spellCheck={false}
                  className="ui-slot select-text w-full p-2 text-cap font-mono text-tx-hi border border-ink-600 focus:border-gold-400 focus:outline-none resize-none"
                />

                {importError && (
                  <p role="alert" className="text-cap font-bold text-dan-300">
                    {importError}
                  </p>
                )}

                {!confirmImport ? (
                  <Button
                    variant="ink"
                    fullWidth
                    disabled={!importInput.trim()}
                    onClick={() => {
                      haptic.tap();
                      setConfirmImport(true);
                    }}
                  >
                    세이브 코드 불러오기
                  </Button>
                ) : (
                  <div className="ui-slot p-2.5 border border-dan-400/70 space-y-2">
                    <p className="text-cap font-bold text-dan-300">
                      현재 저장된 진행 데이터가 덮어씌워집니다. 불러올까요?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        size="sm"
                        variant="ink"
                        onClick={() => setConfirmImport(false)}
                      >
                        취소
                      </Button>
                      <Button
                        size="sm"
                        variant="gold"
                        onClick={handleConfirmImport}
                      >
                        덮어쓰기 확인
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Save Reset */}
            <div className="ui-frame ui-frame--danger p-3">
              <div className="text-label text-dan-300 mb-2">세이브 데이터 초기화</div>
              {!confirmReset ? (
                <Button
                  variant="red"
                  fullWidth
                  hapticTap
                  onClick={() => setConfirmReset(true)}
                >
                  처음부터 다시 키우기
                </Button>
              ) : (
                <div className="space-y-2">
                  <p className="text-cap text-dan-300 font-bold">
                    모든 영웅·강화·재화가 영구 삭제됩니다. 되돌릴 수 없습니다.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="ink"
                      onClick={() => setConfirmReset(false)}
                    >
                      취소
                    </Button>
                    <Button
                      variant="red"
                      onClick={() => {
                        resetSaveData();
                        setConfirmReset(false);
                        onClose();
                      }}
                    >
                      초기화 확정
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* ==================== TAB 3: PHOTO-TO-PIXEL / 3D STUDIO ==================== */}
        {tab === 'STUDIO' && editingDef ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-label text-gold-200 truncate">
                {editingDef.name} 도트·3D 변환 스튜디오
              </div>
              <button
                type="button"
                onClick={() => setEditingHeroId(null)}
                className="min-h-tap px-2 inline-flex items-center gap-0.5 text-body font-bold text-tx-md"
              >
                <ChevronLeftIcon size={15} />
                <span>목록</span>
              </button>
            </div>

            {/* Live Preview */}
            <div className="ui-frame p-3 flex items-center gap-3.5">
              <div className="relative w-24 h-24 rounded-sm bg-ink-950 border border-gold-700/60 flex items-center justify-center overflow-hidden shrink-0 animate-float">
                <img
                  src={resolvePublicAsset(getHeroAssetPath(editingDef.id))}
                  alt={editingDef.name}
                  className="w-24 h-24 object-contain"
                />
                {previewHeadUrl && (
                  <img
                    src={previewHeadUrl}
                    alt="미리보기"
                    className="absolute rounded-full object-cover border-2 border-ink-950 shadow-md"
                    style={{ width: '50%', height: '50%', top: '8%', left: '25%' }}
                  />
                )}
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <label className="btn btn-gold w-full cursor-pointer text-body">
                  <span>인물 사진 선택</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelectPhoto}
                    className="hidden"
                  />
                </label>
                <div>
                  <label
                    htmlFor="studio-hero-name"
                    className="block text-badge text-tx-lo mb-0.5"
                  >
                    전장 표시 이름
                  </label>
                  <input
                    id="studio-hero-name"
                    type="text"
                    value={customNameInput}
                    onChange={(e) => setCustomNameInput(e.target.value)}
                    maxLength={12}
                    className="ui-slot select-text w-full min-h-[38px] px-2.5 text-body font-bold text-tx-hi border border-ink-600 focus:border-gold-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Style Presets */}
            <div>
              <div className="text-cap font-bold text-tx-md mb-1.5">변환 필터</div>
              <div className="grid grid-cols-2 gap-1.5">
                {STYLE_PRESETS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      haptic.tap();
                      setOpts((o) => ({ ...o, style: p.id }));
                    }}
                    className={`min-h-tap p-2 rounded-sm border text-left transition-colors ${
                      opts.style === p.id
                        ? 'bg-gold-900/70 border-gold-400 text-gold-100'
                        : 'bg-ink-950 border-ink-700 text-tx-md'
                    }`}
                  >
                    <div className="text-body font-extrabold">{p.label}</div>
                    <div className="text-badge text-tx-lo mt-0.5">{p.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders */}
            {rawUploadUrl && (
              <div className="ui-slot p-3 border border-ink-700 space-y-2.5 text-cap">
                <div className="flex items-center gap-2">
                  <span className="w-16 text-tx-md font-bold">얼굴 확대</span>
                  <input
                    type="range"
                    min={0.8}
                    max={2.4}
                    step={0.05}
                    value={opts.zoom}
                    onChange={(e) => setOpts((o) => ({ ...o, zoom: Number(e.target.value) }))}
                    className="flex-1 accent-gold-400"
                  />
                  <span className="w-10 text-right num text-gold-200">
                    {opts.zoom.toFixed(1)}x
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-16 text-tx-md font-bold">상하 위치</span>
                  <input
                    type="range"
                    min={-45}
                    max={45}
                    step={1}
                    value={opts.offsetY}
                    onChange={(e) =>
                      setOpts((o) => ({ ...o, offsetY: Number(e.target.value) }))
                    }
                    className="flex-1 accent-gold-400"
                  />
                  <span className="w-10 text-right num text-tx-hi">{opts.offsetY}</span>
                </div>
                {opts.style === 'PIXEL_DOT' && (
                  <div className="flex items-center gap-2">
                    <span className="w-16 text-tx-md font-bold">도트 해상도</span>
                    <input
                      type="range"
                      min={18}
                      max={44}
                      step={2}
                      value={opts.pixelSize}
                      onChange={(e) =>
                        setOpts((o) => ({ ...o, pixelSize: Number(e.target.value) }))
                      }
                      className="flex-1 accent-gold-400"
                    />
                    <span className="w-10 text-right num text-patina-300">
                      {opts.pixelSize}px
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Button variant="patina" fullWidth hapticTap onClick={handleSaveStudio}>
                전장에 적용
              </Button>
              <Button
                variant="ink"
                fullWidth
                hapticTap
                onClick={() => {
                  handleRemoveSkin(editingDef.id);
                  setEditingHeroId(null);
                }}
              >
                기본 복원
              </Button>
            </div>
          </div>
        ) : tab === 'STUDIO' ? (
          <div className="space-y-2">
            <div className="ui-slot p-2.5 border border-gold-700/50 text-cap text-tx-md leading-relaxed">
              사진을 올리면 <strong className="text-gold-200">16비트 도트 · 셀셰이드 · 3D 피규어</strong>로 변환해 캐릭터 얼굴과 이름을 즉시 교체합니다.
            </div>

            {CHARACTERS.map((hero) => {
              const hasCustom = Boolean(skinService.getSkinUrl(hero.id));
              const displayName = getHeroDisplayName(hero);
              return (
                <div
                  key={hero.id}
                  className="ui-frame p-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <HeroAvatar heroId={hero.id} className="w-11 h-11 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-body font-extrabold text-tx-hi truncate">
                        {displayName}
                        {displayName !== hero.name && (
                          <span className="text-badge text-gold-300 ml-1">
                            ({hero.name})
                          </span>
                        )}
                      </div>
                      <div className="text-badge text-tx-lo truncate">
                        {hasCustom ? '커스텀 스킨 적용됨' : hero.title}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      size="sm"
                      variant="gold"
                      hapticTap
                      onClick={() => openHeroStudio(hero.id)}
                      className="min-h-tap"
                    >
                      변환
                    </Button>
                    {hasCustom && (
                      <Button
                        size="sm"
                        variant="ink"
                        hapticTap
                        onClick={() => handleRemoveSkin(hero.id)}
                        className="min-h-tap"
                      >
                        복원
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : null}

        {/* ==================== TAB 4: DIALOGUE JSON PACK ==================== */}
        {tab === 'DIALOGUES' && (
          <div className="space-y-2.5">
            <div className="ui-slot p-2.5 border border-patina-700/60 text-cap text-tx-md leading-relaxed">
              캐릭터별 전투 말풍선·궁극기 컷인·소환 대사 JSON을 편집해 즉시 반영할 수 있습니다.
            </div>
            <textarea
              value={dialogueJson}
              onChange={(e) => setDialogueJson(e.target.value)}
              spellCheck={false}
              rows={11}
              className="ui-slot select-text w-full p-2.5 font-mono text-cap text-tx-hi border border-ink-600 focus:border-gold-400 focus:outline-none resize-none game-scroll"
            />
            <div className="grid grid-cols-2 gap-2">
              <Button variant="patina" fullWidth hapticTap onClick={handleApplyDialogues}>
                대사팩 적용
              </Button>
              <Button variant="ink" fullWidth hapticTap onClick={handleResetDialogues}>
                기본 복원
              </Button>
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  );
};
