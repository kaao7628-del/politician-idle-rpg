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

    const initCap = isEcoRenderMode() ? 30 : 60;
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
        target: initCap,
        limit: initCap,
        forceSetTimeOut: false,
        smoothStep: false,
      },
    });

    const setVSyncCap = (g: Phaser.Game | null, cap: number) => {
      if (!g?.loop) return;
      const loopAny = g.loop as unknown as {
        targetFps?: number;
        fpsLimit?: number;
        hasFpsLimit?: boolean;
        _limitRate?: number;
      };
      loopAny.targetFps = cap;
      loopAny.fpsLimit = cap;
      loopAny.hasFpsLimit = true;
      // Subtract 2.2ms VSync jitter tolerance so 60Hz (16.6ms) & 120Hz (2*8.33ms) never miss VSync!
      loopAny._limitRate = Math.max(8, 1000 / cap - 2.2);
    };
    setVSyncCap(game, initCap);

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

    let sleepActive = false;
    const unsubPerf = EventBus.on<{ ecoMode: boolean }>(EVT.PERFORMANCE_MODE_CHANGED, ({ ecoMode }) => {
      const g = gameRef.current;
      if (!g) return;
      if (!sleepActive) {
        setVSyncCap(g, ecoMode ? 30 : 60);
      }
      applyResize();
    });

    const unsubSleep = EventBus.on<{ sleeping: boolean }>(EVT.IDLE_SLEEP_CHANGED, ({ sleeping }) => {
      sleepActive = Boolean(sleeping);
      const g = gameRef.current;
      if (!g) return;
      if (g.canvas) {
        g.canvas.style.visibility = sleepActive ? 'hidden' : 'visible';
      }
      if (sleepActive) {
        // 20Hz simulation tick (50ms < 66ms step clamp = 100% lossless 3x DPS with zero WebGL draw calls!)
        setVSyncCap(g, 20);
      } else {
        setVSyncCap(g, isEcoRenderMode() ? 30 : 60);
      }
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

    // Idle cruise mode: drop to 40fps (exact 1/3 of 120Hz VSync) after 20s of no touch/pointer input
    let lastInteractionAt = Date.now();
    let isCruising = false;
    const markInteraction = () => {
      lastInteractionAt = Date.now();
      if (isCruising && gameRef.current && !isEcoRenderMode() && !sleepActive) {
        isCruising = false;
        setVSyncCap(gameRef.current, 60);
      }
    };
    window.addEventListener('pointerdown', markInteraction, { passive: true });
    window.addEventListener('touchstart', markInteraction, { passive: true });
    const cruiseTimer = window.setInterval(() => {
      const g = gameRef.current;
      if (!g || isEcoRenderMode() || isCruising || sleepActive) return;
      if (Date.now() - lastInteractionAt > 20_000) {
        isCruising = true;
        setVSyncCap(g, 40);
      }
    }, 5000);

    return () => {
      unsubPerf();
      unsubSleep();
      window.clearInterval(cruiseTimer);
      window.removeEventListener('pointerdown', markInteraction);
      window.removeEventListener('touchstart', markInteraction);
      document.removeEventListener('visibilitychange', onVisibility);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      ro.disconnect();
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full relative overflow-hidden" />;
};
