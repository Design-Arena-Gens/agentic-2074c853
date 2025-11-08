type Choice = { text: string; next?: string; effect?: () => void };

const DIALOGUE_DATA: Record<string, { text: string; choices: Choice[] }> = {
  'main:intro': {
    text: 'A whisper from the shrine: The forest watches. Will you help restore the fallen light? ',
    choices: [
      { text: 'Yes, guide me.', next: 'main:accept', effect: () => (window as any).__scene.quests.start('restore-light') },
      { text: 'No, I walk alone.', next: 'main:decline' }
    ]
  },
  'main:accept': {
    text: 'Seek the ember within the cave. Return when its warmth touches your hands.',
    choices: [ { text: 'I will.', effect: () => {} } ]
  },
  'main:decline': {
    text: 'Even alone, a path still finds you. When you are ready, return.',
    choices: [ { text: '...'} ]
  }
};

export class DialogueSystem {
  scene: Phaser.Scene;
  quests: any;
  constructor(scene: Phaser.Scene, quests: any) { this.scene = scene; this.quests = quests; }

  start(id: string) {
    const ui = (this.scene.game as any).__ui;
    const box = ui.dialogue as HTMLElement;
    const text = document.getElementById('dialogue-text')!;
    const choicesEl = document.getElementById('dialogue-choices')!;

    const showNode = (nodeId: string) => {
      const node = DIALOGUE_DATA[nodeId];
      if (!node) return this.end();
      text.textContent = node.text;
      choicesEl.innerHTML = '';
      node.choices.forEach((c) => {
        const btn = document.createElement('button');
        btn.className = 'ui-button'; btn.textContent = c.text;
        btn.onclick = () => { if (c.effect) c.effect(); if (c.next) showNode(c.next); else this.end(); };
        choicesEl.appendChild(btn);
      });
      ui.showDialogue(true);
    };

    showNode(id);
  }

  end() {
    const ui = (this.scene.game as any).__ui;
    ui.showDialogue(false);
  }
}
