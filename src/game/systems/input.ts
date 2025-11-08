import Phaser from 'phaser';

export function setupInput(scene: Phaser.Scene) {
  const keys = scene.input.keyboard!.addKeys({
    up: Phaser.Input.Keyboard.KeyCodes.W,
    left: Phaser.Input.Keyboard.KeyCodes.A,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    right: Phaser.Input.Keyboard.KeyCodes.D,
    inv: Phaser.Input.Keyboard.KeyCodes.I,
    interact: Phaser.Input.Keyboard.KeyCodes.E
  }) as any;

  const state = { up:false, left:false, down:false, right:false, attack:false };
  scene.input.on('pointerdown', () => state.attack = true);
  scene.input.on('pointerup', () => state.attack = false);

  scene.input.keyboard!.on('keydown-I', () => {
    const ui = (scene.game as any).__ui;
    const show = ui.inv.style.display !== 'block';
    ui.showInventory(show);
  });

  return new Proxy(state, {
    get(_, prop: string) {
      if (prop in state) return (state as any)[prop];
      if (prop === 'up') return keys.up.isDown;
      if (prop === 'down') return keys.down.isDown;
      if (prop === 'left') return keys.left.isDown;
      if (prop === 'right') return keys.right.isDown;
      return undefined;
    }
  }) as typeof state & { up: boolean; down: boolean; left: boolean; right: boolean };
}
