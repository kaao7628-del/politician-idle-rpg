import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { getRenderDpr } from '../utils/sdRenderer';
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
      antialiasGL: true,
      roundPixels: false,
      render: {
        antialias: true,
        antialiasGL: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
        powerPreference: 'high-performance',
      },
      scale: {
        mode: Phaser.Scale.NONE,
        zoom: 1 / dpr,
      },
      scene: [BattleScene],
      fps: {
        target: 60,
        forceSetTimeOut: false,
      },
    });

    if (game.canvas) {
      game.canvas.style.width = '100%';
      game.canvas.style.height = '100%';
      game.canvas.style.display = 'block';
    }

    gameRef.current = game;

    const ro = new ResizeObserver(() => {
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
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      game.destroy(true);
      gameRef.current = null;
    };
  }, []);

  return <div ref={containerRef} className="w-full h-full relative overflow-hidden" />;
};
