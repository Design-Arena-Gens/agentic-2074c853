import Phaser from 'phaser';

type Biome = 'forest' | 'ruins' | 'village' | 'cave' | 'tundra' | 'desert';

export interface World {
  map: Phaser.Tilemaps.TilemapLayer;
  walls: Phaser.Tilemaps.TilemapLayer;
  width: number;
  height: number;
  playerSpawn: { x: number, y: number };
  biomeAt(x: number, y: number): Biome;
  bindCollisions(player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody): void;
}

export function createWorld(scene: Phaser.Scene): World {
  const tileSize = 32;
  const w = 200; // tiles
  const h = 160;
  const map = scene.make.tilemap({ tileWidth: tileSize, tileHeight: tileSize, width: w, height: h });

  // create tileset atlas from generated 32x32 textures in a single row
  const makeTile = (key: string) => scene.textures.get(key).getSourceImage() as HTMLCanvasElement;

  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = 32 * 6; atlasCanvas.height = 32;
  const g = atlasCanvas.getContext('2d')!; g.imageSmoothingEnabled = false;
  const tileKeys = ['tile-grass','tile-dirt','tile-stone','tile-wood','tile-sand','tile-ice'];
  tileKeys.forEach((k, i) => { g.drawImage(makeTile(k), i*32, 0, 32, 32); });
  const atlasKey = 'tilesheet';
  scene.textures.addCanvas(atlasKey, atlasCanvas);

  const tileset = map.addTilesetImage(atlasKey, undefined, 32, 32, 0, 0)!;

  const ground = map.createBlankLayer('ground', tileset)!;
  const walls = map.createBlankLayer('walls', tileset)!;

  // procedural biome bands
  const bands: { biome: Biome, startX: number, endX: number, tileIndex: number }[] = [
    { biome: 'forest', startX: 0, endX: 40, tileIndex: 0 },
    { biome: 'village', startX: 40, endX: 80, tileIndex: 3 },
    { biome: 'ruins', startX: 80, endX: 120, tileIndex: 2 },
    { biome: 'cave', startX: 120, endX: 150, tileIndex: 2 },
    { biome: 'desert', startX: 150, endX: 180, tileIndex: 4 },
    { biome: 'tundra', startX: 180, endX: 200, tileIndex: 5 }
  ];

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const band = bands.find(b => x >= b.startX && x < b.endX)!;
      const base = band.tileIndex;
      const jitter = ((x * 928371 + y * 1237) % 3 === 0) ? 1 : 0;
      ground.putTileAt(base + jitter, x, y);
      // walls/noise for caves and ruins
      if (band.biome === 'cave' && Math.random() < 0.12) walls.putTileAt(2, x, y);
      if (band.biome === 'ruins' && Math.random() < 0.06) walls.putTileAt(2, x, y);
      if (band.biome === 'forest' && Math.random() < 0.02) walls.putTileAt(0, x, y);
    }
  }

  walls.setCollisionBetween(0, 1000, true);

  scene.cameras.main.setBounds(0, 0, w * tileSize, h * tileSize);
  scene.physics.world.setBounds(0, 0, w * tileSize, h * tileSize);

  // parallax layers
  const stars = scene.add.tileSprite(0, 0, scene.scale.width, scene.scale.height, 'tile-ice').setScrollFactor(0).setAlpha(0.05);
  stars.setOrigin(0);
  scene.events.on('update', () => {
    stars.tilePositionX += 0.02;
  });

  // ambient lights in caves
  scene.lights.addLight(130*32, 80*32, 200, 0x9fc0ff, 1.2);

  const playerSpawn = { x: 10 * tileSize, y: (h/2) * tileSize };

  const biomeAt = (x: number, y: number): Biome => {
    const tx = Math.floor(x / tileSize);
    const band = bands.find(b => tx >= b.startX && tx < b.endX)!;
    return band.biome;
  };

  const bindCollisions = (player: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody) => {
    scene.physics.add.collider(player, walls);
  };

  return { map: ground, walls, width: w*tileSize, height: h*tileSize, playerSpawn, biomeAt, bindCollisions };
}
