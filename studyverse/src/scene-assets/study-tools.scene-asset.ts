// Study tool models: whiteboard with marker ledge, marker, reading screen, and shelf books.
// Surfaces that systems draw on are named meshes (BoardSurface, ScreenSurface) with
// their own material, so a system can swap in a canvas texture on its placed clone.

import { Group, MeshStandardMaterial, PlaneGeometry } from '@iwsdk/core';
import { MAT, box, cyl, mesh, shadows } from './kit.js';

export const BOARD = { width: 1.6, height: 1.0, frame: 0.03, depth: 0.025 };
export const OPEN_BOOK = { pageWidth: 0.2, pageDepth: 0.27, block: 0.012, lift: 0.014 };
export const SHELF_BOOK = { width: 0.042, height: 0.27, depth: 0.2 };
export const SHELF_BOOK_COLORS = ['#1f4e79', '#8c2f2b', '#2f6b4f'];

const aluminium = new MeshStandardMaterial({ color: '#c9ccd1', roughness: 0.35, metalness: 0.85 });

/** Wall whiteboard. Origin at the board centre; the writing face looks down +Z. */
export function createWhiteboard(): Group {
  const g = new Group();
  g.name = 'Whiteboard';
  const { width: w, height: h, frame: f, depth: d } = BOARD;
  const surface = mesh(
    'BoardSurface',
    new PlaneGeometry(w, h),
    new MeshStandardMaterial({ color: '#ffffff', roughness: 0.25, metalness: 0 }),
  );
  surface.position.z = d / 2 + 0.001;
  g.add(
    box('Backing', w, h, d, MAT.plaster, 0, 0, 0),
    surface,
    box('FrameTop', w + 2 * f, f, d + 0.01, aluminium, 0, h / 2 + f / 2, 0.005),
    box('FrameBottom', w + 2 * f, f, d + 0.01, aluminium, 0, -h / 2 - f / 2, 0.005),
    box('FrameLeft', f, h, d + 0.01, aluminium, -w / 2 - f / 2, 0, 0.005),
    box('FrameRight', f, h, d + 0.01, aluminium, w / 2 + f / 2, 0, 0.005),
    box('Ledge', w * 0.6, 0.012, 0.07, aluminium, 0, -h / 2 - f - 0.006, 0.035),
    box('LedgeLip', w * 0.6, 0.02, 0.006, aluminium, 0, -h / 2 - f + 0.004, 0.068),
  );
  return shadows(g, false, true);
}

/** Dry-erase marker lying along +Y; the drawing tip sits at +0.07. Origin at its centre. */
export function createMarker(colour = '#1d1f24'): Group {
  const g = new Group();
  g.name = 'Marker';
  const body = cyl('Body', 0.009, 0.009, 0.11, new MeshStandardMaterial({ color: '#f2f2f0', roughness: 0.4 }), 16);
  const cap = cyl('Cap', 0.0095, 0.0095, 0.035, new MeshStandardMaterial({ color: colour, roughness: 0.45 }), 16);
  cap.position.y = -0.055;
  const tip = cyl('Tip', 0.002, 0.006, 0.016, new MeshStandardMaterial({ color: colour, roughness: 0.8 }), 12);
  tip.position.y = 0.063;
  const band = cyl('Band', 0.0093, 0.0093, 0.012, new MeshStandardMaterial({ color: colour, roughness: 0.5 }), 16);
  band.position.y = 0.035;
  g.add(body, cap, tip, band);
  return shadows(g, true, true);
}

/**
 * Open hardback lying on the desk. The two pages are one mesh, `BookPages`, whose UVs run
 * left page (u 0-0.5) to right page (u 0.5-1); the page surface lifts from the spine like real
 * paper. Origin at the bottom centre of the cover; the reader sits on the +Z side.
 */
export function createOpenBook(): Group {
  const g = new Group();
  g.name = 'OpenBook';
  const { pageWidth: pw, pageDepth: pd, block, lift } = OPEN_BOOK;
  const cover = new MeshStandardMaterial({ color: '#3b2a22', roughness: 0.72 });
  const edge = new MeshStandardMaterial({ color: '#eee6d6', roughness: 0.95 });
  const c = 0.004;
  g.add(
    box('CoverLeft', pw + 0.01, c, pd + 0.014, cover, -(pw + 0.01) / 2, c / 2, 0),
    box('CoverRight', pw + 0.01, c, pd + 0.014, cover, (pw + 0.01) / 2, c / 2, 0),
    box('BlockLeft', pw - 0.004, block, pd, edge, -pw / 2 - 0.001, c + block / 2, 0),
    box('BlockRight', pw - 0.004, block, pd, edge, pw / 2 + 0.001, c + block / 2, 0),
  );
  const geo = new PlaneGeometry(pw * 2, pd, 48, 1);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const t = Math.min(1, Math.abs(pos.getX(i)) / pw);
    pos.setY(i, lift * (1 - (1 - t) ** 4) - lift * 0.6 * (1 - t) ** 8);
  }
  geo.computeVertexNormals();
  const pages = mesh('BookPages', geo, new MeshStandardMaterial({ color: '#f6f1e6', roughness: 0.9 }));
  pages.position.y = c + block + 0.0008;
  g.add(pages);
  return shadows(g, true, true);
}

/** Upright book standing on a shelf, spine facing +Z. Origin at the bottom centre. */
export function createShelfBook(colorIndex: number): Group {
  const g = new Group();
  g.name = 'ShelfBook';
  const { width: w, height: h, depth: d } = SHELF_BOOK;
  const cover = new MeshStandardMaterial({
    color: SHELF_BOOK_COLORS[colorIndex % SHELF_BOOK_COLORS.length],
    roughness: 0.7,
  });
  const pages = new MeshStandardMaterial({ color: '#efe7d6', roughness: 0.95 });
  g.add(
    box('Cover', w, h, d, cover, 0, h / 2, 0),
    box('PagesTop', w - 0.008, 0.004, d - 0.012, pages, 0, h + 0.0005, -0.004),
    box('BandTop', w + 0.001, 0.008, 0.003, MAT.brass, 0, h - 0.035, d / 2),
    box('BandBottom', w + 0.001, 0.008, 0.003, MAT.brass, 0, 0.035, d / 2),
    box('Label', w * 0.62, 0.06, 0.002, MAT.paper, 0, h * 0.62, d / 2 + 0.001),
  );
  return shadows(g, true, true);
}
