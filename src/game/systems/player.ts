import Phaser from 'phaser';

export function createPlayer(scene: Phaser.Scene, x: number, y: number) {
  const sprite = scene.physics.add.sprite(x, y, 'hero');
  sprite.setCircle(10, 0, 0);
  sprite.setCollideWorldBounds(true);
  sprite.setDepth(10);
  sprite.setPipeline('Light2D');
  scene.lights.addLight(x, y, 120, 0xffddaa, 1.0);
  return sprite as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
}
