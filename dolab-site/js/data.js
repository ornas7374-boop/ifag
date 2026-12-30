// Every price, name and stage colour lives here.
export const BRAND = 'دولاب';
export const ITEMS = {
  farwa: { name: 'فروة', full: 'فروة برّ', cat: 'winter', price: 890, line: 'صوف ثقيل ومبطنة فرو صناعي. تدفيك من أول الليل لين الفجر.', fit: 'واسعة، خذ مقاسك المعتاد', grain: 'wool', stage: '#5e2a18', rough: .95, fuzz: .5, colors: [['جملي', '#a5713a'], ['زيتي', '#4a5236'], ['كحلي', '#25304c']] },
  thobe: { name: 'ثوب', full: 'ثوب ياقة واقفة', cat: 'formal', price: 320, line: 'قطن خفيف يتنفس، بياقة واقفة وجيب واحد وأزرار مخفية.', fit: 'مستقيم', grain: 'weave', stage: '#1f4b57', rough: .8, fuzz: .16, colors: [['أبيض', '#f1eee6'], ['سماوي', '#aabfca'], ['رملي', '#cdb68f']] },
  bisht: { name: 'بشت', full: 'بشت بزري ذهبي', cat: 'formal', price: 1450, line: 'نسيج خفيف ينسدل، وزري ذهبي عريض على الصدر.', fit: 'واسع، حسب الطول', grain: 'weave', stage: '#6d4310', rough: .72, fuzz: .25, colors: [['أسود', '#1a1817'], ['بني', '#4d2f1d'], ['بيج', '#c4a878']] },
  knit: { name: 'صوف', full: 'سويتر بنقشة سدو', cat: 'winter', price: 280, line: 'حياكة سميكة، ونقشة سدو على الصدر والأكمام.', fit: 'مريح', grain: 'knit', stage: '#8c3521', rough: .95, fuzz: .5, colors: [['كحلي', '#27324f'], ['زيتي', '#42573f'], ['عنابي', '#6b2331']] },
  denim: { name: 'جينز', full: 'جاكيت جينز', cat: 'daily', price: 340, line: 'جينز قطن ثقيل بخياطة برتقالية وأزرار معدن.', fit: 'قصير وواسع شوي', grain: 'twill', stage: '#99461c', rough: .82, fuzz: .2, colors: [['نيلي', '#38567f'], ['أسود', '#2b2c31'], ['ثلجي', '#9ab0c4']] },
  tee: { name: 'تيشيرت', full: 'تيشيرت الطعس', cat: 'daily', price: 120, line: 'قطن سميك، ورسمة طعس وقت المغرب على الصدر.', fit: 'واسع', grain: 'jersey', stage: '#17523f', rough: .88, fuzz: .2, colors: [['أبيض', '#f2efe8'], ['رمادي', '#96989a'], ['خردلي', '#d9a733']] },
  pants: { name: 'بنطلون', full: 'بنطلون قطن', cat: 'daily', price: 210, line: 'قصة مستقيمة وقماش ما يحتاج كوي كثير.', fit: 'مستقيم', grain: 'twill', stage: '#2c4763', rough: .85, fuzz: .15, colors: [['رملي', '#b59769'], ['أسود', '#25262a'], ['زيتي', '#575b40']] },
  shemagh: { name: 'شماغ', full: 'شماغ قطن', cat: 'formal', price: 150, line: 'قطن ناعم بنقشة منسوجة، وحاشية معيّنات على الطرفين.', fit: 'مقاس الرأس', grain: 'weave', stage: '#571720', rough: .85, fuzz: .15, colors: [['أحمر', '#b01f2a'], ['أسود', '#1f1f22'], ['بني', '#8a5a34']] },
};
export const SIZES = { std: ['S', 'M', 'L', 'XL', 'XXL'], thobe: ['54', '56', '58', '60', '62'], shemagh: ['55', '57', '59'] };
export const sizesOf = id => id === 'shemagh' ? SIZES.shemagh : id === 'thobe' || id === 'bisht' ? SIZES.thobe : SIZES.std;
// height and weight to a size: a rough guide, not a fitting
export function suggest(id, h, w) {
  if (id === 'thobe' || id === 'bisht') return SIZES.thobe[Math.max(0, Math.min(4, Math.round((h - 164) / 5)))];
  const b = w / (h / 100) ** 2, i = (w < 60 ? 0 : w < 72 ? 1 : w < 85 ? 2 : w < 100 ? 3 : 4) + (h > 188 && b < 23 ? 1 : 0); return SIZES.std[Math.min(4, i)];
}
const ids = ['pants', 'tee', 'denim', 'thobe', 'knit', 'farwa', 'shemagh', 'bisht'];
export const RACK = []; for (let c = 0; c < 3; c++) for (let g = 0; g < 8; g++) RACK.push({ id: ids[g], c: (c + g) % 3 });
export const ar = n => n.toLocaleString('ar-SA', { useGrouping: true });
