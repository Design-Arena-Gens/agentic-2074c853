import Phaser from 'phaser';
import type { World } from '../world/worldGen';

export class EnemySystem {
  scene: Phaser.Scene;
  group: Phaser.Physics.Arcade.Group;
  world: World;

  constructor(scene: Phaser.Scene, world: World) {
    this.scene = scene;
    this.world = world;
    this.group = this.scene.physics.add.group();
  }

  spawnInitial(world: World) {
    for (let i = 0; i < 40; i++) {
      const x = Phaser.Math.Between(0, world.width);
      const y = Phaser.Math.Between(0, world.height);
      const slime = this.group.create(x, y, 'slime') as Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
      slime.setCircle(12);
      slime.setPipeline('Light2D');
      slime.setData('hp', 3);
    }

    this.scene.physics.add.overlap(this.group, (this.scene as any).player, (e: any, p: any) => {
      const knock = new Phaser.Math.Vector2(p.x - e.x, p.y - e.y).normalize().scale(120);
      (p.body as Phaser.Physics.Arcade.Body).velocity.add(knock);
      this.scene.game.events.emit('ui:toast', 'You were hit!');
    });
  }

  handlePlayerAttack(hitbox: Phaser.GameObjects.Rectangle) {
    this.scene.physics.add.overlap(this.group, hitbox, (enemy: any) => {
      let hp = enemy.getData('hp') || 1; hp -= 1; enemy.setData('hp', hp);
      this.scene.tweens.add({ targets: enemy, alpha: 0.5, yoyo: true, duration: 60 });
      if (hp <= 0) {
        const x = enemy.x, y = enemy.y;
        enemy.destroy();
        this.dropLoot(x, y);
      }
    }, undefined, this);
  }

  dropLoot(x: number, y: number) {
    const coin = this.scene.add.rectangle(x, y, 10, 10, 0xffd166).setOrigin(0.5);
    this.scene.physics.add.existing(coin);
    const body = (coin.body as Phaser.Physics.Arcade.Body);
    body.setAllowGravity(false);
    this.scene.physics.add.overlap(coin, (this.scene as any).player, () => {
      coin.destroy();
      this.scene.events.emit('pickupItem', { id: 'coin', name: 'Gold Coin' });
      this.scene.events.emit('showToast', '+1 Gold');
    });
  }

  update(time: number, delta: number, player: Phaser.GameObjects.Sprite) {
    this.group.children.iterate((child: any) => {
      if (!child) return true;
      const dx = player.x - child.x;
      const dy = player.y - child.y;
      const dist = Math.hypot(dx, dy);
      const speed = 40;
      if (dist < 240) {
        (child.body as Phaser.Physics.Arcade.Body).setVelocity((dx/dist)*speed, (dy/dist)*speed);
      } else {
        (child.body as Phaser.Physics.Arcade.Body).setVelocity(0, 0);
      }
      return true;
    });
  }
}
