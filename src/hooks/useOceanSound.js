import { useCallback, useEffect, useRef, useState } from 'react';

/* Surf noise made in the browser, muffled when the camera is under water. */
export function useOceanSound() {
  const audio = useRef(null);
  const [on, setOn] = useState(false);

  const toggle = useCallback(() => {
    if (audio.current) { audio.current.ctx.close(); audio.current = null; setOn(false); return; }
    const ctx = new AudioContext(), len = ctx.sampleRate * 8, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0, last = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5 * (0.45 + 0.55 * Math.sin(Math.PI * i / len * 2) ** 4); }
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = buf; src.loop = true; filter.type = 'lowpass'; filter.frequency.value = 1400; gain.gain.value = 0.35;
    src.connect(filter).connect(gain).connect(ctx.destination); src.start();
    audio.current = { ctx, filter }; setOn(true);
  }, []);

  useEffect(() => () => { audio.current?.ctx.close(); audio.current = null; }, []);
  return { on, toggle, audio };
}
