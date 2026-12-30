import * as THREE from 'three';

/* ---------- Tessendorf FFT ocean, computed on the CPU ---------- */
const G = 9.81;

class FFT {
  constructor(n) {
    this.n = n;
    this.rev = new Uint16Array(n);
    const bits = Math.log2(n);
    for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); this.rev[i] = r; }
    this.cos = new Float32Array(n / 2); this.sin = new Float32Array(n / 2);
    for (let i = 0; i < n / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / n); this.sin[i] = Math.sin(2 * Math.PI * i / n); }
    this.tr = new Float32Array(n); this.ti = new Float32Array(n);
  }
  line(re, im, off, stride) {
    const { n, rev, cos, sin, tr, ti } = this;
    for (let i = 0; i < n; i++) { const j = off + rev[i] * stride; tr[i] = re[j]; ti[i] = im[j]; }
    for (let len = 2; len <= n; len <<= 1) {
      const half = len >> 1, step = n / len;
      for (let s = 0; s < n; s += len) for (let k = 0; k < half; k++) {
        const a = s + k, b = a + half, wr = cos[k * step], wi = sin[k * step];
        const xr = tr[b] * wr - ti[b] * wi, xi = tr[b] * wi + ti[b] * wr;
        tr[b] = tr[a] - xr; ti[b] = ti[a] - xi; tr[a] += xr; ti[a] += xi;
      }
    }
    for (let i = 0; i < n; i++) { const j = off + i * stride; re[j] = tr[i]; im[j] = ti[i]; }
  }
  inverse2D(re, im) {
    for (let y = 0; y < this.n; y++) this.line(re, im, y * this.n, 1);
    for (let x = 0; x < this.n; x++) this.line(re, im, x, this.n);
  }
}

function gaussian(rand) {
  return Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand());
}

export class Cascade {
  constructor({ n, size, wind, dir, rms, kMin, kMax, choppy, seed }) {
    Object.assign(this, { n, size, choppy });
    let s = seed;
    const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const N = n * n, f = () => new Float32Array(N);
    this.h0r = f(); this.h0i = f(); this.omega = f(); this.kx = f(); this.kz = f(); this.kinv = f();
    const Lw = (wind * wind) / G, dx = Math.cos(dir), dz = Math.sin(dir);
    let energy = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x;
      const mx = x < n / 2 ? x : x - n, mz = y < n / 2 ? y : y - n;
      const kx = 2 * Math.PI * mx / size, kz = 2 * Math.PI * mz / size, k = Math.hypot(kx, kz);
      this.kx[i] = kx; this.kz[i] = kz; this.kinv[i] = k > 0 ? 1 / k : 0;
      this.omega[i] = Math.sqrt(G * k);
      const gr = gaussian(rand), gi = gaussian(rand);
      if (k < kMin || k > kMax || x === n / 2 || y === n / 2) continue;
      const c = (kx * dx + kz * dz) / k;
      let p = Math.exp(-1 / (k * Lw) ** 2) / k ** 4 * c * c;
      if (c < 0) p *= 0.08;
      const a = Math.sqrt(p / 2);
      this.h0r[i] = gr * a; this.h0i[i] = gi * a;
      energy += 2 * (this.h0r[i] ** 2 + this.h0i[i] ** 2);
    }
    const scale = rms / Math.sqrt(energy || 1);
    for (let i = 0; i < N; i++) { this.h0r[i] *= scale; this.h0i[i] *= scale; }
    this.fft = new FFT(n);
    this.a = [f(), f()]; this.b = [f(), f()]; this.c = [f(), f()];
    this.foam = f();
    this.disp = new Uint16Array(N * 4); this.slope = new Uint16Array(N * 4);
    this.height = f();
    const tex = data => {
      const t = new THREE.DataTexture(data, n, n, THREE.RGBAFormat, THREE.HalfFloatType);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
      t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
      return t;
    };
    this.dispTex = tex(this.disp); this.slopeTex = tex(this.slope);
  }

  update(t, dt) {
    const { n, h0r, h0i, omega, kx, kz, kinv, a, b, c } = this;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, j = ((n - y) % n) * n + ((n - x) % n);
      const co = Math.cos(omega[i] * t), si = Math.sin(omega[i] * t);
      // h(k,t) = h0(k) e^{iwt} + conj(h0(-k)) e^{-iwt}
      const hr = (h0r[i] + h0r[j]) * co - (h0i[i] + h0i[j]) * si;
      const hi = (h0r[i] - h0r[j]) * si + (h0i[i] - h0i[j]) * co;
      const ux = kx[i] * kinv[i], uz = kz[i] * kinv[i];
      // two real fields per complex transform: result = F1 + i*F2
      const dxr = ux * hi, dxi = -ux * hr, dzr = uz * hi, dzi = -uz * hr;
      const sxr = -kx[i] * hi, sxi = kx[i] * hr, szr = -kz[i] * hi, szi = kz[i] * hr;
      a[0][i] = hr - dxi; a[1][i] = hi + dxr;
      b[0][i] = dzr - sxi; b[1][i] = dzi + sxr;
      c[0][i] = szr; c[1][i] = szi;
    }
    this.fft.inverse2D(a[0], a[1]); this.fft.inverse2D(b[0], b[1]); this.fft.inverse2D(c[0], c[1]);

    const half = THREE.DataUtils.toHalfFloat, ch = this.choppy, inv = n / (2 * this.size);
    const decay = Math.exp(-dt * 0.55);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, o = i * 4;
      const xp = y * n + ((x + 1) % n), xm = y * n + ((x + n - 1) % n);
      const yp = ((y + 1) % n) * n + x, ym = ((y + n - 1) % n) * n + x;
      const jxx = 1 + ch * (a[1][xp] - a[1][xm]) * inv;
      const jzz = 1 + ch * (b[0][yp] - b[0][ym]) * inv;
      const jxz = ch * (a[1][yp] - a[1][ym]) * inv;
      const jac = jxx * jzz - jxz * jxz;
      const fresh = Math.min(1, Math.max(0, (0.62 - jac) * 2.2));
      const foam = (this.foam[i] = Math.max(this.foam[i] * decay, fresh));
      this.height[i] = a[0][i];
      this.disp[o] = half(a[1][i] * ch); this.disp[o + 1] = half(a[0][i]);
      this.disp[o + 2] = half(b[0][i] * ch); this.disp[o + 3] = half(foam);
      this.slope[o] = half(b[1][i]); this.slope[o + 1] = half(c[0][i]);
    }
    this.dispTex.needsUpdate = true; this.slopeTex.needsUpdate = true;
  }

  heightAt(x, z) {
    const n = this.n, u = ((x / this.size) % 1 + 1) % 1 * n, v = ((z / this.size) % 1 + 1) % 1 * n;
    const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0;
    const h = (i, j) => this.height[(j % n) * n + (i % n)];
    return (h(x0, y0) * (1 - fx) + h(x0 + 1, y0) * fx) * (1 - fy) + (h(x0, y0 + 1) * (1 - fx) + h(x0 + 1, y0 + 1) * fx) * fy;
  }
}
