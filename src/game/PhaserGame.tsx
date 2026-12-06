import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { getRenderDpr, isEcoRenderMode } from '../utils/sdRenderer';
import { EventBus, EVT } from './EventBus';
import { BattleScene } from './scenes/BattleScene';

export const PhaserGame: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const el = containerRef.current;
    const dpr = getRenderDpr();
    const cssWidth = Math.max(320, el.clientWidth);
    const cssHeight = Math.max(260, el.clientHeight);

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: el,
      width: Math.round(cssWidth * dpr),
      height: Math.round(cssHeight * dpr),
      backgroundColor: '#0f172a',
      antialias: true,
      antialiasGL: false,
      roundPixels: false,
      render: {
        antialias: true,
        antialiasGL: false,
        roundPixels: false,
        mipmapFilter: 'LINEAR',
        powerPreference: 'low-power',
      },
      scale: {
        mode: Phaser.Scale.NONE,
        zoom: 1 / dpr,
      },
      scene: [BattleScene],
      fps: {
        target: isEcoRenderMode() ? 30 : 60,
        limit: isEcoRenderMode() ? 30 : 60,
        forceSetTimeOut: false,
      },
    });

    if (game.canvas) {
      game.canvas.style.width = '100%';
      game.canvas.style.height = '100%';
      game.canvas.style.display = 'block';
    }

    gameRef.current = game;

    const applyResize = () => {
      if (!gameRef.current?.scale || !containerRef.current) return;
      const nextDpr = getRenderDpr();
      const w = Math.max(300, containerRef.current.clientWidth);
      const h = Math.max(220, containerRef.current.clientHeight);
      gameRef.current.scale.setZoom(1 / nextDpr);
      gameRef.current.scale.resize(Math.round(w * nextDpr), Math.round(h * nextDpr));
      if (gameRef.current.canvas) {
        gameRef.current.canvas.style.width = '100%';
        gameRef.current.canvas.style.height = '100%';
      }
    };

    const unsubPerf = EventBus.on<{ ecoMode: boolean }>(EVT.PERFORMANCE_MODE_CHANGED, ({ ecoMode }) => {
      const g = gameRef.current;
      if (!g) return;
      // Dynamically adjust FPS cap & backing-buffer DPR with zero scene teardown
      const loopAny = g.loop as unknown as { targetFps?: number; fpsLimit?: number; _limitRate?: number };
      const cap = ecoMode ? 30 : 60;
      loopAny.targetFps = cap;
      loopAny.fpsLimit = cap;
      loopAny._limitRate = 1000 / cap;
      applyResize();
    });

    let hiddenPaused = false;
    const onVisibility = () => {
      const g = gameRef.current;
      if (!g?.loop) return;
      if (document.visibilityState === 'hidden') {
        if (!hiddenPaused) {
          hiddenPaused = true;
          g.loop.sleep();
        }
      } else if (hiddenPaused) {
        hiddenPaused = false;
        g.loop.wake();
      }
    };
    document.addEventListener('visibilitychange', onVisibility, { passive: true });

    let resizeTimer: number | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        applyResize();
      }, 60);
    });
    ro.observe(el);

    return () => {
      unsubPerf();
      document.removeEventListener('visibilitychange', onVisibility);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      ro.disconnect();
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full relative overflow-hidden" />;
};
