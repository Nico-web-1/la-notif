// Prépare les matières « peintes » : télécharge des matières, ciels et arbres CC0 (Poly Haven) et les range dans matieres/ (à relancer seulement pour en ajouter).
// node engine/marionnettes/matieres.mjs   puis   python3 -I engine/marionnettes/matieres.py
import fs from 'node:fs'; import path from 'node:path'; import { resolve } from '../studio/assets.mjs';
const LISTE = JSON.parse(fs.readFileSync(new URL('./matieres.json', import.meta.url)));
const res = { tex: {}, ciel: {} };
for (const [nom, d] of Object.entries(LISTE.textures)) res.tex[nom] = { ...d, fichier: await resolve(`/lib/tex/${d.id}/diff.jpg`) };
for (const [nom, d] of Object.entries(LISTE.ciels)) res.ciel[nom] = { ...d, fichier: await resolve(`/lib/hdri/${d.id}.hdr`) };
fs.mkdirSync('cache', { recursive: true }); fs.writeFileSync('cache/matieres-sources.json', JSON.stringify(res)); console.log('ok', Object.keys(res.tex).length, Object.keys(res.ciel).length);
