import * as THREE from 'three';

// shape: length, width, thickness, nose and tail fullness, nose rocker, colours
export const SHAPES = {
  learn:  { L: 3.3, W: 0.98, T: 0.20, nose: 0.42, tail: 0.46, rock: 0.14, a: '#F5B700', b: '#FFF6DC', stripe: '#0E6F78' },
  first:  { L: 3.0, W: 0.84, T: 0.16, nose: 0.50, tail: 0.50, rock: 0.18, a: '#59C9C2', b: '#F4FBF9', stripe: '#06283A' },
  better: { L: 2.55, W: 0.68, T: 0.12, nose: 0.86, tail: 0.58, rock: 0.30, a: '#FF6B3D', b: '#F7F4EC', stripe: '#06283A' },
  school: { L: 3.25, W: 1.02, T: 0.22, nose: 0.40, tail: 0.44, rock: 0.12, a: '#1E63C9', b: '#F5B700', stripe: '#FFFFFF' },
};

const halfWidth = (s, u) => {           // u: -1 tail .. 1 nose
  const k = u > 0 ? s.nose : s.tail;
  const base = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.2)), k);
  return (s.W / 2) * (u < -0.96 ? Math.max(base, 0.16 * (1 + u) / 0.04) : base);
};
const rocker = (s, u) => u > 0 ? s.rock * u ** 3.2 : s.rock * 0.42 * (-u) ** 3.6;
const thick = (s, u) => (s.T / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), 0.75);

function hull(s) {
  const NU = 110, NV = 56, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NU; i++) {
    const u = -Math.cos(Math.PI * i / NU), w = halfWidth(s, u), t = thick(s, u);
    for (let j = 0; j <= NV; j++) {
      const a = j / NV * Math.PI * 2, c = Math.cos(a), n = Math.sin(a);
      const x = w * Math.sign(c) * Math.abs(c) ** 0.72;
      const y = t * Math.sign(n) * Math.abs(n) ** 0.82 * (n > 0 ? 1.15 : 0.85) + rocker(s, u);
      pos.push(x, y, -u * s.L / 2);
      uv.push(0.5 + x / s.W, (u + 1) / 2);
    }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) {
    const p = i * (NV + 1) + j, q = p + NV + 1;
    idx.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function paint(s) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1536;
  const x = c.getContext('2d');
  x.fillStyle = s.b; x.fillRect(0, 0, 512, 1536);
  x.fillStyle = s.a;
  x.beginPath(); x.moveTo(0, 0); x.lineTo(512, 0); x.lineTo(512, 250); x.quadraticCurveTo(256, 420, 0, 250); x.fill();   // nose
  x.fillRect(0, 1120, 512, 416);
  x.fillRect(0, 0, 46, 1536); x.fillRect(466, 0, 46, 1536);
  x.fillStyle = s.stripe;
  x.fillRect(249, 0, 14, 1536);
  x.fillRect(0, 1080, 512, 18); x.fillRect(0, 1050, 512, 8);
  x.save(); x.translate(330, 700); x.rotate(-Math.PI / 2); x.font = '800 62px Anybody, sans-serif'; x.textAlign = 'center'; x.fillText('ThunderMonkey', 0, 0); x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

export function createBoard(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 8.4);
  scene.add(new THREE.HemisphereLight('#dff6ff', '#0a3440', 1.9));
  const key = new THREE.DirectionalLight('#fff2d8', 2.4); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.DirectionalLight('#59C9C2', 2.2); rim.position.set(-5, 1, -2); scene.add(rim);

  const group = new THREE.Group(); scene.add(group);
  const mat = new THREE.MeshPhysicalMaterial({ roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); group.add(mesh);
  const finShape = new THREE.Shape();
  finShape.moveTo(0, 0); finShape.lineTo(0.3, 0); finShape.quadraticCurveTo(0.34, -0.2, 0.44, -0.34); finShape.quadraticCurveTo(0.1, -0.28, 0, 0);
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.018, bevelEnabled: false });
  const fins = [0, 1, 2].map(() => { const f = new THREE.Mesh(finGeo, new THREE.MeshPhysicalMaterial({ color: '#06283A', roughness: 0.3, clearcoat: 1 })); f.rotation.y = -Math.PI / 2; group.add(f); return f; });

  let shape = null;
  function setShape(name) {
    if (shape === name) return;
    shape = name; const s = SHAPES[name];
    mesh.geometry.dispose(); mesh.geometry = hull(s);
    mat.map?.dispose(); mat.map = paint(s); mat.needsUpdate = true;
    fins.forEach((f, i) => {
      const u = i === 0 ? -0.86 : -0.7, side = i === 0 ? 0 : i === 1 ? -1 : 1, k = i === 0 ? 1 : 0.72;
      f.scale.setScalar(k);
      f.position.set(side * halfWidth(s, u) * 0.7, rocker(s, u) - thick(s, u) * 0.6, -u * s.L / 2 - 0.2);
    });
  }

  // views: rotation x (tip), y (roll about length), z (lean), zoom, offset
  function render(view, anchor) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    if (canvas.width !== Math.round(w * renderer.getPixelRatio())) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
    group.rotation.set(0, 0, 0);
    group.rotateZ(view.lean); group.rotateX(view.tip); group.rotateZ(view.roll);
    group.position.set(view.x, view.y, 0);
    group.scale.setScalar(view.zoom * Math.min(1, camera.aspect * 1.5));
    renderer.render(scene, camera);
    if (!anchor) return null;
    const s = SHAPES[shape], u = anchor.u;
    group.updateMatrixWorld();
    const p = new THREE.Vector3(anchor.side * halfWidth(s, u), rocker(s, u) + anchor.up * thick(s, u), -u * s.L / 2).applyMatrix4(group.matrixWorld).project(camera);
    return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h };
  }
  return { setShape, render };
}
