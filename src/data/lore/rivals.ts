/** Rival chef personas for each arena (fictional characters). */
import { ChefLook } from '../../components/art/UiIcon';

export const RIVALS: Record<string, { name: string; look: ChefLook; taunt: string }> = {
  nigeria: { name: 'Aunty Bisi', look: { skin: '#8D5A3B', wrap: '#E5432D' }, taunt: 'My party smoke can be smelled from Ikeja!' },
  ghana: { name: 'Auntie Akos', look: { skin: '#6B4128', wrap: '#FFC23D' }, taunt: 'Waakye at dawn, champion by noon.' },
  senegal: { name: 'Yaay Fatou', look: { skin: '#5A3622', wrap: '#22A06B' }, taunt: 'Ceebu jën was here first, chérie.' },
  'ivory-coast': { name: 'Tantie Awa', look: { skin: '#7A4A2E', wrap: '#FF7A1A' }, taunt: 'My attiéké is lighter than air.' },
  gambia: { name: 'Ma Isatou', look: { skin: '#5E3A24', wrap: '#2E5CC9' }, taunt: 'Benachin means one pot. One winner.' },
  guinea: { name: 'Chef Mamadou', look: { skin: '#6B4128', wrap: '#FFFFFF', hat: true, beard: true }, taunt: 'Too much onion? No such thing.' },
  'guinea-bissau': { name: 'Dona Nhima', look: { skin: '#8D5A3B', wrap: '#FFC23D' }, taunt: 'Mancarra stew, slow and proud.' },
  liberia: { name: 'Ma Musu', look: { skin: '#5A3622', wrap: '#BF0A30' }, taunt: 'Palava sauce settles every palava.' },
  mali: { name: 'Mama Kadia', look: { skin: '#7A4A2E', wrap: '#7B3FA0' }, taunt: 'The Niger river taught me patience.' },
  mauritania: { name: 'Lalla Mariem', look: { skin: '#B07A52', wrap: '#2E8FBF' }, taunt: 'Three glasses of tea, then I win.' },
  niger: { name: 'Hadjia Zara', look: { skin: '#5E3A24', wrap: '#E05206' }, taunt: 'Kilishi sharp, wits sharper.' },
  'sierra-leone': { name: 'Ma Fatmata', look: { skin: '#7A4A2E', wrap: '#1EB53A' }, taunt: 'Cassava leaf? Pounded to perfection.' },
  togo: { name: 'Dada Afi', look: { skin: '#5A3622', wrap: '#FF8FA3' }, taunt: 'Akume is stirred with muscle and love.' },
  benin: { name: 'Mama Sena', look: { skin: '#8D5A3B', wrap: '#22A06B' }, taunt: 'Amiwo is red for a reason.' },
  'burkina-faso': { name: 'Tantie Rasmata', look: { skin: '#6B4128', wrap: '#EF2B2D' }, taunt: 'Tô is life. Ask anyone in Ouaga.' },
  'cape-verde': { name: 'Nha Bia', look: { skin: '#A8714A', wrap: '#003893' }, taunt: 'Cachupa takes all day. I have all day.' },
};
export const rivalFor = (id: string) => RIVALS[id] ?? { name: 'Rival Chef', look: { skin: '#7A4A2E', wrap: '#FFFFFF', hat: true } as ChefLook, taunt: 'Let’s cook.' };
