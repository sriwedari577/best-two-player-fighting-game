// Ashfall Arena: keyboard input for both players plus scripted staged input.
// One file, one job: turn raw keys into per-player intents, edge-triggered.

export const PLAYER_KEYS = [
  { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', jab: 'KeyF', heavy: 'KeyG', special: 'KeyR' },
  { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', jab: 'Comma', heavy: 'Period', special: 'Slash' },
];

export class Input {
  constructor() {
    this.down = new Set();
    this.prev = new Set();
    this.scripted = [null, null];
    this.onKeyDown = (e) => {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
      this.down.add(e.code);
    };
    this.onKeyUp = (e) => { this.down.delete(e.code); };
  }

  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }

  setScripted(player, intent) {
    this.scripted[player] = intent;
  }

  intent(player) {
    const scripted = this.scripted[player];
    if (scripted) return scripted;
    const keys = PLAYER_KEYS[player];
    const held = (code) => this.down.has(code);
    const pressed = (code) => this.down.has(code) && !this.prev.has(code);
    return {
      left: held(keys.left),
      right: held(keys.right),
      jump: pressed(keys.jump),
      block: held(keys.block),
      jab: pressed(keys.jab),
      heavy: pressed(keys.heavy),
      special: pressed(keys.special),
    };
  }

  confirmPressed() {
    return this.down.has('Enter') && !this.prev.has('Enter');
  }

  endTick() {
    this.prev = new Set(this.down);
  }
}
