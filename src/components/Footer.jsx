import { useShop } from '../ShopContext.jsx';
import { wa } from '../lib/format.js';
import { SITE } from '../data/shop.js';

const COLUMNS = [
  ['Shop', [['shop', 'All products'], ['product-category/paddleboards', 'Paddleboards'], ['product-category/e-foils', 'E-foils'], ['product-category/rescue-boards', 'Rescue boards']]],
  ['Help', [['learn-about-your-surfboard', 'Board guides'], ['shipping', 'Shipping'], ['returns', 'Returns'], ['warranty', 'Warranty']]],
  ['Company', [['about', 'About'], ['team-riders', 'Team riders'], ['privacy', 'Privacy'], ['terms', 'Terms']]],
];

export default function Footer({ endRef }) {
  const { person } = useShop();
  return (
    <section id="end" ref={endRef}>
      <div className="wrap">
        <h2>The sea is waiting. Say hello.</h2>
        <div className="row">
          <a className="btn main" id="endCta" href={wa(`Hi ThunderMonkey, I am ${person.chip}. ${person.cta}.`)}>{person.cta}</a>
          <a className="btn ghost" href="tel:+919740210101">Call +91 97402 10101</a>
        </div>
      </div>
      <footer>
        <svg className="foam" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30 Q90 5 180 28 T360 30 T540 26 T720 32 T900 24 T1080 31 T1260 27 T1440 30 V60 H0Z" /></svg>
        <div className="wrap cols">
          {COLUMNS.map(([title, links]) => (
            <div key={title}><b>{title}</b>{links.map(([slug, text]) => <a key={slug} href={`${SITE}/${slug}/`}>{text}</a>)}</div>
          ))}
          <div><b>Mangalore, India</b><a href="tel:+919740210101">+91 97402 10101</a><a href="mailto:thundermonkeysurfgear@gmail.com">thundermonkeysurfgear@gmail.com</a><a href="#dive">Back to the surface</a></div>
        </div>
        <p className="concept">Design concept for ThunderMonkey Surf Gear. This is not the live website.</p>
      </footer>
    </section>
  );
}
