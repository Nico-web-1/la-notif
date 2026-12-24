// Planche des trois lieux d'exemple (jamais publiée).
import { Film } from '/engine/marionnettes/monde.js';
import { studioSousLesToits, quaiDeGare, laverieDeNuit } from './decors.js';
const f = (o) => ({ peau: '#e8b08c', yeux: '#5f7f9a', cheveux: '#5b3620', age: 0.15, bas: '#33456b', chaussures: { type: 'ville', c: '#33222a' }, ...o });
const NINA = f({ femme: true, peau: '#b97a55', coiffure: 'boucle', cheveux: '#2f1f22', yeux: '#5a3a22', hautType: 'cardigan', haut: '#c2563f', bas: '#3a4a6a' }), MARC = f({ coiffure: 'court', cheveux: '#8a5a2e', barbe: 'pleine', hautType: 'chemise', haut: '#8fb0a0', rayures: '#2f5a50' });
export default async ({ V, qualite }) => {
  const film = new Film({ duree: V.duree, qualite }), K = []; const plan = (t, L, pos, vise) => K.push({ t, l: L, pos, vise, coupe: true });
  const a = studioSousLesToits(film, 'studio'); a.perso(NINA, { x: 0.35, z: -0.5, pose: { humeur: 'surpris', d: { a: [36, -78], main: 'ouverte' } } }); plan(0, a, [0.55, 1.6, 4.4], [0.5, 1.4, -1.5]);
  const b = quaiDeGare(film, 'quai'); b.perso(MARC, { x: -0.55, z: 0.3, pose: { humeur: 'inquiet', d: { a: [8, 4], tient: 'valise', oy: 20 } } }); b.perso(NINA, { x: 0.7, z: 0.2, pose: { humeur: 'severe', g: { a: [24, 112], main: 'poing' }, d: { a: [24, 112], main: 'poing' } } }); plan(1, b, [0.1, 1.6, 5.8], [0.1, 1.55, -1]);
  const c = laverieDeNuit(film, 'laverie'); c.perso(NINA, { x: 0.3, z: -0.4, pose: { humeur: 'colere', d: { a: [112, -52], tient: 'lettre', oy: 36 } } }); plan(2, c, [0.4, 1.6, 4.4], [0.35, 1.45, -1.5]);
  film.camera(K); film.reglages = (t, L) => ({ chaud: L.chaud || 0, nuit: 0, flash: 0, ouv: 1 }); return film;
};
