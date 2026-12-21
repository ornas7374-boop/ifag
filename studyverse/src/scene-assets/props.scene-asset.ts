// Hand-sized study props. Each origin is the centre of its collider box, so a
// PhysicsShape Box with PROPS[...].size matches the visible object.

import {
  Group,
  MeshStandardMaterial,
  SphereGeometry,
  TorusGeometry,
  CircleGeometry,
  PlaneGeometry,
} from '@iwsdk/core';
import { MAT, bookMaterials, box, cyl, mesh, pageMaterial, shadows } from './kit.js';
import { globeTexture, ruledPaperTexture } from './textures.js';

export const PROPS = {
  book: { size: [0.17, 0.034, 0.235] as const },
  notebook: { size: [0.4, 0.014, 0.27] as const },
  mug: { size: [0.1, 0.098, 0.082] as const },
  pencil: { size: [0.18, 0.009, 0.009] as const },
  globe: { size: [0.22, 0.3, 0.22] as const },
};

export function createBook(colorIndex: number): Group {
  const g = new Group();
  g.name = 'Book';
  const [w, h, d] = PROPS.book.size;
  const cover = bookMaterials[colorIndex % bookMaterials.length];
  const c = 0.004;
  g.add(
    box('CoverTop', w, c, d, cover, 0, h / 2 - c / 2, 0),
    box('CoverBottom', w, c, d, cover, 0, -h / 2 + c / 2, 0),
    box('Spine', c * 1.5, h, d, cover, -w / 2 + c * 0.75, 0, 0),
    box('Pages', w - 0.01, h - 2 * c, d - 0.008, pageMaterial, 0.002, 0, 0),
    box('Band', 0.006, 0.0012, d + 0.0005, MAT.brass, -w / 2 + 0.03, h / 2 + 0.0004, 0),
  );
  return shadows(g, true);
}

/**
 * Open spiral-free notebook lying flat. Its writable face is the plane `NotebookPages`
 * (local XY, facing +Z before the -90 deg X turn), which the draw system paints into.
 */
export function createNotebook(): Group {
  const g = new Group();
  g.name = 'Notebook';
  const [w, h, d] = PROPS.notebook.size;
  const paperEdge = new MeshStandardMaterial({ color: '#f1ece1', roughness: 0.95 });
  const coverMat = new MeshStandardMaterial({ color: '#2f3b36', roughness: 0.8 });
  g.add(box('Cover', w + 0.012, 0.004, d + 0.012, coverMat, 0, -h / 2 + 0.002, 0));
  g.add(box('PageBlock', w, h - 0.004, d, paperEdge, 0, 0.002, 0));
  const pages = mesh(
    'NotebookPages',
    new PlaneGeometry(w, d),
    new MeshStandardMaterial({ map: ruledPaperTexture(), roughness: 0.92 }),
  );
  pages.rotation.x = -Math.PI / 2;
  pages.position.y = h / 2 + 0.0006;
  g.add(pages);
  return shadows(g, true);
}

export function createMug(): Group {
  const g = new Group();
  g.name = 'Mug';
  const h = PROPS.mug.size[1];
  const body = cyl('Body', 0.04, 0.037, h, MAT.ceramic, 32);
  const coffee = mesh('Coffee', new CircleGeometry(0.036, 28), new MeshStandardMaterial({ color: '#3a2417', roughness: 0.2 }));
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = h / 2 - 0.012;
  const handle = mesh('Handle', new TorusGeometry(0.024, 0.006, 10, 20, Math.PI), MAT.ceramic);
  handle.position.set(0.04, 0, 0);
  handle.rotation.z = -Math.PI / 2;
  g.add(body, coffee, handle);
  return shadows(g, true);
}

export function createPencil(): Group {
  const g = new Group();
  g.name = 'Pencil';
  const yellow = new MeshStandardMaterial({ color: '#d9a62e', roughness: 0.5 });
  const woodTip = new MeshStandardMaterial({ color: '#d8b48a', roughness: 0.8 });
  const body = cyl('Body', 0.0042, 0.0042, 0.15, yellow, 6);
  body.rotation.z = Math.PI / 2;
  const tip = cyl('Tip', 0.0005, 0.0042, 0.022, woodTip, 6);
  tip.rotation.z = Math.PI / 2;
  tip.position.x = -0.086;
  const ferrule = cyl('Ferrule', 0.0045, 0.0045, 0.012, MAT.brass, 10);
  ferrule.rotation.z = Math.PI / 2;
  ferrule.position.x = 0.081;
  g.add(body, tip, ferrule);
  return shadows(g, true);
}

export function createGlobe(): Group {
  const g = new Group();
  g.name = 'Globe';
  const h = PROPS.globe.size[1];
  const base = cyl('Base', 0.06, 0.07, 0.02, MAT.walnut, 28);
  base.position.y = -h / 2 + 0.01;
  const post = cyl('Post', 0.006, 0.006, 0.08, MAT.brass, 10);
  post.position.y = -h / 2 + 0.06;
  const sphere = mesh('Earth', new SphereGeometry(0.1, 40, 24), new MeshStandardMaterial({ map: globeTexture(), roughness: 0.55 }));
  sphere.position.y = 0.04;
  sphere.rotation.z = 0.41;
  const ring = mesh('Meridian', new TorusGeometry(0.108, 0.004, 8, 48, Math.PI * 1.2), MAT.brass);
  ring.position.y = 0.04;
  ring.rotation.set(0, Math.PI / 2, 0.41 - Math.PI * 0.1);
  g.add(base, post, sphere, ring);
  return shadows(g, true);
}

/** Wall clock. Hands are pivot groups named HourHand / MinuteHand / SecondHand. */
export function createWallClock(): Group {
  const g = new Group();
  g.name = 'WallClock';
  const r = 0.19;
  const rim = cyl('Rim', r + 0.012, r + 0.012, 0.04, MAT.frameDark, 48);
  rim.rotation.x = Math.PI / 2;
  const face = mesh('Face', new CircleGeometry(r, 48), new MeshStandardMaterial({ color: '#f2ede4', roughness: 0.8 }));
  face.position.z = 0.0205;
  g.add(rim, face);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const long = i % 3 === 0;
    const tick = box(`Tick${i}`, long ? 0.008 : 0.004, long ? 0.04 : 0.022, 0.002, MAT.frameDark, Math.sin(a) * (r - 0.035), Math.cos(a) * (r - 0.035), 0.022);
    tick.rotation.z = -a;
    g.add(tick);
  }
  const hand = (name: string, len: number, width: number, z: number, mat = MAT.frameDark) => {
    const pivot = new Group();
    pivot.name = name;
    pivot.position.z = z;
    pivot.add(box(`${name}Blade`, width, len, 0.002, mat, 0, len / 2 - 0.015, 0));
    return pivot;
  };
  g.add(
    hand('HourHand', 0.1, 0.009, 0.025),
    hand('MinuteHand', 0.15, 0.006, 0.028),
    hand('SecondHand', 0.16, 0.0025, 0.031, new MeshStandardMaterial({ color: '#b23a2a' })),
  );
  const cap = cyl('Cap', 0.008, 0.008, 0.006, MAT.brass, 16);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = 0.034;
  g.add(cap);
  return shadows(g, false, false);
}
