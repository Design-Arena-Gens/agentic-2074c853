import Phaser from 'phaser';
import type { World } from '../world/worldGen';

export class InteractSystem {
  scene: Phaser.Scene;
  objects!: Phaser.Physics.Arcade.Group;
  world: World;
  constructor(scene: Phaser.Scene, world: World) { this.scene = scene; this.world = world; this.objects = this.scene.physics.add.group(); }

  spawnObjects(world: World) {
    const addObj = (x: number, y: number, key: string, cb: () => void) => {
      const s = this.objects.create(x, y, key) as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
      (s.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
      s.setImmovable(true);
      s.setInteractive();
      s.setPipeline('Light2D');
      s.on('pointerdown', cb);
      this.scene.physics.add.overlap(s, (this.scene as any).player, (_: any, p: any) => {
        if (Phaser.Input.Keyboard.JustDown(this.scene.input.keyboard!.addKey('E'))) cb();
      });
      return s;
    };

    // village area
    for (let i = 45; i < 75; i += 6) {
      addObj(i*32, (world.height/2) - 20, 'tree', () => this.scene.events.emit('showToast', 'A sturdy tree.'));
    }

    // chest in ruins
    addObj(90*32, (world.height/2), 'chest', () => {
      this.scene.events.emit('pickupItem', { id: 'potion', name: 'Healing Potion' });
      this.scene.events.emit('showToast', 'You found a Healing Potion');
    });

    // door to cave
    addObj(118*32, (world.height/2), 'door', () => {
      (this.scene.cameras.main as any).flash(300, 255,255,255);
      (this.scene as any).player.setPosition(125*32, (world.height/2));
    });

    // shrine start of quest
    addObj(50*32, (world.height/2), 'shrine', () => {
      (this.scene as any).dialogue.start('main:intro');
    });
  }

  biomeAt(x: number, y: number) { return this.world.biomeAt(x, y); }

  update(time: number, delta: number, player: Phaser.GameObjects.Sprite) {}
}
