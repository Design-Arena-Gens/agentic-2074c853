export type QuestState = 'locked' | 'active' | 'completed';

export class QuestSystem {
  scene: Phaser.Scene;
  state: Record<string, QuestState> = {};
  constructor(scene: Phaser.Scene) { this.scene = scene; }

  isCompleted(id: string) { return this.state[id] === 'completed'; }
  isActive(id: string) { return this.state[id] === 'active'; }

  start(id: string) {
    this.state[id] = 'active';
    this.scene.game.events.emit('ui:toast', `Quest started: ${id}`);
    this.save();
  }

  complete(id: string) {
    this.state[id] = 'completed';
    this.scene.game.events.emit('ui:toast', `Quest completed: ${id}`);
    this.save();
  }

  save() { localStorage.setItem('rpg:quests', JSON.stringify(this.state)); }
  load() { try { this.state = JSON.parse(localStorage.getItem('rpg:quests') || '{}'); } catch { this.state = {}; } }
}
