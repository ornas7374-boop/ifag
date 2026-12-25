// Study furniture: desk, chair, bookshelf with books, desk lamp and a floor plant.
// Every origin is at floor contact; the front of each piece faces +Z.

import { ConeGeometry, Group, SphereGeometry } from '@iwsdk/core';
import { MAT, bookMaterials, box, cyl, mesh, pageMaterial, shadows } from './kit.js';
import { seededRandom } from './textures.js';

export const DESK = { width: 1.5, depth: 0.72, surface: 0.76 };

export function createDesk(): Group {
  const g = new Group();
  g.name = 'StudyDesk';
  const { width, depth, surface } = DESK;
  const th = 0.035;
  g.add(box('Top', width, th, depth, MAT.walnut, 0, surface - th / 2, 0));
  const legH = surface - th;
  const lx = width / 2 - 0.06;
  const lz = depth / 2 - 0.06;
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    g.add(box(`Leg${sx}${sz}`, 0.035, legH, 0.035, MAT.steel, sx * lx, legH / 2, sz * lz));
  }
  g.add(
    box('RailBack', width - 0.12, 0.05, 0.02, MAT.steel, 0, surface - th - 0.06, -lz),
    box('RailLeft', 0.02, 0.05, depth - 0.12, MAT.steel, -lx, surface - th - 0.06, 0),
    box('RailRight', 0.02, 0.05, depth - 0.12, MAT.steel, lx, surface - th - 0.06, 0),
    box('Drawer', 0.5, 0.07, depth - 0.16, MAT.walnut, 0.36, surface - th - 0.045, 0.02),
    box('DrawerPull', 0.12, 0.012, 0.012, MAT.brass, 0.36, surface - th - 0.045, depth / 2 - 0.05),
  );
  return shadows(g, true);
}

export function createChair(): Group {
  const g = new Group();
  g.name = 'StudyChair';
  const seatY = 0.46;
  g.add(box('Seat', 0.46, 0.04, 0.44, MAT.walnut, 0, seatY - 0.02, 0));
  g.add(box('Cushion', 0.42, 0.035, 0.4, MAT.linen, 0, seatY + 0.017, 0.005));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const leg = cyl(`Leg${sx}${sz}`, 0.014, 0.012, seatY - 0.04, MAT.steel, 10);
    leg.position.set(sx * 0.19, (seatY - 0.04) / 2, sz * 0.18);
    g.add(leg);
  }
  // Backrest on the +Z side: the chair faces -Z toward the desk.
  const back = box('Backrest', 0.44, 0.22, 0.03, MAT.walnut, 0, seatY + 0.36, 0.2);
  back.rotation.x = 0.12;
  g.add(back);
  for (const sx of [-1, 1]) {
    g.add(box(`BackPost${sx}`, 0.025, 0.42, 0.025, MAT.steel, sx * 0.19, seatY + 0.2, 0.19));
  }
  return shadows(g, true);
}

export function createBookshelf(): Group {
  const g = new Group();
  g.name = 'Bookshelf';
  const w = 0.92;
  const h = 1.92;
  const d = 0.32;
  const t = 0.025;
  g.add(
    box('SideL', t, h, d, MAT.walnut, -w / 2 + t / 2, h / 2, 0),
    box('SideR', t, h, d, MAT.walnut, w / 2 - t / 2, h / 2, 0),
    box('Back', w, h, 0.01, MAT.plasterShade, 0, h / 2, -d / 2 + 0.005),
  );
  const rand = seededRandom(77);
  const shelves = 5;
  for (let i = 0; i <= shelves; i++) {
    const y = 0.06 + (i * (h - 0.08)) / shelves;
    g.add(box(`Shelf${i}`, w - 2 * t, t, d - 0.01, MAT.walnut, 0, y, 0.005));
    if (i === shelves) break;
    // Fill most of each shelf with upright books, leaving a gap on some.
    let x = -w / 2 + t + 0.02;
    const end = w / 2 - t - (i % 2 ? 0.22 : 0.04);
    let n = 0;
    while (x < end - 0.03) {
      const bw = 0.022 + rand() * 0.03;
      const bh = 0.2 + rand() * 0.09;
      const bd = 0.17 + rand() * 0.06;
      const mat = bookMaterials[Math.floor(rand() * bookMaterials.length)];
      const book = box(`Book${i}_${n++}`, bw, bh, bd, mat, x + bw / 2, y + t / 2 + bh / 2, 0.02);
      g.add(book);
      g.add(box(`Pages${i}_${n}`, bw * 0.86, bh * 0.94, 0.004, pageMaterial, x + bw / 2, y + t / 2 + bh / 2, 0.02 + bd / 2 + 0.001));
      x += bw + 0.002;
    }
  }
  return shadows(g, false, true);
}

export function createDeskLamp(): Group {
  const g = new Group();
  g.name = 'DeskLamp';
  const base = cyl('Base', 0.07, 0.075, 0.018, MAT.steel, 28);
  base.position.y = 0.009;
  const stem = cyl('Stem', 0.008, 0.008, 0.36, MAT.brass, 12);
  stem.position.set(0, 0.19, 0);
  stem.rotation.z = 0.18;
  const arm = cyl('Arm', 0.007, 0.007, 0.26, MAT.brass, 12);
  arm.position.set(-0.08, 0.38, 0.0);
  arm.rotation.z = -1.25;
  const shade = mesh('Shade', new ConeGeometry(0.075, 0.12, 28, 1, true), MAT.steel);
  shade.position.set(-0.2, 0.39, 0);
  shade.rotation.z = 0.5;
  const bulb = mesh('Bulb', new SphereGeometry(0.028, 16, 12), MAT.lampGlow);
  bulb.position.set(-0.215, 0.36, 0);
  g.add(base, stem, arm, shade, bulb);
  return shadows(g, true, false);
}

export function createFloorPlant(): Group {
  const g = new Group();
  g.name = 'FloorPlant';
  const pot = cyl('Pot', 0.17, 0.13, 0.34, MAT.terracotta, 28);
  pot.position.y = 0.17;
  const soil = cyl('Soil', 0.16, 0.16, 0.02, MAT.leafDark, 24);
  soil.position.y = 0.33;
  g.add(pot, soil);
  const rand = seededRandom(5);
  const leafGeo = new SphereGeometry(1, 10, 8);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + rand() * 0.4;
    const r = 0.06 + rand() * 0.18;
    const leaf = mesh(`Leaf${i}`, leafGeo, i % 3 ? MAT.leaf : MAT.leafDark);
    leaf.scale.set(0.05, 0.2 + rand() * 0.12, 0.015);
    leaf.position.set(Math.cos(a) * r, 0.55 + rand() * 0.45, Math.sin(a) * r);
    leaf.rotation.set((rand() - 0.5) * 0.9, a, Math.cos(a) * 0.6);
    g.add(leaf);
  }
  return shadows(g, true);
}
