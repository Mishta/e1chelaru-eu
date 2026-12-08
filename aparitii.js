import { APPEARANCES, IMG } from './aparitii-lista.js';
export { APPEARANCES };
export const KINDS = {
  tv:    { en: 'Television', ro: 'Televiziune' },
  radio: { en: 'Radio',      ro: 'Radio' },
  press: { en: 'Press',      ro: 'Presă' },
  inst:  { en: 'Institution', ro: 'Instituție' },
  school:{ en: 'School',     ro: 'Școală' },
};
export const pressFor = id => APPEARANCES.filter(p => p.awards.includes(id));
export const pressInYear = y => APPEARANCES.filter(p => +p.date.slice(0, 4) === y);
export const imgFor = p => IMG.has(p.id) ? `./aparitii-img/${p.id}.jpg` : null;
