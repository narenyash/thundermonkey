import { useEffect, useRef } from 'react';
import { addWater } from '../engine/water.js';

export default function Water({ kind = 'sheet' }) {
  const ref = useRef(null);
  useEffect(() => addWater(ref.current, kind), [kind]);
  return <canvas ref={ref} className={kind} aria-hidden="true" />;
}
