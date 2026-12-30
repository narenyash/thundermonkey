import { PHONE } from '../data/shop.js';

export const rupees = n => (n ? '₹' + n.toLocaleString('en-IN') : 'Ask for price');
export const wa = text => `https://wa.me/${PHONE}?text=${encodeURIComponent(text)}`;
export const media = file => `${import.meta.env.BASE_URL}media/${file}`;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
