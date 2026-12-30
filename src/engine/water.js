// Moving light on shallow water. One small seamless tile is drawn on the GPU,
// then copied into every registered canvas that is on screen.
const targets = new Map();   // canvas -> 'water' (product tile) or 'sheet' (section background)
let still = false, started = false;

export const setWaterStill = value => { still = value; };
export function addWater(canvas, kind) {
  targets.set(canvas, kind);
  start();
  return () => targets.delete(canvas);
}

function start() {
  if (started) return;
  started = true;
  const src = document.createElement('canvas'); src.width = src.height = 256;
  const gl = src.getContext('webgl', { preserveDrawingBuffer: true });
  if (!gl) return;
  const prog = gl.createProgram();
  const shader = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s); };
  shader(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }');
  shader(gl.FRAGMENT_SHADER, `precision highp float; uniform float t;
    float net(vec2 q, float s){
      q += .55*vec2(sin(q.y*2.+s), cos(q.x*2.-s*.8));
      q += .30*vec2(cos(q.y*3.-s*1.3), sin(q.x*3.+s));
      float a = sin(q.x*3.+s) + sin(q.y*3.-s) + sin((q.x+q.y)*2.+s*.7);
      return pow(max(0., 1.-abs(a)*.62), 5.);
    }
    void main(){
      vec2 q = gl_FragCoord.xy/256.*6.28318;
      float light = net(q, t) + .6*net(q.yx+2.1, -t*.8);
      float deep = .5+.5*sin(q.x+t*.4)*sin(q.y-t*.3);
      vec3 col = mix(vec3(.74,.89,.92), vec3(.87,.96,.96), deep);
      gl_FragColor = vec4(mix(col, vec3(1.), clamp(light,0.,1.)), 1.);
    }`);
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(prog, 't');

  let t = 0, last = 0;
  const frame = now => {
    requestAnimationFrame(frame);
    if (document.hidden || now - last < 40) return;          // 25 frames a second is plenty for water
    if (!still) t += Math.min(80, now - last) / 1000 * 0.7;
    last = now;
    gl.uniform1f(time, t); gl.drawArrays(gl.TRIANGLES, 0, 3);
    let n = 0;
    for (const [c, kind] of targets) {
      n++;
      const r = c.parentElement.getBoundingClientRect();
      if (!r.width || r.bottom < 0 || r.top > innerHeight) continue;
      const scale = kind === 'water' ? 1.5 : 2, w = Math.round(r.width / scale), h = Math.round(r.height / scale);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const x = c.getContext('2d');
      x.save();
      x.fillStyle = x.createPattern(src, 'repeat');
      if (kind === 'water') {
        const size = Math.max(w, h, 120);
        x.translate(-((n * 97) % size), -((n * 53) % size)); x.scale(size / 256, size / 256); x.fillRect(0, 0, 1024, 1024);
      } else x.fillRect(0, 0, w, h);
      x.restore();
    }
  };
  requestAnimationFrame(frame);
}
