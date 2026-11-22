/** Rival chef personas for each arena (fictional characters). */
export const RIVALS: Record<string, { name: string; emoji: string; taunt: string }> = {
  nigeria: { name: 'Aunty Bisi', emoji: '👩🏾‍🍳', taunt: 'My party smoke can be smelled from Ikeja!' },
  ghana: { name: 'Auntie Akos', emoji: '👩🏿‍🍳', taunt: 'Waakye at dawn, champion by noon.' },
  senegal: { name: 'Yaay Fatou', emoji: '👩🏾‍🍳', taunt: 'Ceebu jën was here first, chérie.' },
  'ivory-coast': { name: 'Tantie Awa', emoji: '👩🏿‍🍳', taunt: 'My attiéké is lighter than air.' },
  gambia: { name: 'Ma Isatou', emoji: '👩🏾‍🍳', taunt: 'Benachin means one pot. One winner.' },
  guinea: { name: 'Chef Mamadou', emoji: '👨🏿‍🍳', taunt: 'Too much onion? No such thing.' },
  'guinea-bissau': { name: 'Dona Nhima', emoji: '👩🏾‍🍳', taunt: 'Mancarra stew, slow and proud.' },
  liberia: { name: 'Ma Musu', emoji: '👩🏿‍🍳', taunt: 'Palava sauce settles every palava.' },
  mali: { name: 'Mama Kadia', emoji: '👩🏾‍🍳', taunt: 'The Niger river taught me patience.' },
  mauritania: { name: 'Lalla Mariem', emoji: '👩🏽‍🍳', taunt: 'Three glasses of tea, then I win.' },
  niger: { name: 'Hadjia Zara', emoji: '👩🏿‍🍳', taunt: 'Kilishi sharp, wits sharper.' },
  'sierra-leone': { name: 'Ma Fatmata', emoji: '👩🏾‍🍳', taunt: 'Cassava leaf? Pounded to perfection.' },
  togo: { name: 'Dada Afi', emoji: '👩🏿‍🍳', taunt: 'Akume is stirred with muscle and love.' },
  benin: { name: 'Mama Sena', emoji: '👩🏾‍🍳', taunt: 'Amiwo is red for a reason.' },
  'burkina-faso': { name: 'Tantie Rasmata', emoji: '👩🏿‍🍳', taunt: 'Tô is life. Ask anyone in Ouaga.' },
  'cape-verde': { name: 'Nha Bia', emoji: '👩🏽‍🍳', taunt: 'Cachupa takes all day. I have all day.' },
};
export const rivalFor = (id: string) => RIVALS[id] ?? { name: 'Rival Chef', emoji: '🧑🏾‍🍳', taunt: 'Let’s cook.' };
