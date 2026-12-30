import { useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Boards from './components/Boards.jsx';
import StarterSet from './components/StarterSet.jsx';
import Tiles from './components/Tiles.jsx';
import FleetPlanner from './components/FleetPlanner.jsx';
import BoardGuide from './components/BoardGuide.jsx';
import Rider from './components/Rider.jsx';
import Schools from './components/Schools.jsx';
import Footer from './components/Footer.jsx';
import EnquiryList from './components/EnquiryList.jsx';
import { useOceanScroll } from './hooks/useOceanScroll.js';
import { useOceanSound } from './hooks/useOceanSound.js';
import { setWaterStill } from './engine/water.js';
import { useShop } from './ShopContext.jsx';
import { media, wa } from './lib/format.js';

export default function App() {
  const { who, person, chosen, choose, calm, setCalm, paused, setPaused } = useShop();
  const sound = useOceanSound();
  // the logo screen shows on the first visit only
  const [skipLoader] = useState(() => { try { return calm || !!sessionStorage.getItem('tm-seen'); } catch { return calm; } });
  const [loading, setLoading] = useState(!skipLoader);
  const [ready, setReady] = useState(skipLoader);

  const refs = {
    sea: useRef(null), splash: useRef(null), wipe: useRef(null), progress: useRef(null), header: useRef(null),
    dive: useRef(null), video: useRef(null), copy: useRef(null), line: useRef(null),
    film: useRef(null), end: useRef(null), mine: useRef(null),
  };
  const stable = useRef(refs).current;
  const world = useOceanScroll(stable, { calm, paused, chosen, audio: sound.audio });

  useEffect(() => {
    document.body.classList.toggle('calm', calm);
    document.body.classList.toggle('still', paused);
    document.body.classList.toggle('ready', ready);
    document.body.dataset.who = who;
    setWaterStill(paused || calm);
  }, [calm, paused, ready, who]);

  useEffect(() => {
    try { sessionStorage.setItem('tm-seen', '1'); } catch {}
    if (skipLoader) return;
    const open = setTimeout(() => setReady(true), 1400);
    const remove = setTimeout(() => setLoading(false), 2600);
    return () => { clearTimeout(open); clearTimeout(remove); };
  }, []);

  function pick(k) {
    choose(k);
    const go = () => scrollTo({
      top: calm ? document.getElementById('boards').offsetTop : (stable.dive.current.offsetHeight - innerHeight) * 0.93,
      behavior: 'instant',
    });
    if (calm) { requestAnimationFrame(go); return; }
    const w = stable.wipe.current;                       // a wave crosses the screen
    w.classList.remove('run'); void w.offsetWidth; w.classList.add('run');
    setTimeout(go, 520);
  }

  return (
    <>
      <canvas id="sea" ref={stable.sea} aria-hidden="true" />
      <div id="splash" ref={stable.splash} aria-hidden="true" />
      <div id="wipe" ref={stable.wipe} aria-hidden="true" />
      <div id="progress" ref={stable.progress} />
      {loading && (
        <div id="loader" className={`filling${ready ? ' done' : ''}`} role="status" aria-label="Loading">
          <div className="logo"><img src={media('logo.svg')} alt="ThunderMonkey Surf Gear" /><i /></div>
        </div>
      )}

      <Header headerRef={stable.header} />
      <main>
        <Hero refs={stable} onPick={pick} />
        <Boards key={who} />
        <StarterSet filmRef={stable.film} />
        <Tiles />
        {who === 'school' && <FleetPlanner />}
        <BoardGuide />
        <Rider />
        <Schools />
        <Footer endRef={stable.end} />
      </main>

      <div id="mine" ref={stable.mine} hidden>
        <span>You are here for {person.chip}</span>
        <button onClick={() => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })}>Change</button>
      </div>
      <EnquiryList />
      {calm && (
        <button id="full" className="btn main" onClick={() => { setCalm(false); setPaused(false); world.current && world.current.resize(); }}>
          Play video and animation
        </button>
      )}
      <div className="controls">
        <button id="sound" onClick={sound.toggle}>{sound.on ? 'Sound off' : 'Sound on'}</button>
        <button id="pause" onClick={() => setPaused(!paused)}>{paused ? 'Play motion' : 'Pause motion'}</button>
      </div>
      <a className="whatsapp" id="wa" href={wa(`Hi ThunderMonkey, I am ${person.chip}. ${person.cta}.`)} aria-label="Chat on WhatsApp">WhatsApp</a>
    </>
  );
}
