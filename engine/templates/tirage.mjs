// Tirage du « look » d'une vidéo : node engine/templates/tirage.mjs <slug> <template> [--sans-historique]
// Déterministe (même slug => même look), mais évite ce que les dernières lignes de historique.md ont déjà utilisé :
// thème et accroche des 4 dernières vidéos, motif des 3 dernières, couple template+variante des 6 dernières.
// Sortie : JSON du look (à coller dans scenes.js : const LOOK = {...}) puis, sur la dernière ligne, le code court pour historique.md.
import fs from 'node:fs';
const [slug, template] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
if (!slug || !template) { console.error('usage: node engine/templates/tirage.mjs <slug> <template>'); process.exit(1); }
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 2147483646) + 1; };
const r01 = (seed, salt = 0) => { let x = (seed ^ Math.imul(salt + 1, 2654435761)) >>> 0; x = Math.imul(x ^ (x >>> 15), 2246822519); x = Math.imul(x ^ (x >>> 13), 3266489917); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
const pick = (seed, list, salt) => list[Math.floor(r01(seed, salt) * list.length)];

const THEMES = { chiffre: ['braise', 'cobalt', 'violet', 'foret'], duel: ['violet', 'cobalt', 'braise', 'foret'], echelle: ['cobalt', 'violet', 'nuit', 'foret'], globe: ['nuit', 'cobalt', 'foret'], eclate: ['braise', 'violet', 'blueprint', 'cobalt'], courbe: ['blueprint', 'foret', 'braise', 'cobalt'] };
const VARIANTES = {
  chiffre: ['ondes', 'arc', 'pluie', 'slot'], duel: ['vertical-boite', 'vertical-cylindre', 'horizontal-boite', 'horizontal-cylindre'],
  echelle: ['tunnel', 'cercles'], globe: ['jour-ondes', 'nuit-ondes', 'jour-cible', 'nuit-cible'],
  eclate: ['pile-plaques', 'pile-disques', 'incline-plaques', 'incline-disques'], courbe: ['tube', 'aire', 'barres'],
};
const ACCROCHES = ['cercle', 'bande', 'mots', 'machine', 'rideau', 'zoom', 'trait'], KICKERS = ['pilule', 'barres', 'crochets', 'dessous'];
const CAMERAS = ['avance', 'recule', 'balance'], LISTES = ['pilules', 'numeros', 'barres', 'cartes'];
const MOTIFS = { sombre: ['orbes', 'points', 'diagonales', 'anneaux'], clair: ['grille', 'points', 'diagonales'] };
if (!THEMES[template]) { console.error('template inconnu : ' + template + ' (' + Object.keys(THEMES).join(', ') + ')'); process.exit(1); }

// historique : colonne « Look » = theme/accroche/motif/variante ; colonne « Template » = nom du template
const rows = fs.existsSync('historique.md') && !process.argv.includes('--sans-historique')
  ? fs.readFileSync('historique.md', 'utf8').split('\n').filter((l) => /^\| 20\d\d-/.test(l)).map((l) => l.split('|').map((c) => c.trim())).slice(-6).reverse() : [];
const past = rows.map((c) => { const [theme, accroche, motif, variante] = (c[6] ?? '').split('/'); return { template: c[5], theme, accroche, motif, variante }; });
const recent = (n, k) => past.slice(0, n).map((p) => p[k]).filter(Boolean);

const base = hash(slug);
let look;
for (let essai = 0; essai < 60; essai++) {
  const s = base + essai * 7919, theme = pick(s, THEMES[template], 1), clair = theme === 'blueprint';
  const motif = pick(s, clair ? MOTIFS.clair : MOTIFS.sombre, 2), accroche = pick(s, ACCROCHES, 3), variante = pick(s, VARIANTES[template], 4);
  const ok = !recent(4, 'theme').includes(theme) && !recent(4, 'accroche').includes(accroche) && !recent(3, 'motif').includes(motif)
    && !past.some((p) => p.template === template && p.variante === variante);
  look = { seed: s, theme, teinte: Math.round((r01(s, 5) - 0.5) * 0.1 * 1000) / 1000, motif, accroche, kicker: pick(s, KICKERS, 6), camera: pick(s, CAMERAS, 7), liste: pick(s, LISTES, 8), [template]: variante };
  if (ok) break; // sinon on garde le dernier tirage (cas très rare)
}
console.log(JSON.stringify(look));
console.log(`${look.theme}/${look.accroche}/${look.motif}/${look[template]}`);
