import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { GameScene } from './scenes/GameScene';
import { UIScene } from './scenes/UIScene';

export function createGame(parent: HTMLElement) {
  const width = parent.clientWidth;
  const height = parent.clientHeight;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    width,
    height,
    parent,
    backgroundColor: '#0b0e17',
    pixelArt: true,
    physics: {
      default: 'arcade',
      arcade: { gravity: { x: 0, y: 0 }, debug: false }
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, GameScene, UIScene]
  });

  const resize = () => {
    game.scale.resize(parent.clientWidth, parent.clientHeight);
  };
  window.addEventListener('resize', resize);

  return () => {
    window.removeEventListener('resize', resize);
    game.destroy(true);
  };
}
