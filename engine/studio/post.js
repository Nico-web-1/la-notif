// Chaîne d'image des plans studio : rendu HDR anticrénelé, profondeur de champ, halo lumineux, étalonnage (vignette, grain, saturation).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { W, H } from '/engine/kit.js';

const GRADE = {
  uniforms: { tDiffuse: { value: null }, vignette: { value: 0.35 }, grain: { value: 0.025 }, saturation: { value: 1.05 }, seed: { value: 0 } },
  vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float vignette, grain, saturation, seed; varying vec2 v;
    void main(){ vec3 c = texture2D(tDiffuse, v).rgb;
      c = mix(vec3(dot(c, vec3(.2126,.7152,.0722))), c, saturation);
      c = mix(c, c*c*(3.-2.*c), .22);
      vec2 d = (v - .5) * vec2(1., 1.25); c *= 1. - vignette * smoothstep(.28, .85, length(d));
      c += (fract(sin(dot(v * 913. + seed, vec2(12.9898, 78.233))) * 43758.5453) - .5) * grain;
      gl_FragColor = vec4(c, 1.); }`,
};

export function createPost(renderer) {
  let composer, render, bokeh, bloom, grade;
  function build(scene, camera) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
    render = new RenderPass(scene, camera);
    bokeh = new BokehPass(scene, camera, { focus: 1, aperture: 0.02, maxblur: 0.009 });
    bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.3, 0.45, 0.88);
    grade = new ShaderPass(GRADE);
    [render, bokeh, bloom, new OutputPass(), grade].forEach((p) => composer.addPass(p));
  }
  return {
    render(sc, frame) {
      const o = sc.post;
      if (!composer) build(sc.scene, sc.camera);
      renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = o.exposure;
      render.scene = bokeh.scene = sc.scene; render.camera = bokeh.camera = sc.camera;
      bokeh.enabled = o.dof > 0;
      bokeh.uniforms.focus.value = o.focus; bokeh.uniforms.aperture.value = 0.014 * o.dof / o.focus; bokeh.uniforms.maxblur.value = 0.008 * Math.min(o.dof, 1.6);
      bokeh.uniforms.nearClip.value = sc.camera.near; bokeh.uniforms.farClip.value = sc.camera.far; bokeh.uniforms.aspect.value = sc.camera.aspect;
      [bloom.strength, bloom.radius, bloom.threshold] = o.bloom;
      for (const k of ['vignette', 'grain', 'saturation']) grade.uniforms[k].value = o[k];
      grade.uniforms.seed.value = frame % 97;
      composer.render();
    },
  };
}
