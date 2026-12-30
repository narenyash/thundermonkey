import { useState } from 'react';

/* A photo that fails to load is hidden, so it never leaves a broken icon. */
export default function Photo({ src, alt = '', ...rest }) {
  const [missing, setMissing] = useState(false);
  return <img src={src} alt={alt} loading="lazy" className={missing ? 'missing' : undefined} onError={() => setMissing(true)} {...rest} />;
}
