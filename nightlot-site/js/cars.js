// Every car on the page. All of them are made up.
export const CARS = [
  { id: 'harrat', name: '2021 Harrat 63', line: 'The one everybody turns around for.', price: 104500, miles: 41200, s60: 4.4, q: 12.8, hp: 577, spec: '4.0L twin-turbo V8, 577 hp, blue over sand', body: 'SUV', mood: 'Show off' },
  { id: 'marfa', name: '2024 Marfa Long', line: 'Burgundy leather. Quiet money.', price: 95900, miles: 18600, s60: 5.7, q: 14.1, hp: 523, spec: '4.4L twin-turbo V8, 523 hp, pearl over burgundy', body: 'SUV', mood: 'Take it easy' },
  { id: 'sarab', name: '2023 Sarab RS', line: 'A supercar that does the school run.', price: 78400, miles: 26900, s60: 3.7, q: 11.9, hp: 591, spec: '4.0L twin-turbo V8, 591 hp, white over black', body: 'SUV', mood: 'Go fast', seat: 'Black leather, a thick wheel and red light down in the footwells. Press start and it wakes up angry.' },
  { id: 'nafud', name: '2022 Nafud GT', line: 'A boardroom with a V8 in front of it.', price: 71900, miles: 22300, s60: 3.1, q: 11.2, hp: 617, spec: '4.4L twin-turbo V8, 617 hp, deep blue over white', body: 'Sedan', mood: 'Go fast', seat: 'White leather, two red buttons on the wheel and blue light in the doors. Pick a button and hold on.' },
  { id: 'dirah', name: '2022 Dirah S', line: 'Four doors and a very long back seat.', price: 52800, miles: 34100, s60: 4.9, q: 13.3, hp: 429, spec: '3.0L turbo six, 429 hp, champagne over cream', body: 'Sedan', mood: 'Take it easy' },
  { id: 'sahil', name: '2020 Sahil GT4', line: 'A fastback that photographs well.', price: 46700, miles: 48800, s60: 4.2, q: 12.6, hp: 443, spec: '3.0L turbo six, 443 hp, slate over red', body: 'Coupe', mood: 'Show off' },
  { id: 'qimmah', name: '2021 Qimmah XL', line: 'Seats eight. Tows the ninth.', price: 58900, miles: 39400, s60: 6.3, q: 14.8, hp: 381, spec: '5.7L V8, 381 hp, black over tan', body: 'SUV', mood: 'Take it easy' },
  { id: 'rimal', name: '2019 Rimal Tour', line: 'The wagon that argues with SUVs.', price: 38200, miles: 61500, s60: 5.1, q: 13.5, hp: 362, spec: '3.0L turbo six, 362 hp, graphite over black', body: 'Wagon', mood: 'Go fast' },
  { id: 'ghadir', name: '2023 Ghadir C', line: 'The easy one to live with.', price: 34600, miles: 19900, s60: 7.2, q: 15.4, hp: 235, spec: '2.0L turbo four, 235 hp, blue over grey', body: 'SUV', mood: 'Take it easy' },
];
export const BUDGETS = [['Under $40k', 0, 40000], ['$40k to $60k', 40000, 60000], ['$60k to $80k', 60000, 80000], ['Over $80k', 80000, 1e9]];
export const BODIES = ['SUV', 'Sedan', 'Coupe', 'Wagon'];
export const MOODS = ['Show off', 'Go fast', 'Take it easy'];
