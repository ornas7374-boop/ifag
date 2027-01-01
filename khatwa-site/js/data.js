// Names, prices and stock are placeholders. `ink` says whether the words on that colour are light or dark.
export const SHOES = [
  { id: 'runner', name: 'Drift 01', kind: 'low', line: 'Knit upper. Barely there.', price: 429, bg: '#070708', glow: '#26272b', ink: 'light', sizes: { 41: 1, 42: 1, 43: 1 } },
  { id: 'tower', name: 'Tower 02', kind: 'high', line: 'Stacked sole. Made to be seen.', price: 649, was: 790, bg: '#c0120e', glow: '#d8231c', ink: 'light', sizes: { 41: 1, 42: 1, 43: 1 } },
  { id: 'canvas', name: 'Alley 03', kind: 'high', line: 'Heavy canvas. Softer every week.', price: 289, bg: '#ea560f', glow: '#f46a1f', ink: 'dark', sizes: { 41: 0, 42: 1, 43: 1 } },
  { id: 'light', name: 'Bloom 04', kind: 'low', line: 'Dipped by hand, heel to toe.', price: 479, bg: '#c42f63', glow: '#d64a7a', ink: 'light', sizes: { 41: 1, 42: 1, 43: 0 } },
  { id: 'court', name: 'Court 05', kind: 'high', line: 'Full leather. Flat white sole.', price: 559, bg: '#0a5fc0', glow: '#1c78dc', ink: 'light', sizes: { 41: 1, 42: 1, 43: 1 } },
  { id: 'hike', name: 'Wadi 06', kind: 'high', line: 'Deep tread. Any ground.', price: 719, was: 860, bg: '#666a30', glow: '#7d8143', ink: 'light', sizes: { 41: 1, 42: 1, 43: 1 } },
];
// Every move of one change, in seconds. Read off the clip: 30 frames a second, 47 frames from tap to tap.
export const T = {
  flood: { at: 0, dur: .32, lag: .035, ease: 'power1.in' },          // colour opens from the button
  out: { at: .06, dur: .46, ease: 'power1.in', x: .26, blur: 14 },     // old shoe slides off and melts
  in: { at: .19, dur: .92, ease: 'power2.inOut', grow: 'power1.out', x: .13, y: .6, s: .24, turn: -.9 }, // new shoe arrives small from the other side
  text: { at: .1, dur: .36, ease: 'power3.out' },
};
export const REST = { x: .525, y: .54, s: 1, rz: .2, ry: .2, rx: .09, a: 1, lift: 0, sh: 1 };
// Authors of the original models (CC BY 4.0): the licence asks for these names to stay on the page.
export const CREDITS = [["Shopify", "https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe"], ["Xeofrios", "https://sketchfab.com/3d-models/02af6a8de3a7493696361ee81650442c"], ["RAKIB KHAN", "https://sketchfab.com/3d-models/d5a5f0a954f94bcea3168329d1605fe9"], ["sara3dbear", "https://sketchfab.com/3d-models/9b5caa6314774a91be5045b91066a709"], ["acher249", "https://sketchfab.com/3d-models/9bdbb414efb94a1e9eefcd07d4b0fea1"], ["Sikozu", "https://sketchfab.com/3d-models/545c9ad4d411400f8cf93e97242f3160"]];
