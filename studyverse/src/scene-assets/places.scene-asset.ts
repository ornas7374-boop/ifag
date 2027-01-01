// Set pieces for the outdoor and space places: the orbital deck and the Earth with its Moon.
// Photo textures are attached at runtime by the place system; these meshes carry named slots for them.

import {
  AdditiveBlending,
  BackSide,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
} from '@iwsdk/core';
import { MAT, mesh, shadows } from './kit.js';

export const EARTH = { radius: 60, x: -8, y: -54, z: -95 };

/** Round deck the desk stands on in orbit; origin at the walking surface. */
export function createOrbitDeck(): Group {
  const g = new Group();
  g.name = 'OrbitDeck';
  const floor = new MeshStandardMaterial({ color: '#2b2d31', roughness: 0.38, metalness: 0.7 });
  const plate = mesh('DeckPlate', new CylinderGeometry(2.4, 2.4, 0.06, 96), floor);
  plate.position.y = -0.03;
  const under = mesh('DeckUnder', new CylinderGeometry(2.4, 1.6, 0.34, 96), MAT.steel);
  under.position.y = -0.23;
  const glow = mesh(
    'DeckRim',
    new RingGeometry(2.28, 2.36, 128),
    new MeshStandardMaterial({ color: '#0d1116', emissive: '#9fc3ff', emissiveIntensity: 1.4 }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.y = 0.002;
  g.add(plate, under, glow);
  shadows(plate, false, true);
  return g;
}

/** Earth, its cloud layer, a thin atmosphere and the Moon, placed far below and ahead of the desk. */
export function createEarth(): Group {
  const g = new Group();
  g.name = 'EarthSystem';
  const { radius, x, y, z } = EARTH;
  const surface = mesh(
    'EarthSurface',
    new SphereGeometry(radius, 128, 64),
    new MeshStandardMaterial({ color: '#ffffff', roughness: 0.85, metalness: 0 }),
  );
  const clouds = mesh(
    'EarthClouds',
    new SphereGeometry(radius * 1.006, 128, 64),
    new MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, roughness: 1 }),
  );
  const atmosphere = mesh(
    'EarthAtmosphere',
    new SphereGeometry(radius * 1.045, 96, 48),
    new ShaderMaterial({
      side: BackSide,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      uniforms: {},
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float rim = pow(clamp(1.0 + dot(vNormal, vView), 0.0, 1.0), 5.0);
          gl_FragColor = vec4(vec3(0.33, 0.58, 1.0) * rim * 1.6, rim);
        }`,
    }),
  );
  const earth = new Group();
  earth.name = 'Earth';
  earth.position.set(x, y, z);
  earth.rotation.set(0.38, -1.9, 0.1);
  earth.add(surface, clouds, atmosphere);

  const moon = mesh('Moon', new SphereGeometry(4, 64, 32), new MeshStandardMaterial({ color: '#ffffff', roughness: 1 }));
  moon.position.set(70, 28, -160);
  g.add(earth, moon);
  return g;
}
