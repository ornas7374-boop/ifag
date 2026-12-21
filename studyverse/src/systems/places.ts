import {
  AssetManager,
  createSystem,
  DirectionalLightComponent,
  type Entity,
  HemisphereLightComponent,
  IBLGradient,
  IBLTexture,
  Matrix4,
  Quaternion,
  Mesh,
  MeshBasicMaterial,
  type MeshStandardMaterial,
  PointLightComponent,
  RepeatWrapping,
  SphereGeometry,
  SRGBColorSpace,
  type Texture,
  Transform,
  type UIKit,
  Vector3,
  Visibility,
} from '@iwsdk/core';
import { MAT } from '../scene-assets/kit.js';
import { PLACES, type StudyPlace } from '../study/content.js';
import { EnvScope, StudySession } from '../study/components.js';
import { bindPanel } from './panel.js';

const PANEL_ID = 'places-panel';
type RGBA = [number, number, number, number];
const ROOM_IBL = {
  sky: [0.78, 0.8, 0.86, 1] as RGBA,
  equator: [0.82, 0.76, 0.68, 1] as RGBA,
  ground: [0.42, 0.33, 0.25, 1] as RGBA,
  intensity: 0.55,
};
const SKY_RADIUS = 250;
const base = (file: string) => `${import.meta.env.BASE_URL}${file}`;

/** Builds a sphere around the viewer that shows a 360° photo; below `height` it flattens into a floor at y = 0. */
function photoSphere(height: number): Mesh {
  const geometry = new SphereGeometry(SKY_RADIUS, 256, 128);
  geometry.scale(1, 1, -1);
  if (height > 0) {
    const pos = geometry.getAttribute('position');
    const tmp = new Vector3();
    const y1 = (-height * 3) / 2;
    for (let i = 0; i < pos.count; i++) {
      tmp.fromBufferAttribute(pos, i);
      if (tmp.y < 0) {
        const f = tmp.y < y1 ? -height / tmp.y : 1 - (tmp.y * tmp.y) / (3 * y1 * y1);
        tmp.multiplyScalar(f);
        tmp.toArray(pos.array, 3 * i);
      }
    }
    pos.needsUpdate = true;
  }
  const mesh = new Mesh(geometry, new MeshBasicMaterial({ depthWrite: false, toneMapped: false }));
  mesh.name = 'PlacePhoto';
  mesh.renderOrder = -10;
  mesh.position.y = height;
  return mesh;
}

/** Real materials and the five study places: the room with its valley window, three photo places and orbit. */
export class PlacesSystem extends createSystem({
  sessions: { required: [StudySession] },
  scoped: { required: [EnvScope] },
}) {
  private shown: string | null = null;
  private applying = 0;
  private skies = new Map<string, Mesh>();
  private skyEntities = new Map<string, Entity>();
  private rows: { row?: UIKit.Text; dot?: UIKit.Text }[] = [];
  private earth: { surface?: Mesh; clouds?: Mesh } = {};
  private sunHome: { pos: number[]; rot: number[] } | null = null;
  private m4 = new Matrix4();
  private q = new Quaternion();
  private from = new Vector3();
  private target = new Vector3(0, 0.8, -0.8);
  private up = new Vector3(0, 1, 0);

  init(): void {
    const { el, on } = bindPanel(this.world, PANEL_ID, this.cleanupFuncs);
    PLACES.forEach((place, i) => {
      this.rows.push({ row: el(`place-${i}`), dot: el(`place-${i}-dot`) });
      on(`place-${i}`, () => this.choose(place.id));
    });
    void this.dressMaterials();
  }

  /** Switch place; also used by the HTML picker on the flat page. */
  choose(id: StudyPlace['id']): void {
    for (const e of this.queries.sessions.entities) e.setValue(StudySession, 'environment', id);
  }

  update(delta: number): void {
    const session = this.queries.sessions.entities.values().next().value as Entity | undefined;
    const id = (session?.getValue(StudySession, 'environment') as string | undefined) ?? 'room';
    if (id !== this.shown) {
      this.shown = id;
      void this.apply(PLACES.find((p) => p.id === id) ?? PLACES[0]);
    }
    if (this.earth.surface) this.earth.surface.rotation.y += delta * 0.004;
    if (this.earth.clouds) this.earth.clouds.rotation.y += delta * 0.006;
  }

  private async apply(place: StudyPlace): Promise<void> {
    const ticket = ++this.applying;
    let sky: Mesh | undefined;
    if (place.photo) {
      sky = await this.sky(place);
      if (ticket !== this.applying) return;
    }
    for (const [key, entity] of this.skyEntities) entity.setValue(Visibility, 'isVisible', key === place.id);

    const inRoom = place.id === 'room';
    for (const e of this.queries.scoped.entities) {
      const only = e.getValue(EnvScope, 'only');
      e.setValue(Visibility, 'isVisible', only === 'room' ? inRoom : place.id === 'space');
    }

    const root = this.world.activeLevel.value;
    if (root) {
      if (inRoom || !place.photo) {
        if (root.hasComponent(IBLTexture)) root.removeComponent(IBLTexture);
        if (!root.hasComponent(IBLGradient)) root.addComponent(IBLGradient, ROOM_IBL);
      }
      if (place.photo) {
        if (root.hasComponent(IBLGradient)) root.removeComponent(IBLGradient);
        const src = base(place.photo);
        if (!root.hasComponent(IBLTexture)) root.addComponent(IBLTexture, { src, intensity: place.ibl });
        else {
          root.setValue(IBLTexture, 'src', src);
          root.setValue(IBLTexture, 'intensity', place.ibl);
          root.setValue(IBLTexture, '_needsUpdate', true);
        }
        const rot = root.getVectorView(IBLTexture, 'rotation');
        rot[1] = (place.yaw * Math.PI) / 180;
      }
    }

    const sun = this.world.getSceneEntity('sun');
    if (sun) {
      const pos = sun.getVectorView(Transform, 'position');
      const rot = sun.getVectorView(Transform, 'orientation');
      this.sunHome ??= { pos: Array.from(pos), rot: Array.from(rot) };
      if (place.sunFrom) {
        this.from.fromArray(place.sunFrom);
        this.q.setFromRotationMatrix(this.m4.lookAt(this.from, this.target, this.up));
        pos.set(place.sunFrom);
        rot.set([this.q.x, this.q.y, this.q.z, this.q.w]);
      } else {
        pos.set(this.sunHome.pos);
        rot.set(this.sunHome.rot);
      }
    }
    sun?.setValue(DirectionalLightComponent, 'intensity', place.sun.intensity);
    sun?.setValue(DirectionalLightComponent, 'color', place.sun.color);
    this.world.getSceneEntity('fill')?.setValue(HemisphereLightComponent, 'intensity', place.fill);
    this.world.getSceneEntity('ceiling-light')?.setValue(PointLightComponent, 'intensity', inRoom ? 3.2 : 0);
    this.world.renderer.toneMappingExposure = place.exposure;

    PLACES.forEach((p, i) => {
      const on = p.id === place.id;
      this.rows[i]?.row?.setProperties({ backgroundColor: on ? '#2c2a25' : '#23221f' });
      this.rows[i]?.dot?.setProperties({ backgroundColor: on ? '#c9a66b' : '#4a463f' });
    });
    document.querySelectorAll<HTMLButtonElement>('[data-place]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.place === place.id));
    });
  }

  /** The photo sphere for a place, built once and kept hidden while another place shows. */
  private async sky(place: StudyPlace): Promise<Mesh> {
    const ready = this.skies.get(place.id);
    if (ready) return ready;
    const map = await AssetManager.loadTexture(base(place.photo as string), `place-${place.id}`);
    map.colorSpace = SRGBColorSpace;
    map.anisotropy = 8;
    const mesh = photoSphere(place.photoHeight);
    mesh.rotation.y = (place.yaw * Math.PI) / 180;
    (mesh.material as MeshBasicMaterial).map = map;
    const entity = this.world.createTransformEntity(mesh);
    this.skies.set(place.id, mesh);
    this.skyEntities.set(place.id, entity);
    return mesh;
  }

  /** Swaps the procedural stand-in textures for scanned PBR sets, the valley photo and the Earth maps. */
  private async dressMaterials(): Promise<void> {
    const ids = [
      'floor-diff', 'floor-nor', 'floor-rough',
      'plaster-diff', 'plaster-nor', 'plaster-rough',
      'walnut-diff', 'walnut-nor', 'walnut-rough',
      'view-valley', 'earth', 'earth-normal', 'earth-clouds', 'moon',
    ] as const;
    const tex: Record<string, Texture> = {};
    await Promise.all(
      ids.map(async (id) => {
        tex[id] = await AssetManager.loadTextureById(`tex-${id}`);
      }),
    );
    const pbr = (m: MeshStandardMaterial, set: string, rx: number, ry: number, color: string) => {
      const diff = tex[`${set}-diff`].clone();
      const nor = tex[`${set}-nor`].clone();
      const rough = tex[`${set}-rough`].clone();
      diff.colorSpace = SRGBColorSpace;
      for (const t of [diff, nor, rough]) {
        t.wrapS = t.wrapT = RepeatWrapping;
        t.repeat.set(rx, ry);
        t.anisotropy = 8;
        t.needsUpdate = true;
      }
      m.map = diff;
      m.normalMap = nor;
      m.roughnessMap = rough;
      m.roughness = 1;
      m.color.set(color);
      m.needsUpdate = true;
    };
    pbr(MAT.oakFloor, 'floor', 2.4, 2.2, '#ffffff');
    pbr(MAT.plaster, 'plaster', 2.2, 1.4, '#f6f2ec');
    pbr(MAT.plasterShade, 'plaster', 1.6, 1.4, '#e6e0d6');
    pbr(MAT.walnut, 'walnut', 1, 0.5, '#c28a5c');

    const view = this.world.getSceneObject('study-room-shell')?.getObjectByName('WindowView') as Mesh | undefined;
    if (view) {
      const map = tex['view-valley'];
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = 8;
      const m = view.material as MeshBasicMaterial;
      m.map = map;
      m.toneMapped = false;
      m.color.set('#ffffff');
      m.needsUpdate = true;
    }

    const earth = this.world.getSceneObject('earth');
    const surface = earth?.getObjectByName('EarthSurface') as Mesh | undefined;
    const clouds = earth?.getObjectByName('EarthClouds') as Mesh | undefined;
    const moon = earth?.getObjectByName('Moon') as Mesh | undefined;
    if (surface) {
      const m = surface.material as MeshStandardMaterial;
      tex.earth.colorSpace = SRGBColorSpace;
      m.map = tex.earth;
      m.normalMap = tex['earth-normal'];
      m.needsUpdate = true;
      this.earth.surface = surface;
    }
    if (clouds) {
      const m = clouds.material as MeshStandardMaterial;
      m.alphaMap = tex['earth-clouds'];
      m.needsUpdate = true;
      this.earth.clouds = clouds;
    }
    if (moon) {
      tex.moon.colorSpace = SRGBColorSpace;
      (moon.material as MeshStandardMaterial).map = tex.moon;
      (moon.material as MeshStandardMaterial).needsUpdate = true;
    }
  }
}
