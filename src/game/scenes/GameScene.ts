import Phaser from 'phaser';
import { createWorld } from '../world/worldGen';
import { createPlayer } from '../systems/player';
import { setupInput } from '../systems/input';
import { EnemySystem } from '../systems/enemies';
import { InteractSystem } from '../systems/interact';
import { QuestSystem } from '../systems/quests';
import { DialogueSystem } from '../systems/dialogue';
import { InventorySystem } from '../systems/inventory';
import { AudioSystem } from '../systems/audio';

export class GameScene extends Phaser.Scene {
  player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  cursors!: ReturnType<typeof setupInput>;
  enemies!: EnemySystem;
  interact!: InteractSystem;
  quests!: QuestSystem;
  dialogue!: DialogueSystem;
  inventory!: InventorySystem;
  audio!: AudioSystem;

  cameraTarget!: Phaser.GameObjects.Container;

  constructor() { super('game'); }

  create() {
    const world = createWorld(this);

    this.player = createPlayer(this, world.playerSpawn.x, world.playerSpawn.y);
    this.cameraTarget = this.add.container(this.player.x, this.player.y);

    this.cameras.main.startFollow(this.cameraTarget, false, 0.08, 0.08);
    this.lights.enable().setAmbientColor(0x20222a);

    this.cursors = setupInput(this);

    this.enemies = new EnemySystem(this, world);
    this.interact = new InteractSystem(this, world);
    this.quests = new QuestSystem(this);
    this.dialogue = new DialogueSystem(this, this.quests);
    this.inventory = new InventorySystem(this);
    this.audio = new AudioSystem(this);

    world.bindCollisions(this.player);

    this.enemies.spawnInitial(world);
    this.interact.spawnObjects(world);

    this.events.on('pickupItem', (item: { id: string; name: string }) => this.inventory.add(item));
    this.events.on('showToast', (t: string) => this.inventory.toast(t));

    this.scene.launch('ui');
    this.audio.startAmbience(world.biomeAt(this.player.x, this.player.y));
  }

  update(time: number, delta: number) {
    const speed = 150;
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0);

    const dir = { x: 0, y: 0 };
    if (this.cursors.left) dir.x -= 1;
    if (this.cursors.right) dir.x += 1;
    if (this.cursors.up) dir.y -= 1;
    if (this.cursors.down) dir.y += 1;

    if (dir.x !== 0 || dir.y !== 0) {
      const len = Math.hypot(dir.x, dir.y);
      body.setVelocity((dir.x / len) * speed, (dir.y / len) * speed);
    }

    if (this.cursors.attack) {
      this.time.delayedCall(0, () => this.playerAttack());
    }

    this.enemies.update(time, delta, this.player);
    this.interact.update(time, delta, this.player);

    this.cameraTarget.setPosition(this.player.x, this.player.y);

    const biome = (this.scene.get('game') as GameScene).interact.biomeAt(this.player.x, this.player.y);
    this.audio.updateAmbience(biome);
  }

  playerAttack() {
    const sword = this.add.rectangle(this.player.x, this.player.y, 24, 8, 0xffe08a).setOrigin(0.2, 0.5);
    this.physics.add.existing(sword);
    const sbody = sword.body as Phaser.Physics.Arcade.Body;
    sbody.setAllowGravity(false);

    const pointer = this.input.activePointer;
    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, pointer.worldX, pointer.worldY);
    sword.setRotation(angle);
    sbody.position.x += Math.cos(angle) * 16;
    sbody.position.y += Math.sin(angle) * 16;

    this.enemies.handlePlayerAttack(sword);
    this.audio.swing();

    this.time.delayedCall(120, () => sword.destroy());
  }
}
