const i = (d) => `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="${d}"/></svg>`;
export const ICON = {
  rain: i('M9 17a5 5 0 0 1 0-10 7 7 0 0 1 13-1 5.500 5.500 0 0 1 1 11zM9 21v3M9 27v3M16 21v3M16 27v3M23 21v3M23 27v3'),
  heat: i('M7 4h5v15a5 5 0 1 1-5 0zM9.500 10v13M20 6h8M24 2v8M21 3l6 6M27 3l-6 6'),
  stitch: i('M4 28L28 4M8 18l6 6M13 13l6 6M18 8l6 6M22 26a4 4 0 1 0 4-4'),
  pocket: i('M5 5h22v13a11 11 0 0 1-22 0zM5 11h22M13 16h6'),
  fit: i('M4 12V4h8M20 4h8v8M28 20v8h-8M12 28H4v-8M5 5l7 7M27 5l-7 7M27 27l-7-7M5 27l7-7'),
  shell: i('M16 4l12 6-12 6-12-6zM4 16l12 6 12-6M4 22l12 6 12-6'),
  weave: i('M8 8h16v16H8zM12 4v4M16 4v4M20 4v4M12 24v4M16 24v4M20 24v4M4 12h4M4 16h4M4 20h4M24 12h4M24 16h4M24 20h4'),
  down: i('M6 28C6 14 14 5 28 4c0 14-8 20-18 20M6 28l14-15M13 21h7M16 17h7'),
  breath: i('M4 11h17a4 4 0 1 0-4-4M4 17h22a4 4 0 1 1-4 4M4 23h9a3 3 0 1 1-3 3'),
  soft: i('M5 27C5 14 13 6 27 5v5C17 11 11 17 11 27zM16 27c0-7 4-11 11-12v5c-4 1-6 3-6 7z')
};
export const FEATURES = [
  ['rain', 'Weather-resistant shell', 'Water-repellent outer shell protects against wind and rain.'],
  ['heat', 'Thermal insulation', 'Advanced padding traps heat and keeps you warm without unnecessary weight.'],
  ['stitch', 'Reinforced construction', 'Durable stitching and structural panels for added strength.'],
  ['pocket', 'Functional storage', 'Multiple zippered pockets inside and outside to carry essentials.'],
  ['fit', 'Oversized fit', 'Relaxed silhouette for movement, layering and everyday comfort.']
];
// layer: which sheet of the stack the pointer line touches; x, y: that point inside the stack box
export const LAYERS = [
  ['shell', 'Outer shell', 'Durable outer layer that repels water and protects against wind and rain.', 0, .66, .24],
  ['weave', 'Ripstop polyester', 'Tear-resistant layer adds durability and prevents wear.', 1, .74, .55],
  ['down', 'Thermal insulation', 'Advanced padding traps heat and keeps you warm without unnecessary weight.', 2, .80, .60],
  ['breath', 'Breathable membrane', 'Lets moisture escape while keeping wind and rain outside.', 3, .86, .57],
  ['soft', 'Comfort lining', 'Soft inner layer for all-day comfort and easy layering.', 3, .68, .76]
];
export const JACKETS = [
  { id: 'acid', name: 'Hazard puffer jacket', price: 480, tags: ['Oversized fit', 'Limited quantity'], text: 'High-visibility nylon with deep quilting and a tall collar.' },
  { id: 'pink', name: 'Signal hooded jacket', price: 395, tags: ['Utility piece', 'Utility'], text: 'Black pull straps, warm fill and a bright shell for dull days.' },
  { id: 'flare', name: 'Thermal bomber jacket', price: 340, tags: ['Thermal insulation', 'Windproof'], text: 'Our warmest fill for its weight, cropped at the waist.' },
  { id: 'cobalt', name: 'Tech shell jacket', price: 520, tags: ['Water-resistant', 'Breathable'], text: 'Bonded membrane shell with a dark lining and sealed seams.' }
];
export const MORE = [
  { id: 'bone', name: 'Bone field jacket', price: 450, tags: ['Oversized fit', 'Windproof'], text: 'Matte bone shell with a tan lining and black pull straps.' },
  { id: 'violet', name: 'Night shift jacket', price: 465, tags: ['Limited quantity', 'Breathable'], text: 'Deep violet nylon with a near-black lining.' },
  { id: 'moss', name: 'Trail puffer jacket', price: 410, tags: ['Water-resistant', 'Utility'], text: 'Dark moss shell with orange pull straps.' }
];
export const HERO = { id: 'shadow', name: 'Shadow puffer jacket', price: 560, tags: ['Five layers', 'Oversized fit'], text: 'Glossy black shell, five layers, two flap pockets. The jacket on this page.' };
export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
export const FAQ = [
  ['How do I choose the right size?', 'Check our size guide for measurements and fit information. The jackets feature an oversized silhouette for comfortable layering, so take your usual size.'],
  ['Is the jacket waterproof?', 'The shell repels rain and snow and the membrane blocks wind. In hours of heavy rain, wear a hard shell on top.'],
  ['How do I wash it?', 'Close the zips, wash at 30 degrees on a gentle cycle and tumble dry low with two tennis balls to lift the fill.'],
  ['When will it ship?', 'Orders leave within two working days. You get a tracking link by email.'],
  ['Can I return it?', 'Yes, within 30 days, unworn and with its tags.']
];
