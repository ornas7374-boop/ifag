/* Where things live. v runs along the strip in tenths of the screen height, from the hero's right edge. y is up, z towards the viewer.
   at is where the camera stands when the card has that y: cards enter low and leave high. */
export const LENGTH = 170;
export const CARDS = [
  { k: 'key', at: 16.4, v: 11.6, y: .75, z: 1, h: 6.4 }, { k: 'sphere', at: 18.6, v: 19.6, y: 2.35, z: -3, h: 2.1 }, { k: 'chain', at: 18.6, v: 18, y: -2.5, z: -1, h: 2.9 },
  { k: 'row', at: 41.7, v: 42.6, y: 2.1, z: -.5, h: 3.8 }, { k: 'star', at: 50.7, v: 52.4, y: 2.3, z: -6, h: 3.3 }, { k: 'pile', at: 45, v: 50.0, y: -.9, z: .6, h: 6 },
  { k: 'hang', at: 53.7, v: 55.0, y: -.7, z: -1, h: 4.3 }, { k: 'key', at: 53.7, v: 60.5, y: -.5, z: -2, h: 3.8 }, { k: 'chain', at: 72.3, v: 65, y: -1.8, z: -1, h: 3.8 },
  { k: 'sphere', at: 73.4, v: 79.4, y: 2.6, z: -4, h: 1.7 }, { k: 'star', at: 73.4, v: 76, y: -.55, z: 1, h: 5.9, cap: ['01', 'Brand launch', 'Meteor, campaign site'] }, { k: 'row', at: 89.7, v: 84, y: -2.5, z: -2, h: 3.2 },
  { k: 'hang', at: 97.8, v: 92, y: 1, z: .4, h: 7.4, cap: ['02', 'Opening scene', 'Pendulum, product intro'] }, { k: 'pile', at: 97.8, v: 98.5, y: 2.1, z: -3, h: 2.5 }, { k: 'key', at: 97.8, v: 100, y: -2.2, z: -2, h: 3.9 },
  { k: 'chain', at: 111.4, v: 111, y: -.8, z: .6, h: 6, cap: ['03', 'Product reveal', 'Link, scroll film'] }, { k: 'star', at: 111.4, v: 116.5, y: 3.1, z: -3, h: 3.3 }, { k: 'sphere', at: 119, v: 119, y: -3, z: -2, h: 2.3 },
  { k: 'row', at: 126, v: 123, y: 2.0, z: 1, h: 4.9, cap: ['04', 'Type system', 'Three keys, brand kit'] }, { k: 'key', at: 126, v: 129.5, y: -2, z: -2, h: 3.2 }, { k: 'pile', at: 130, v: 135, y: 1.6, z: -3, h: 3.3 },
  { k: 'sphere', at: 130, v: 137, y: -1, z: .4, h: 3.8, cap: ['05', 'Configurator', 'Orb, 3D tool'] }, { k: 'pile', at: 150.5, v: 144, y: 3.3, z: -2, h: 4.3 }, { k: 'hang', at: 150.5, v: 147.5, y: -1.9, z: -2, h: 3.7 }, { k: 'chain', at: 150.5, v: 152.5, y: 1.1, z: -2, h: 2.8 }, { k: 'key', at: 150.5, v: 153, y: -3.1, z: -3, h: 3 },
  { k: 'row', at: 156.7, v: 158.500, y: 1.7, z: -3, h: 3.1 }, { k: 'chain', at: 162.3, v: 163, y: 2.9, z: -3, h: 2.1 }, { k: 'pile', at: 162.3, v: 160, y: -2.6, z: 0, h: 4.6 }, { k: 'hang', at: 165.7, v: 168, y: -3.1, z: -2, h: 3 }];
export const HERO_CHAIN = [[-9.9, -5.9, 1], [-7.0, -3.1, 2], [-4.15, -.42, 2.5], [-1.55, -1.45, 4.1], [.67, -2.0, 4.1], [3.2, -2.5, 2], [3.3, -1.5, -1], [-.6, 1.9, -4.1], [-3.8, 3.75, -2], [-4.5, 3.85, .6], [-3.7, 2.35, 2.4], [-1.1, 1.0, 4.4], [.65, -.06, 4.3], [2.6, -.95, 3.1], [5.4, -1.55, 1.6], [8.3, -2.1, 1]];
/* Chain path as it sits when that point is at mid screen. The camera itself travels down as it goes right, by TILT. */
export const TILT = .17;
export const STRIP_CHAIN = [[8, -.7, 1], [14, -.42, 1], [20, -.3, 1], [26, -.08, 1.5], [32, -.05, 3], [38, -.1, 3.3], [44, -.35, 3.6], [49, -1.5, 3.9], [54, -2.9, 4], [58.5, -1.7, 3.6], [63, -.15, 1.4], [68, .3, .5], [74, -.25, -.4], [78, -.85, -.2], [81.5, -1.3, 0], [85.5, .2, -.2], [90, 2.4, -.8], [94.5, 3.05, -.3], [99, 2.95, 1.8], [105, 2.8, 3.5], [111, 3.0, 3.6], [116, 2.3, 2], [120, .5, .2], [124, -1.3, -.6], [129, -2.1, 0], [134, -2.35, .3], [140, -2.2, .7], [146, -1.0, 1], [152, .9, 1.2], [156.5, 2.1, 1.5], [161, 1.2, 1.4], [165.5, .8, 1.4], [170, 2.3, 1.2], [175, 5.0, 1], [182, 8, 0]];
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
