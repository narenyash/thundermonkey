import { PEOPLE } from '../data/content.js';
import { useShop } from '../ShopContext.jsx';

export default function Hero({ refs, onPick }) {
  const { who, person, chosen } = useShop();
  return (
    <section id="dive" ref={refs.dive}>
      <div className="stage">
        <video id="heroVid" ref={refs.video} muted loop playsInline preload="auto" aria-hidden="true" />
        <div id="heroCopy" ref={refs.copy}>
          <h1><span><em>Hello champion,</em></span><span><em>welcome to ThunderMonkey</em></span></h1>
          <p className="question">What brings you to the water?</p>
          <div id="picks" role="group" aria-label="Choose what brings you here">
            {Object.entries(PEOPLE).map(([k, p]) => (
              <button key={k} aria-pressed={chosen && k === who} onClick={() => onPick(k)}><b>{p.pick}</b><small>{p.sub}</small></button>
            ))}
          </div>
        </div>
        <div id="diveLine" ref={refs.line}><h2 id="diveText">{person.dive}</h2><p>Keep scrolling</p></div>
      </div>
    </section>
  );
}
