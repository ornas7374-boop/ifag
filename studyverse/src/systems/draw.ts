import {
  CanvasTexture,
  createSystem,
  type Entity,
  type Mesh,
  MeshStandardMaterial,
  type Object3D,
  SRGBColorSpace,
  type UIKit,
  Vector3,
} from '@iwsdk/core';
import { DrawSurface, InkColor, Marker } from '../study/components.js';
import { bindPanel } from './panel.js';
import { pointerState } from './pointer-state.js';

type Ink = (typeof InkColor)[keyof typeof InkColor];
const INK: Record<Ink, string> = { black: '#1d1f24', blue: '#1f4fb8', red: '#c8322b' };
/** A marker end closer than this to the surface (or pushed up to PUSH behind it) draws. */
const CONTACT = 0.012;
const PUSH = 0.05;

interface UV {
  x: number;
  y: number;
}
interface PointerEventLike {
  uv?: UV;
  pointerId: number;
  target?: { setPointerCapture?: (id: number) => void };
}

interface Pad {
  entity: Entity;
  mesh: Mesh;
  ctx: CanvasRenderingContext2D;
  texture: CanvasTexture;
  w: number;
  h: number;
  metresW: number;
  metresH: number;
  ruled: boolean;
  dirty: boolean;
  pointerDown: boolean;
  pointerLast: UV | null;
  markerTouching: boolean;
  markerLast: UV;
  shownClear: number;
  shownInk: Ink | null;
  swatches: Partial<Record<Ink, UIKit.Text>>;
}

/**
 * Writing surfaces (notebook pages, whiteboard). Strokes come from pointer events on the
 * surface mesh (mouse, laptop pen, touch, controller or hand ray) and from Marker tips
 * touching it. Each surface paints into its own canvas texture.
 */
export class DrawSystem extends createSystem({
  surfaces: { required: [DrawSurface] },
  markers: { required: [Marker] },
}) {
  private pads: Pad[] = [];
  private v!: Vector3;

  init(): void {
    this.v = new Vector3();
    this.queries.surfaces.subscribe('qualify', (e) => this.attach(e));
    for (const e of this.queries.surfaces.entities) this.attach(e);
  }

  private attach(entity: Entity): void {
    if (this.pads.some((p) => p.entity === entity)) return;
    const name = entity.getValue(DrawSurface, 'surface') ?? 'BoardSurface';
    const target = entity.object3D?.getObjectByName(name) as Mesh | undefined;
    if (!target) return;
    const metresW = entity.getValue(DrawSurface, 'width') ?? 1;
    const metresH = entity.getValue(DrawSurface, 'height') ?? 1;
    const w = entity.getValue(DrawSurface, 'pixels') ?? 2048;
    const h = Math.round((w * metresH) / metresW);
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = 8;
    const old = target.material as MeshStandardMaterial;
    target.material = new MeshStandardMaterial({ map: texture, roughness: old.roughness ?? 0.6 });
    const pad: Pad = {
      entity,
      mesh: target,
      ctx,
      texture,
      w,
      h,
      metresW,
      metresH,
      ruled: entity.getValue(DrawSurface, 'paper') === 'ruled',
      dirty: true,
      pointerDown: false,
      pointerLast: null,
      markerTouching: false,
      markerLast: { x: 0, y: 0 },
      shownClear: entity.getValue(DrawSurface, 'clearCount') ?? 0,
      shownInk: null,
      swatches: {},
    };
    this.wipe(pad);
    this.listen(pad);
    const panelId = entity.getValue(DrawSurface, 'panel') ?? '';
    if (panelId) {
      const { el, on } = bindPanel(this.world, panelId, this.cleanupFuncs);
      for (const ink of Object.values(InkColor)) {
        pad.swatches[ink] = el(`ink-${ink}`);
        on(`ink-${ink}`, () => entity.setValue(DrawSurface, 'ink', ink));
      }
      on('board-clear', () =>
        entity.setValue(DrawSurface, 'clearCount', (entity.getValue(DrawSurface, 'clearCount') ?? 0) + 1),
      );
    }
    this.pads.push(pad);
  }

  private listen(pad: Pad): void {
    const obj = pad.mesh as Object3D & {
      addEventListener(type: string, fn: (e: PointerEventLike) => void): void;
      removeEventListener(type: string, fn: (e: PointerEventLike) => void): void;
    };
    const down = (e: PointerEventLike) => {
      if (!e.uv) return;
      e.target?.setPointerCapture?.(e.pointerId);
      pad.pointerDown = true;
      pad.pointerLast = null;
      pointerState.drawing = true;
      this.stroke(pad, e.uv, null);
      pad.pointerLast = { x: e.uv.x, y: e.uv.y };
      this.countStroke(pad);
    };
    const move = (e: PointerEventLike) => {
      if (!pad.pointerDown || !e.uv) return;
      this.stroke(pad, e.uv, pad.pointerLast);
      pad.pointerLast = { x: e.uv.x, y: e.uv.y };
    };
    const up = () => {
      pad.pointerDown = false;
      pad.pointerLast = null;
      pointerState.drawing = false;
    };
    obj.addEventListener('pointerdown', down);
    obj.addEventListener('pointermove', move);
    obj.addEventListener('pointerup', up);
    obj.addEventListener('pointerleave', up);
    this.cleanupFuncs.push(() => {
      obj.removeEventListener('pointerdown', down);
      obj.removeEventListener('pointermove', move);
      obj.removeEventListener('pointerup', up);
      obj.removeEventListener('pointerleave', up);
    });
  }

  private countStroke(pad: Pad): void {
    pad.entity.setValue(DrawSurface, 'strokes', (pad.entity.getValue(DrawSurface, 'strokes') ?? 0) + 1);
  }

  /** Draws from `from` (or a dot) to `uv`, both in texture UV space. */
  private stroke(pad: Pad, uv: UV, from: UV | null): void {
    const ink = (pad.entity.getValue(DrawSurface, 'ink') ?? InkColor.Black) as Ink;
    const ctx = pad.ctx;
    const x = uv.x * pad.w;
    const y = (1 - uv.y) * pad.h;
    ctx.strokeStyle = INK[ink];
    ctx.lineWidth = Math.max(3, pad.w / 380);
    ctx.beginPath();
    if (from) ctx.moveTo(from.x * pad.w, (1 - from.y) * pad.h);
    else ctx.moveTo(x - 0.5, y);
    ctx.lineTo(x, y);
    ctx.stroke();
    pad.dirty = true;
  }

  private wipe(pad: Pad): void {
    const { ctx, w, h } = pad;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (!pad.ruled) {
      ctx.fillStyle = '#fbfbf8';
      ctx.fillRect(0, 0, w, h);
    } else {
      ctx.fillStyle = '#f7f3ea';
      ctx.fillRect(0, 0, w, h);
      const gap = h / 26;
      ctx.strokeStyle = '#c3d1e6';
      ctx.lineWidth = Math.max(1.5, w / 900);
      for (let y = gap * 2.4; y < h - gap * 0.6; y += gap) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.strokeStyle = '#e3a3a0';
      for (const x of [w * 0.07, w * 0.57]) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      const shade = ctx.createLinearGradient(w * 0.46, 0, w * 0.54, 0);
      shade.addColorStop(0, 'rgba(60,45,30,0)');
      shade.addColorStop(0.5, 'rgba(60,45,30,0.16)');
      shade.addColorStop(1, 'rgba(60,45,30,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(w * 0.46, 0, w * 0.08, h);
    }
    pad.dirty = true;
  }

  update(): void {
    for (const pad of this.pads) {
      const e = pad.entity;
      const clears = e.getValue(DrawSurface, 'clearCount') ?? 0;
      if (clears !== pad.shownClear) {
        pad.shownClear = clears;
        e.setValue(DrawSurface, 'strokes', 0);
        this.wipe(pad);
      }
      const ink = (e.getValue(DrawSurface, 'ink') ?? InkColor.Black) as Ink;
      if (ink !== pad.shownInk) {
        pad.shownInk = ink;
        for (const key of Object.keys(pad.swatches) as Ink[]) {
          pad.swatches[key]?.setProperties({ borderColor: key === ink ? '#f4efe6' : '#3a3833' });
        }
      }
      this.markerContact(pad);
      if (pad.dirty) {
        pad.texture.needsUpdate = true;
        pad.dirty = false;
      }
    }
  }

  /** Physical marker on the surface: the end nearest the face draws while within CONTACT. */
  private markerContact(pad: Pad): void {
    let best = Infinity;
    let u = 0;
    let v = 0;
    for (const m of this.queries.markers.entities) {
      const obj = m.object3D;
      if (!obj) continue;
      const tip = m.getValue(Marker, 'tipOffset') ?? 0.07;
      const alongX = !!m.getValue(Marker, 'alongX');
      for (let sign = -1; sign <= 1; sign += 2) {
        if (alongX) this.v.set(tip * sign, 0, 0);
        else this.v.set(0, tip * sign, 0);
        obj.localToWorld(this.v);
        pad.mesh.worldToLocal(this.v);
        const gap = this.v.z;
        if (gap > CONTACT || gap < -PUSH) continue;
        if (Math.abs(this.v.x) > pad.metresW / 2 || Math.abs(this.v.y) > pad.metresH / 2) continue;
        if (Math.abs(gap) < best) {
          best = Math.abs(gap);
          u = this.v.x / pad.metresW + 0.5;
          v = this.v.y / pad.metresH + 0.5;
        }
      }
    }
    if (best === Infinity) {
      pad.markerTouching = false;
      return;
    }
    const uv = { x: u, y: v };
    this.stroke(pad, uv, pad.markerTouching ? pad.markerLast : null);
    if (!pad.markerTouching) this.countStroke(pad);
    pad.markerLast.x = u;
    pad.markerLast.y = v;
    pad.markerTouching = true;
  }
}
