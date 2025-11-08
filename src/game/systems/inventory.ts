import { gsap } from 'gsap';

export class InventorySystem {
  scene: Phaser.Scene;
  items: { id: string, name: string }[] = [];
  constructor(scene: Phaser.Scene) { this.scene = scene; this.load(); this.render(); }

  add(item: { id: string, name: string }) {
    this.items.push(item);
    this.save();
    this.render();
    this.toast(`Added: ${item.name}`);
  }

  toast(t: string) { this.scene.game.events.emit('ui:toast', t); }

  render() {
    const grid = document.getElementById('inventory-grid')!;
    grid.innerHTML = '';
    this.items.forEach((it) => {
      const slot = document.createElement('div');
      slot.className = 'inventory-slot'; slot.textContent = it.name[0];
      slot.title = it.name;
      grid.appendChild(slot);
      gsap.fromTo(slot, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.2 });
    });
  }

  save() { localStorage.setItem('rpg:inv', JSON.stringify(this.items)); }
  load() { try { this.items = JSON.parse(localStorage.getItem('rpg:inv') || '[]'); } catch { this.items = []; } }
}
