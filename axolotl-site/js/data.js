export const ITEMS = [
  ['tea', 'Green tea', 'Clean energy and antioxidant rich', 'Whole leaves, brewed cool. They bring caffeine together with L-theanine, so the lift arrives gently.'],
  ['guarana', 'Guarana', 'Natural caffeine for lasting focus', 'Red berries from the Amazon. Their seeds hold caffeine that is released slowly.'],
  ['maca', 'Maca root', 'Supports stamina and endurance', 'A root from the high Andes, dried and ground. It has a warm, malty taste.'],
  ['schisandra', 'Schisandra', 'Adaptogen for stress support and balance', 'Known as the five flavour berry. It is sour, sweet, salty, bitter and spicy at once.'],
  ['mint', 'Mint leaf', 'Refreshing flavor and digestion aid', 'Picked in the morning, when the oil in the leaf is strongest.'],
];
export const CARDS = [
  ['bolt', 'Natural<br>energy', 'Powered by plants. No crash. Just clarity and continuous energy.', 'All of the caffeine comes from green tea and guarana. Drink one can when you need it, and avoid it late in the evening.'],
  ['shield', 'Clean<br>ingredients', 'Certified organic, non-GMO, vegan, and free from artificial additives.', 'Purified water, five plants, four vitamins and a little lemon juice. Nothing in the can needs a dictionary.'],
  ['sit', 'Mind & body<br>balance', 'Formulated to support focus, mood, and overall well-being.', 'Schisandra and maca are there for balance, green tea and mint for a clear head. Pair a can with water, food and sleep.'],
];
export const VITS = [['B3', 'Niacin', 'Supports energy metabolism'], ['B6', 'Pyridoxine', 'Supports brain function'], ['B12', 'Cobalamin', 'Supports red blood cells & energy'], ['C', 'Vitamin', 'Supports immune system']];
export const END = [['leafline', 'Sustainable<br>sourcing'], ['globe', 'Eco friendly<br>packaging'], ['heart', 'Giving back to<br>nature'], ['drop', 'Made with<br>purified water']];
export const FACTS = [['Serving size', '1 can (355 ml)'], ['Energy', '10 kcal'], ['Total sugars', '0 g'], ['Caffeine from plants', '120 mg'], ['Vitamin B3', '16 mg'], ['Vitamin B6', '1.7 mg'], ['Vitamin B12', '2.4 µg'], ['Vitamin C', '90 mg']];
export const PACKS = { 4: 36, 12: 96, 24: 180 };   // sample prices, SAR
const P = {
  arrow: 'M4 12h16M14 6l6 6-6 6', search: 'M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15.6 15.6 21 21', user: 'M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c0-3.6 3-5.5 7.5-5.5s7.5 1.9 7.5 5.5z', cart: 'M2.5 3.5h3l2.6 12h10.4l2.5-9H6.3M9 20.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zM17.5 20.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z', menu: 'M4 7h16M4 12h16M4 17h16', x: 'M6 6l12 12M18 6 6 18',
  leaf: '', sprout: 'M12 21v-9M12 16c0-3-2-4.5-5-4.5 0 3 2 4.5 5 4.5zM12 14c0-3 2-4.5 5-4.5 0 3-2 4.5-5 4.5zM12 9c-2.3-1.8-2.3-4.2 0-6.5 2.3 2.3 2.3 4.7 0 6.5zM12 20c0-2.5-1.7-3.7-4-3.7M12 20c0-2.5 1.7-3.7 4-3.7', cube: 'M12 2.5 20.5 7v10L12 21.5 3.5 17V7zM12 12v9.5M12 12l8.5-5M12 12 3.5 7',
  bolt: 'M13.5 2.5 5 13.5h5.5L9.5 21.5 19 10h-6z', leafline: 'M5 19C3 10 9 4 20 3c.5 11-5 17-13 14.5M3.5 21.5C6 15 10 11 15.5 8M9.5 13.5V9.5M9 14l4.5.5', globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c-5 5-5 13 0 18 5-5 5-13 0-18zM5 6.5c4 2.5 10 2.5 14 0M5 17.5c4-2.5 10-2.5 14 0', heart: 'M12 20.5C5 15.5 2.5 12 2.5 8.5a5 5 0 0 1 9.5-2 5 5 0 0 1 9.5 2c0 3.5-2.5 7-9.5 12z', drop: 'M12 2.5c4 5 6.5 8.5 6.5 12a6.5 6.5 0 0 1-13 0c0-3.5 2.5-7 6.5-12zM8.5 15a3.5 3.5 0 0 0 3 3.3',
  sit: 'M12 6.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM8.5 16.5V12c0-2 1.3-3.2 3.5-3.2s3.5 1.2 3.5 3.2v4.5M8.5 12 5 16.5l-2.2.4M15.5 12l3.5 4.5 2.2.4M12 18.5c-3-1.8-6-2-7.5-.8-1.2 1-.6 2.8 1.2 2.8h12.6c1.8 0 2.4-1.8 1.2-2.8-1.5-1.2-4.5-1-7.5.8zM10 20.5l3.5-1.3',
};
const own = {
  leaf: '<path d="M11 21C3.5 16 3 9.5 4.5 6c4.5 1.5 7 5 6.5 15z" fill="currentColor" fill-opacity=".25"/><path d="M11 21c.5-7 3.5-12.5 10-16 .8 9-2.5 14-10 16z" fill="currentColor" fill-opacity=".85" stroke="none"/><path d="M11 21c2-5.5 4.5-9 7.5-12" stroke="#1b4030"/><path d="M11 21C9.5 15.5 8 12 6.5 9.5"/>',
  shield: '<path d="M12 2.5 20 5v6c0 5-3 8.5-8 10.5C7 19.5 4 16 4 11V5z"/><path d="M12 5.5 17.5 7v4.2c0 3.6-2 6-5.5 7.6-3.5-1.6-5.5-4-5.5-7.6V7z" fill="#cfe0b4" stroke="none"/><path d="m9.3 12 2 2 3.6-4" stroke="#2c4a28"/>',
};
export const icon = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${own[n] || `<path d="${P[n].replace(/(\.\d)00/g, '$1')}"/>`}</svg>`;

/* What the light finds on the back of the can: the picture's own four messages */
export const BACK = [
  { h: ['Natural', 'energy'], p: 'Powered by plants. No crash. Just clarity and continuous energy.', icon: P.bolt, i: 'bolt' },
  { h: ['Clean', 'ingredients'], p: 'Certified organic, non-GMO, vegan, and free from artificial additives.', icon: 'M12 2.5 20 5v6c0 5-3 8.5-8 10.5C7 19.5 4 16 4 11V5zM9 12l2 2 4-4.4', i: 'shield' },
  { h: ['Mind & body', 'balance'], p: 'Formulated to support focus, mood, and overall well-being.', icon: P.sit, i: 'sit' },
  { h: ['Essential', 'vitamins'], p: 'Naturally delivered. B3, B6, B12 and C support your active lifestyle.', icon: P.drop, i: 'drop' }];
