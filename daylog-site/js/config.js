/* Everything a shop owner changes: names, prices, pictures, colours. */
export const BRAND = 'Daylog';
export const COAT = { id: 'trench', name: 'Beige Trench Coat', price: 129.99, img: 'images/product-panel.webp' };
export const COLOURS = { Beige: '#b48d65', Grey: '#6b6c70', Black: '#1b1b1d' }, SIZES = ['S', 'M', 'L', 'XL'];
export const GOODS = [
  { id: 'wool', name: 'Wool Blend Coat', price: 158.99, img: 'images/wool-coat.webp', cat: 'Outerwear', alt: 'Brown wool coat with three buttons' },
  { id: 'blazer', name: 'Oversized Blazer', price: 89.99, img: 'images/blazer.webp', cat: 'Outerwear', alt: 'Cream double-breasted blazer' },
  { id: 'sweater', name: 'Knit Sweater', price: 49.99, img: 'images/sweater.webp', cat: 'Tops', alt: 'Oatmeal ribbed knit sweater' },
  { id: 'skirt', name: 'Pleated Skirt', price: 59.99, img: 'images/skirt.webp', cat: 'Skirts', alt: 'Camel pleated midi skirt' }];
export const CATS = [['New In', 'new-in'], ['Dresses', 'dresses'], ['Tops', 'tops'], ['Outerwear', 'outerwear'], ['Pants', 'pants'], ['Shoes', 'shoes'], ['Bags', 'bags'], ['Accessories', 'accessories']];
export const START_BAG = [{ id: 'sweater', size: 'M', n: 1 }, { id: 'skirt', size: 'M', n: 1 }];
