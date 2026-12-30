import Photo from './Photo.jsx';
import { PHOTOS } from '../data/shop.js';

export default function Rider() {
  return (
    <section id="rider2">
      <Photo id="riderPhoto" src={PHOTOS.rider} alt="Saumya Dubey, ThunderMonkey team rider" />
      <div>
        <h2>Surfers run this shop</h2>
        <p>Founded by Rammohan Paranjape and Kishore Kumar, founding president of the Surfing Federation of India. Team rider Saumya Dubey rides the Sleep Walker HDT.</p>
        <a className="btn" href="https://thundermonkey.in/team-riders/" target="_blank" rel="noopener noreferrer">Watch her ride</a>
      </div>
    </section>
  );
}
