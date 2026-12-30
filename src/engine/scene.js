import * as THREE from 'three';
import { Cascade } from './ocean.js';

const SKY = /* glsl */`
uniform vec3 uZenith, uHorizon, uSunColor, uSunDir;
uniform float uTime, uCloud;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*noise(p); p=p*2.03+17.1; a*=.5; } return v; }
vec3 sky(vec3 d, float detail){
  float h = max(d.y, 0.0);
  vec3 c = mix(uHorizon, uZenith, pow(h, 0.42));
  float s = max(dot(d, uSunDir), 0.0);
  c += uSunColor * (pow(s, 8.0)*0.22 + pow(s, 90.0)*0.5);
  c += uSunColor * smoothstep(0.99955, 0.99975, s) * 9.0 * detail;
  if (d.y > 0.0) {
    vec2 uv = d.xz / (d.y + 0.09) * 0.9 + vec2(uTime*0.006, 0.0);
    float cl = smoothstep(0.46, 0.82, fbm(uv));
    cl *= smoothstep(0.0, 0.12, d.y) * (1.0 - smoothstep(0.55, 0.9, d.y));
    vec3 lit = mix(uHorizon*1.05, uSunColor*1.1 + 0.12, pow(s, 3.0));
    c = mix(c, lit, cl*0.72*uCloud);
  }
  return c;
}`;

const WATER = /* glsl */`
vec3 waterColor(vec3 d){
  float up = clamp(d.y*0.5+0.5, 0.0, 1.0);
  float depth = clamp(-cameraPosition.y/14.0, 0.0, 1.0);
  vec3 c = mix(vec3(0.002,0.012,0.026), vec3(0.012,0.20,0.24), pow(up,1.8));
  float a = atan(d.x, -d.z);
  float ray = noise(vec2(a*11.0 + uTime*0.22, 0.5)) * noise(vec2(a*27.0 - uTime*0.31, 3.0));
  c += vec3(0.10,0.45,0.42) * pow(ray,1.6) * smoothstep(-0.35, 0.55, d.y) * (1.0-depth*0.6);
  return c * (1.0 - depth*0.45);
}`;

const TONE = /* glsl */`
vec3 tone(vec3 c){ c = (c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14); return pow(clamp(c,0.,1.), vec3(1.0/2.2)); }`;

const skyVert = `varying vec3 vDir; void main(){ vDir = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); gl_Position = p.xyww; }`;

const skyFrag = SKY + WATER + TONE + /* glsl */`
varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  if (cameraPosition.y < 0.0) {            // underwater backdrop
    gl_FragColor = vec4(tone(waterColor(d)), 1.0); return;
  }
  vec3 c = sky(d, 1.0);
  float az = atan(d.x, -d.z);              // distant headland on the left
  float ridge = uCloud * (0.006 + 0.022*fbm(vec2(az*9.0, 2.0)) + 0.006*noise(vec2(az*160.0, 1.0))) * smoothstep(-0.18, -0.55, az) * smoothstep(-1.7,-1.1,az);
  if (d.y < ridge) c = mix(vec3(0.015,0.045,0.05), uHorizon, 0.34);
  gl_FragColor = vec4(tone(c), 1.0);
}`;

const seaVert = /* glsl */`
uniform sampler2D uDisp0, uDisp1; uniform vec2 uSize;
varying vec3 vPos; varying vec2 vBase; varying float vH;
void main(){
  vec3 p = position; p.xz += floor(cameraPosition.xz);
  vBase = p.xz;
  float dist = length(p.xz - cameraPosition.xz);
  vec3 d0 = textureLod(uDisp0, p.xz/uSize.x, 0.0).xyz * (1.0 - smoothstep(140.0, 700.0, dist));
  vec3 d1 = textureLod(uDisp1, p.xz/uSize.y, 0.0).xyz * (1.0 - smoothstep(25.0, 110.0, dist));
  p += d0 + d1; vH = d0.y + d1.y;
  vPos = p;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;

const seaFrag = SKY + WATER + TONE + /* glsl */`
uniform sampler2D uDisp0, uDisp1, uSlope0, uSlope1; uniform vec2 uSize;
uniform vec3 uDeep, uScatter; uniform vec4 uRipple;
varying vec3 vPos; varying vec2 vBase; varying float vH;
void main(){
  vec3 V = normalize(cameraPosition - vPos);
  float dist = length(cameraPosition - vPos);
  vec2 s = texture2D(uSlope0, vBase/uSize.x).xy + texture2D(uSlope1, vBase/uSize.y).xy;
  float near = 1.0 - smoothstep(4.0, 45.0, dist);
  s += texture2D(uSlope1, vBase/5.3 + uTime*vec2(0.031,0.017)).xy * 0.45 * near;
  float age = uTime - uRipple.z;            // click ripple
  if (age > 0.0 && age < 4.0) {
    vec2 r = vBase - uRipple.xy; float l = length(r) + 1e-4;
    float w = sin((l - age*4.0)*5.0) * exp(-abs(l - age*4.0)*1.4) * (1.0 - age/4.0);
    s += r/l * w * 0.55;
  }
  vec3 N = normalize(vec3(-s.x, 1.0, -s.y));

  if (!gl_FrontFacing) {                    // surface seen from below
    vec3 n = -N;
    float c = max(dot(n, V), 0.0);
    float window = smoothstep(0.62, 0.74, c);
    vec3 above = sky(normalize(vec3(-V.x*1.3, max(-V.y,0.15), -V.z*1.3)), 0.4) * vec3(0.55,0.85,0.85);
    vec3 mirror = vec3(0.006,0.085,0.11) + vec3(0.03,0.2,0.2) * pow(max(0.0, 1.0-abs(N.x*3.0+N.z*2.0)), 3.0);
    vec3 col = mix(mirror, above, window);
    col = mix(waterColor(-V), col, exp(-dist*0.05));
    gl_FragColor = vec4(tone(col), 1.0); return;
  }

  N = normalize(mix(N, vec3(0,1,0), smoothstep(250.0, 2500.0, dist)*0.85));
  vec3 R = reflect(-V, N); R.y = abs(R.y);
  float F = 0.02 + 0.98 * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  F = min(F, 0.75);
  float sunH = max(uSunDir.y, 0.05);
  vec3 body = uDeep * (0.55 + sunH);
  // light passing through wave crests
  float back = pow(max(dot(V, -normalize(vec3(uSunDir.x, -0.15, uSunDir.z))), 0.0), 3.0);
  body += uScatter * max(vH + 0.25, 0.0) * (0.16 + back*0.85) * (1.0 - smoothstep(30.0, 260.0, dist));
  body += uScatter * pow(max(dot(N, V), 0.0), 2.0) * 0.06;
  vec3 col = mix(body, sky(R, 0.0), F);
  // sun glitter
  vec3 H = normalize(V + uSunDir);
  float rough = 260.0 / (1.0 + dist*0.012);
  col += uSunColor * pow(max(dot(N, H), 0.0), rough) * (rough/90.0) * (0.3 + F*1.6);
  // foam
  float f0 = texture2D(uDisp0, vBase/uSize.x).a, f1 = texture2D(uDisp1, vBase/uSize.y).a;
  float lace = fbm(vBase*1.7 + s*2.0) * 0.75 + fbm(vBase*6.0)*0.45;
  float foam = clamp(f0*1.1 + f1*0.35*near, 0.0, 1.0) * smoothstep(0.35, 0.85, lace);
  col = mix(col, vec3(0.75,0.8,0.82)*(0.5+sunH) + uSunColor*0.12, foam * (1.0 - smoothstep(200.0, 900.0, dist)));
  // haze toward the horizon
  vec3 hz = sky(normalize(vec3(-V.x, 0.004, -V.z)), 0.0);
  col = mix(col, hz, smoothstep(300.0, 2900.0, dist));
  gl_FragColor = vec4(tone(col), 1.0);
}`;

const FILM = /* glsl */`
uniform sampler2D uFilm, uSlope0, uSlope1, uDisp0; uniform vec2 uCover, uSize;
uniform float uM, uH, uAspect, uTan, uTime;
varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
void main(){
  // where this pixel lies on the 3D sea, so both waters share one wave field
  float below = max(uH - vUv.y, 0.0);
  float z = 4.2 / max(below * 2.0 * uTan, 0.012);
  vec2 world = vec2((vUv.x - 0.5) * z * uAspect * 2.0 * uTan, -z);
  vec2 slope = texture2D(uSlope0, world/uSize.x).xy + texture2D(uSlope1, world/uSize.y).xy;
  float height = texture2D(uDisp0, world/uSize.x).y;
  float sea = smoothstep(0.0, 0.06, below);
  float ripple = smoothstep(0.0, 0.3, uM) * sea;
  vec2 uv = (vUv - 0.5) * uCover + 0.5;
  uv += slope * 0.045 * ripple * clamp(below * 3.0, 0.15, 1.0);
  vec3 c = texture2D(uFilm, uv).rgb;
  float bright = smoothstep(0.55, 0.85, dot(c, vec3(0.3, 0.6, 0.1)));
  // the live sea rises through the footage, nearest water first, wave troughs before crests
  float n = noise(world * 0.45 + uTime * 0.25) * 0.6 + noise(world * 1.9 - uTime * 0.4) * 0.4;
  float t = mix(vUv.y + 0.25, vUv.y / max(uH, 0.01) * 0.8, sea);
  t += (n - 0.5) * 0.42 * sea + clamp(height, -0.6, 0.6) * 0.3 * sea + bright * 0.22 * sea;
  float front = mix(-0.45, 1.75, uM);
  float keep = smoothstep(front - 0.2, front + 0.2, t);
  // a lacy foam line where the two meet
  float edge = exp(-pow((t - front) * 9.0, 2.0)) * sea * smoothstep(0.02, 0.15, uM) * (1.0 - smoothstep(0.75, 1.0, uM));
  float lace = smoothstep(0.48, 0.78, noise(world * 3.1 + slope * 3.0) * 0.6 + noise(world * 8.0) * 0.4);
  float foam = edge * lace * 0.85;
  c = mix(c, vec3(0.86, 0.91, 0.93), foam);
  gl_FragColor = vec4(c, max(keep, foam));
}`;

function radialGrid(rings, segs) {
  const pos = [], idx = [];
  for (let r = 0; r <= rings; r++) {
    const t = r / rings, rad = 0.02 + 40 * t + 3000 * t ** 5;
    for (let s = 0; s <= segs; s++) { const a = s / segs * Math.PI * 2; pos.push(Math.cos(a) * rad, 0, Math.sin(a) * rad); }
  }
  for (let r = 0; r < rings; r++) for (let s = 0; s < segs; s++) {
    const i = r * (segs + 1) + s, j = i + segs + 1;
    idx.push(i, i + 1, j, i + 1, j + 1, j);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

function makeBoard() {
  const g = new THREE.SphereGeometry(1, 48, 24), p = g.attributes.position, col = [];
  const yellow = new THREE.Color('#F5B700'), white = new THREE.Color('#f4f1e8'), dark = new THREE.Color('#06283A');
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const taper = Math.pow(Math.max(0, 1 - z * z), 0.12);
    p.setXYZ(i, x * 0.36 * taper, y * 0.055 + z * z * z * z * 0.09, z * 1.45);
    const c = Math.abs(x) < 0.07 ? dark : (Math.abs(x) > 0.68 || z < -0.5) ? yellow : white;
    col.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3 }));
}

function makeSurfer() {
  const m = new THREE.MeshBasicMaterial({ color: '#0b0d12' }), g = new THREE.Group();
  const limb = (a, b, r) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
    const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, d.length(), 4, 10), m);
    c.position.copy(va).addScaledVector(d, 0.5);
    c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    g.add(c);
  };
  limb([0, 0.16, 0], [0, 0.66, -0.04], 0.13);           // torso
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), m); head.position.set(0, 0.95, -0.05); g.add(head);
  for (const s of [-1, 1]) {
    limb([s * 0.17, 0.66, -0.04], [s * 0.3, 0.38, 0.08], 0.05);
    limb([s * 0.3, 0.38, 0.08], [s * 0.18, 0.2, 0.3], 0.04);
    limb([s * 0.08, 0.14, 0], [s * 0.36, 0.1, 0.3], 0.085);
    limb([s * 0.36, 0.1, 0.3], [s * 0.42, -0.4, 0.26], 0.06);
  }
  return g;
}

const MOODS = {
  // colours sampled from the surf footage so the 3D sea continues the video
  match: { zen: [0.215, 0.258, 0.33], hor: [0.19, 0.24, 0.305], sun: [0.34, 0.34, 0.34], dir: [-0.6, 0.55, -0.55], deep: [0.012, 0.032, 0.052], sc: [0.012, 0.19, 0.17], cloud: 0.06 },
  sunrise: { zen: [0.012, 0.055, 0.17], hor: [0.50, 0.24, 0.17], sun: [1.0, 0.52, 0.22], dir: [0.34, 0.11, -1], deep: [0.004, 0.035, 0.055], sc: [0.02, 0.30, 0.27] },
  sunset: { zen: [0.07, 0.05, 0.17], hor: [0.95, 0.30, 0.10], sun: [1.0, 0.42, 0.14], dir: [0.02, 0.055, -1], deep: [0.012, 0.018, 0.04], sc: [0.16, 0.10, 0.09] },
};

export function createScene(canvas, { small }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' });
  let ratio = Math.min(devicePixelRatio, small ? 1.25 : 1.5);
  renderer.setPixelRatio(ratio);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 8000);

  const n = small ? 64 : 128;
  const big = new Cascade({ n, size: 173, wind: 9.5, dir: 1.75, rms: 0.36, kMin: 0.001, kMax: 0.85, choppy: 1.15, seed: 7 });
  const little = new Cascade({ n, size: 29, wind: 5, dir: 1.35, rms: 0.085, kMin: 0.85, kMax: 40, choppy: 1.0, seed: 91 });

  const u = {
    uTime: { value: 0 }, uCloud: { value: 1 }, uZenith: { value: new THREE.Vector3() }, uHorizon: { value: new THREE.Vector3() },
    uSunColor: { value: new THREE.Vector3() }, uSunDir: { value: new THREE.Vector3() },
    uDeep: { value: new THREE.Vector3() }, uScatter: { value: new THREE.Vector3() },
    uRipple: { value: new THREE.Vector4(0, 0, -99, 0) },
    uDisp0: { value: big.dispTex }, uDisp1: { value: little.dispTex },
    uSlope0: { value: big.slopeTex }, uSlope1: { value: little.slopeTex },
    uSize: { value: new THREE.Vector2(big.size, little.size) },
  };

  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ uniforms: u, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false }));
  sky.frustumCulled = false; sky.renderOrder = 2;
  const sea = new THREE.Mesh(radialGrid(small ? 130 : 230, small ? 160 : 300), new THREE.ShaderMaterial({ uniforms: u, vertexShader: seaVert, fragmentShader: seaFrag, side: THREE.DoubleSide }));
  sea.frustumCulled = false;
  scene.add(sea, sky);

  const board = makeBoard(); scene.add(board);
  const surfer = makeSurfer(); board.add(surfer);
  scene.add(new THREE.HemisphereLight('#bcd8ff', '#0a2a30', 1.6));
  const sunLight = new THREE.DirectionalLight('#ffd9a8', 2.2); scene.add(sunLight);

  // bubbles
  const count = small ? 220 : 600, bp = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) bp.set([(Math.random() - 0.5) * 30, -Math.random() * 16, -Math.random() * 24 + 4], i * 3);
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(bp, 3));
  const dot = document.createElement('canvas'); dot.width = dot.height = 32;
  const d2 = dot.getContext('2d'); d2.strokeStyle = 'rgba(220,255,250,.9)'; d2.lineWidth = 2.5; d2.beginPath(); d2.arc(16, 16, 12, 0, 7); d2.stroke();
  d2.fillStyle = '#fff'; d2.beginPath(); d2.arc(12, 11, 3, 0, 7); d2.fill();
  const bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dot), size: 0.11, transparent: true, opacity: 0.7, depthWrite: false }));
  scene.add(bubbles);

  function setMood(name) {
    const m = MOODS[name];
    u.uZenith.value.set(...m.zen); u.uHorizon.value.set(...m.hor); u.uSunColor.value.set(...m.sun);
    u.uSunDir.value.set(...m.dir).normalize(); u.uCloud.value = m.cloud ?? 1; u.uDeep.value.set(...m.deep); u.uScatter.value.set(...m.sc);
    sunLight.position.copy(u.uSunDir.value); sunLight.color.setRGB(...m.sun);
    surfer.visible = name === 'sunset';
  }
  setMood('match');

  let time = 6, frame = 0, mood = 'match';
  big.update(time, 0.1); little.update(time, 0.1);

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 52;
    camera.updateProjectionMatrix();
  }
  resize();

  function render(state, dt, animate) {
    if (state.mood !== mood) { mood = state.mood; setMood(mood); }
    if (animate) {
      time += dt; frame++;
      if (frame % 2) big.update(time, dt * 2); else little.update(time, dt * 2);
      const a = bg.attributes.position.array;
      for (let i = 1; i < a.length; i += 3) { a[i] += dt * (0.3 + (i % 7) * 0.09); if (a[i] > -0.2) a[i] = -16; }
      bg.attributes.position.needsUpdate = true;
    }
    u.uTime.value = time;
    camera.position.set(0, state.y, 0);
    camera.rotation.set(state.pitch + state.my * 0.02, -state.mx * 0.035, 0, 'YXZ');
    bubbles.visible = state.y < -0.2;

    // floating board follows the real wave height
    const portrait = camera.aspect < 1;
    const sunset = mood === 'sunset';
    const bx = sunset ? (portrait ? 0.4 : 4.2) : (portrait ? 0.9 : 4.4), bz = sunset ? (portrait ? -16 : -17) : (portrait ? -9 : -10.5);
    const h = (x, z) => big.heightAt(x, z) + little.heightAt(x, z);
    board.position.set(bx, h(bx, bz) + 0.09, bz);
    board.rotation.set((h(bx, bz - 1.2) - h(bx, bz + 1.2)) * 0.25, sunset ? 1.35 : -0.75, (h(bx + 0.5, bz) - h(bx - 0.5, bz)) * 0.3);
    board.visible = sunset && state.y > 0.4;
    const fl = state.film;
    film.visible = !!(videoEl && fl && fl.m < 1);
    if (film.visible) {
      fu.uFilm.value = videoEl.readyState >= 2 ? videoTex : posterTex;
      fu.uM.value = fl.m; fu.uH.value = 1 - fl.f; fu.uCover.value.set(...fl.cover);
      fu.uAspect.value = camera.aspect; fu.uTan.value = Math.tan(camera.fov * Math.PI / 360);
    }
    renderer.render(scene, camera);
  }

  // ---- the surf footage, woven into the live sea ----
  const fu = { uFilm: { value: null }, uM: { value: 0 }, uH: { value: 0.6 }, uCover: { value: new THREE.Vector2(1, 1) },
    uAspect: { value: 1.7 }, uTan: { value: 0.5 }, uTime: u.uTime, uSlope0: u.uSlope0, uSlope1: u.uSlope1, uDisp0: u.uDisp0, uSize: u.uSize };
  const film = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: fu, transparent: true, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: FILM }));
  film.frustumCulled = false; film.renderOrder = 10; film.visible = false; scene.add(film);
  let videoEl = null, videoTex = null, posterTex = null;
  function setFilm(video, poster) {
    videoEl = video;
    const flat = t => { t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
    posterTex = flat(new THREE.TextureLoader().load(poster));
    videoTex = flat(new THREE.VideoTexture(video));
  }

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  function ripple(cx, cy) {
    ray.setFromCamera({ x: cx / innerWidth * 2 - 1, y: -(cy / innerHeight) * 2 + 1 }, camera);
    if (camera.position.y > 0 && ray.ray.intersectPlane(plane, hit)) u.uRipple.value.set(hit.x, hit.z, time, 0);
  }
  function lowerQuality() { if (ratio > 0.7) { ratio = Math.max(0.7, ratio - 0.25); renderer.setPixelRatio(ratio); resize(); } }
  return { setFilm, render, resize, ripple, lowerQuality };
}
