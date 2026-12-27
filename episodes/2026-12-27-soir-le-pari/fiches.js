// Qui est qui (personnages inventés). Camille = bleu ciel, son fiancé = rouge, Jade = vert jade (blonde au carré).
export const CAMILLE = { femme: true, peau: '#b57a54', yeux: '#4a2c1a', cheveux: '#2a1a1e', coiffure: 'chignon', levres: '#b3304a', age: 0.15, carrure: 0.92, hautType: 'sweat', haut: '#35b4ee', bas: '#f3e6d0', chaussures: { type: 'basket', c: '#fffaf0' } };
export const CAMILLE_MARIEE = { ...CAMILLE, hautType: 'robe', haut: '#fffaf2', bas: '#fffaf2', jupe: 'longue', dentelle: true, ceinture: '#35b4ee', voile: true, brasNus: true, chaussures: { type: 'ville', c: '#35b4ee' } };
export const CAMILLE_VILLE = { ...CAMILLE, hautType: 'blouson', haut: '#1f97d6', dessous: '#fff6e0', bas: '#3a3f66' };
export const FIANCE = { peau: '#e3aa80', yeux: '#5a7a3a', cheveux: '#3a2420', coiffure: 'coiffe', barbe: 'courte', age: 0.25, machoire: 1.05, carrure: 1.06, hautType: 'chemise', haut: '#e5313c', rayures: '#ffb3a0', bas: '#2f3350', chaussures: { type: 'ville', c: '#2a1c20' } };
export const FIANCE_MARIE = { ...FIANCE, hautType: 'costume', haut: '#d3242f', dessous: '#fffaf0', cravate: '#2a1c20', noeud: true, fleur: '#35b4ee', bas: '#d3242f' };
export const FIANCE_VOYAGE = { ...FIANCE, hautType: 'blouson', haut: '#d3242f', dessous: '#fff3df' };
export const FIANCE_PALE = { ...FIANCE_VOYAGE, peau: '#e6eadc' };
export const JADE = { femme: true, peau: '#f7d3ba', yeux: '#1f9a6a', cheveux: '#f3dc9a', sourcils: '#a8874a', coiffure: 'carre', levres: '#d8344f', age: 0.12, carrure: 0.92, hautType: 'robe', haut: '#10a56c', bas: '#10a56c', ceinture: '#075f3f', jupe: 'mi', brasNus: true, chaussures: { type: 'ville', c: '#075f3f' } };
export const JADE_SALON = { ...JADE, hautType: 'peignoir', haut: '#12b377', bas: '#12b377', chaussures: { type: 'pantoufle', c: '#fffaf0' } };
const cape = { femme: true, hautType: 'peignoir', haut: '#fff3f6', bas: '#fff3f6', carrure: 0.95, chaussures: { type: 'pantoufle', c: '#e8d0dc' } };
export const CLIENTES = [{ ...cape, peau: '#8f5a3e', yeux: '#3a2418', cheveux: '#5f3a8a', coiffure: 'boucle', lunettes: '#ffcf3a', levres: '#e0506a', age: 0.6 }, { ...cape, peau: '#f0c4a6', yeux: '#4f7f9a', cheveux: '#d8d2dc', sourcils: '#8a8490', coiffure: 'chignon', levres: '#c23a52', age: 0.9 }, { ...cape, peau: '#dca37c', yeux: '#5a3a22', cheveux: '#c2452a', coiffure: 'long', levres: '#a82f4a', age: 0.3 }];
