// Chaîne d'image des plans studio : rendu HDR anticrénelé, profondeur de champ, halo lumineux, étalonnage (vignette, grain, saturation).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { TexturePass } from 'three/addons/postprocessing/TexturePass.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { W, H } from '/engine/kit.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.35 }, grain: { value: 0.025 }, saturation: { value: 1.05 }, seed: { value: 0 }, streak: { value: 0 }, aberration: { value: 0 }, sharpen: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vignette, grain, saturation, seed, streak, aberration, sharpen; varying vec2 v;
    void main(){ vec2 o = (v - .5) * aberration * dot(v - .5, v - .5);
      vec3 c = vec3(texture2D(tDiffuse, v + o).r, texture2D(tDiffuse, v).g, texture2D(tDiffuse, v - o).b);
      if (streak > 0.) { vec3 s = vec3(0.); for (int i = -14; i <= 14; i++) { float x = float(i); if (i != 0) s += max(texture2D(tDiffuse, v + vec2(x * .014, 0.)).rgb - .82, 0.) * (1. - abs(x) / 15.); }
        c += s * vec3(.35, .55, 1.) * streak * .55; }
      c = mix(vec3(dot(c, vec3(.2126,.7152,.0722))), c, saturation);
      if (sharpen > 0.) { vec2 px = vec2(1. / 1080., 1. / 1920.); vec3 around = texture2D(tDiffuse, v + vec2(px.x, 0.)).rgb + texture2D(tDiffuse, v - vec2(px.x, 0.)).rgb + texture2D(tDiffuse, v + vec2(0., px.y)).rgb + texture2D(tDiffuse, v - vec2(0., px.y)).rgb;
        c += clamp(c - around * .25, -.12, .12) * sharpen; }
      c = mix(c, c*c*(3.-2.*c), .22);
      float lum = dot(c, vec3(.2126,.7152,.0722)); c += mix(vec3(-.006, .002, .022), vec3(.018, .006, -.014), smoothstep(.15, .85, lum)); // ombres froides, hautes lumières chaudes
      vec2 d = (v - .5) * vec2(1., 1.25); c *= 1. - vignette * smoothstep(.28, .85, length(d));
      c += (fract(sin(dot(v * 913. + seed, vec2(12.9898, 78.233))) * 43758.5453) - .5) * grain;
      gl_FragColor = vec4(c, 1.); }`,
};

export function createPost(renderer) {
  const chains = {};
  let composer, render, bokeh, bloom, grade;
  function build(scene, camera, samples) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples }));
    render = new RenderPass(scene, camera);
    bokeh = new BokehPass(scene, camera, { focus: 1, aperture: 0.02, maxblur: 0.009 });
    bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.45, 0.88);
    grade = new ShaderPass(GRADE);
    [render, bokeh, bloom, new OutputPass(), grade].forEach((p) => composer.addPass(p));
    return { composer, render, bokeh, bloom, grade };
  }
  // Rendu « poussé » : les sous-images sont additionnées en haute dynamique, puis passées une seule fois dans le halo et l'étalonnage.
  let beauty;
  function buildBeauty() {
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
    const sum = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
    const add = new THREE.ShaderMaterial({ uniforms: { map: { value: rt.texture }, weight: { value: 1 } }, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, transparent: true, premultipliedAlpha: true,
      vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform sampler2D map; uniform float weight; varying vec2 v; void main(){ gl_FragColor = vec4(min(texture2D(map, v).rgb, 40.) * weight, weight); }' });
    const chain = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType }));
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.45, 0.88), gradePass = new ShaderPass(GRADE);
    [new TexturePass(sum.texture), bloomPass, new OutputPass(), gradePass].forEach((p) => chain.addPass(p));
    return { rt, sum, add, quad: new FullScreenQuad(add), chain, bloom: bloomPass, grade: gradePass };
  }
  function finish(o, frame, bloomPass, gradePass) {
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = o.exposure;
    [bloomPass.strength, bloomPass.radius, bloomPass.threshold] = o.bloom;
    for (const k of ['vignette', 'grain', 'saturation', 'streak', 'aberration', 'sharpen']) gradePass.uniforms[k].value = o[k];
    gradePass.uniforms.seed.value = frame % 97;
  }
  return {
    /** n sous-images ; prepare(k) place la scène, la caméra et les lumières pour la sous-image k */
    accumulate(sc, frame, n, prepare) {
      const b = beauty ??= buildBeauty();
      renderer.setRenderTarget(b.sum); renderer.setClearColor(0x000000, 0); renderer.clear();
      for (let k = 0; k < n; k++) {
        prepare(k);
        renderer.setRenderTarget(b.rt); renderer.clear(); renderer.render(sc.scene, sc.camera);
        b.add.uniforms.weight.value = 1 / n;
        const auto = renderer.autoClear; renderer.autoClear = false; renderer.setRenderTarget(b.sum); b.quad.render(renderer); renderer.autoClear = auto;
      }
      renderer.setRenderTarget(null);
      finish(sc.post, frame, b.bloom, b.grade);
      b.chain.render();
    },
    render(sc, frame, n = 1) {
      const o = sc.post;
      // avec le flou de mouvement, l'anticrénelage vient des sous-images décalées : pas besoin du multi-échantillonnage
      const samples = n > 1 ? 0 : 4;
      ({ composer, render, bokeh, bloom, grade } = chains[samples] ??= build(sc.scene, sc.camera, samples));
      renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = o.exposure;
      render.scene = bokeh.scene = sc.scene; render.camera = bokeh.camera = sc.camera;
      bokeh.enabled = o.dof > 0;
      bokeh.uniforms.focus.value = o.focus; bokeh.uniforms.aperture.value = 0.014 * o.dof / o.focus; bokeh.uniforms.maxblur.value = 0.008 * Math.min(o.dof, 1.6);
      bokeh.uniforms.nearClip.value = sc.camera.near; bokeh.uniforms.farClip.value = sc.camera.far; bokeh.uniforms.aspect.value = sc.camera.aspect;
      [bloom.strength, bloom.radius, bloom.threshold] = o.bloom;
      for (const k of ['vignette', 'grain', 'saturation', 'streak', 'aberration', 'sharpen']) grade.uniforms[k].value = o[k];
      grade.uniforms.seed.value = frame % 97;
      composer.render();
    },
  };
}
