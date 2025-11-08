import Phaser from 'phaser';
import { gsap } from 'gsap';

export class UIScene extends Phaser.Scene {
  constructor() { super('ui'); }
  create() {
    const inv = document.getElementById('inventory-panel')!;
    const grid = document.getElementById('inventory-grid')!;
    const toast = document.getElementById('toast')!;
    const dialogue = document.getElementById('dialogue')!;

    const showToast = (text: string) => {
      toast.textContent = text;
      toast.style.display = 'block';
      gsap.killTweensOf(toast);
      gsap.fromTo(toast, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .25, ease: 'power2.out' })
        .then(() => gsap.to(toast, { delay: 1.5, opacity: 0, duration: .35 }).then(() => toast.style.display = 'none'));
    };

    this.game.events.on('ui:toast', showToast);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.game.events.off('ui:toast', showToast));

    // expose UI helpers
    (this.game as any).__ui = {
      inv, grid, toast, dialogue,
      showInventory: (show: boolean) => {
        inv.style.display = show ? 'block' : 'none';
        if (show) gsap.fromTo(inv, { y: -10, opacity: 0 }, { y: 0, opacity: 1, duration: .25 });
      },
      showDialogue: (show: boolean) => {
        dialogue.style.display = show ? 'block' : 'none';
        if (show) gsap.fromTo(dialogue, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .25 });
      }
    };
  }
}
