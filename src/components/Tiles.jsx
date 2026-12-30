import { media } from '../lib/format.js';

export default function Tiles() {
  return (
    <section id="tiles">
      <a href="https://thundermonkey.in/product-category/paddleboards/" target="_blank" rel="noopener noreferrer" style={{ '--at': '52% 50%' }}>
        <img src={media('tile-paddle.jpg')} alt="A surfer on a wave seen from above" /><span><b>Paddleboards</b><i>Shop paddle</i></span>
      </a>
      <a href="#boards" style={{ '--at': '50% 50%' }}>
        <img src={media('tile-surf.jpg')} alt="A surfer turning on a green wave" /><span><b>Surfboards</b><i>Shop boards</i></span>
      </a>
    </section>
  );
}
