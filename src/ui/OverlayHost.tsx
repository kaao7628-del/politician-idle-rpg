/**
 * Re-exports OverlayProvider, OverlayHost, useOverlay, and back-stack helpers (§1.5.8).
 */
export {
  Overlay,
  OverlayProvider,
  OverlayHost,
  useOverlay,
  hasOpenOverlays,
  closeTopOverlay,
} from './Overlay';
export type { OverlayProps, OverlayAlign, OverlayDescriptor } from './Overlay';
