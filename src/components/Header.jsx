import { useEffect, useState } from 'react';
import { media } from '../lib/format.js';

const LINKS = [['#deal', 'Starter sets'], ['#anatomy', 'Board guide'], ['#boards', 'Boards'], ['https://thundermonkey.in/contact/', 'Contact']];

export default function Header({ headerRef }) {
  const [open, setOpen] = useState(false);
  useEffect(() => { headerRef.current.classList.toggle('open', open); }, [open, headerRef]);

  return (
    <>
      <div id="bar">Shipped across India. 1 year warranty on manufacturing defects.</div>
      {/* the "open" class is toggled here; scroll classes are added by useOceanScroll */}
      <header ref={headerRef}>
        <a className="brand" href="#dive"><img src={media('logo.svg')} alt="ThunderMonkey Surf Gear" /></a>
        <nav aria-label="Main">
          {LINKS.map(([href, text]) => <a key={text} href={href} onClick={() => setOpen(false)}>{text}</a>)}
        </nav>
        <a className="btn main find" href="#boards">Shop boards</a>
        <button id="menuBtn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
      </header>
    </>
  );
}
