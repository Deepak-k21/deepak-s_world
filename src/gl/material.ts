import * as THREE from 'three'

/** Shared by every material, so one write per frame reaches the whole world. */
export const world = {
  uTime: { value: 0 },
  uFog: { value: new THREE.Color('#fffdf1') },
  uFogRange: { value: new THREE.Vector2(14, 40) },
  uBoil: { value: 1 },
}

const vertexShader = /* glsl */ `
  varying vec2 vUv; varying float vDepth, vY;
  void main() {
    vUv = uv;
    vY = (modelMatrix * vec4(position, 1.0)).y;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`

const fragmentShader = /* glsl */ `
  uniform sampler2D uSketch, uPaint;
  uniform vec2 uSize, uHit, uRepeat, uScroll, uFogRange;
  uniform vec3 uFog;
  uniform float uRadius, uTime, uBoil, uOpacity, uFogOn, uFloor;
  varying vec2 vUv; varying float vDepth, vY;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }

  void main() {
    if (vY < uFloor) discard;
    vec2 w = vUv * uSize;
    // Lines are "redrawn" a few times a second, like cel animation.
    float beat = mod(floor(uTime * 4.0), 16.0);
    vec2 boil = (vec2(noise(w * 3.0 + beat * 7.3), noise(w * 3.0 + 40.0 + beat * 5.1)) - 0.5) * 0.011 * uBoil;
    vec2 uv = (w + boil) / uSize * uRepeat + uScroll;

    vec4 s = texture2D(uSketch, uv);
    vec4 p = texture2D(uPaint, uv);
    // Paint spreads from the pointer with a bristly, uneven front.
    vec2 away = w - uHit * uSize;
    float bristle = noise(vec2(atan(away.y, away.x) * 5.0, 1.7)) * 0.22 + noise(w * 5.0) * 0.2 + noise(w * 16.0) * 0.07;
    float d = length(away) + bristle * min(1.0, uRadius);
    float m = uRadius > 0.001 ? 1.0 - smoothstep(uRadius - 0.05, uRadius, d) : 0.0;
    // Pigment pools at the wet edge.
    float wet = smoothstep(uRadius - 0.2, uRadius - 0.04, d) * m;
    p.rgb *= 1.0 - wet * 0.14;
    vec4 c = mix(s, p, m);

    float fog = smoothstep(uFogRange.x, uFogRange.y, vDepth) * uFogOn;
    c.rgb = mix(c.rgb, uFog * c.a, fog);
    if (c.a < 0.12) discard;
    c *= uOpacity;
    gl_FragColor = c;
  }`

export function makePaintMaterial(o: {
  sketch: THREE.Texture; paint: THREE.Texture; size: [number, number]; repeat?: [number, number]
  opaque?: boolean; fog?: boolean; side?: THREE.Side
}) {
  return new THREE.ShaderMaterial({
    vertexShader, fragmentShader,
    uniforms: {
      ...world,
      uSketch: { value: o.sketch }, uPaint: { value: o.paint },
      uSize: { value: new THREE.Vector2(...o.size) }, uRepeat: { value: new THREE.Vector2(...(o.repeat ?? [1, 1])) },
      uScroll: { value: new THREE.Vector2() }, uHit: { value: new THREE.Vector2(0.5, 0.5) },
      uRadius: { value: 0 }, uOpacity: { value: 1 }, uFogOn: { value: o.fog === false ? 0 : 1 },
      /** Anything below this world height is hidden. */
      uFloor: { value: -1000 },
    },
    transparent: !o.opaque, depthWrite: true, premultipliedAlpha: true,
    side: o.side ?? THREE.FrontSide, toneMapped: false,
  })
}
