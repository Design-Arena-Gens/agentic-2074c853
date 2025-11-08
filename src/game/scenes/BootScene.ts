import Phaser from 'phaser';
import { generateAllTextures } from '../util/textureGen';

export class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  preload() {}
  create() {
    generateAllTextures(this);
    this.scene.start('game');
  }
}
