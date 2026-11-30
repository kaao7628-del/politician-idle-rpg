import React, { useEffect, useRef } from 'react';
import Phaser from 'phaser';
import { BattleScene } from './scenes/BattleScene';

export const PhaserGame: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  useEffect(() => {
    if (!containerRef.current || gameRef.current) return;

    const el = containerRef.current;
    const width = Math.max(320, el.clientWidth);
    const height = Math.max(260, el.clientHeight);

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: el,
      width,
      height,
      backgroundColor: '#0f172a',
      antialias: true,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      scene: [BattleScene],
      fps: {
        target: 60,
        forceSetTimeOut: false,
      },
    });

    gameRef.current = game;

    const ro = new ResizeObserver(() => {
      if (!gameRef.current?.scale || !containerRef.current) return;
      const w = Math.max(300, containerRef.current.clientWidth);
      const h = Math.max(220, containerRef.current.clientHeight);
      gameRef.current.scale.resize(w, h);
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
