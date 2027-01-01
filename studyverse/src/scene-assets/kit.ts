// Small construction helpers and the shared material palette for StudyVerse models.

import {
  BoxGeometry,
  CylinderGeometry,
  type BufferGeometry,
  type Material,
  Mesh,
  MeshStandardMaterial,
  Object3D,
} from '@iwsdk/core';
import { grainTexture, woodTexture } from './textures.js';

export function box(
  name: string,
  w: number,
  h: number,
  d: number,
  material: Material,
  x = 0,
  y = 0,
  z = 0,
): Mesh {
  const mesh = new Mesh(new BoxGeometry(w, h, d), material);
  mesh.name = name;
  mesh.position.set(x, y, z);
  return mesh;
}

export function cyl(
  name: string,
  rTop: number,
  rBottom: number,
  h: number,
  material: Material,
  segments = 24,
): Mesh {
  const mesh = new Mesh(new CylinderGeometry(rTop, rBottom, h, segments), material);
  mesh.name = name;
  return mesh;
}

export function mesh(name: string, geometry: BufferGeometry, material: Material): Mesh {
  const m = new Mesh(geometry, material);
  m.name = name;
  return m;
}

export function shadows<T extends Object3D>(root: T, cast: boolean, receive = true): T {
  root.traverse((o) => {
    if ((o as Mesh).isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return root;
}

const walnutMap = woodTexture(11, '#7a5134', '#4a2d1b');
const oakMap = woodTexture(23, '#c9a27a', '#9c7752', 256);
oakMap.repeat.set(1, 6);

export const MAT = {
  walnut: new MeshStandardMaterial({ map: walnutMap, roughness: 0.55, metalness: 0 }),
  oakFloor: new MeshStandardMaterial({ map: oakMap, roughness: 0.62 }),
  plaster: new MeshStandardMaterial({ map: grainTexture(3, '#e9e3d9', 10), roughness: 0.95 }),
  plasterShade: new MeshStandardMaterial({ map: grainTexture(5, '#d9cfc1', 10), roughness: 0.95 }),
  ceiling: new MeshStandardMaterial({ color: '#efeae2', roughness: 1 }),
  steel: new MeshStandardMaterial({ color: '#2a2b2e', roughness: 0.42, metalness: 0.75 }),
  brass: new MeshStandardMaterial({ color: '#b48a4e', roughness: 0.32, metalness: 0.9 }),
  linen: new MeshStandardMaterial({ map: grainTexture(9, '#8d8778', 18), roughness: 0.95 }),
  wool: new MeshStandardMaterial({ map: grainTexture(13, '#b9ad98', 22), roughness: 1 }),
  ceramic: new MeshStandardMaterial({ color: '#ece6dc', roughness: 0.35 }),
  terracotta: new MeshStandardMaterial({ color: '#a8603f', roughness: 0.85 }),
  leaf: new MeshStandardMaterial({ color: '#4f6e43', roughness: 0.7 }),
  leafDark: new MeshStandardMaterial({ color: '#36502f', roughness: 0.75 }),
  paper: new MeshStandardMaterial({ color: '#f3eee3', roughness: 0.9 }),
  frameDark: new MeshStandardMaterial({ color: '#1f1d1b', roughness: 0.5, metalness: 0.3 }),
  lampGlow: new MeshStandardMaterial({ color: '#fff1d6', emissive: '#ffd9a0', emissiveIntensity: 2.2, roughness: 0.6 }),
  screen: new MeshStandardMaterial({ color: '#101114', roughness: 0.3, metalness: 0.2 }),
};

export const BOOK_COLORS = ['#7d2f2a', '#2f4b5c', '#6b6a3a', '#c4a46a', '#3d3a52', '#8a5a3c', '#2e5a4a', '#b8b0a0'];
export const bookMaterials = BOOK_COLORS.map((c) => new MeshStandardMaterial({ color: c, roughness: 0.78 }));
export const pageMaterial = new MeshStandardMaterial({ color: '#efe7d6', roughness: 0.95 });
