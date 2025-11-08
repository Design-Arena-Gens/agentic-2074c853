import Phaser from 'phaser';

function drawPixelArt(ctx: CanvasRenderingContext2D, pixels: number[][], scale = 2) {
  ctx.imageSmoothingEnabled = false;
  pixels.forEach(([x, y, c]) => {
    ctx.fillStyle = `#${c.toString(16).padStart(6, '0')}`;
    ctx.fillRect(x * scale, y * scale, scale, scale);
  });
}

function createSpriteTexture(scene: Phaser.Scene, key: string, pixels: number[][], w: number, h: number, scale = 2) {
  const tex = scene.textures.createCanvas(key, w * scale, h * scale)! as any;
  const canvas = tex.getSourceImage() as HTMLCanvasElement | null;
  if (!canvas) { throw new Error('Failed to create canvas texture'); }
  const ctx = canvas.getContext('2d')!;
  drawPixelArt(ctx, pixels, scale);
  (tex as Phaser.Textures.CanvasTexture).refresh();
}

function generateHero(scene: Phaser.Scene) {
  // Simple cloaked hero sprite 12x12
  const base: number[][] = [];
  const col = { hood: 0x2b2d42, trim: 0x8d99ae, face: 0xf2d5b6, belt: 0xa9775b };
  // hood
  for (let x = 3; x <= 8; x++) base.push([x, 1, col.hood]);
  for (let x = 2; x <= 9; x++) base.push([x, 2, col.hood]);
  for (let x = 2; x <= 9; x++) base.push([x, 3, col.hood]);
  // face
  for (let x = 4; x <= 7; x++) base.push([x, 4, col.face]);
  // body cloak
  for (let y = 5; y <= 10; y++) {
    for (let x = 2; x <= 9; x++) base.push([x, y, col.hood]);
  }
  // trim
  for (let y = 5; y <= 10; y++) base.push([2, y, col.trim], [9, y, col.trim]);
  for (let x = 3; x <= 8; x++) base.push([x, 10, col.trim]);
  // belt
  for (let x = 3; x <= 8; x++) base.push([x, 7, col.belt]);

  createSpriteTexture(scene, 'hero', base, 12, 12, 3);
}

function generateSlime(scene: Phaser.Scene) {
  const pix: number[][] = [];
  const body = 0x2dd4bf, dark = 0x0e7490, eye = 0xffffff, pupil = 0x000000;
  for (let y = 5; y <= 10; y++) {
    for (let x = 2; x <= 11; x++) pix.push([x, y, body]);
  }
  for (let x = 4; x <= 9; x++) pix.push([x, 4, body]);
  for (let x = 6; x <= 7; x++) pix.push([x, 3, body]);
  // eyes
  pix.push([5, 6, eye], [8, 6, eye], [5, 6, eye], [8, 6, eye]);
  pix.push([5, 6, pupil], [8, 6, pupil]);
  // mouth
  pix.push([6, 8, dark], [7, 8, dark]);
  createSpriteTexture(scene, 'slime', pix, 14, 14, 3);
}

function generateTiles(scene: Phaser.Scene) {
  const size = 16;
  const keys = ['tile-grass', 'tile-dirt', 'tile-stone', 'tile-wood', 'tile-sand', 'tile-ice'];
  keys.forEach((k) => {
    const tex = scene.textures.createCanvas(k, size, size)! as any;
    const canvas = tex.getSourceImage() as HTMLCanvasElement | null;
    if (!canvas) { throw new Error('Failed to create tile canvas'); }
    const ctx = canvas.getContext('2d')!;
    const seed = k.length;
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const n = (Math.sin((x + seed) * 12.9898 + (y + seed) * 78.233) * 43758.5453) % 1;
        let c = '#3a5';
        if (k.includes('dirt')) c = '#6b4f3a';
        if (k.includes('stone')) c = '#7a8896';
        if (k.includes('wood')) c = '#5b3b1f';
        if (k.includes('sand')) c = '#d0b16a';
        if (k.includes('ice')) c = '#a7d4f5';
        const v = Math.floor(((n + 1) % 1) * 16);
        const shade = Phaser.Display.Color.IntegerToColor(Phaser.Display.Color.HexStringToColor(c).color).darken(v).color;
        ctx.fillStyle = `#${shade.toString(16).padStart(6, '0')}`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
    (tex as Phaser.Textures.CanvasTexture).refresh();
  });
}

function generateProps(scene: Phaser.Scene) {
  const keys = ['chest', 'tree', 'rock', 'door', 'shrine'];
  keys.forEach((k) => {
    const tex = scene.textures.createCanvas(k, 32, 32)! as any;
    const c = tex.getSourceImage() as HTMLCanvasElement | null;
    if (!c) { throw new Error('Failed to create prop canvas'); }
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#0000'; g.fillRect(0,0,32,32);
    if (k === 'chest') {
      g.fillStyle = '#8b5a2b'; g.fillRect(4, 16, 24, 12);
      g.fillStyle = '#caa472'; g.fillRect(4, 16, 24, 2);
      g.fillStyle = '#caa472'; g.fillRect(15, 20, 2, 4);
    }
    if (k === 'tree') {
      g.fillStyle = '#5b3b1f'; g.fillRect(14, 18, 4, 10);
      g.fillStyle = '#2e7d32'; g.beginPath(); g.arc(16, 14, 10, 0, Math.PI*2); g.fill();
    }
    if (k === 'rock') {
      g.fillStyle = '#7a8896'; g.fillRect(8, 18, 16, 10);
    }
    if (k === 'door') {
      g.fillStyle = '#3b2f2f'; g.fillRect(6, 8, 20, 22);
      g.fillStyle = '#caa472'; g.fillRect(20, 18, 2, 2);
    }
    if (k === 'shrine') {
      g.fillStyle = '#9aa3b0'; g.fillRect(10, 12, 12, 14);
      g.fillStyle = '#cbd5e1'; g.fillRect(12, 10, 8, 2);
    }
    (tex as Phaser.Textures.CanvasTexture).refresh();
  });
}

export function generateAllTextures(scene: Phaser.Scene) {
  generateTiles(scene);
  generateHero(scene);
  generateSlime(scene);
  generateProps(scene);
}
