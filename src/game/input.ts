export type ControlName = 'left' | 'right' | 'up' | 'down' | 'jump' | 'interact';

export class InputManager {
  private held: Record<ControlName, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    interact: false,
  };

  private prev: Record<ControlName, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    interact: false,
  };

  private keyHeld = new Set<string>();
  private touchHeld: Record<ControlName, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    interact: false,
  };

  public onToggleMap?: () => void;
  public onToggleJournal?: () => void;
  public onEscape?: () => void;

  constructor() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.resetAll);
    this.bindTouchButtons();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)
    ) {
      e.preventDefault();
    }
    if (code === 'KeyM' && !e.repeat) {
      this.onToggleMap?.();
      return;
    }
    if (code === 'KeyJ' && !e.repeat) {
      this.onToggleJournal?.();
      return;
    }
    if (code === 'Escape' && !e.repeat) {
      this.onEscape?.();
      return;
    }
    this.keyHeld.add(code);
    this.syncState();
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keyHeld.delete(e.code);
    this.syncState();
  };

  private resetAll = (): void => {
    this.keyHeld.clear();
    (Object.keys(this.touchHeld) as ControlName[]).forEach((k) => {
      this.touchHeld[k] = false;
    });
    this.syncState();
  };

  private bindTouchButtons(): void {
    const buttons = document.querySelectorAll<HTMLButtonElement>('[data-control]');
    buttons.forEach((btn) => {
      const ctrl = btn.dataset.control as ControlName;
      if (!ctrl) return;

      const press = (e: Event) => {
        e.preventDefault();
        this.touchHeld[ctrl] = true;
        btn.classList.add('pressed');
        this.syncState();
      };

      const release = (e: Event) => {
        e.preventDefault();
        this.touchHeld[ctrl] = false;
        btn.classList.remove('pressed');
        this.syncState();
      };

      btn.addEventListener('pointerdown', press);
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    });
  }

  private syncState(): void {
    this.held.left =
      this.touchHeld.left || this.keyHeld.has('ArrowLeft') || this.keyHeld.has('KeyA');
    this.held.right =
      this.touchHeld.right || this.keyHeld.has('ArrowRight') || this.keyHeld.has('KeyD');
    this.held.up =
      this.touchHeld.up || this.keyHeld.has('ArrowUp') || this.keyHeld.has('KeyW');
    this.held.down =
      this.touchHeld.down || this.keyHeld.has('ArrowDown') || this.keyHeld.has('KeyS');
    this.held.jump =
      this.touchHeld.jump || this.keyHeld.has('Space') || this.keyHeld.has('KeyZ');
    this.held.interact =
      this.touchHeld.interact || this.keyHeld.has('KeyE') || this.keyHeld.has('Enter');
  }

  public isDown(ctrl: ControlName): boolean {
    return this.held[ctrl];
  }

  public justPressed(ctrl: ControlName): boolean {
    return this.held[ctrl] && !this.prev[ctrl];
  }

  public endFrame(): void {
    (Object.keys(this.held) as ControlName[]).forEach((k) => {
      this.prev[k] = this.held[k];
    });
  }
}
