// Effet « boule de papier qui se déplie et reste froissée », saccadé façon stop-motion (validé par Nicolas, 8 déc. 2026).
// S'utilise comme un plan complet :
//   const photo = (at) => froisse('/engine/banque/macron.png', { visage: [...], credit: '...' });
// `source` = URL d'un PNG à fond transparent, ou un <canvas> dessiné dans l'épisode (titre, chiffre, objet).
import { THREE, W, H, rng, clamp, pending, camera as cam3, text } from '/engine/kit.js';

const hash = (i, j, s) => { const x = Math.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453; return x - Math.floor(x); };
const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
function facet(x, y, cell, s) {
  const gx = x / cell, gy = y / cell, i0 = Math.floor(gx), j0 = Math.floor(gy);
  const V = (i, j) => [i + (hash(i, j, s) - 0.5) * 0.75, j + (hash(i, j, s + 1) - 0.5) * 0.75, hash(i, j, s + 2) * 2 - 1];
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
    const a = V(i, j), b = V(i + 1, j), c = V(i + 1, j + 1), d = V(i, j + 1);
    for (const [A, B, C] of hash(i, j, s + 3) < 0.5 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) {
      const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
      const u = ((B[1] - C[1]) * (gx - C[0]) + (C[0] - B[0]) * (gy - C[1])) / den;
      const v = ((C[1] - A[1]) * (gx - C[0]) + (A[0] - C[0]) * (gy - C[1])) / den;
      if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) return u * A[2] + v * B[2] + (1 - u - v) * C[2];
    }
  }
  return 0;
}

const VERT = 'attribute float q;varying float vq;varying vec2 v;varying vec3 w;void main(){v=uv;vq=q;vec4 m=modelMatrix*vec4(position,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}';
const FRAG = `uniform sampler2D t;uniform vec2 sz;uniform vec4 f;varying vec2 v;varying vec3 w;varying float vq;
vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h2(i).x,h2(i+vec2(1,0)).x,k.x),mix(h2(i+vec2(0,1)).x,h2(i+vec2(1,1)).x,k.x),k.y);}
float ridge(vec2 p){vec2 i=floor(p),k=fract(p);float a=9.,b=9.;
 for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float d=length(g+h2(i+g)-k);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 return b-a;}
float height(vec2 px){vec2 j=vec2(noise(px/90.),noise(px/90.+7.))*34.;
 return ridge((px+j)/190.)*34.+ridge((px+j)/80.+3.1)*10.+noise(px/22.)*2.2+noise(px/5.)*.7;}
void main(){vec4 c=texture2D(t,v);if(c.a<.5)discard;
 vec2 px=v*sz;float e=2.5;
 vec2 gr=vec2(height(px+vec2(e,0))-height(px-vec2(e,0)),height(px+vec2(0,e))-height(px-vec2(0,e)))/(2.*e);
 vec3 L=normalize(vec3(-.55,.65,.55));
 float paper=dot(normalize(vec3(-gr,1.)),L)-L.z;
 vec3 N=normalize(cross(dFdx(w),dFdy(w)));if(N.z<0.)N=-N;
 float geo=dot(N,L)-L.z;
 vec3 col=gl_FrontFacing?c.rgb:vec3(.9,.88,.84);
 col=mix(col,vec3(.91,.89,.85),(1.-smoothstep(.1,.85,vq))*.6);
 col=col*.93+vec3(.055,.052,.045);
 float face=f.z>0.?1.-smoothstep(.65,1.35,length((v-f.xy)/f.zw)):0.;
 float soft=1.-.78*face*smoothstep(.6,1.,vq);
 paper*=soft;geo*=soft;
 col*=clamp(1.+paper*.55+geo*mix(.65,.2,vq),.55,1.28);
 col+=paper*.09+geo*.05+(noise(px/1.6)-.5)*.045;
 gl_FragColor=vec4(col,1.);}`;

function backdrop() {
  const c = document.createElement('canvas'); c.width = 8; c.height = 512;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 512);
  l.addColorStop(0, '#121e4a'); l.addColorStop(1, '#080a18'); g.fillStyle = l; g.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// width = largeur affichée en px ; top = haut de l'image ; delay = seconde de départ. Sous-titres libres sous y=1250.
export function froisse(source, { width = 740, top = 270, delay = 0, visage = null, credit = '' } = {}) {
  const D = 3200, camera = cam3(2 * Math.atan(H / 2 / D) * 180 / Math.PI, D);
  camera.near = 10; camera.far = 8000; camera.updateProjectionMatrix();
  const scene = new THREE.Scene(); scene.background = backdrop();
  const group = new THREE.Group(); scene.add(group);
  let step = null, bottom = top;

  const build = (tex) => {
    const sw = 1000, sh = Math.round(sw * tex.image.height / tex.image.width), k = width / sw;
    tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8; bottom = top + sh * k;
    const geo = new THREE.PlaneGeometry(sw, sh, 220, Math.round(220 * Math.min(1.6, sh / sw))), pos = geo.attributes.position, n = pos.count;
    const flat = [], ball = [], late = [], q = new THREE.BufferAttribute(new Float32Array(n), 1); geo.setAttribute('q', q);
    for (let i = 0; i < n; i++) {
      const x = pos.getX(i), y = pos.getY(i), a = facet(x, y, 230, 1), b = facet(x, y, 105, 9), c = facet(x, y, 48, 23);
      flat.push([x + b * 5, y + c * 4, a * 20 + b * 7 + c * 1.5]);
      const lon = x / sw * 7.5 + a * 1.1 + b * 0.5, lat = clamp(y / sh * 3.1 + b * 0.6, -1.5, 1.5), R = 215 * (1 + 0.28 * a + 0.2 * b + 0.07 * c);
      ball.push([R * Math.cos(lat) * Math.sin(lon), R * Math.sin(lat), R * Math.cos(lat) * Math.cos(lon)]);
      late.push(Math.min(1, Math.hypot(x / sw, y / sh) * 1.4));
    }
    const mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { t: { value: tex }, sz: { value: new THREE.Vector2(sw, sh) }, f: { value: new THREE.Vector4(...(visage || [0, 0, 0, 0])) } } });
    const shadowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: tex } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D t;varying vec2 v;void main(){float a=texture2D(t,v).a;if(a<.5)discard;gl_FragColor=vec4(0.,0.,0.,.09);}' });
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(geo, shadowMat); s.position.set(6 + i * 5, -10 - i * 7, -120 - i); s.frustumCulled = false; s.renderOrder = -1; group.add(s);
    }
    const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; group.add(mesh);
    group.scale.setScalar(k);
    const cy = H / 2 - top - sh * k / 2; // centre de l'image dans le monde

    step = (time) => {
      const f = Math.floor(Math.max(0, time) * 10 + 1e-6), s = Math.min(f / 10 * 2.05, 3.4), j = s < 2.4 ? 1 : 0;
      const land = 1 - Math.pow(1 - clamp((s - 0.1) / 0.45), 3), open = clamp((s - 0.75) / 1.5);
      group.visible = time >= 0;
      group.position.set((hash(f, 1, 5) - 0.5) * 26 * j, cy + (hash(f, 2, 5) - 0.5) * 22 * j, 0);
      group.rotation.z = (hash(f, 3, 5) - 0.5) * 0.05 * j * (s < 1.8 ? 1 : 0.3);
      const turn = (1 - land) * 5 + (1 - smooth(open * 1.6)) * s * 0.9, ct = Math.cos(turn), st = Math.sin(turn);
      for (let i = 0; i < n; i++) {
        let o = clamp((open - late[i] * 0.3) / 0.7);
        o = o < 0.35 ? 0.45 * smooth(o / 0.35) : o < 0.5 ? 0.45 + 0.04 * (o - 0.35) / 0.15 : 0.49 + 0.51 * smooth((o - 0.5) / 0.5);
        const a = ball[i], p = flat[i], bump = Math.sin(Math.PI * o), fall = (1 - land) * 1400 / k;
        q.array[i] = o;
        pos.setXYZ(i, (a[0] * ct + a[2] * st) * (1 - o) + p[0] * o, (a[1] + fall) * (1 - o) + p[1] * o,
          (a[2] * ct - a[0] * st) * (1 - o) + p[2] * o * (1 + 3.2 * bump));
      }
      pos.needsUpdate = true; q.needsUpdate = true;
    };
  };

  if (typeof source === 'string') {
    let done, fail; pending.push(new Promise((r, x) => { done = r; fail = x; }));
    new THREE.TextureLoader().load(source, (t) => { build(t); done(); }, undefined, () => fail(new Error('image introuvable : ' + source)));
  } else build(new THREE.CanvasTexture(source));

  return {
    scene, camera,
    update(t) { step(t - delay); },
    overlay(g, t) { if (credit) text(g, credit, W / 2, Math.min(bottom - 24, 1215), { size: 22, weight: 600, alpha: clamp((t - delay - 1.1) / 0.2) }); },
  };
}
