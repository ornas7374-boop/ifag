// Modern Study Room shell: floor, walls with a window, ceiling, rug and the view outside.
// Origin is the floor centre; the study desk sits toward -Z, under the window.

import { Group, MeshBasicMaterial, PlaneGeometry } from '@iwsdk/core';
import { MAT, box, mesh, shadows } from './kit.js';
import { windowViewTexture } from './textures.js';

export const ROOM = { halfW: 2.5, back: -2.3, front: 2.2, height: 2.8 };
export const WINDOW = { x0: -0.8, x1: 0.8, y0: 0.85, y1: 2.55 };

export function createStudyRoomShell(): Group {
  const g = new Group();
  g.name = 'StudyRoomShell';
  const { halfW, back, front, height } = ROOM;
  const depth = front - back;
  const zMid = (front + back) / 2;
  const t = 0.12;

  const floor = box('Floor', halfW * 2, 0.04, depth, MAT.oakFloor, 0, -0.02, zMid);
  const ceiling = box('Ceiling', halfW * 2, 0.04, depth, MAT.ceiling, 0, height + 0.02, zMid);
  const left = box('WallLeft', t, height, depth, MAT.plaster, -halfW - t / 2, height / 2, zMid);
  const right = box('WallRight', t, height, depth, MAT.plaster, halfW + t / 2, height / 2, zMid);
  const frontWall = box('WallFront', halfW * 2, height, t, MAT.plaster, 0, height / 2, front + t / 2);

  // Back wall in four pieces around the window opening.
  const { x0, x1, y0, y1 } = WINDOW;
  const bz = back - t / 2;
  const sideW = halfW - x1;
  const backL = box('WallBackLeft', sideW, height, t, MAT.plasterShade, -halfW + sideW / 2, height / 2, bz);
  const backR = box('WallBackRight', sideW, height, t, MAT.plasterShade, halfW - sideW / 2, height / 2, bz);
  const below = box('WallBackBelow', x1 - x0, y0, t, MAT.plasterShade, 0, y0 / 2, bz);
  const above = box('WallBackAbove', x1 - x0, height - y1, t, MAT.plasterShade, 0, (height + y1) / 2, bz);
  g.add(floor, ceiling, left, right, frontWall, backL, backR, below, above);

  // Baseboards.
  const bb = 0.09;
  g.add(
    box('BaseLeft', 0.015, bb, depth, MAT.ceiling, -halfW + 0.008, bb / 2, zMid),
    box('BaseRight', 0.015, bb, depth, MAT.ceiling, halfW - 0.008, bb / 2, zMid),
    box('BaseBack', halfW * 2, bb, 0.015, MAT.ceiling, 0, bb / 2, back + 0.008),
  );

  // Window: tall black steel frame, mullions, walnut sill and the valley beyond.
  const frame = new Group();
  frame.name = 'Window';
  const fw = 0.045;
  const wz = back - 0.02;
  const ww = x1 - x0;
  const wh = y1 - y0;
  const cy = (y0 + y1) / 2;
  frame.add(
    box('FrameTop', ww, fw, 0.06, MAT.frameDark, 0, y1 - fw / 2, wz),
    box('FrameBottom', ww, fw, 0.06, MAT.frameDark, 0, y0 + fw / 2, wz),
    box('FrameLeft', fw, wh, 0.06, MAT.frameDark, x0 + fw / 2, cy, wz),
    box('FrameRight', fw, wh, 0.06, MAT.frameDark, x1 - fw / 2, cy, wz),
    box('MullionV', 0.025, wh, 0.04, MAT.frameDark, 0, cy, wz),
    box('MullionH', ww, 0.025, 0.04, MAT.frameDark, 0, y0 + wh * 0.62, wz),
    box('Sill', ww + 0.16, 0.035, 0.2, MAT.walnut, 0, y0 - 0.017, back + 0.06),
  );
  // The valley photo sits 1.4 m behind the glass, wide enough to keep filling the opening as the head moves.
  const view = mesh('WindowView', new PlaneGeometry(3.22, 3.5), new MeshBasicMaterial({ map: windowViewTexture() }));
  view.position.set(0, 1.95, back - 1.4);
  frame.add(view);
  g.add(frame);

  // Rug under the desk.
  g.add(box('Rug', 2.4, 0.012, 1.7, MAT.wool, 0, 0.006, -0.85));

  shadows(g, false, true);
  return g;
}
