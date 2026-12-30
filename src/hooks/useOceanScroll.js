import { useEffect, useRef } from 'react';
import { createScene } from '../engine/scene.js';
import { clamp, media, smooth } from '../lib/format.js';

/* Drives the 3D sea and every scroll effect from one animation frame loop.
   It writes straight to the DOM on purpose: re-rendering React 60 times a second would stutter. */
export function useOceanScroll(refs, { calm, paused, chosen, audio }) {
  const world = useRef(null);
  const live = useRef({});
  live.current = { calm, paused, chosen };

  useEffect(() => {
    const { sea, dive, video, copy, line, splash, header, progress, film, end, mine } = refs;
    const small = matchMedia('(max-width: 760px)').matches;
    const tall = innerHeight > innerWidth;
    const shape = tall ? { w: 720, h: 1280, horizon: 0.40, name: 'heroTall' } : { w: 1600, h: 900, horizon: 0.30, name: 'hero' };
    const heroVid = video.current;

    heroVid.muted = true;
    heroVid.poster = media(`${shape.name}.jpg`);
    heroVid.onerror = () => document.body.classList.add('nofilm');
    heroVid.src = media(`${shape.name}.mp4`);

    if (world.current === null) {
      try {
        world.current = createScene(sea.current, { small });
        world.current.setFilm(heroVid, media(`${shape.name}.jpg`));
        document.body.classList.add('woven');
      } catch (err) {
        console.warn('3D unavailable', err);
        world.current = false;
        document.body.classList.add('no3d');
      }
    }

    const mouse = { x: 0, y: 0 };
    const state = { y: 4.2, pitch: -0.035, mx: 0, my: 0, mood: 'match' };
    let lastY = scrollY, shownY = 4.2, prev = performance.now(), frame, slow = 0, frames = 0;

    const playback = want => {
      if (want && !live.current.paused) { if (heroVid.paused) heroVid.play().catch(() => {}); }
      else if (!heroVid.paused) heroVid.pause();
    };

    function layout(dt) {
      const { calm, chosen } = live.current;
      const vh = innerHeight, W = innerWidth, y = scrollY;
      const dr = dive.current.getBoundingClientRect();
      const d = clamp(-dr.top / Math.max(1, dr.height - vh)), p = calm ? 0 : d;
      const s = Math.max(W / shape.w, vh / shape.h);
      const f = ((vh - shape.h * s) * 0.5 + shape.horizon * shape.h * s) / vh;
      const level = Math.atan((f - 0.5) * 2 * Math.tan((W < vh ? 68 : 52) * Math.PI / 360));
      let camY = 4.2, pitch = level, mood = 'match', visible = false;
      const er = end.current.getBoundingClientRect();
      if (er.top < vh) { mood = 'sunset'; camY = 3.1; pitch = 0.015; visible = true; }
      else if (dr.bottom > 0) {
        visible = true;
        camY = 4.2 - 3.3 * smooth(0.44, 0.6, p) - 4.4 * smooth(0.62, 0.82, p);
        pitch = level * (1 - smooth(0.44, 0.64, p)) - 0.14 * smooth(0.44, 0.58, p) * (1 - smooth(0.6, 0.72, p)) + 0.3 * smooth(0.64, 0.86, p);
      }
      shownY += (camY - shownY) * (Math.abs(camY - shownY) > 6 ? 1 : Math.min(1, dt * 9));
      const m = smooth(0.03, 0.46, p);
      state.film = { m: mood === 'match' && dr.bottom > 0 ? (calm ? 0 : m) : 1, f, cover: [W / (shape.w * s), vh / (shape.h * s)] };
      playback(m < 1 && dr.bottom > 0);

      copy.current.style.opacity = 1 - smooth(0.05, 0.26, p);
      copy.current.style.transform = `translateY(${-p * 260}px)`;
      copy.current.style.visibility = p > 0.26 ? 'hidden' : '';
      dive.current.firstElementChild.style.setProperty('--shade', 1 - smooth(0.05, 0.3, p));
      line.current.style.opacity = smooth(0.8, 0.94, p);
      line.current.style.transform = `scale(${0.85 + 0.15 * smooth(0.8, 1, p)})`;
      splash.current.style.opacity = mood === 'match' && !calm && dr.bottom > 0 ? clamp(1 - Math.abs(shownY) / 0.9) : 0;
      splash.current.style.setProperty('--slide', (shownY * -45) + '%');

      const h = header.current;
      h.classList.toggle('solid', y > 80);
      h.classList.toggle('away', y > lastY && y > 400 && !h.classList.contains('open'));
      lastY = y;
      const fr = film.current.getBoundingClientRect();
      document.body.classList.toggle('cinema', fr.top < vh * 0.4 && fr.bottom > vh * 0.6);
      document.body.classList.toggle('hero-controls', y < 40);
      progress.current.style.transform = `scaleX(${y / Math.max(1, document.documentElement.scrollHeight - vh)})`;
      const guide = document.getElementById('anatomy').getBoundingClientRect();
      mine.current.hidden = !(chosen && guide.height && guide.top <= 0 && guide.bottom >= vh);

      Object.assign(state, { y: shownY, pitch, mood });
      if (audio.current) audio.current.filter.frequency.value = shownY < 0 ? 260 : 1400;
      return visible;
    }

    function tick(now) {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      if (document.hidden) return;
      const visible = layout(dt);
      const tilt = smooth(0, 1, (scrollY - innerHeight * 0.8) / innerHeight);
      state.mx += (mouse.x * tilt - state.mx) * dt * 3; state.my += (mouse.y * tilt - state.my) * dt * 3;
      const w = world.current;
      if (!w || !visible) return;
      const t0 = performance.now();
      try { w.render(state, dt, !live.current.paused); }
      catch (err) { console.warn('3D stopped', err); world.current = false; document.body.classList.remove('woven'); document.body.classList.add('no3d'); }
      if (performance.now() - t0 > 28) slow++;
      if (++frames === 90) { if (slow > 30) world.current?.lowerQuality?.(); frames = slow = 0; }
    }

    const move = e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; };
    const ripple = e => { if (!e.target.closest('a,button') && world.current) world.current.ripple(e.clientX, e.clientY); };
    const resize = () => world.current && world.current.resize();
    const retry = () => { if (!live.current.paused && heroVid.paused) heroVid.play().catch(() => {}); };
    const diveEl = dive.current;
    addEventListener('pointermove', move);
    addEventListener('resize', resize);
    addEventListener('pointerdown', retry);
    diveEl.addEventListener('pointerdown', ripple);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('pointermove', move);
      removeEventListener('resize', resize);
      removeEventListener('pointerdown', retry);
      diveEl.removeEventListener('pointerdown', ripple);
    };
  }, []);   // refs are stable; changing values are read through "live"

  return world;
}
