// Monde des marionnettes : lieux 3D peints, portiques à panneau qui mènent d'un lieu au suivant, caméra continue, flou d'arrière-plan et de mouvement.
import * as THREE from 'three';
import { dessiner, BOITE, mele } from '/engine/marionnettes/perso.js';
export { THREE, mele };
export const UN = 1.75 / 545;               // mètres par unité de dessin
const MAT = '/engine/marionnettes/matieres/';
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k;
export const doux = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, entre = (t, a, b) => doux((t - a) / (b - a)), lin = (t, a, b) => clamp((t - a) / (b - a));
export const elan = (x) => { x = clamp(x); return 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2; }; // dépasse un peu puis se pose
export const hasard = (g) => { let s = Math.imul(g + 7919, 2654435761) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

// ---------- matières ----------
const cache = new Map(), attente = [];
export function image(url) { if (!cache.has(url)) { const im = new Image(); cache.set(url, im); attente.push(new Promise((ok, ko) => { im.onload = ok; im.onerror = () => ko(new Error('image ' + url)); im.src = url; })); } return cache.get(url); }
export function matiere(nom, rx = 1, ry = rx) {
  const cle = `${nom}|${rx}|${ry}`; if (cache.has(cle)) return cache.get(cle);
  const t = new THREE.Texture(image(MAT + nom + (nom.includes('.') ? '' : '.jpg'))); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  cache.set(cle, t); attente.push((async () => { while (!t.image.complete) await new Promise((r) => setTimeout(r, 10)); t.needsUpdate = true; })()); return t;
}
export const charger = async () => { while (attente.length) await attente.shift(); };
export function toile(w, h, dessin, k = 2) { // texture dessinée (pancarte, porte, affiche…)
  const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); const x = c.getContext('2d'); x.scale(k, k); x.lineJoin = x.lineCap = 'round'; dessin(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; t.userData.redessine = (f) => { x.clearRect(0, 0, w, h); f(x, w, h); t.needsUpdate = true; }; return t;
}
export const mat = (o = {}) => new THREE.MeshLambertMaterial({ ...o, color: o.color ?? 0xffffff });
export const plat = (map, o = {}) => new THREE.MeshBasicMaterial({ map, transparent: true, premultipliedAlpha: !!map?.premultiplyAlpha, alphaTest: 0.02, side: THREE.DoubleSide, ...o });
export function boite(w, h, d, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; return o; }
export function plaque(w, h, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y + h / 2, z); o.receiveShadow = true; return o; }
export function sol(w, d, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; return o; }
const texTache = toile(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(24,8,30,.95)'); g.addColorStop(0.55, 'rgba(24,8,30,.5)'); g.addColorStop(1, 'rgba(24,8,30,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, 1);
export function tache(w, d, x = 0, z = 0, a = 0.6, y = 0.006) { const o = sol(w, d, plat(texTache, { opacity: a, depthWrite: false, alphaTest: 0 }), x, y, z); o.renderOrder = 1; return o; }
const texDeg = toile(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(24,8,30,0)'); g.addColorStop(1, 'rgba(24,8,30,.85)'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); }, 1);
export function pied(w, h, x, y, z, a = 0.6) { const o = plaque(w, h, plat(texDeg, { opacity: a, depthWrite: false, alphaTest: 0 }), x, y, z); o.renderOrder = 1; return o; } // assombrit le bas d'un mur
export function devant(w, d, x, y, z, a = 0.6) { const o = sol(w, d, plat(texDeg, { opacity: a, depthWrite: false, alphaTest: 0, side: THREE.DoubleSide }), x, y, z); o.rotation.x = Math.PI / 2; o.renderOrder = 1; return o; } // ombre au sol le long d'un mur
const texLueur = toile(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }, 1);
export function lueur(r, couleur, x, y, z, a = 1) { const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: texLueur, color: couleur, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false })); o.position.set(x, y, z); o.renderOrder = 6; return o; }
export function decoupe(nom, h, x, z, o = {}) { // arbre, buisson, plante : découpe plantée dans le décor
  const im = image(MAT + nom + '.webp'), t = matiere(nom + '.webp'), m = new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, color: o.teinte ?? 0xffffff }), g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), m);
  g.position.set(x, o.y || 0, z); g.userData.pret = () => { g.scale.set((h * im.naturalWidth) / im.naturalHeight * (o.miroir ? -1 : 1), h, 1); }; g.userData.balance = o.balance ?? 0.012; g.userData.phase = x * 1.7 + z; g.userData.vegetal = true; return g;
}

// ---------- lieu ----------
export class Lieu {
  constructor({ nom, ciel, soleil = { dir: [-0.5, 0.9, 0.6], c: '#ffe3b8', i: 2.2 }, ambiance = ['#dfe6ff', '#6b5560', 1.7], brume, teinte = '#ffffff', lisere = '#f3c792', ombre = { x: 0.5, z: -0.35, a: 0.34 }, cielTeinte = '#ffffff', fond = '#8a8f9a' }) {
    this.nom = nom; this.scene = new THREE.Scene(); this.racine = new THREE.Group(); this.scene.add(this.racine); this.persos = []; this.acts = []; this.teinte = teinte; this.lisere = lisere; this.ombre = ombre; this.scene.background = new THREE.Color(fond);
    this.racine.add(new THREE.HemisphereLight(ambiance[0], ambiance[1], ambiance[2]));
    if (soleil) { const l = new THREE.DirectionalLight(soleil.c, soleil.i); l.position.set(...soleil.dir).normalize().multiplyScalar(22); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); Object.assign(l.shadow.camera, { left: -12, right: 12, top: 14, bottom: -8, near: 1, far: 50 }); l.shadow.bias = -0.0012; l.shadow.normalBias = 0.03; l.shadow.radius = 3; l.shadow.autoUpdate = false; l.shadow.needsUpdate = true; this.racine.add(l, l.target); this.soleil = l; }
    if (brume) this.scene.fog = new THREE.Fog(brume.c, brume.pres, brume.loin);
    if (ciel) { const s = new THREE.Mesh(new THREE.SphereGeometry(70, 40, 24, Math.PI * 0.5 - Math.PI * 0.42 + Math.PI, Math.PI * 0.84, (28 / 180) * Math.PI, (66 / 180) * Math.PI), new THREE.MeshBasicMaterial({ map: matiere('ciel-' + ciel), side: THREE.BackSide, fog: false, color: cielTeinte, depthWrite: false })); s.scale.x = -1; s.renderOrder = -10; s.frustumCulled = false; this.ciel = s; this.scene.add(s); }
  }
  add(...o) { this.racine.add(...o); return o[0]; }
  perso(fiche, o = {}) { const p = new Marionnette(fiche, this, o); this.persos.push(p); this.racine.add(p.groupe); return p; }
  quand(fn) { this.acts.push(fn); }                    // fn(t) : tout ce qui bouge dans ce lieu
  maj(t, cam, H) {
    for (const f of this.acts) f(t);
    if (this.ciel) this.ciel.position.set(cam.position.x, cam.position.y - 1, cam.position.z);
    this.racine.traverse((o) => { if (o.userData.vegetal) { o.userData.pret(); o.rotation.z = Math.sin(t * 0.9 + o.userData.phase) * o.userData.balance; } });
    for (const p of this.persos) p.maj(t, cam, H);
  }
}

// ---------- marionnette ----------
const ombreMat = (tex, a) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: tex }, a: { value: a } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;uniform sampler2D m;uniform float a;void main(){float r=.004+.02*v.y,s=0.;for(int i=0;i<9;i++){float k=float(i)*2.4;s+=texture2D(m,v+vec2(cos(k),sin(k)*.7)*r*sqrt(float(i)/9.)).a;}gl_FragColor=vec4(.07,.02,.1,1.)*(s/9.*a*(1.-.55*v.y));gl_FragColor.a=s/9.*a*(1.-.55*v.y);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
export class Marionnette {
  constructor(fiche, lieu, { x = 0, z = 0, y = 0, taille = 1, pose } = {}) {
    this.f = fiche; this.lieu = lieu; this.groupe = new THREE.Group(); this.taille = taille; this.x = x; this.y = y; this.z = z; this.angle = 0; this.couche = 0; this.visible = true; this.pose = { humeur: 'neutre', ...pose };
    const w = BOITE.w * UN * taille, h = BOITE.h * UN * taille, bas = (BOITE.y + BOITE.h) * UN * taille;
    this.c = document.createElement('canvas'); this.x2 = this.c.getContext('2d', { willReadFrequently: true });
    this.tex = {}; this.m = new THREE.MeshBasicMaterial({ transparent: true, premultipliedAlpha: true, alphaTest: 0.03, side: THREE.DoubleSide, color: lieu.teinte });
    this.corps = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2 - bas, 0), this.m); this.corps.renderOrder = 4; this.groupe.add(this.corps);
    const g = new THREE.PlaneGeometry(w, h).translate(0, h / 2 - bas, 0), p = g.attributes.position, o = lieu.ombre; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i); p.setXYZ(i, X + Y * o.x, 0.008, Y * o.z); }
    this.om = ombreMat(null, o.a); this.ombre = new THREE.Mesh(g, this.om); this.ombre.renderOrder = 2; this.tache = tache(0.78 * taille, 0.34 * taille, 0, 0.02, 0.55); this.groupe.add(this.ombre, this.tache);
  }
  va(x, z) { this.x = x; this.z = z; return this; }
  maj(t, cam, H) {
    const g = this.groupe; g.visible = this.visible; if (!this.visible) return;
    g.position.set(this.x, this.y, this.z);
    // demi-tour « papier » : la découpe pivote sur elle-même, on voit la tranche, puis l'autre face
    const a = this.angle % (2 * Math.PI), dos = Math.cos(a) < 0; g.rotation.y = dos ? a - Math.PI : a;
    const w = new THREE.Vector3(); g.getWorldPosition(w); w.y += 0.9 * this.taille; const d = Math.max(0.6, w.distanceTo(cam.position)), px = (H / (2 * Math.tan((cam.fov * Math.PI) / 360) * d)) * UN * this.taille; // pixels écran par unité
    const v = w.clone().project(cam), hors = Math.abs(v.x) > 1.9 || v.z > 1; g.visible = !hors; if (hors) return;
    const ech = [0.35, 0.5, 0.75, 1, 1.4, 1.9, 2.5, 3.2].find((e) => e >= px * 1.05) || 3.2;
    const cl = (t * 0.31 + this.x * 0.37 + this.f.age) % 1, p = { ...this.pose, dos: dos !== !!this.pose.dos, cligne: this.pose.cligne ?? (cl < 0.035), souffle: Math.round(Math.sin(t * 2.1 + this.x) * 4) / 4 };
    const q = (v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v), cle = ech + JSON.stringify(p, (_, v) => q(v));
    if (cle !== this.cle) {
      this.cle = cle; const W = Math.ceil(BOITE.w * ech), Hh = Math.ceil(BOITE.h * ech); this.c.width = W; this.c.height = Hh; dessiner(this.x2, this.f, p, ech, this.lieu.lisere);
      let T = this.tex[ech]; if (!T) { T = this.tex[ech] = new THREE.CanvasTexture(document.createElement('canvas')); T.colorSpace = THREE.SRGBColorSpace; T.premultiplyAlpha = true; T.generateMipmaps = true; T.minFilter = THREE.LinearMipmapLinearFilter; T.anisotropy = 2; T.image.width = W; T.image.height = Hh; T.ctx = T.image.getContext('2d', { willReadFrequently: true }); }
      T.ctx.clearRect(0, 0, W, Hh); T.ctx.drawImage(this.c, 0, 0); T.needsUpdate = true; if (!this.m.map) this.m.needsUpdate = true; this.m.map = T; this.om.uniforms.m.value = T;
    }
    const couche = this.couche; this.corps.rotation.z = couche; this.ombre.visible = Math.abs(couche) < 0.4 && this.y < 0.6; this.tache.visible = this.y < 0.6; this.m.color.set(this.teinte || this.lieu.teinte);
  }
}

// ---------- portique à panneau ----------
export function pancarte(texte, w = 2.5, h = 0.56, o = {}) {
  const T = toile(w * 200, h * 200, (c, W, H) => {
    c.fillStyle = o.fond || '#5a3524'; c.fillRect(0, 0, W, H); const im = image(MAT + 'bois.jpg'); c.globalAlpha = 0.55; c.globalCompositeOperation = 'multiply'; try { c.drawImage(im, 0, 0, 768, 768 * (H / W), 0, 0, W, H); } catch { /* bois pas encore chargé */ } c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.strokeStyle = 'rgba(30,14,20,.5)'; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(0, (H * i) / 4); c.lineTo(W, (H * i) / 4 + 1); c.stroke(); }
    c.strokeStyle = o.encre || '#f3e4c4'; c.lineWidth = H * 0.05; c.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
    c.fillStyle = o.encre || '#f3e4c4'; c.textAlign = 'center'; c.textBaseline = 'middle'; let s = H * 0.62; c.font = `800 ${s}px Outfit`; while (c.measureText(texte).width > W * 0.88) { s *= 0.96; c.font = `800 ${s}px Outfit`; } c.fillText(texte, W / 2, H * 0.535);
    c.strokeStyle = '#1f111d'; c.lineWidth = 5; c.strokeRect(0, 0, W, H);
  }, 1.6);
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ map: T }), b = mat({ color: '#3b2118' }), cote = [b, b, b, b, m, m]; const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.07), cote); p.castShadow = true; g.add(p); return g;
}
export function portique(texte, { l = 2.45, h = 3.0 } = {}) {
  const g = new THREE.Group(), b = mat({ map: matiere('bois', 0.35, 1.4), color: '#c08a68' }), b2 = mat({ map: matiere('bois', 1.6, 0.25), color: '#b27c5c' }), e = 0.2;
  for (const s of [-1, 1]) { g.add(boite(e, h + 0.25, e, b, s * (l / 2 + e / 2), 0, 0)); const k = boite(0.11, 0.95, 0.11, b, 0, 0, 0); k.position.set(s * (l / 2 - 0.27), h - 0.34, 0); k.rotation.z = s * Math.PI / 4 * -1; g.add(k); g.add(tache(0.75, 0.5, s * (l / 2 + e / 2), 0, 0.65)); }
  g.add(boite(l + 1.0, 0.2, 0.24, b2, 0, h, 0)); const P = pancarte(texte, l * 0.86, 0.58); P.position.set(0, h - 0.5, 0.06); g.add(P); for (const s of [-1, 1]) g.add(boite(0.04, 0.24, 0.04, mat({ color: '#2a1a1c' }), s * l * 0.33, h - 0.22, 0.06)); // panneau suspendu sous la poutre : lisible quand la caméra fonce dessous
  g.userData = { l, h }; return g;
}
const passeMat = (rt) => new THREE.ShaderMaterial({ uniforms: { m: { value: rt }, r: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D m;uniform vec2 r;void main(){gl_FragColor=texture2D(m,gl_FragCoord.xy/r);}', side: THREE.DoubleSide, toneMapped: false });

// ---------- film ----------
export class Film {
  constructor({ W = 1080, H = 1920, fps = 30, duree, qualite = 1 }) {
    Object.assign(this, { W, H, fps, duree }); this.lieux = []; this.passages = []; this.cles = []; this.chocs = []; this.w = Math.round(W * qualite); this.h = Math.round(H * qualite);
    const r = (this.r = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' })); r.setPixelRatio(1); r.setSize(this.w, this.h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.localClippingEnabled = true; r.toneMapping = THREE.NoToneMapping;
    const cible = (n) => { const t = new THREE.WebGLRenderTarget(this.w, this.h, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(this.w, this.h, THREE.FloatType) }); t.texture.name = n; return t; };
    this.principal = cible('principal'); this.autre = cible('autre'); this.cam = new THREE.PerspectiveCamera(38, W / H, 0.08, 160);
    this.toile = document.createElement('canvas'); this.toile.width = W; this.toile.height = H; this.x = this.toile.getContext('2d');
    this.post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { c: { value: null }, d: { value: null }, res: { value: new THREE.Vector2(this.w, this.h) }, inv: { value: new THREE.Matrix4() }, prec: { value: new THREE.Matrix4() }, np: { value: new THREE.Vector2(0.08, 160) }, foyer: { value: 5 }, ouv: { value: 1 }, obt: { value: 0.5 }, t: { value: 0 }, nuit: { value: 0 }, flash: { value: 0 }, expo: { value: 1 }, chaud: { value: 0 }, peur: { value: 0 }, effroi: { value: 0 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D c,d;uniform vec2 res,np;uniform mat4 inv,prec;uniform float foyer,ouv,obt,t,nuit,flash,expo,chaud,peur,effroi;
      float prof(vec2 u){float z=texture2D(d,u).x*2.-1.;return 2.*np.x*np.y/(np.y+np.x-z*(np.y-np.x));}
      float coc(float z){float k=(z-foyer)/z;return clamp(k>0.?k*ouv*1.15:-k*ouv*.8,0.,1.)*res.y*.0068;}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      void main(){float z=prof(v),r=coc(z);vec4 p=inv*vec4(v*2.-1.,texture2D(d,v).x*2.-1.,1.);p/=p.w;vec4 q=prec*p;vec2 av=q.xy/q.w*.5+.5;vec2 vit=(v-av)*obt;float lv=length(vit*res);if(lv>res.y*.07)vit*=res.y*.07/lv;lv=min(lv,res.y*.07);
        vec3 s=texture2D(c,v).rgb;float w=1.;float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy+vec2(5.588*mod(t*2.7,64.)),vec2(.06711056,.00583715))))*6.283;
        if(r>.8||lv>1.2){for(int i=0;i<22;i++){float f=(float(i)+.5)/22.,a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*sqrt(f)*r/res+vit*(mod(float(i)*.618+a0*.159,1.)-.5);vec2 u=clamp(v+o,vec2(.001),vec2(.999));float zs=prof(u),rs=coc(zs);float k=zs<z-.25?clamp(rs/max(r,.6)+lv*.2,0.,1.):1.;s+=texture2D(c,u).rgb*k;w+=k;}}
        vec3 x=s/w;if(effroi>.03){vec2 dv=(v-vec2(.5,.53))*.045*effroi;float ef=.7*min(effroi,1.);x.r=mix(x.r,texture2D(c,clamp(v+dv,vec2(.001),vec2(.999))).r,ef);x.b=mix(x.b,texture2D(c,clamp(v-dv,vec2(.001),vec2(.999))).b,ef);}x*=expo;x=mix(x,x*vec3(.2,.27,.5),nuit);x=x/(1.+max(vec3(0.),x-.75)*.6);x=pow(max(x,0.),vec3(1./2.2));
        float l=dot(x,vec3(.3,.59,.11));x=mix(vec3(l),x,1.13);x=mix(x,x*x*(3.-2.*x),.2);x+=vec3(.018,-.004,.026)*(1.-l)*(1.-l);x*=mix(vec3(1.),vec3(1.06,1.,.9),.5+chaud*.5);
        vec2 e=(v-.5)*vec2(.86,1.);x*=1.-.5*smoothstep(.4,.86,length(e));x+=(h(gl_FragCoord.xy*.7+fract(t)*91.)-.5)*.028;if(peur>0.){float g=dot(x,vec3(.3,.59,.11));vec3 f=mix(vec3(g),x,.82);f=mix(f,f*vec3(.8,.95,1.15),1.-smoothstep(.2,.7,g));vec2 e2=(v-vec2(.5,.53))*vec2(1.,1.12);f*=1.-.48*smoothstep(.27,.76,length(e2));f+=(h(gl_FragCoord.xy*1.31+fract(t*1.7)*57.)-.5)*.04;f=max(f,vec3(.016,.022,.037));x=mix(x,f,peur);}x=mix(x,vec3(1.,.98,.94),flash);gl_FragColor=vec4(x,1.);}` });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.post); this.quad.frustumCulled = false; this.sq = new THREE.Scene(); this.sq.add(this.quad); this.co = new THREE.Camera(); this.reglages = () => ({});
  }
  lieu(o) { const l = new Lieu(o); this.lieux.push(l); return l; }
  // relie deux lieux par un portique. a = [x, z] dans le lieu A, b = [x, z] dans le lieu B. La caméra le franchit vers l'avant (-z) ou à reculons (+z).
  relier(A, a, B, b, texte, o = {}) {
    if (!A.pose) { A.pose = true; } B.racine.position.set(A.racine.position.x + a[0] - b[0], 0, A.racine.position.z + a[1] - b[1]); B.pose = true;
    const P = new THREE.Vector3(A.racine.position.x + a[0], 0, A.racine.position.z + a[1]), rt = this.autre.texture, pas = { A, B, z: P.z, x: P.x, recul: !!o.recul, voiles: [] };
    for (const [L, xy] of [[A, a], [B, b]]) { const g = portique(texte, o); g.position.set(xy[0], 0, xy[1]); L.add(g); const { l, h } = g.userData, m = passeMat(rt); m.uniforms.r.value.set(this.w, this.h); const q = new THREE.Mesh(new THREE.PlaneGeometry(l + 0.04, h + 0.02).translate(0, h / 2, 0), m); q.position.set(xy[0], 0, xy[1]); q.renderOrder = -5; L.add(q); pas.voiles.push(q); (pas.portes ||= []).push(g); }
    this.passages.push(pas); return pas;
  }
  // clé de caméra : { t, l: lieu, pos: [x, y, z], vise: [x, y, z], fov, coupe: true (saut net) }
  camera(cles) { this.cles = cles.map((k) => ({ fov: 38, roulis: 0, ...k })).sort((a, b) => a.t - b.t); }
  choc(t, a = 1) { this.chocs.push([t, a]); }
  prepare() {
    for (const L of this.lieux) L.scene.updateMatrixWorld(true);
    const G = this.cles.map((k) => { const o = k.l.racine.position; return { t: k.t, coupe: k.coupe, l: k.l, v: [k.pos[0] + o.x, k.pos[1], k.pos[2] + o.z, k.vise[0] + o.x, k.vise[1], k.vise[2] + o.z, k.fov, k.roulis] }; });
    this.troncons = []; let cur = []; for (const g of G) { if (g.coupe && cur.length) { this.troncons.push(cur); cur = []; } cur.push(g); } this.troncons.push(cur);
    for (const T of this.troncons) { const n = T.length; T.forEach((g) => (g.m = new Array(8).fill(0))); for (let j = 0; j < 8; j++) for (let i = 1; i < n - 1; i++) { const h0 = T[i].t - T[i - 1].t, h1 = T[i + 1].t - T[i].t, d0 = (T[i].v[j] - T[i - 1].v[j]) / h0, d1 = (T[i + 1].v[j] - T[i].v[j]) / h1; if (d0 * d1 > 0) { const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0; T[i].m[j] = (w1 + w2) / (w1 / d0 + w2 / d1); } } if (n > 1) for (let j = 0; j < 8; j++) { T[0].m[j] = 0.6 * (T[1].v[j] - T[0].v[j]) / (T[1].t - T[0].t); } }
    // quel lieu contient la caméra à chaque image : départ de chaque tronçon, puis chaque portique franchi
    this.etapes = []; const pas = 1 / 240;
    for (const T of this.troncons) { let L = T[0].l; const fin = this.troncons[this.troncons.indexOf(T) + 1]?.[0].t ?? this.duree + 1; this.etapes.push({ t: T[0].t, L }); let av = this.etat(T[0].t);
      for (let t = T[0].t + pas; t < fin; t += pas) { const e = this.etat(t); for (const p of this.passages) { const vers = p.A === L ? p.B : p.B === L ? p.A : null; if (!vers) continue; const s0 = av[2] - p.z, s1 = e[2] - p.z; if (s0 * s1 <= 0 && s0 !== s1 && Math.abs(e[0] - p.x) < 1.9) { L = vers; this.etapes.push({ t, L }); break; } } av = e; } }
  }
  etat(t) { const T = this.troncons.findLast((T) => T[0].t <= t + 1e-6) || this.troncons[0]; if (t <= T[0].t) return T[0].v.slice(); const i = T.findLastIndex((g) => g.t <= t), a = T[i], b = T[i + 1]; if (!b) return a.v.slice(); const h = b.t - a.t, s = (t - a.t) / h, s2 = s * s, s3 = s2 * s; return a.v.map((v, j) => (2 * s3 - 3 * s2 + 1) * v + (s3 - 2 * s2 + s) * h * a.m[j] + (-2 * s3 + 3 * s2) * b.v[j] + (s3 - s2) * h * b.m[j]); }
  poseCam(t, cam = this.cam) {
    const e = this.etat(t); let [x, y, z, a, b, c, fov, rl] = e; const n = (f, p) => Math.sin(t * f + p) * 0.6 + Math.sin(t * f * 2.3 + p * 1.7) * 0.4, d = Math.hypot(x - a, z - c); x += n(0.8, 1) * 0.006 * d; y += n(0.95, 2.1) * 0.005 * d; a += n(0.7, 4) * 0.004 * d; b += n(1.1, 5) * 0.004 * d;
    for (const [t0, k] of this.chocs) { const u = t - t0; if (u >= 0 && u < 0.7) { const f = Math.exp(-u * 8) * k * 0.05 * Math.min(d, 7) * 0.35; a += Math.sin(u * 71) * f; b += Math.cos(u * 83) * f; rl += Math.sin(u * 64) * f * 0.18; } }
    cam.fov = fov; cam.position.set(x, y, z); cam.up.set(0, 1, 0); cam.lookAt(a, b, c); cam.rotateZ(rl); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return d;
  }
  image(f) {
    const t = f / this.fps, r = this.r, L = this.etapes.findLast((e) => e.t <= t + 1e-6).L, u = this.post.uniforms;
    const prec = new THREE.PerspectiveCamera(38, this.W / this.H, 0.08, 160); const memeTronçon = this.troncons.findLast((T) => T[0].t <= t + 1e-6)[0].t <= t - 1 / this.fps; this.poseCam(memeTronçon ? t - 1 / this.fps : t, prec); const d = this.poseCam(t), cam = this.cam;
    const S = { ouv: 1, nuit: 0, flash: 0, expo: 1, chaud: 0, peur: this.peur || 0, effroi: 0, foyer: d, ...(this.reglages(t, L) || {}) };
    L.maj(t, cam, this.h);
    let vu = null; // portique visible depuis ce lieu
    for (const p of this.passages) { const i = p.A === L ? 0 : p.B === L ? 1 : -1; if (i < 0) continue; const q = p.voiles[i], v = new THREE.Box3().setFromObject(q), fr = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); q.visible = false; const ds = Math.abs(cam.position.z - p.z); const bonCote = i === 0 ? (p.recul ? cam.position.z < p.z : cam.position.z > p.z) : (p.recul ? cam.position.z > p.z : cam.position.z < p.z); if (bonCote && fr.intersectsBox(v) && (!vu || ds < vu.ds)) vu = { p, i, q, ds }; }
    if (vu) { const B = vu.i ? vu.p.A : vu.p.B; for (const p of this.passages) for (const q of p.voiles) if (B.racine === q.parent) q.visible = false; for (const p of this.passages) p.portes.forEach((g, j) => { if ((j ? p.B : p.A) === B && p === vu.p) g.visible = false; }); B.maj(t, cam, this.h); const s = Math.sign(cam.position.z - vu.p.z); r.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, 0, -s), s * vu.p.z)]; r.setRenderTarget(this.autre); r.clear(); r.render(B.scene, cam); r.clippingPlanes = []; vu.p.portes.forEach((g) => (g.visible = true)); vu.q.visible = true; }
    r.setRenderTarget(this.principal); r.clear(); r.render(L.scene, cam);
    u.c.value = this.principal.texture; u.d.value = this.principal.depthTexture; u.inv.value.copy(cam.projectionMatrix).invert().premultiply(cam.matrixWorld); u.prec.value.multiplyMatrices(prec.projectionMatrix, prec.matrixWorldInverse); u.t.value = f * 0.37; for (const k of ['foyer', 'ouv', 'nuit', 'flash', 'expo', 'chaud', 'peur', 'effroi']) u[k].value = S[k]; u.obt.value = 0.55;
    r.setRenderTarget(null); r.render(this.sq, this.co);
    const x = this.x; x.globalAlpha = 1; x.drawImage(r.domElement, 0, 0, this.W, this.H); this.sousTitre?.(x, t); return this.toile;
  }
}

// ---------- sous-titres (Outfit, blanc, contour sombre épais) ----------
export function sousTitres(film, groupes, { y = 1335, px = 74 } = {}) {
  film.sousTitre = (x, t) => { const g = groupes.find((g) => t >= g.t0 - 0.03 && t < g.t1 - 0.03); if (!g) return; const k = clamp((t - g.t0 + 0.03) / 0.1), e = 0.9 + 0.1 * elan(k); x.save(); x.translate(540, y); let s = px; x.font = `800 ${s}px Outfit`; const w = x.measureText(g.txt).width; if (w > 850) s *= 850 / w; x.scale(e, e); x.font = `800 ${s}px Outfit`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.shadowColor = 'rgba(10,4,14,.75)'; x.shadowBlur = 22; x.shadowOffsetY = 7; x.strokeStyle = '#140b14'; x.lineWidth = 17; x.strokeText(g.txt, 0, 0); x.shadowColor = 'transparent'; x.strokeText(g.txt, 0, 0); x.fillStyle = '#fff'; x.fillText(g.txt, 0, 0); x.restore(); };
}
