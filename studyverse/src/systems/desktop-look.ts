import { createSystem, Euler, VisibilityState } from '@iwsdk/core';
import { pointerState } from './pointer-state.js';

const ROOM = { minX: -2.2, maxX: 2.2, minZ: -1.9, maxZ: 1.9 };
const LOOK_SPEED = 0.0042;
const WALK_SPEED = 1.4;
const DRAG_START = 5;
const MAX_PITCH = 1.25;

/**
 * Browser preview controls (not used in a headset): drag with the mouse, pen or a finger to
 * look left, right, up and down, and walk with WASD or the arrow keys. A drag that starts on a
 * writing surface writes instead of turning.
 */
export class DesktopLookSystem extends createSystem({}) {
  private yaw = 0;
  private pitch = 0;
  private seeded = false;
  private dragging = false;
  private pressed = false;
  private startX = 0;
  private startY = 0;
  private lastX = 0;
  private lastY = 0;
  private keys = new Set<string>();
  private euler!: Euler;

  init(): void {
    this.euler = new Euler(0, 0, 0, 'YXZ');
    const canvas = this.world.renderer.domElement;
    canvas.style.touchAction = 'none';
    const down = (e: PointerEvent) => {
      e.preventDefault();
      this.pressed = true;
      this.dragging = false;
      this.startX = this.lastX = e.clientX;
      this.startY = this.lastY = e.clientY;
    };
    const move = (e: PointerEvent) => {
      if (!this.pressed) return;
      if (!this.dragging) {
        const far = Math.hypot(e.clientX - this.startX, e.clientY - this.startY) > DRAG_START;
        if (!far || pointerState.drawing) return;
        this.dragging = true;
        canvas.style.cursor = 'grabbing';
      }
      this.yaw += (e.clientX - this.lastX) * LOOK_SPEED;
      this.pitch += (e.clientY - this.lastY) * LOOK_SPEED;
      this.pitch = Math.max(-MAX_PITCH, Math.min(MAX_PITCH, this.pitch));
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    };
    const up = () => {
      // A stroke that ends off the page surface never sees its own pointerup there: end it here.
      pointerState.drawing = false;
      this.pressed = false;
      this.dragging = false;
      canvas.style.cursor = '';
    };
    const keyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement | null)?.tagName === 'INPUT') return;
      this.keys.add(e.code);
    };
    const keyUp = (e: KeyboardEvent) => this.keys.delete(e.code);
    const blur = () => this.keys.clear();
    canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);
    this.cleanupFuncs.push(() => {
      canvas.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
    });
  }

  update(delta: number): void {
    if (this.world.visibilityState.peek() !== VisibilityState.NonImmersive) {
      this.seeded = false;
      return;
    }
    const cam = this.world.camera;
    if (!this.seeded) {
      this.euler.setFromQuaternion(cam.quaternion, 'YXZ');
      this.yaw = -this.euler.y;
      this.pitch = -this.euler.x;
      this.seeded = true;
    }
    const k = this.keys;
    const fwd = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    const side = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    if (fwd || side) {
      const step = WALK_SPEED * Math.min(delta, 0.1);
      const sin = Math.sin(this.yaw);
      const cos = Math.cos(this.yaw);
      const x = cam.position.x + (sin * fwd + cos * side) * step;
      const z = cam.position.z + (-cos * fwd + sin * side) * step;
      cam.position.x = Math.max(ROOM.minX, Math.min(ROOM.maxX, x));
      cam.position.z = Math.max(ROOM.minZ, Math.min(ROOM.maxZ, z));
    }
    this.euler.set(-this.pitch, -this.yaw, 0, 'YXZ');
    cam.quaternion.setFromEuler(this.euler);
  }
}
