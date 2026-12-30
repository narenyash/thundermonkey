import { useState } from 'react';
import Water from './Water.jsx';
import { SITE } from '../data/shop.js';

const U = SITE + '/wp-content/uploads/2026/10/';
const SCHOOLS = [['Aquatic Indica', 'Aquatic-Indica-Surf-School-logo-278x300.png'], ['Mambo Jambo', 'Mambo-Jambo-Surf-Club-logo-300x300.png'], ['Mantra Surf Club', ''], ['Mumu Surf School', 'Mumu-Surf-School-logo.gif'], ['Makai Surf Adventure', 'Makai-Surf-Adventure-logo-600x750.png'], ['Mangalore Surf Club', 'Mangalore-Surf-Club-logo-300x56.avif'], ['Shaka Surf Club', 'Shaka-Surf-Club-logo-300x121.avif']];
const SERVICE = [['warranty', '1 year warranty', 'On manufacturing defects. Snaps and dents are not covered.'], ['shipping', 'Shipped across India', 'Report transit damage within 24 hours.'], ['returns', 'Choose first, then order', 'No change of mind returns.']];

function School({ name, file }) {
  const [failed, setFailed] = useState(!file);
  return <div className="school">{failed ? name : <img src={U + file} alt={name} onError={() => setFailed(true)} />}</div>;
}

export default function Schools() {
  return (
    <>
      <div id="service">
        <Water />
        {SERVICE.map(([slug, title, text]) => (
          <a key={slug} href={`${SITE}/${slug}/`} target="_blank" rel="noopener noreferrer"><b>{title}</b><span>{text}</span></a>
        ))}
      </div>
      <section id="proof">
        <Water />
        <div className="wrap">
          <h2>Surf schools we work with</h2>
          <p>Official India distributor for MF Softboards, and an NSP stockist. <a href={SITE} target="_blank" rel="noopener noreferrer">Read our Google reviews</a>.</p>
          <div className="marquee">
            {/* the list is repeated so the loop has no gap */}
            <div id="logos">{[0, 1].flatMap(n => SCHOOLS.map(([name, file]) => <School key={name + n} name={name} file={file} />))}</div>
          </div>
        </div>
      </section>
    </>
  );
}
