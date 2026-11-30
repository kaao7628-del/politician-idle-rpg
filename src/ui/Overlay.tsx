import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

/* ============================================================================
 * Shared LIFO Back-Stack Manager
 * Coordinates Escape key, browser history pushState/popstate, and Android
 * Capacitor hardware back button across both declarative <Overlay> and
 * imperative useOverlay() entries.
 * ============================================================================ */

interface BackStackEntry {
  id: string;
  close: () => void;
  closeOnBack: boolean;
  pushedHistory: boolean;
}

const backStack: BackStackEntry[] = [];
let globalListenersAttached = false;
let ignoredPopstates = 0;
let pendingHistoryBacks = 0;
let flushScheduled = false;

function scheduleHistoryDrain() {
  if (flushScheduled) return;
  flushScheduled = true;
  queueMicrotask(() => {
    flushScheduled = false;
    if (pendingHistoryBacks <= 0) return;
    const count = pendingHistoryBacks;
    pendingHistoryBacks = 0;
    ignoredPopstates += 1;
    try {
      window.history.go(-count);
    } catch {
      ignoredPopstates = Math.max(0, ignoredPopstates - 1);
    }
  });
}

function attachGlobalBackListeners() {
  if (globalListenersAttached || typeof window === 'undefined') return;
  globalListenersAttached = true;

  window.addEventListener('popstate', () => {
    if (ignoredPopstates > 0) {
      ignoredPopstates -= 1;
      return;
    }
    const top = backStack[backStack.length - 1];
    if (!top) return;

    if (!top.closeOnBack) {
      // Non-dismissible overlay: restore the popped guard entry so user stays inside frame
      try {
        window.history.pushState({ __overlayId: top.id }, '');
      } catch {
        // Ignore restricted history API
      }
      return;
    }

    backStack.pop();
    top.pushedHistory = false;
    top.close();
  });

  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    const top = backStack[backStack.length - 1];
    if (!top || !top.closeOnBack) return;
    e.preventDefault();
    e.stopPropagation();
    top.close();
  });

  // Optional runtime hook for Capacitor Android hardware backButton (no compile-time dep required)
  const cap = (window as unknown as {
    Capacitor?: {
      Plugins?: {
        App?: {
          addListener?: (
            event: 'backButton',
            cb: (ev: { canGoBack: boolean }) => void
          ) => void;
        };
      };
    };
  }).Capacitor;

  try {
    cap?.Plugins?.App?.addListener?.('backButton', () => {
      closeTopOverlay();
    });
  } catch {
    // Ignore when @capacitor/app plugin is not registered
  }
}

function registerBackEntry(entry: Omit<BackStackEntry, 'pushedHistory'>): () => void {
  if (typeof window === 'undefined') return () => {};
  attachGlobalBackListeners();

  let pushedHistory = false;
  try {
    if (pendingHistoryBacks > 0) {
      // Reuse the history slot freed in the same React commit (e.g. modal switch)
      pendingHistoryBacks -= 1;
      window.history.replaceState({ __overlayId: entry.id }, '');
      pushedHistory = true;
    } else {
      window.history.pushState({ __overlayId: entry.id }, '');
      pushedHistory = true;
    }
  } catch {
    pushedHistory = false;
  }

  const record: BackStackEntry = {
    ...entry,
    pushedHistory,
  };
  backStack.push(record);

  return () => {
    const idx = backStack.indexOf(record);
    if (idx === -1) return;
    backStack.splice(idx, 1);
    if (record.pushedHistory) {
      record.pushedHistory = false;
      pendingHistoryBacks += 1;
      scheduleHistoryDrain();
    }
  };
}

/** Returns true if at least one overlay/sheet is currently open. */
export function hasOpenOverlays(): boolean {
  return backStack.length > 0;
}

/**
 * Attempts to close the topmost open overlay (if dismissible).
 * Returns true if an overlay handled the back action.
 */
export function closeTopOverlay(): boolean {
  const top = backStack[backStack.length - 1];
  if (!top) return false;
  if (!top.closeOnBack) return true;
  top.close();
  return true;
}

/* ============================================================================
 * Declarative <Overlay> Component
 * ALWAYS renders `absolute inset-0` inside the nearest relative frame —
 * never viewport-fixed overflowing outside the 460px game frame (U16).
 * ============================================================================ */

export type OverlayAlign = 'center' | 'bottom' | 'stretch';

export interface OverlayProps {
  open: boolean;
  onClose?: () => void;
  id?: string;
  /** Dismiss when tapping the backdrop scrim (default: true). */
  closeOnBackdrop?: boolean;
  /** Dismiss on Escape key / browser back / Android hardware back (default: true). */
  closeOnBack?: boolean;
  /** Layout alignment inside the frame (default: 'center'). */
  align?: OverlayAlign;
  /** Z-index utility class (default: 'z-50'). */
  zIndexClass?: string;
  className?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

const ALIGN_CLASS: Record<OverlayAlign, string> = {
  center: 'items-center justify-center p-3',
  bottom: 'items-end justify-center p-0',
  stretch: 'items-stretch justify-stretch p-0',
};

export const Overlay: React.FC<OverlayProps> = ({
  open,
  onClose,
  id,
  closeOnBackdrop = true,
  closeOnBack = true,
  align = 'center',
  zIndexClass = 'z-50',
  className = '',
  ariaLabel,
  children,
}) => {
  const autoId = useId();
  const entryId = id ?? `overlay-${autoId}`;

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    return registerBackEntry({
      id: entryId,
      closeOnBack,
      close: () => {
        onCloseRef.current?.();
      },
    });
  }, [open, entryId, closeOnBack]);

  if (!open) return null;

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!closeOnBackdrop) return;
    if (e.target === e.currentTarget) {
      onClose?.();
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      onClick={handleBackdropClick}
      className={`absolute inset-0 ${zIndexClass} flex ${ALIGN_CLASS[align]} overlay-backdrop animate-overlay-in overflow-hidden ${className}`.trim()}
    >
      {children}
    </div>
  );
};

/* ============================================================================
 * Imperative Overlay Stack Context (`OverlayProvider`, `useOverlay`, `OverlayHost`)
 * Implements §1.5.8 for centralized modal/sheet hosting inside GameApp.
 * ============================================================================ */

export interface OverlayDescriptor {
  id: string;
  render: (controls: { close: () => void }) => React.ReactNode;
  closeOnBackdrop?: boolean;
  closeOnBack?: boolean;
  align?: OverlayAlign;
  ariaLabel?: string;
}

interface OverlayContextValue {
  stack: OverlayDescriptor[];
  openOverlay: (descriptor: OverlayDescriptor) => void;
  closeOverlay: (id: string) => void;
  closeTop: () => void;
  clearOverlays: () => void;
}

const OverlayContext = createContext<OverlayContextValue | null>(null);

export const OverlayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stack, setStack] = useState<OverlayDescriptor[]>([]);

  const openOverlay = useCallback((descriptor: OverlayDescriptor) => {
    setStack((prev) => {
      const filtered = prev.filter((item) => item.id !== descriptor.id);
      return [...filtered, descriptor];
    });
  }, []);

  const closeOverlay = useCallback((id: string) => {
    setStack((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const closeTop = useCallback(() => {
    setStack((prev) => (prev.length > 0 ? prev.slice(0, -1) : prev));
  }, []);

  const clearOverlays = useCallback(() => {
    setStack([]);
  }, []);

  const value = useMemo<OverlayContextValue>(
    () => ({ stack, openOverlay, closeOverlay, closeTop, clearOverlays }),
    [stack, openOverlay, closeOverlay, closeTop, clearOverlays]
  );

  return <OverlayContext.Provider value={value}>{children}</OverlayContext.Provider>;
};

export function useOverlay(): OverlayContextValue {
  const ctx = useContext(OverlayContext);
  if (!ctx) {
    throw new Error('useOverlay must be used within an <OverlayProvider>.');
  }
  return ctx;
}

/**
 * Renders all imperative overlays strictly inside the parent game frame (`absolute inset-0`).
 */
export const OverlayHost: React.FC = () => {
  const ctx = useContext(OverlayContext);
  if (!ctx || ctx.stack.length === 0) return null;

  return (
    <div className="absolute inset-0 z-50 pointer-events-none">
      {ctx.stack.map((item) => {
        const close = () => ctx.closeOverlay(item.id);
        return (
          <Overlay
            key={item.id}
            id={item.id}
            open
            onClose={close}
            align={item.align ?? 'bottom'}
            closeOnBackdrop={item.closeOnBackdrop ?? true}
            closeOnBack={item.closeOnBack ?? true}
            ariaLabel={item.ariaLabel}
            className="pointer-events-auto"
          >
            {item.render({ close })}
          </Overlay>
        );
      })}
    </div>
  );
};
