import React, { useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Download, RefreshCw, X } from 'lucide-react';
import {
  APP_BUILD_NUMBER,
  APP_VERSION,
  REMOTE_APK_URL,
  REMOTE_VERSION_URL,
} from '../version';

interface RemoteVersionInfo {
  version: string;
  buildNumber?: number;
  builtAt?: string;
  sizeBytes?: number;
}

const CHECK_INTERVAL_MS = 5 * 60 * 1000;

export const AutoUpdateModal: React.FC = () => {
  const [updateInfo, setUpdateInfo] = useState<RemoteVersionInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const lastCheckedRef = useRef<number>(0);
  const isNative = Capacitor.isNativePlatform();

  useEffect(() => {
    let cancelled = false;

    const checkVersion = async () => {
      const now = Date.now();
      if (now - lastCheckedRef.current < CHECK_INTERVAL_MS) return;
      lastCheckedRef.current = now;

      try {
        const res = await fetch(`${REMOTE_VERSION_URL}?t=${now}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = (await res.json()) as RemoteVersionInfo;
        if (!data?.version || cancelled) return;

        // Strict monotonic buildNumber check so legacy pre-1.0 manifests (without buildNumber) never trigger false popups!
        const hasNewerUpdate =
          typeof data.buildNumber === 'number' && data.buildNumber > APP_BUILD_NUMBER;

        if (hasNewerUpdate) {
          if (!isNative) {
            const reloadKey = `web_auto_reloaded_${data.buildNumber ?? data.version}`;
            if (!sessionStorage.getItem(reloadKey)) {
              sessionStorage.setItem(reloadKey, '1');
              window.location.reload();
              return;
            }
          }
          setUpdateInfo(data);
          setDismissed(false);
        }
      } catch {
        // Offline or network error: ignore silently
      }
    };

    void checkVersion();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void checkVersion();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [isNative]);

  if (!updateInfo || dismissed) return null;

  const handleUpdate = () => {
    if (isNative) {
      const url = `${REMOTE_APK_URL}?v=${encodeURIComponent(updateInfo.version)}`;
      window.open(url, '_system');
    } else {
      window.location.reload();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="새 버전 업데이트 안내"
    >
      <div className="ui-frame ui-frame--ornate relative w-full max-w-[340px] p-5 text-center shadow-2xl">
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="닫기"
          className="absolute right-3 top-3 rounded-full p-1 text-tx-lo hover:bg-ink-800 hover:text-tx-hi"
        >
          <X size={18} />
        </button>

        <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full border-2 border-gold-400 bg-ink-850 text-gold-300 shadow-frame">
          {isNative ? <Download size={22} /> : <RefreshCw size={22} />}
        </div>

        <h2 className="font-display text-h2 num-gold">새 버전 업데이트 안내</h2>
        <p className="mt-2 text-body text-tx-hi">
          최신 버전 <span className="font-bold text-gold-300">v{updateInfo.version}</span>이
          출시되었습니다!
        </p>
        <p className="mt-1 text-cap text-tx-lo">
          현재 버전: v{APP_VERSION} → 최신 버전: v{updateInfo.version}
        </p>

        <div className="mt-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleUpdate}
            className="btn-gold flex w-full items-center justify-center gap-2 py-2.5 text-body font-bold"
          >
            {isNative ? (
              <>
                <Download size={16} />
                지금 업데이트 (APK 다운로드)
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                새로고침하여 업데이트
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            className="w-full rounded-lg border border-ink-700 bg-ink-900/70 py-2 text-cap text-tx-lo hover:text-tx-hi"
          >
            나중에
          </button>
        </div>
      </div>
    </div>
  );
};
