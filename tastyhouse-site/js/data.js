/* Everything here is read from the design. Prices in cents. */
export const FOOD = {
  salmon: { n: 'Grilled Salmon', s: 'with Lemon Butter Sauce', p: 2499, img: 'salmon', cat: 'main', app: '' },
  beef: { n: 'Beef Steak', s: 'with Garlic & Herb Butter', p: 2899, img: 'beef', cat: 'main', app: '' },
  chicken: { n: 'Chicken Pasta', s: 'with Alfredo Sauce', p: 1899, img: 'chicken', cat: 'main', app: 'pasta' },
  cake: { n: 'Chocolate Cake', s: 'with Vanilla Ice Cream', p: 899, img: 'cake', cat: 'dessert', app: 'dessert' },
  burger: { n: 'Cheese Burger', s: 'Beef patty with cheese, lettuce, tomato, onion and special sauce.', p: 1299, img: 'burger', app: 'burger', add: [['Extra Cheese', 150], ['French Fries', 250]] },
  pizza: { n: 'Chicken Pizza', s: '', p: 1499, img: 'pizza', app: 'pizza' },
  alfredo: { n: 'Pasta Alfredo', s: '', p: 1199, img: 'alfredo', app: 'pasta' },
  fries: { n: 'French Fries', s: '', p: 399, img: 'fries', cat: 'starter', app: '' },
  coke: { n: 'Coke', s: '', p: 199, img: 'coke', cat: 'drink', app: '' },
};
export const TABS = [['all', 'All items', ['salmon', 'beef', 'chicken', 'cake']], ['starter', 'Starters', ['fries']], ['main', 'Main course', ['salmon', 'beef', 'chicken']], ['dessert', 'Desserts', ['cake']], ['drink', 'Drinks', ['coke']]];
export const KINDS = [['all', 'All', 'plate'], ['pizza', 'Pizza', 'pizza'], ['burger', 'Burger', 'burger'], ['pasta', 'Pasta', 'bowl'], ['dessert', 'Dessert', 'cake']];
export const APP = ['burger', 'pizza', 'alfredo', 'chicken', 'cake'];
export const FEE = 200, START = [['burger', 1, []], ['fries', 1, []], ['coke', 1, []]];
export const usd = (c) => `$${(c / 100).toFixed(2)}`;
const I = {
  chef: '<path d="M7.2 14.6V20h9.6v-5.4M7.2 17.3h9.6"/><path d="M7.2 14.7A4.3 4.3 0 0 1 6 6.4a6 6 0 0 1 12 0 4.3 4.3 0 0 1-1.2 8.3M9.8 14.4v-2.6M14.2 14.4v-2.6"/>',
  leaf: '<path d="M12 2.6c4.6 1.2 7 4.7 7 8.8 0 4.300-2.600 8.200-7 10-4.400-1.800-7-5.700-7-10 0-4.100 2.400-7.600 7-8.800Z"/><path d="M9 7v3.200a1.500 1.500 0 0 0 3 0V7M10.500 7v10M15 17V7c-1.300.7-1.800 2.200-1.800 4.300 0 1 .6 1.500 1.800 1.500"/>',
  clock: '<circle cx="12" cy="13" r="8"/><circle cx="12" cy="13" r="5"/><path d="M12 10.400V13l1.700 1M9.700 2.600h4.600M12 2.600V5M4.300 6.700l1.500 1.300M19.700 6.700 18.200 8"/>',
  plate: '<circle cx="12" cy="12" r="4.600"/><path d="M3 4v4.200c0 1.200.7 1.900 1.700 2.100V20M3 4v3.500M4.700 4v3.500M6.400 4v4.200c0 1.200-.700 1.900-1.700 2.100M20.500 20V4c-1.700 1-2.400 3-2.400 5.400 0 1.600.8 2.400 2.400 2.600"/>',
  pizza: '<path d="M4 6.500C9 3.300 15 3.300 20 6.500L12 21 4 6.500Z"/><path d="M5.300 9c4.200-2.500 9.200-2.500 13.400 0"/><circle cx="10.200" cy="11.800" r="1.100"/><circle cx="13.600" cy="13.200" r="1.100"/>',
  burger: '<path d="M4 10.500C4 7 7.500 5 12 5s8 2 8 5.500H4ZM3.500 13.700h17M4.500 16.500h15v.5a2.500 2.500 0 0 1-2.500 2.500H7A2.500 2.500 0 0 1 4.500 17v-.5Z"/>',
  bowl: '<path d="M3 11.500h18c0 4.400-3.300 7.500-7 7.500h-4c-3.700 0-7-3.100-7-7.500ZM6 11.500c.5-2.600 2.500-3.600 4-3 .8-2.200 4-2.200 4.800 0 1.700-.6 3 .8 3.200 3"/>',
  cake: '<path d="M4 20v-7.500A2.500 2.500 0 0 1 6.500 10h11a2.500 2.500 0 0 1 2.500 2.500V20H4ZM4 15c1.300 1.300 2.700 1.300 4 0 1.300 1.300 2.700 1.300 4 0 1.300 1.300 2.700 1.300 4 0 1.300 1.300 2.700 1.300 4 0M12 10V6.500M12 3.200v1"/>',
  left: '<path d="m14.500 5-7 7 7 7"/>', right: '<path d="m9.500 5 7 7-7 7"/>', down: '<path d="m6 9 6 6 6-6"/>', menu: '<path d="M4 6.500h16M4 12h16M4 17.500h16"/>', x: '<path d="m5.500 5.500 13 13M18.500 5.500l-13 13"/>', search: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5"/>', plus: '<path d="M12 5.500v13M5.500 12h13"/>', minus: '<path d="M5.500 12h13"/>', check: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  bow: '<path d="M12 12 6 9v6l6-3Zm0 0 6-3v6l-6-3Z" fill="currentColor"/>', dish: '<circle cx="24" cy="12" r="8.500"/><circle cx="24" cy="12" r="4.200"/><path d="M8 3v5.500c0 1.500 1 2.300 2 2.500v10M8 3v4M10 3v4M12 3v5.500c0 1.500-1 2.300-2 2.500M39 21V3c-2 1.200-2.800 3.300-2.800 6 0 1.900 1 2.900 2.800 3"/>',
};
export const icon = (n, w = 24) => `<svg viewBox="0 0 ${n === 'dish' ? 48 : 24} 24" width="${w}" height="24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
