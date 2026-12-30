import { useEffect, useRef, useState } from 'react';
import { createBoard } from '../engine/board3d.js';
import { PARTS } from '../data/content.js';
import { useShop } from '../ShopContext.jsx';
import { clamp } from '../lib/format.js';

/* The 3D board turns to show each part as the visitor scrolls. */
export default function BoardGuide() {
  const { who, person, calm, paused } = useShop();
  const [part, setPart] = useState(0);
  const section = useRef(null), canvas = useRef(null), box = useRef(null), line = useRef(null), dot = useRef(null), engine = useRef(null);
  const live = useRef({});
  live.current = { who, calm, paused };

  useEffect(() => {
    if (engine.current === null) {
      try { engine.current = createBoard(canvas.current); } catch (err) { console.warn('3D board unavailable', err); engine.current = false; }
    }
    const view = { tip: Math.PI / 2, roll: 0, lean: -0.5, zoom: 1 };
    let frame, prev = performance.now(), clock = 0;
    const tick = now => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now; clock += dt;
      const el = section.current, r = el.getBoundingClientRect(), vh = innerHeight, W = innerWidth;
      if (!engine.current || !r.height || r.top > vh || r.bottom < 0) return;
      const p = clamp(-r.top / Math.max(1, r.height - vh));
      const i = Math.min(3, Math.floor(p * 4)), P = PARTS[i], wide = W > 860;
      setPart(i);
      const { who, calm, paused } = live.current;
      const k = calm ? 1 : Math.min(1, dt * 5);
      for (const key of ['tip', 'roll', 'lean', 'zoom']) view[key] += (P.view[key] - view[key]) * k;
      engine.current.setShape(who);
      const sway = paused ? 0 : Math.sin(clock * 0.9) * 0.07;
      const q = engine.current.render({
        ...view,
        roll: view.roll + sway + (i === 2 ? 0 : (p * 4 % 1) * 0.35),
        x: wide ? 0.85 : 0,
        y: wide ? (paused ? 0 : Math.sin(clock * 1.4) * 0.07) : 0.55,
      }, P.anchor);
      if (!q) return;
      const pr = box.current.getBoundingClientRect(), top = r.top < 0 ? Math.min(0, r.bottom - vh) : r.top;
      const set = (node, attrs) => Object.entries(attrs).forEach(([a, v]) => node.setAttribute(a, v));
      set(line.current, { x1: wide ? pr.right + 12 : W / 2, y1: wide ? pr.top - top + 60 : pr.top - top - 8, x2: q.x, y2: q.y });
      set(dot.current, { cx: q.x, cy: q.y });
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <section id="anatomy" ref={section} hidden={!person.anatomy}>
      <div className="pin">
        <canvas id="board" ref={canvas} aria-label="Three-dimensional surfboard illustration" />
        <svg id="leader" aria-hidden="true"><line ref={line} /><circle ref={dot} r="6" /></svg>
        <div id="part" ref={box} className="in" key={part}>
          <p className="kicker">Know your board before you buy it</p>
          <h3>{PARTS[part].title}</h3>
          <p className="text">{PARTS[part].text}</p>
        </div>
      </div>
    </section>
  );
}
