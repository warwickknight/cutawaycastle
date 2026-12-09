export type ControlName = 'left' | 'right' | 'up' | 'down' | 'jump' | 'interact' | 'shoot';

export class InputManager {
  private held: Record<ControlName, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    interact: false,
    shoot: false,
  };

  private prev: Record<ControlName, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    interact: false,
    shoot: false,
  };

  private keyHeld = new Set<string>();
  private touchHeld: Record<ControlName, boolean> = {
    left: false,
    right: false,
    up: false,
    down: false,
    jump: false,
    interact: false,
    shoot: false,
  };

  // Virtual thumb-joystick normalized vector (-1..1)
  public joyX = 0;
  public joyY = 0;
  private joyPointerId: number | null = null;

  public onToggleMap?: () => void;
  public onToggleJournal?: () => void;
  public onEscape?: () => void;

  constructor() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.resetAll);
    this.bindTouchButtons();
    this.bindJoystick();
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
    this.joyX = 0;
    this.joyY = 0;
    this.joyPointerId = null;
    const knob = document.getElementById('joystick-knob');
    const base = document.getElementById('joystick-base');
    if (knob) knob.style.transform = 'translate(0px, 0px)';
    if (base) base.classList.remove('active');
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

  private bindJoystick(): void {
    const zone = document.getElementById('joystick-zone');
    const base = document.getElementById('joystick-base');
    const knob = document.getElementById('joystick-knob');
    if (!zone || !base || !knob) return;

    const maxDist = 36;
    let originX = 0;
    let originY = 0;

    const updateStick = (clientX: number, clientY: number) => {
      let dx = clientX - originX;
      let dy = clientY - originY;
      const dist = Math.hypot(dx, dy);

      if (dist > maxDist) {
        dx = (dx / dist) * maxDist;
        dy = (dy / dist) * maxDist;
      }

      knob.style.transform = `translate(${Math.round(dx)}px, ${Math.round(dy)}px)`;
      this.joyX = dx / maxDist;
      this.joyY = dy / maxDist;

      // Directional thresholds with comfortable deadzone
      this.touchHeld.left = this.joyX < -0.24;
      this.touchHeld.right = this.joyX > 0.24;
      this.touchHeld.up = this.joyY < -0.45;
      this.touchHeld.down = this.joyY > 0.45;
      this.syncState();
    };

    const releaseStick = () => {
      this.joyPointerId = null;
      this.joyX = 0;
      this.joyY = 0;
      this.touchHeld.left = false;
      this.touchHeld.right = false;
      this.touchHeld.up = false;
      this.touchHeld.down = false;
      knob.style.transform = 'translate(0px, 0px)';
      // Return floating joystick smoothly to its resting spot
      base.style.left = '';
      base.style.top = '';
      base.style.bottom = '';
      base.classList.remove('active');
      this.syncState();
    };

    zone.addEventListener('pointerdown', (e: PointerEvent) => {
      e.preventDefault();
      this.joyPointerId = e.pointerId;
      try {
        zone.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if capture unavailable
      }
      // Move joystick center dynamically right under the player's thumb!
      const zRect = zone.getBoundingClientRect();
      const half = base.offsetWidth / 2;
      originX = e.clientX;
      originY = e.clientY;
      base.style.left = `${Math.round(e.clientX - zRect.left - half)}px`;
      base.style.top = `${Math.round(e.clientY - zRect.top - half)}px`;
      base.style.bottom = 'auto';
      base.classList.add('active');
      updateStick(e.clientX, e.clientY);
    });

    zone.addEventListener('pointermove', (e: PointerEvent) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });

    zone.addEventListener('pointerup', (e: PointerEvent) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      releaseStick();
    });

    zone.addEventListener('pointercancel', (e: PointerEvent) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      releaseStick();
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
    this.held.shoot =
      this.touchHeld.shoot || this.keyHeld.has('KeyF') || this.keyHeld.has('KeyX');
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
