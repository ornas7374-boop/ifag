/* Where things live. v runs along the strip in tenths of the screen height, from the hero's right edge. y is up, z towards the viewer. */
export const LENGTH = 170;
export const CARDS = [
  { k: 'key', v: 11.6, y: .75, z: 1, h: 6.4 }, { k: 'sphere', v: 19.6, y: 2.35, z: -3, h: 2.1 }, { k: 'chain', v: 18, y: -2.5, z: -1, h: 2.9 },
  { k: 'row', v: 42.6, y: 2.1, z: -.5, h: 3.8 }, { k: 'star', v: 48.4, y: 1.2, z: -3, h: 2.6 }, { k: 'pile', v: 50.0, y: -.9, z: .6, h: 6 },
  { k: 'hang', v: 55.0, y: -.7, z: -1, h: 4.3 }, { k: 'key', v: 60.5, y: -.5, z: -2, h: 3.8 }, { k: 'chain', v: 65, y: -1.8, z: -1, h: 3.8 },
  { k: 'sphere', v: 79.4, y: 2.6, z: -4, h: 1.7 }, { k: 'star', v: 76, y: -.55, z: 1, h: 5.9, cap: ['01', 'Brand launch', 'Meteor, campaign site'] }, { k: 'row', v: 84, y: -2.5, z: -2, h: 3.2 },
  { k: 'hang', v: 92, y: 1, z: .4, h: 7.4, cap: ['02', 'Opening scene', 'Pendulum, product intro'] }, { k: 'pile', v: 98.5, y: 2.1, z: -3, h: 2.5 }, { k: 'key', v: 100, y: -2.2, z: -2, h: 3.9 },
  { k: 'chain', v: 111, y: -.8, z: .6, h: 6, cap: ['03', 'Product reveal', 'Link, scroll film'] }, { k: 'star', v: 116.5, y: 3.1, z: -3, h: 3.3 }, { k: 'sphere', v: 119, y: -3, z: -2, h: 2.3 },
  { k: 'row', v: 123, y: 2.0, z: 1, h: 4.9, cap: ['04', 'Type system', 'Three keys, brand kit'] }, { k: 'key', v: 129.5, y: -2, z: -2, h: 3.2 }, { k: 'pile', v: 135, y: 1.6, z: -3, h: 3.3 },
  { k: 'sphere', v: 137, y: -1, z: .4, h: 3.8, cap: ['05', 'Configurator', 'Orb, 3D tool'] }, { k: 'pile', v: 144, y: 3.3, z: -2, h: 4.3 }, { k: 'hang', v: 147.5, y: -1.9, z: -2, h: 3.7 }, { k: 'chain', v: 152.5, y: 1.1, z: -2, h: 2.8 }, { k: 'key', v: 153, y: -3.1, z: -3, h: 3 },
  { k: 'row', v: 158.500, y: 1.7, z: -3, h: 3.1 }, { k: 'chain', v: 163, y: 2.9, z: -3, h: 2.1 }, { k: 'pile', v: 160, y: -2.6, z: 0, h: 4.6 }, { k: 'hang', v: 168, y: -3.1, z: -2, h: 3 }];
export const HERO_CHAIN = [[-9.9, -5.9, 1], [-7.0, -3.1, 2], [-4.15, -.42, 2.5], [-1.55, -1.45, 4.1], [.67, -2.0, 4.1], [3.2, -2.5, 2], [3.3, -1.5, -1], [-.6, 1.9, -4.1], [-3.8, 3.75, -2], [-4.5, 3.85, .6], [-3.7, 2.35, 2.4], [-1.1, 1.0, 4.4], [.65, -.06, 4.3], [2.6, -.95, 3.1], [5.4, -1.55, 1.6], [8.3, -2.1, 1]];
export const STRIP_CHAIN = [[4, -1.5, 1], [9, .3, 1], [15, .3, 1], [24, -.9, 1], [32, .9, 3], [42, .1, 3.500], [52, -2.0, 4], [58, -3.0, 4], [64, -.9, 1], [68, 1.5, .5], [73, .7, -.4], [78, -1.0, -.4], [84, .2, 0], [90, 2.2, -.8], [95, 2.9, 1], [102, 2.2, 3], [109, 4.0, 4], [116, 1.3, 2], [123, -.8, -.6], [131, -2.5, 0], [138, -2.6, 1], [146, -.9, 1], [152, 1.5, 1], [156, 2.9, 1.5], [163, 1.0, 1], [169, 1.5, 1.5], [173, 4.2, 1], [178, 7.5, 0], [184, 9, -1]];
/* Background, text and chain colours along the strip. glow is bloom, lit is reflection strength, cool is the cyan grade. */
export const THEME = [
  { v: 10, t0: '#d3d8d8', t1: '#dfe2e2', t2: '#e9ebea', ink: '#0b0b0d', link: '#191a1d', glow: 0, lit: 1.1, cool: 0 },
  { v: 21, t0: '#a3a9ab', t1: '#b9bebf', t2: '#c9cccc', ink: '#0b0b0d', link: '#191a1d', glow: 0, lit: 1.1, cool: 0 },
  { v: 26, t0: '#4a5159', t1: '#5f676e', t2: '#8b9297', ink: '#ffffff', link: '#191a1d', glow: 0, lit: 1.1, cool: 0 },
  { v: 31, t0: '#1a2027', t1: '#2a3139', t2: '#565f67', ink: '#ffffff', link: '#e8dede', glow: .42, lit: 1.45, cool: 0 },
  { v: 47, t0: '#12161c', t1: '#1c222a', t2: '#464e57', ink: '#ffffff', link: '#ffffff', glow: .5, lit: 1.45, cool: 0 },
  { v: 60, t0: '#030406', t1: '#07080b', t2: '#1b1316', ink: '#ffffff', link: '#f4f6f8', glow: .55, lit: 1.4, cool: 0 },
  { v: 78, t0: '#020203', t1: '#020203', t2: '#170403', ink: '#ffffff', link: '#f4f6f8', glow: .4, lit: 1.35, cool: .12 },
  { v: 88, t0: '#030203', t1: '#040203', t2: '#220503', ink: '#8df0f7', link: '#f4f6f8', glow: .4, lit: 1.35, cool: .9 },
  { v: 115, t0: '#080306', t1: '#120304', t2: '#420a03', ink: '#66e9f3', link: '#f4f6f8', glow: .5, lit: 1.4, cool: 1 },
  { v: 150, t0: '#0e0508', t1: '#2a0503', t2: '#5e0d03', ink: '#66e9f3', link: '#f4f6f8', glow: .35, lit: 1.35, cool: 1 },
  { v: 157, t0: '#14060c', t1: '#360603', t2: '#861603', ink: '#66e9f3', link: '#93a7b5', glow: .15, lit: 1.35, cool: 1 },
  { v: 170, t0: '#140714', t1: '#480903', t2: '#a62203', ink: '#5cf0f8', link: '#93a7b5', glow: .15, lit: 1.35, cool: 1 }];
export const SERVICES = [['Art direction', 'Concepts and visual systems that give a brand a real, physical presence online.'], ['Web design', 'Pages with weight, rhythm and a reason for every element.'], ['3D and motion', 'Objects, light and movement, drawn live in the browser.'], ['Development', 'Fast, clean builds that hold up on phones as well as studio screens.']];
