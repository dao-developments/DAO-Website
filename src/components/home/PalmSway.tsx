'use client';
/* The palm group on the left of the hero photo, swaying (Hero.tsx LIVE, client 17 Dec: "make the palms move, not slide").
   A small WebGL2 canvas laid exactly over the palms draws their cut-out (scripts/make-hero-palms.mjs) with every frond
   nudged by its own blend of slow waves: tips move most, the foot of the group not at all, and each palm and leaf is a
   little out of step with the next, so the crowns bend and flutter instead of moving as one block.
   Screens wider than a phone with motion allowed only; the file is fetched only then. It draws only while the photo
   is on screen and the tab is visible, and rests with the rest of the living photo (data-calm). No WebGL2: the
   photo's own palms simply stay still. */
import { useEffect, useRef } from 'react';
import { FULL } from '@/components/motion/media';

const VS = `#version 300 es
in vec2 p; out vec2 v;
void main() { v = vec2((p.x + 1.0) * .5, (1.0 - p.y) * .5); gl_Position = vec4(p, 0, 1); }`; /* v: y down, as the image rows are uploaded */

/* uv: 0..1, y down. A = how far a tip may move, in texture pixels. */
const FS = `#version 300 es
precision highp float;
uniform sampler2D t; uniform float time; uniform vec2 px; in vec2 v; out vec4 o;
void main() {
  float h = clamp((.97 - v.y) / .97, 0., 1.);       // height above the foot of the group
  float w = h * h * (1.6 - .6 * h);                  // the crowns move, the trunks hardly
  float ph = v.x * 3.3 + v.y * 2.1;                  // each part of the group is out of step with its neighbour
  float x = sin(time * .85 + ph) * .55
          + sin(time * 1.55 + ph * 1.8 + 1.3) * .3
          + sin(time * 3.9 + v.x * 21. + v.y * 15.) * .15;   // leaves flutter
  float y = sin(time * 1.2 + ph * 1.4 + .7) * .3
          + sin(time * 3.4 + v.x * 17. - v.y * 12.) * .12;
  o = texture(t, v - vec2(x * 7., y * 3.) * w * px);
}`;

export default function PalmSway({ className, src }: { className?: string; src: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current; if (!cv || !window.matchMedia(FULL).matches) return;
    const hero = cv.closest('section'); if (hero?.dataset.still) return;
    const gl = cv.getContext('webgl2', { premultipliedAlpha: true, antialias: false }); if (!gl) return;
    let raf = 0, vis = true, alive = true, ok = false, tw = 1, th = 1;
    const t0 = performance.now();

    const sh = (type: number, code: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uTime = gl.getUniformLocation(pr, 'time'), uPx = gl.getUniformLocation(pr, 'px');

    const size = () => {
      const R = Math.min(2, window.devicePixelRatio || 1), w = Math.round(cv.clientWidth * R), h = Math.round(cv.clientHeight * R);
      if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    };
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (!ok || !vis || document.hidden || hero?.hasAttribute('data-calm')) return;
      gl.uniform1f(uTime, (now - t0) / 1000);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const img = new Image(); img.decoding = 'async'; img.src = src;
    img.onload = () => {
      if (!alive) return;
      tw = img.naturalWidth; th = img.naturalHeight;
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D); /* the cut-out is drawn smaller than it is: mipmaps keep the fronds from shimmering */
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform2f(uPx, 1 / tw, 1 / th);
      size(); ok = true; cv.dataset.ready = '1';
    };
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; }); io.observe(cv);
    raf = requestAnimationFrame(draw);
    return () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [src]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
