import React, { useEffect, useState } from 'react';
import { CHARACTERS } from '../data/characters';
import { LATEST_PATCH } from '../data/patchNotes';
import { getPlayHref, resolvePublicAsset } from '../router';
import { Button } from '../ui/Button';
import { SectionHeader } from '../ui/SectionHeader';
import { TitlePlate } from '../ui/TitlePlate';
import {
  CheckIcon,
  ChevronRightIcon,
  DownloadIcon,
  ScrollIcon,
  ShareIcon,
  ShieldIcon,
  SwordIcon,
} from '../ui/icons/GameIcons';
import { usePwaInstall } from './usePwaInstall';

interface ApkLatestMeta {
  version: string;
  file: string;
  sizeBytes: number;
  sha256: string;
  builtAt: string;
}

type PwaTab = 'android' | 'ios' | 'pc';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

function formatBuiltAt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const ANDROID_STEPS = [
  {
    step: 1,
    title: 'APK 파일 내려받기',
    desc: '상단의 [APK 다운로드] 버튼을 눌러 설치 파일을 받습니다.',
  },
  {
    step: 2,
    title: '다운로드 알림 탭',
    desc: '브라우저 완료 알림 또는 [내 파일 › 다운로드]에서 내려받은 APK 파일을 실행합니다.',
  },
  {
    step: 3,
    title: '출처를 알 수 없는 앱 허용',
    desc: '안내 팝업이 뜨면 Chrome 또는 내 파일의 "이 출처 허용" 스위치를 켭니다.',
  },
  {
    step: 4,
    title: 'Play 프로텍트 안내 통과',
    desc: '경고창이 뜨면 [세부정보 → 무시하고 설치]를 누릅니다. 지인 배포용 자체 서명 앱이라 정상입니다.',
  },
];

const FAQ_ITEMS = [
  {
    q: '새 버전이 나오면 어떻게 업데이트하나요?',
    a: '기존 앱을 지우지 말고 새 APK를 그대로 덮어 설치하면 됩니다. 기존 저장 데이터와 영웅 진행도가 그대로 유지됩니다.',
  },
  {
    q: '앱을 지우거나 기기를 바꾸면 데이터는 어떻게 되나요?',
    a: '진행 데이터는 기기 로컬에 저장됩니다. 앱 삭제나 기기 변경 전에 게임 내 [≡ 메뉴 › 세이브 코드]에서 코드를 복사해 보관해 두세요.',
  },
  {
    q: '아이폰에서는 APK를 설치할 수 없나요?',
    a: 'iOS 정책상 APK 설치는 불가합니다. 대신 Safari에서 [공유 → 홈 화면에 추가]를 누르면 주소창 없는 전체화면 앱(PWA)으로 동일하게 플레이할 수 있습니다.',
  },
];

export const DownloadPage: React.FC = () => {
  const pwa = usePwaInstall();
  const [apkMeta, setApkMeta] = useState<ApkLatestMeta | null>(null);
  const [apkStatus, setApkStatus] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [pwaTab, setPwaTab] = useState<PwaTab>(() =>
    pwa.isIos ? 'ios' : pwa.isAndroid ? 'android' : 'pc'
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [installNotice, setInstallNotice] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const url = resolvePublicAsset('/downloads/latest.json');
    fetch(url, { cache: 'no-store' })
      .then((res) => {
        if (!res.ok) throw new Error('not found');
        return res.json() as Promise<ApkLatestMeta>;
      })
      .then((data) => {
        if (!alive) return;
        if (data && data.file) {
          setApkMeta(data);
          setApkStatus('ready');
        } else {
          setApkStatus('missing');
        }
      })
      .catch(() => {
        if (alive) setApkStatus('missing');
      });
    return () => {
      alive = false;
    };
  }, []);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Fallback textarea copy
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    }
  };

  const baseUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  const playInviteUrl = `${baseUrl}${getPlayHref(true)}`;
  const downloadPageUrl = `${baseUrl}#/download`;

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || !navigator.share) {
      copyText('invite', playInviteUrl);
      return;
    }
    try {
      await navigator.share({
        title: `정치인 키우기: 여의도 무한대전 v${LATEST_PATCH?.version || '1.5.0'}`,
        text: `${CHARACTERS.length}인 정치인 수집 · 10인 군중 난투 방치형 RPG! 링크로 바로 플레이하세요.`,
        url: playInviteUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const handlePwaPrompt = async () => {
    const res = await pwa.promptInstall();
    if (res === 'accepted') {
      setInstallNotice('홈 화면에 앱 설치가 완료되었습니다.');
    } else if (res === 'dismissed') {
      setInstallNotice('설치를 취소했습니다. 언제든 다시 설치할 수 있습니다.');
    }
  };

  return (
    <div className="max-w-[960px] mx-auto px-4 py-8 space-y-10">
      {/* Page Header */}
      <div className="text-center">
        <TitlePlate size="lg" ornate>
          다운로드 & 설치 안내
        </TitlePlate>
        <p className="mt-3 text-body sm:text-label text-tx-md">
          안드로이드 APK 설치 · 아이폰 Safari 홈 화면 추가 · PC 웹 바로 플레이
        </p>
      </div>

      {/* In-App Browser Warning Banner (KakaoTalk / Naver / Instagram) */}
      {pwa.isInAppBrowser && (
        <div
          role="alert"
          className="ui-frame ui-frame--danger p-4 flex items-start gap-3"
        >
          <ShieldIcon size={22} className="shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-label text-dan-300">
              {pwa.isKakaoInApp
                ? '카카오톡 인앱 브라우저에서 열렸습니다'
                : '인앱 브라우저에서는 앱 설치가 제한됩니다'}
            </p>
            <p className="text-body text-tx-hi leading-relaxed">
              APK 다운로드나 홈 화면 추가가 정상 동작하려면 우측 하단(또는 상단) <strong>⋮ / 공유</strong>{' '}
              메뉴에서 <strong>{pwa.isIos ? 'Safari로 열기' : '다른 브라우저(Chrome)로 열기'}</strong>를
              선택해 주세요.
            </p>
          </div>
        </div>
      )}

      {/* 1. APK DOWNLOAD CARD + FRIEND SHARE BOX */}
      <section className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {/* APK Main Card (3 cols) */}
        <div className="md:col-span-3 ui-frame ui-frame--ornate p-5 flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 shrink-0 rounded-md bg-ink-850 border-2 border-gold-500/80 p-2 grid place-items-center shadow-frame">
              <img
                src={resolvePublicAsset('/icon.svg')}
                alt="정치인 키우기 앱 아이콘"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-h2 sm:text-h1 text-gold-200">
                  정치인 키우기
                </h1>
                <span className="text-badge px-2 py-0.5 rounded-xs bg-patina-900 text-patina-200 border border-patina-500/60">
                  {apkMeta ? `v${apkMeta.version}` : `v${LATEST_PATCH?.version || '1.5.0'}`}
                </span>
              </div>
              <p className="mt-1 text-body text-tx-md">
                Android 네이티브 앱 (Capacitor · 오프라인 저장 · 뒤로가기 지원)
              </p>
            </div>
          </div>

          {/* APK Metadata Slot */}
          {apkStatus === 'loading' && (
            <div className="ui-slot px-3.5 py-3 text-body text-tx-lo">
              최신 APK 정보를 불러오는 중...
            </div>
          )}

          {apkStatus === 'missing' && (
            <div className="ui-slot px-3.5 py-3 text-body text-gold-300">
              APK 파일이 아직 준비 중입니다. 아래 웹 플레이 또는 PWA 설치를 먼저 이용해 주세요.
            </div>
          )}

          {apkStatus === 'ready' && apkMeta && (
            <div className="ui-slot p-3 space-y-2 text-cap">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-tx-lo block">파일 크기</span>
                  <span className="num text-label text-tx-hi">
                    {formatBytes(apkMeta.sizeBytes)}
                  </span>
                </div>
                <div>
                  <span className="text-tx-lo block">빌드 일시</span>
                  <span className="num text-label text-tx-hi">
                    {formatBuiltAt(apkMeta.builtAt)}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-ink-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-tx-lo block">SHA-256 검증 해시</span>
                  <code className="text-badge font-mono text-patina-300 block truncate">
                    {apkMeta.sha256}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => copyText('sha', apkMeta.sha256)}
                  className="btn btn-ink btn-sm shrink-0"
                >
                  {copiedKey === 'sha' ? (
                    <>
                      <CheckIcon size={14} /> 복사됨
                    </>
                  ) : (
                    '해시 복사'
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Download Action */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            {apkStatus === 'ready' && apkMeta ? (
              <a
                href={resolvePublicAsset(apkMeta.file)}
                download={`politician-idle-v${apkMeta.version}.apk`}
                className="btn btn-gold btn-lg flex-1"
              >
                <DownloadIcon size={18} />
                <span>APK 다운로드</span>
              </a>
            ) : (
              <Button variant="gold" size="lg" fullWidth disabled>
                APK 준비 중
              </Button>
            )}

            <a href={getPlayHref(true)} className="btn btn-patina btn-lg sm:min-w-[168px]">
              <SwordIcon size={18} />
              <span>웹 바로 플레이</span>
            </a>
          </div>
        </div>

        {/* Friend Invite & Mobile Transfer Panel (2 cols, zero external QR API!) */}
        <div className="md:col-span-2 ui-frame p-5 flex flex-col justify-between gap-4">
          <div>
            <SectionHeader
              title="친구 초대 · 기기 전송"
              subtitle="외부 전송 없이 링크로 바로 공유"
              icon={<ShareIcon size={17} />}
              className="mb-3"
            />
            <p className="text-body text-tx-md leading-relaxed">
              PC에서 보고 계신다면 아래 초대 링크를 카카오톡 나에게 보내기로 전송해 스마트폰에서
              열어보세요. 링크 하나로 초대 코드가 자동 입력됩니다.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="ui-slot px-3 py-2">
              <span className="text-badge text-tx-lo block mb-1">원터치 초대 플레이 링크</span>
              <code className="text-cap text-gold-200 break-all line-clamp-2">
                {playInviteUrl}
              </code>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <Button
                variant="gold"
                fullWidth
                leftIcon={copiedKey === 'invite' ? <CheckIcon size={16} /> : <ShareIcon size={16} />}
                onClick={() => copyText('invite', playInviteUrl)}
              >
                {copiedKey === 'invite' ? '초대 링크 복사 완료' : '초대 플레이 링크 복사'}
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="ink"
                  size="sm"
                  onClick={() => copyText('dl', downloadPageUrl)}
                >
                  {copiedKey === 'dl' ? '복사 완료' : '설치 페이지 복사'}
                </Button>
                <Button variant="patina" size="sm" onClick={handleNativeShare}>
                  공유 시트 열기
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ANDROID 4-STEP INSTALL GUIDE */}
      <section>
        <SectionHeader
          title="안드로이드 APK 설치 4단계"
          subtitle="스토어 외 직접 설치 시 1회 허용이 필요합니다"
          icon={<DownloadIcon size={18} />}
          className="mb-4"
        />

        <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {ANDROID_STEPS.map((item) => (
            <li key={item.step} className="ui-frame p-4 flex items-start gap-3.5">
              <span className="w-8 h-8 rounded-full shrink-0 bg-gold-900 border-2 border-gold-400 text-gold-200 font-display text-title grid place-items-center shadow-frame">
                {item.step}
              </span>
              <div className="min-w-0">
                <h3 className="text-label text-gold-100">{item.title}</h3>
                <p className="mt-1 text-body text-tx-md leading-relaxed">{item.desc}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* 3. PWA INSTALL GUIDE (ANDROID CHROME / IPHONE SAFARI / PC) */}
      <section>
        <SectionHeader
          title="홈 화면 앱(PWA) 설치 가이드"
          subtitle="아이폰은 APK 대신 Safari 홈 화면 추가로 전체화면 실행"
          icon={<ShieldIcon size={18} />}
          tone="patina"
          className="mb-4"
        />

        <div className="ui-frame ui-frame--patina overflow-hidden">
          <div role="tablist" aria-label="기기별 설치 방법" className="seg">
            <button
              type="button"
              role="tab"
              aria-selected={pwaTab === 'android'}
              onClick={() => setPwaTab('android')}
            >
              안드로이드 Chrome
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pwaTab === 'ios'}
              onClick={() => setPwaTab('ios')}
            >
              아이폰 Safari
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pwaTab === 'pc'}
              onClick={() => setPwaTab('pc')}
            >
              PC 브라우저
            </button>
          </div>

          <div className="p-5">
            {pwaTab === 'android' && (
              <div className="space-y-4">
                {pwa.canPrompt ? (
                  <div className="ui-slot p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <p className="text-label text-patina-200">원탭 앱 설치 지원 기기입니다</p>
                      <p className="text-body text-tx-md mt-0.5">
                        APK 파일 없이 Chrome에서 바로 홈 화면 앱으로 설치할 수 있습니다.
                      </p>
                    </div>
                    <Button variant="gold" onClick={handlePwaPrompt}>
                      앱으로 설치
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2 text-body text-tx-hi leading-relaxed">
                    <p>
                      1. Chrome 브라우저에서 이 사이트를 엽니다. (카카오톡 내 브라우저라면{' '}
                      <strong>⋮ → 다른 브라우저로 열기</strong>)
                    </p>
                    <p>
                      2. 브라우저 우측 상단 <strong>⋮ 메뉴 → 홈 화면에 추가</strong> (또는{' '}
                      <strong>앱 설치</strong>)를 누릅니다.
                    </p>
                    <p>3. 홈 화면 아이콘을 누르면 전체화면 게임 모드로 즉시 실행됩니다.</p>
                  </div>
                )}
                {installNotice && (
                  <p className="text-body font-bold text-patina-300">{installNotice}</p>
                )}
              </div>
            )}

            {pwaTab === 'ios' && (
              <div className="space-y-4">
                <p className="text-body text-paper-200 leading-relaxed">
                  아이폰(iOS)은 보안 정책상 APK 설치가 지원되지 않으며,{' '}
                  <strong className="text-gold-200">Safari 홈 화면 추가(PWA)</strong>가 유일한 앱
                  설치 경로입니다. 설치 후 아이콘으로 실행하면 상단 주소창 없이 게임으로 직행합니다.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="ui-slot p-3.5 text-center space-y-2">
                    <span className="inline-grid w-10 h-10 place-items-center rounded-sm bg-ink-850 border border-patina-500/60 text-patina-200 font-display text-h2">
                      □↑
                    </span>
                    <p className="text-label text-tx-hi">1. Safari 하단 공유 탭</p>
                    <p className="text-cap text-tx-lo">
                      반드시 기본 Safari 브라우저에서 열어 주세요
                    </p>
                  </div>

                  <div className="ui-slot p-3.5 text-center space-y-2">
                    <span className="inline-grid w-10 h-10 place-items-center rounded-sm bg-ink-850 border border-gold-500/60 text-gold-200 font-display text-h2">
                      ＋
                    </span>
                    <p className="text-label text-tx-hi">2. 홈 화면에 추가</p>
                    <p className="text-cap text-tx-lo">
                      공유 시트를 위로 올려 &ldquo;홈 화면에 추가&rdquo; 선택
                    </p>
                  </div>

                  <div className="ui-slot p-3.5 text-center space-y-2">
                    <span className="inline-grid w-10 h-10 place-items-center rounded-sm bg-ink-850 border border-patina-400/70 text-patina-200 font-display text-title">
                      추가
                    </span>
                    <p className="text-label text-tx-hi">3. 우측 상단 추가 완료</p>
                    <p className="text-cap text-tx-lo">
                      홈 화면 아이콘으로 전체화면 게임 바로 입장
                    </p>
                  </div>
                </div>

                <p className="text-cap text-dan-300">
                  ※ 카카오톡에서 열었다면 우측 하단 <strong>공유/⋮ → Safari로 열기</strong> 후
                  진행하세요.
                </p>
              </div>
            )}

            {pwaTab === 'pc' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 text-body text-tx-hi leading-relaxed">
                  <p>
                    PC에서는 별도 설치 없이 바로 웹에서 플레이할 수 있으며, 460px 모바일 게임 프레임이
                    중앙에 깔끔하게 배치됩니다.
                  </p>
                  <p className="text-cap text-tx-lo">
                    Chrome/Edge 주소창 우측의 설치 아이콘을 누르면 독립 앱 창으로도 실행할 수
                    있습니다.
                  </p>
                </div>
                <a href={getPlayHref(true)} className="btn btn-gold shrink-0">
                  <SwordIcon size={16} />
                  <span>웹에서 플레이</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. SAVE TRANSFER NOTICE */}
      <section className="ui-frame ui-frame--ornate p-4 flex items-start gap-3">
        <ScrollIcon size={22} className="shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="font-display text-title text-gold-200">APK ↔ 웹 진행 이전 안내</h2>
          <p className="text-body text-tx-hi leading-relaxed">
            APK 앱과 웹 브라우저는 저장 공간이 분리되어 있습니다. 기기나 앱을 옮길 때는 게임 상단{' '}
            <strong className="text-gold-200">≡ 메뉴 › 세이브 코드</strong>에서 코드를 내보낸 뒤 새
            환경에서 불러오면 모든 영웅·강화·당헌·잠재력이 그대로 이어집니다.
          </p>
        </div>
      </section>

      {/* 5. FAQ */}
      <section>
        <SectionHeader
          title="자주 묻는 질문"
          subtitle="설치·업데이트·데이터 백업"
          className="mb-4"
        />

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={idx} className="ui-frame overflow-hidden">
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  className="w-full min-h-tap px-4 py-3 flex items-center justify-between gap-3 text-left"
                >
                  <span className="text-label text-tx-hi">{item.q}</span>
                  <ChevronRightIcon
                    size={16}
                    className={`text-gold-300 transition-transform duration-150 ${
                      expanded ? 'rotate-90' : ''
                    }`}
                  />
                </button>
                {expanded && (
                  <div className="px-4 pb-3.5 pt-0 text-body text-tx-md leading-relaxed border-t border-ink-800/80">
                    <p className="pt-2.5">{item.a}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
