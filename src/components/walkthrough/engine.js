/* Qasr Al Hokm District: Imam Turki bin Abdullah Grand Mosque (Rasem Badran, 1992).
   Ported from the prototype's reference/aga.js with the scene, the model and the camera unchanged. What changed:
   it is a factory (nothing runs on import), the page drives it frame by frame (no endless loop, no listeners),
   and dispose() frees the GPU when the walkthrough closes.
   Stages by progress p: plan → massing → structure + MEP → built → walkthrough → dive. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/**
 * @param {HTMLElement} host  the box the canvas fills
 * @param {{ model: string, rtl: boolean, onBlack: (o: number) => void, onFail: () => void, onReady: () => void }} o
 * @returns {null | { frame: (p: number, tMs: number, jump?: boolean) => void, size: () => void, ready: boolean, dispose: () => void }}
 */
export function createWalk(host, { model, rtl, onBlack, onFail, onReady }) {
  let dead = false; const abort = new AbortController();


  let R = null;
  try { R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { R = null; }
  const AGA = { ok: !!R };
  if (!R) { onFail(); return null; }
  {
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
    R.localClippingEnabled = true;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
    R.outputColorSpace = THREE.SRGBColorSpace;
    host.append(R.domElement);
  }
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x231d14, 420, 900);
  const camera = new THREE.PerspectiveCamera(30, 1, .5, 6000);

  /* Blender model axes → three: X along the qibla wall, Y away from the qibla, Z up */
  const B = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
  const BAY = 8.4, X0 = -50.4, X1 = 50.4, HD = 58.8, HALL_H = 14.8, CEIL = 13.4;
  const OPEN_X0 = -33, OPEN_X1 = 33, OPEN_Y0 = 66.8, OPEN_Y1 = 83.6, CRT_Y1 = 91.6;
  const MIN = [[-44.5, HD + 4.4], [44.5, HD + 4.4]];
  const MASMAK = [80, 265];
  const CTR = B(25, 45, 6), ORB = B(2, 36, 8);

  /* ---------- shared helpers ---------- */
  const BOX = new THREE.BoxGeometry(1, 1, 1);
  const tm = new THREE.Matrix4(), tq = new THREE.Quaternion(), tv = new THREE.Vector3(), ts = new THREE.Vector3(), tc = new THREE.Color();
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function merge(list) {
    const ng = list.map(g => g.index ? g.toNonIndexed() : g);
    let len = 0; ng.forEach(g => len += g.attributes.position.count);
    const pos = new Float32Array(len * 3), nor = new Float32Array(len * 3); let o = 0;
    ng.forEach(g => { if (!g.attributes.normal) g.computeVertexNormals(); pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); o += g.attributes.position.count; });
    const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); return out;
  }
  const bx = (w, d, h, x, y, z = 0, ry = 0) => BOX.clone().applyMatrix4(tm.compose(B(x, y, z + h / 2), tq.setFromEuler(new THREE.Euler(0, ry, 0)), ts.set(w, h, d)));
  const tri = new THREE.Shape(); tri.moveTo(-.5, 0); tri.lineTo(.5, 0); tri.lineTo(0, .9); tri.closePath();
  const triP = new THREE.ExtrudeGeometry(tri, { depth: 1, bevelEnabled: false }); triP.translate(0, 0, -.5);

  /* Riyadh limestone: world-space block coursing + per-block tone, optional window grid for the city */
  const STONE = { value: 0 };
  function stone(m, course = .6, len = 1.2, amt = .22, win = 0, inner = 0) {
    m.customProgramCacheKey = () => `stone-${course}-${len}-${amt}-${win}-${inner}`;
    m.onBeforeCompile = sh => {
      sh.uniforms.uStone = STONE;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp4 = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4;
        #endif
        vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; uniform float uStone;\nfloat hs(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }')
        .replace('#include <color_fragment>', `#include <color_fragment>
        {
          float vert = 1. - step(.5, abs(vWN.y));
          float cy = vWP.y / ${course.toFixed(3)}; float crs = floor(cy); float fy = fract(cy);
          float hh = abs(vWN.x) > .5 ? vWP.z : vWP.x;
          float bx = hh / ${len.toFixed(3)} + crs * .5; float fx = fract(bx);
          float j = (1. - smoothstep(0., .05, fy)) + (1. - smoothstep(0., .03, fx)) * (1. - smoothstep(0., .05, 1. - fx));
          j = clamp(j, 0., 1.) * vert;
          float n = hs(vec2(crs, floor(bx)));
          float g = hs(floor(vWP.xz * 3.) + floor(vWP.y * 3.)) * .05;
          diffuseColor.rgb *= mix(1., (1. - ${amt.toFixed(2)} * j) * (.92 + .14 * n - g), uStone);
          diffuseColor.rgb *= mix(1., mix(.7, 1., smoothstep(0., 3.2, vWP.y)), uStone * vert);
          ${inner ? `{ float bxw = vWP.x, byw = -vWP.z;
            bool inHall = bxw > -50.45 && bxw < 50.45 && byw > -.05 && byw < 58.85 && vWP.y < 13.5;
            bool inRiwaq = bxw > -41.05 && bxw < 41.05 && byw > 58.75 && byw < 91.65 && vWP.y < 9.7;
            if ((inHall || inRiwaq) && vert > .5) {
              float cy2 = vWP.y / .46; float r2 = floor(cy2), fy2 = fract(cy2);
              float bx2 = hh / 1.32 + r2 * .5; float fx2 = fract(bx2);
              float jn = max(1. - smoothstep(.0, .07, fy2), max(1. - smoothstep(0., .028, fx2), 1. - smoothstep(0., .028, 1. - fx2)));
              float tone = hs(vec2(r2, floor(bx2)));
              vec3 brick = vec3(.80, .58, .32) * (.9 + .16 * tone);
              brick *= 1. - .1 * smoothstep(.75, 1., fy2);
              diffuseColor.rgb = mix(brick, vec3(.30, .19, .1), jn);
            } }` : ''}
          ${win ? `{ float fl = vWP.y / 3.4; float ffy = fract(fl);
            float hx = hh / 3.0; float ffx = fract(hx);
            float sel = step(.42, hs(vec2(floor(hx), floor(fl)) + 3.1));
            float wnd = step(.38, ffx) * step(ffx, .62) * step(.4, ffy) * step(ffy, .76) * step(1., fl) * sel * vert;
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.14, .12, .11), wnd * .85); }` : ''}
        }`);
    };
  }
  const lineMat = (col, op) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { prog: { value: 0 }, op: { value: op }, col: { value: new THREE.Color(col) } },
    vertexShader: 'attribute float t; varying float vt; void main(){ vt=t; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform float prog,op; uniform vec3 col; varying float vt; void main(){ if(vt>prog) discard; float edge=smoothstep(prog-.03,prog,vt); gl_FragColor=vec4(mix(col,vec3(.93,.74,.45),edge),op); }' });

  /* column finishes, read from site photos: white marble cladding in coursed blocks, a carved band of
     diamond lattice with a terracotta infill, speckled granite above; Quran racks show rows of spines */
  function colShader(m, kind) {
    m.customProgramCacheKey = () => 'col-' + kind;
    m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP; varying vec3 vCN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCP = (modelMatrix * vec4(transformed, 1.)).xyz; vCN = normalize(mat3(modelMatrix) * objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCP; varying vec3 vCN;\nfloat hc(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }')
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float side = 1. - step(.5, abs(vCN.y)); float ang = atan(vCN.z, vCN.x) / 6.2832;
          ${kind === 'tile' ? `{ bool rw = vCP.z < -60.; float z0 = rw ? 1.78 : 2.55, z1 = rw ? 2.15 : 2.95;
            float y = vCP.y;
            if (y > z0 && y < z1) { float t = fract(ang * (rw ? 26. : 30.)); float v = (y - z0) / (z1 - z0);
              float zz = 1. - smoothstep(.04, .09, abs(v - (1. - abs(2. * t - 1.))));
              float br = max(1. - smoothstep(0., .05, v), 1. - smoothstep(0., .05, 1. - v));
              diffuseColor.rgb *= 1. - .32 * max(zz, br) * side; }
            else { float tr = (rw ? .55 : 0.), th = .78; float row = floor((y - tr) / th), fy = fract((y - tr) / th), fx = fract(ang * 8.);
              float j = max(1. - smoothstep(0., .018, fy), max(1. - smoothstep(0., .012, fx), 1. - smoothstep(0., .012, 1. - fx)));
              diffuseColor.rgb *= (1. - .2 * j * side) * (.97 + .05 * hc(vec3(row, floor(fx * 8.), 2.))); } }` : ''}
          ${kind === 'band' ? `if (vCP.y > 1.) { bool rw = vCP.z < -60.;
            vec2 g = vec2(ang * (rw ? 18. : 22.), vCP.y / (rw ? .134 : .176) + .5); vec2 p = fract(g);
            float dC = length(p - floor(p + .5)), dM = length(p - .5);
            float ln = max(1. - smoothstep(.025, .06, abs(dC - .5)), 1. - smoothstep(.025, .06, abs(dM - .5)));
            float dm1 = abs(p.x - .5) + abs(p.y - .5), dm2 = min(abs(p.x) , abs(1. - p.x)) + min(abs(p.y), abs(1. - p.y));
            float red = 1. - smoothstep(.1, .13, min(dm1, dm2));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .17, .12), red * side);
            diffuseColor.rgb *= 1. - .38 * ln * side * (1. - red); }` : ''}
          ${kind === 'walltile' ? `{ float hh2 = abs(vCN.x) > .5 ? vCP.z : vCP.x; float th = .58, tw = .62;
            float r3 = floor(vCP.y / th), fy3 = fract(vCP.y / th), bx3 = hh2 / tw + r3 * .5, fx3 = fract(bx3);
            float j3 = max(1. - smoothstep(0., .02, fy3), max(1. - smoothstep(0., .018, fx3), 1. - smoothstep(0., .018, 1. - fx3)));
            diffuseColor.rgb *= (1. - .3 * j3 * side) * (.96 + .06 * hc(vec3(r3, floor(bx3), 5.))); }` : ''}
          ${kind === 'wallband' ? `{ float hh2 = abs(vCN.x) > .5 ? vCP.z : vCP.x; float v = (vCP.y - 1.7) / .36;
            vec2 g = vec2(hh2 / .18, v * 2.); vec2 p = fract(g);
            float dC = length(p - floor(p + .5)), dM = length(p - .5);
            float ln = max(1. - smoothstep(.025, .06, abs(dC - .5)), 1. - smoothstep(.025, .06, abs(dM - .5)));
            float red = 1. - smoothstep(.1, .13, min(abs(p.x - .5) + abs(p.y - .5), min(p.x, 1. - p.x) + min(p.y, 1. - p.y)));
            float br = max(1. - smoothstep(0., .06, v), 1. - smoothstep(0., .06, 1. - v));
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.52, .17, .12), red * side * (1. - br));
            diffuseColor.rgb *= 1. - .55 * max(ln * (1. - red), br) * side; }` : ''}
          ${kind === 'granite' ? `float n1 = hc(floor(vCP * 34.)), n2 = hc(floor(vCP * 11.) + 7.);
            diffuseColor.rgb *= .88 + .2 * n1 - .06 * n2; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.18, .15, .13), step(.93, n1) * .7);` : ''}
          ${kind === 'books' ? `float bk = fract((vCP.x + vCP.z) / .055); float hue = hc(vec3(floor((vCP.x + vCP.z) / .055), 3., 1.));
            diffuseColor.rgb = mix(vec3(.12, .2, .16), vec3(.5, .14, .1), step(.5, hue)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .56, .3), step(.5, fract(hue * 7.)) * .7);
            diffuseColor.rgb *= .6 + .4 * smoothstep(0., .15, bk) * smoothstep(1., .85, bk);` : ''}
        }`);
    };
  }
  /* ---------- materials for the measured model, keyed by category prefix + Blender material name ---------- */
  const DEF = {
    'E:Limestone (Riyadh)': { c: '#c9a77d', b: '#bdbdbd', stone: [.6, 1.2, .22] },
    'E:Cream plaster': { c: '#e6d6ba', b: '#cfcfcf', stone: [.6, 1.2, .1] },
    'E:Roof screed': { c: '#d8ccb8', b: '#c4c4c4' },
    'E:Opening shadow': { c: '#1d1712', b: '#3a3a3a' },
    'E:Door timber': { c: '#4a2c19', b: '#5a5a5a' },
    'S:Marble': { c: '#f1ede6', r: .22, col: 'tile' }, 'S:White marble strip': { c: '#f4f0e9', r: .3, col: 'band' }, 'S:Column granite (pink)': { c: '#cdc2b2', r: .45, col: 'granite' }, 'S:Riwaq column granite': { c: '#8c7062', r: .4, col: 'granite' },
    'S:Cream plaster': { c: '#eadcc2' }, 'S:none': { c: '#eadcc2' }, 'S:Dark timber': { c: '#3a2416' },
    'I:Limestone interior': { c: '#d9b27a', stone: [.45, .9, .28] }, 'I:Marble': { c: '#efe8dc', r: .25 }, 'I:White marble strip': { c: '#f6f1e8', r: .25 }, 'I:Door timber': { c: '#5a3820' }, 'I:White wall tile': { c: '#efebe4', r: .18, col: 'walltile' }, 'I:Wall lattice band': { c: '#ece6db', r: .4, col: 'wallband' }, 'I:Dark timber': { c: '#1c1512', r: .5 }, 'I:Quran spines': { c: '#9a7a48', col: 'books' },
    'L:Brass': { c: '#b8935a', m: .55, r: .35 }, 'L:White marble strip': { c: '#f0ebe2' },
    'G:Skylight glass': { c: '#fff3da', glass: 1 },
    'F:Courtyard granite': { c: '#86837e', r: .18, col: 'granite' }, 'F:White marble strip': { c: '#efebe4', r: .25 },
  };
  const MODEL = { E: [], S: [], I: [], L: [], G: [], F: [] }, MATS = { E: [], S: [], I: [], L: [], G: [], F: [] };
  const fC = new Map(), bC = new Map();
  const BIM_STRUCT = new THREE.Color('#8c8c8c');
  const WALL = { m: null };
  let massMat = null, planMat = null, ready = false;
  const axMat = lineMat('#a8865a', .35);

  /* ---------- plan grid ---------- */
  { const ax = [], at = [];
    for (let x = -100; x <= 180; x += 10) { ax.push(x, .45, 40, x, .45, -200); at.push(Math.abs(x - 25) / 150, Math.abs(x - 25) / 150); }
    for (let z = 40; z >= -200; z -= 10) { ax.push(-100, .45, z, 180, .45, z); at.push(Math.abs(z + 60) / 150, Math.abs(z + 60) / 150); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(ax, 3)); g.setAttribute('t', new THREE.Float32BufferAttribute(at, 1));
    /* plan grid removed */ }

  /* ---------- carpet: deep red with a gold line at every prayer row, parallel to the qibla wall ---------- */
  const carpetTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d');
    g.fillStyle = '#7d1518'; g.fillRect(0, 0, 64, 64); g.fillStyle = 'rgba(40,0,0,.25)'; for (let i = 0; i < 64; i += 8) g.fillRect(0, i, 64, 3);
    g.fillStyle = '#c99a4e'; g.fillRect(0, 0, 64, 4);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(HD * 2, HD / 1.25); if (R) t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; })();
  const carpetMat = new THREE.MeshStandardMaterial({ map: carpetTex, roughness: 1, transparent: true, opacity: 0, emissive: '#3a0a08', emissiveIntensity: 0 });
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, HD), carpetMat); carpet.rotation.x = -Math.PI / 2; carpet.position.copy(B(0, HD / 2, .03)); carpet.receiveShadow = true; scene.add(carpet);

  /* ---------- MEP woven through the hall (shown in the structure stage) ---------- */
  const clipX = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -200);
  const MEP = {};
  { const pipe = (a, b2, r) => { const A = B(...a), Bv = B(...b2), L = A.distanceTo(Bv); const g = new THREE.CylinderGeometry(r, r, L, 8); g.translate(0, L / 2, 0);
        g.applyMatrix4(tm.compose(A, tq.setFromUnitVectors(new THREE.Vector3(0, 1, 0), Bv.clone().sub(A).normalize()), ts.set(1, 1, 1))); return g; };
    const duct = (x0, x1, y, z, w, h) => bx(x1 - x0, w, h, (x0 + x1) / 2, y, z - h / 2);
    const hv = [], wa = [], fi = [];
    for (let j = 0; j < 7; j++) hv.push(duct(X0 + 1.5, X1 - 1.5, BAY / 2 + j * BAY + 1.8, 10.0, 1.1, .7));
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) hv.push(bx(.6, .6, 1.2, X0 + BAY / 2 + i * BAY, BAY / 2 + j * BAY + 1.8, 8.8));
    hv.push(duct(OPEN_X0 - 4, OPEN_X1 + 4, OPEN_Y0 - 4, 8.6, 1, .6), duct(OPEN_X0 - 4, OPEN_X1 + 4, OPEN_Y1 + 4, 8.6, 1, .6));
    for (const [x, y] of [[X0 + 3, 3], [X1 - 3, 3], [X0 + 3, HD - 3], [X1 - 3, HD - 3]]) hv.push(bx(1.4, 1.4, 12.4, x, y, .2));
    for (let i = 1; i < 12; i++) wa.push(pipe([X0 + i * BAY + .9, 1.5, 9.4], [X0 + i * BAY + .9, HD - 1.5, 9.4], .16));
    wa.push(pipe([X0 + 1, HD - 1.4, 9.4], [X1 - 1, HD - 1.4, 9.4], .26), pipe([0, HD - 1.4, 9.4], [0, HD - 1.4, .2], .26));
    wa.push(pipe([-30, CRT_Y1 + 4, 1.2], [30, CRT_Y1 + 4, 1.2], .22), pipe([0, HD + 1, 1.2], [0, CRT_Y1 + 4, 1.2], .18));
    for (let j = 0; j <= 7; j++) fi.push(pipe([X0 + 1, j * BAY + .9, 9.9], [X1 - 1, j * BAY + .9, 9.9], .18));
    for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { const x = X0 + BAY / 2 + i * BAY; fi.push(pipe([x - 2.4, j * BAY + .9, 9.9], [x - 2.4, j * BAY + BAY - .9, 9.9], .08), pipe([x + 2.4, j * BAY + .9, 9.9], [x + 2.4, j * BAY + BAY - .9, 9.9], .08)); }
    fi.push(pipe([X1 - 1, 1, 9.9], [X1 - 1, 1, .2], .2));
    for (const [k, list, col] of [['hvac', hv, '#ddb392'], ['water', wa, '#e98700'], ['fire', fi, '#9e3b2c']]) {
      const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .4, roughness: .6, transparent: true, opacity: 0, clippingPlanes: [clipX] });
      const mesh = new THREE.Mesh(merge(list), m); mesh.visible = false; mesh.renderOrder = 2; scene.add(mesh); MEP[k] = mesh;
    } }

  /* ---------- lamp glow: soft additive points, no post-processing ---------- */
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,236,190,1)'); r.addColorStop(.25, 'rgba(255,200,120,.45)'); r.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  /* octagonal brass-and-glass lanterns, as in the hall: a bulging eight-sided glass body pierced with
     the 1-2-3 triangle motif, brass frame, conical cap and finial, hung on long brass rods */
  const LANT = [];   // [x, y, z, scale] in Blender coordinates, z = lantern centre
  for (let i = 0; i < 12; i++) for (let j = 0; j < 7; j++) { const x = X0 + BAY / 2 + i * BAY, y = BAY / 2 + j * BAY;
    LANT.push([x - 2.2, y - 2.0, 5.3, 1.25], [x + 2.1, y + 2.2, 6.6, 1.0], [x + 2.3, y - 2.3, 8.7, .78], [x - 2.2, y + 2.1, 9.4, .7]); }
  for (let k = 0; k <= 12; k++) { const x = OPEN_X0 + k * 5.5; for (const y of [OPEN_Y0 - 4, OPEN_Y1 + 4]) LANT.push([x, y, 6.4, .85]); }
  for (let k = 0; k < 12; k += 2) { const x = OPEN_X0 + 2.75 + k * 5.5; for (const y of [OPEN_Y0 + 1.6, OPEN_Y1 - 1.6]) for (const dx of [-.75, .75]) LANT.push([x + dx, y, 4.95, .95]); }
  const lanternTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, '#f6d58e'); gr.addColorStop(.5, '#eeb85a'); gr.addColorStop(1, '#e3a446'); g.fillStyle = gr; g.fillRect(0, 0, 64, 128);
    g.fillStyle = '#4a3418'; g.fillRect(0, 0, 6, 128); g.fillRect(58, 0, 6, 128); g.fillRect(0, 0, 64, 8); g.fillRect(0, 120, 64, 8); g.fillRect(0, 34, 64, 3); g.fillRect(0, 92, 64, 3);
    const T = (cx, cy, s) => { g.beginPath(); g.moveTo(cx - s, cy + s * .8); g.lineTo(cx + s, cy + s * .8); g.lineTo(cx, cy - s * .8); g.closePath(); g.fill(); };
    g.fillStyle = '#6a4c24'; T(32, 52, 6); T(25, 64, 6); T(39, 64, 6); T(18, 76, 6); T(32, 76, 6); T(46, 76, 6);
    for (let x = 10; x < 60; x += 11) T(x, 21, 3.5); for (let x = 10; x < 60; x += 11) T(x, 106, 3.5);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(8, 1); return t; })();
  const lanternGeo = new THREE.LatheGeometry([[0, -.55], [.14, -.52], [.3, -.36], [.38, -.12], [.38, .1], [.31, .3], [.2, .42], [.14, .46]].map(([r, y]) => new THREE.Vector2(r, y)), 8);
  const capGeo = (() => { const a = new THREE.ConeGeometry(.24, .3, 8); a.translate(0, .61, 0); const b = new THREE.SphereGeometry(.06, 8, 6); b.translate(0, .8, 0);
    const r = new THREE.CylinderGeometry(.17, .17, .05, 8); r.translate(0, .47, 0); const f = new THREE.ConeGeometry(.07, .16, 8); f.rotateX(Math.PI); f.translate(0, -.6, 0); return merge([a, b, r, f]); })();
  const lanternMat = new THREE.MeshStandardMaterial({ map: lanternTex, emissiveMap: lanternTex, emissive: '#ffffff', emissiveIntensity: .35, roughness: .35, metalness: .2, transparent: true, opacity: 0 });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#a8823f', roughness: .32, metalness: .8, transparent: true, opacity: 0 });
  const lanternI = new THREE.InstancedMesh(lanternGeo, lanternMat, LANT.length), capI = new THREE.InstancedMesh(capGeo, brassMat, LANT.length);
  const rodI = new THREE.InstancedMesh(new THREE.CylinderGeometry(.018, .018, 1, 5), brassMat, LANT.length);
  LANT.forEach(([x, y, z, k], i) => { tm.compose(B(x, y, z), tq.identity(), ts.set(k, k, k)); lanternI.setMatrixAt(i, tm); capI.setMatrixAt(i, tm);
    const top = z < 5.2 ? 5.5 : y > HD ? 9.5 : CEIL, h = Math.max(.1, top - (z + .8 * k)); tm.compose(B(x, y, z + .8 * k + h / 2), tq.identity(), ts.set(1, h, 1)); rodI.setMatrixAt(i, tm); });
  [lanternI, capI, rodI].forEach(o => { o.visible = false; scene.add(o); });
  const GP = LANT.map(([x, y, z]) => B(x, y, z));
  const glowG = new THREE.BufferGeometry().setFromPoints(GP);
  const glowMat = new THREE.PointsMaterial({ map: glowTex, size: 2.6, sizeAttenuation: true, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const glow = new THREE.Points(glowG, glowMat); glow.visible = false; scene.add(glow);
  const inLights = []; for (const x of [-38, -19, 0, 19, 38]) { const pl = new THREE.PointLight(0xffc77a, 0, 40, 1.5); pl.position.copy(B(x, 29.4, 9)); scene.add(pl); inLights.push(pl); }

  /* =================================================================== THE OLD CITY ===================================================================
     Ad Dirah around Qasr Al Hokm: dense two to four storey blocks on a street grid, Al Masmak, the Justice Palace,
     Al Safat and Ad Dirah squares, palm-lined avenues, traffic, and the Olaya skyline in the haze to the north. */
  const ENV = [];         // objects that rise with the environment
  const envMats = [];
  const inCore = (x, y, m = 0) => (x > -82 - m && x < 172 + m && y > -40 - m && y < 196 + m) || Math.hypot(x - MASMAK[0], y - MASMAK[1]) < 72 + m || (x > 8 - m && x < 176 + m && y > 190 - m && y < 238 + m);
  const AVE_Y = [-52, 330, -420], AVE_X = [-150, 262, -560, 640];
  const nearAve = (x, y, m) => AVE_Y.some(a => Math.abs(y - a) < m) || AVE_X.some(a => Math.abs(x - a) < m);
  const cityB = [], cityP = [], clut = [];
  for (let gx = -940; gx <= 940; gx += 46) for (let gy = -940; gy <= 940; gy += 46) {
    const d = Math.hypot(gx - 40, gy - 80); if (d > 960) continue;
    if (inCore(gx, gy, 18) || nearAve(gx, gy, 20)) continue;
    cityP.push([gx, gy]);
    if (rnd() < .08) continue;                                  // a vacant lot or a small square
    const nx = 2 + Math.floor(rnd() * 2), ny = 2, w = 37 / nx, dd = 37 / ny, ave = nearAve(gx, gy, 50);
    for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) {
      if (rnd() < .1) continue;
      let st = 2 + Math.floor(rnd() * 2.6); if (ave) st += 1 + Math.floor(rnd() * 2); if (d > 520 && rnd() < .16) st = 6 + Math.floor(rnd() * 8);
      const h = st * 3.4 + (rnd() < .3 ? 1.2 : 0), bw = w - 1.2 - rnd() * 2.4, bd = dd - 1.2 - rnd() * 2.4;
      const cx = gx - 18.5 + w * (i + .5), cy = gy - 18.5 + dd * (k + .5);
      cityB.push([cx, cy, bw, bd, h]);
      if (rnd() < .75) { const n = 1 + Math.floor(rnd() * 3); for (let q = 0; q < n; q++) { const tank = rnd() < .45; const s = tank ? [2.2, 2.2, 1.8] : [1.2 + rnd(), 1 + rnd(), .9 + rnd() * .5];
        clut.push([cx + (rnd() - .5) * (bw - 3), cy + (rnd() - .5) * (bd - 3), h, ...s]); } }
    }
  }
  const cityMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .95 }); stone(cityMat, .9, 2.2, .08, 1); envMats.push(cityMat);
  const city = new THREE.InstancedMesh(BOX, cityMat, cityB.length);
  const tones = ['#e3d3ba', '#d8c4a5', '#ece0cc', '#d2b994', '#e0cfb5', '#cdb08b', '#dcc9ad', '#c9ab86'];
  cityB.forEach((b, i) => { tm.compose(B(b[0], b[1], b[4] / 2), tq.identity(), ts.set(b[2], b[4], b[3])); city.setMatrixAt(i, tm); city.setColorAt(i, tc.set(tones[i % tones.length])); });
  city.castShadow = city.receiveShadow = true; scene.add(city); ENV.push(city);
  // parapets: a thin lip on every roof so the blocks read as Najdi houses, not boxes
  const parMat = new THREE.MeshStandardMaterial({ color: '#d9c6a8', roughness: 1 }); envMats.push(parMat);
  const par = new THREE.InstancedMesh(BOX, parMat, cityB.length);
  cityB.forEach((b, i) => { tm.compose(B(b[0], b[1], b[4] + .45), tq.identity(), ts.set(b[2] + .3, .9, b[3] + .3)); par.setMatrixAt(i, tm); });
  scene.add(par); ENV.push(par);
  const clutMat = new THREE.MeshStandardMaterial({ color: '#efe9df', roughness: .8 }); envMats.push(clutMat);
  const clutI = new THREE.InstancedMesh(BOX, clutMat, clut.length);
  clut.forEach((c, i) => { tm.compose(B(c[0], c[1], c[2] + .9 + c[5] / 2), tq.identity(), ts.set(c[3], c[5], c[4])); clutI.setMatrixAt(i, tm); });
  clutI.castShadow = true; scene.add(clutI); ENV.push(clutI);
  const padMat = new THREE.MeshStandardMaterial({ color: '#b9b2a7', roughness: 1 }); envMats.push(padMat);
  const pads = new THREE.InstancedMesh(BOX, padMat, cityP.length);
  cityP.forEach((p, i) => { tm.compose(B(p[0], p[1], .12), tq.identity(), ts.set(39.5, .24, 39.5)); pads.setMatrixAt(i, tm); });
  pads.receiveShadow = true; scene.add(pads);

  /* paved squares: Al Safat (diamond granite), Ad Dirah, the mosque forecourts */
  const paveTex = (a, b2, n) => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = a; g.fillRect(0, 0, 256, 256);
    g.fillStyle = b2; for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) if ((i + k) % 2 === 0) { const s = 256 / n; g.beginPath(); g.moveTo(i * s + s / 2, k * s); g.lineTo(i * s + s, k * s + s / 2); g.lineTo(i * s + s / 2, k * s + s); g.lineTo(i * s, k * s + s / 2); g.fill(); }
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * 256 / n, 0); g.lineTo(i * 256 / n, 256); g.stroke(); g.beginPath(); g.moveTo(0, i * 256 / n); g.lineTo(256, i * 256 / n); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; };
  const fanTex = (() => { const N = 512, R2 = 64, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
    g.fillStyle = '#9e978b'; g.fillRect(0, 0, N, N); let sd = 3; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let row = -2; row <= N / R2 + 2; row++) for (let col = -1; col <= N / (2 * R2) + 1; col++) {
      const cx = col * 2 * R2 + (row % 2 ? R2 : 0), cy = row * R2;
      g.save(); g.beginPath(); g.arc(cx, cy, R2 * 1.02, 0, Math.PI * 2); g.clip();
      for (let r = R2; r > 3; r -= 7.2) { const n = Math.max(3, Math.round(2 * Math.PI * r / 8));
        for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = a0 + Math.PI * 2 / n * .86, v = 160 + rr() * 26 | 0;
          g.strokeStyle = `rgb(${v + 6},${v},${v - 10})`; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, r - 3.4, a0, a1); g.stroke(); } }
      g.restore();
      g.strokeStyle = 'rgba(90,82,70,.35)'; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, R2, Math.PI, 0); g.stroke();
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; if (R) t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; })();
  const sqTex = fanTex, fcTex = fanTex;
  const plaza = (x0, y0, x1, y1, tex, rep, z = .06) => { const t = tex.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / rep, (y1 - y0) / rep);
    const m = new THREE.MeshStandardMaterial({ map: t, roughness: .85 }); envMats.push(m);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), m); p.rotation.x = -Math.PI / 2; p.position.copy(B((x0 + x1) / 2, (y0 + y1) / 2, z)); p.receiveShadow = true; p.visible = false; scene.add(p); return p; };
  const PLAZAS = [plaza(-10, 105.6, 130, 181.6, sqTex, 9.6), plaza(8, 190, 176, 238, sqTex, 9.6), plaza(-80, -40, 100, -12.2, fcTex, 9.6), plaza(-80, -12, -62.5, 112, fcTex, 9.6),
    plaza(57.6, -40, 98, 112, fcTex, 9.6), plaza(-80, 105.6, -10, 196, fcTex, 9.6), plaza(130, 70, 172, 196, fcTex, 9.6), plaza(98, 70, 130, 105.6, fcTex, 9.6), plaza(-62.4, 91.6, 57.6, 105.6, fcTex, 9.6, .05), plaza(113.6, -8, 144, 54, fcTex, 9.6)];

  /* Al Masmak: mud-brick walls, round tapering corner towers, the square keep */
  {
    const [mx, my] = MASMAK; const g = [];
    const add = (geo, m) => g.push(geo.clone().applyMatrix4(m));
    for (const [dx, dy] of [[-22, -22], [22, -22], [-22, 22], [22, 22]]) add(new THREE.CylinderGeometry(3.6, 5.2, 19, 14), tm.compose(B(mx + dx, my + dy, 9.5), tq.identity(), ts.set(1, 1, 1)));
    g.push(bx(44, 2.4, 13, mx, my - 22), bx(44, 2.4, 13, mx, my + 22), bx(2.4, 44, 13, mx - 22, my), bx(2.4, 44, 13, mx + 22, my), bx(10, 10, 24, mx + 8, my + 6), bx(22, 18, 10, mx - 6, my - 4));
    for (let a = 0; a < 44; a += 2.2) for (const [x, y, r] of [[-22 + a, -22, 0], [-22 + a, 22, 0], [-22, -22 + a, Math.PI / 2], [22, -22 + a, Math.PI / 2]]) add(triP, tm.compose(B(mx + x, my + y, 13), tq.setFromEuler(new THREE.Euler(0, r, 0)), ts.set(1.3, 1.6, 1)));
    const mm = new THREE.MeshStandardMaterial({ color: '#b98d60', roughness: 1 }); stone(mm, .7, 1.6, .12); envMats.push(mm);
    const ms = new THREE.Mesh(merge(g), mm); ms.castShadow = ms.receiveShadow = true; scene.add(ms); ENV.push(ms);
  }
  /* Qasr Al Hokm, the Justice Palace: four wings round a court, corner towers, Najdi crenellation; the two bridges land on its west wing */
  {
    const x0 = 97.6, x1 = 160, y0 = -24, y1 = 70, W = 16, H = 17; const g = [], cr = [];
    g.push(bx(x1 - x0, W, H, (x0 + x1) / 2, y0 + W / 2), bx(x1 - x0, W, H, (x0 + x1) / 2, y1 - W / 2), bx(W, y1 - y0 - 2 * W, H, x0 + W / 2, (y0 + y1) / 2), bx(W, y1 - y0 - 2 * W, H, x1 - W / 2, (y0 + y1) / 2));
    for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) g.push(bx(9, 9, 25, x, y));
    g.push(bx(14, 14, 23, (x0 + x1) / 2, y0 - 2), bx(18, 6, 9, (x0 + x1) / 2, y0 - 9));
    const edge = (ax, ay, bx2, by2, z) => { const L = Math.hypot(bx2 - ax, by2 - ay), r = Math.atan2(by2 - ay, bx2 - ax); for (let s = 1; s < L; s += 2.2) cr.push(triP.clone().applyMatrix4(tm.compose(B(ax + (bx2 - ax) * s / L, ay + (by2 - ay) * s / L, z), tq.setFromEuler(new THREE.Euler(0, r, 0)), ts.set(1.3, 1.5, .8)))); };
    edge(x0, y0, x1, y0, H); edge(x0, y1, x1, y1, H); edge(x0, y0, x0, y1, H); edge(x1, y0, x1, y1, H);
    const qm = new THREE.MeshStandardMaterial({ color: '#c8a47a', roughness: .95 }); stone(qm, .6, 1.3, .18, 1); envMats.push(qm);
    const qs = new THREE.Mesh(merge([...g, ...cr]), qm); qs.castShadow = qs.receiveShadow = true; scene.add(qs); ENV.push(qs);
  }
  /* palms: Al Safat grove, the qibla street, Ad Dirah square and the avenues */
  const palmP = [];
  for (let x = 0; x <= 120; x += 15) for (let r = 0; r < 4; r++) palmP.push([x + (r % 2) * 7, 116 + r * 16]);
  for (let x = -70; x <= 96; x += 12) palmP.push([x, -16]);
  for (let x = 20; x <= 168; x += 14) for (const y of [198, 230]) palmP.push([x, y]);
  for (let x = -900; x <= 900; x += 24) for (const y of AVE_Y.slice(0, 2)) for (const s of [-1, 1]) if (!inCore(x, y + s * 12, 6)) palmP.push([x, y + s * 12]);
  for (let y = -900; y <= 900; y += 24) for (const x of AVE_X.slice(0, 2)) for (const s of [-1, 1]) if (!inCore(x + s * 12, y, 6)) palmP.push([x + s * 12, y]);
  const crownGeo = (() => { const parts = []; for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI * 2 + (i % 2) * .2, tilt = .2 + (i % 3) * .3;
    const leaf = new THREE.PlaneGeometry(.9, 4.6, 1, 4); leaf.translate(0, 2.3, 0); const p = leaf.attributes.position;
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k); p.setX(k, p.getX(k) * (1 - yy / 5.2)); p.setZ(k, -yy * yy * .08); }
    leaf.rotateX(-Math.PI / 2 + tilt); leaf.rotateY(a); parts.push(leaf.toNonIndexed()); } return merge(parts); })();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#7a5f45', roughness: 1 }), crownMat = new THREE.MeshStandardMaterial({ color: '#5d7242', roughness: .85, side: THREE.DoubleSide });
  envMats.push(trunkMat, crownMat);
  const trunkI = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .4, 1, 7), trunkMat, palmP.length), crownI = new THREE.InstancedMesh(crownGeo, crownMat, palmP.length);
  palmP.forEach((p, i) => { const h = 8 + rnd() * 3; tm.compose(B(p[0], p[1], h / 2), tq.identity(), ts.set(1, h, 1)); trunkI.setMatrixAt(i, tm);
    tm.compose(B(p[0], p[1], h), tq.setFromEuler(new THREE.Euler(0, rnd() * 6.3, 0)), ts.set(1, 1, 1)); crownI.setMatrixAt(i, tm); });
  trunkI.castShadow = crownI.castShadow = true; scene.add(trunkI, crownI); ENV.push(trunkI, crownI);
  /* grey street-light masts along the avenues and round the squares, low clipped hedges at the plaza edges */
  { const SL = [];
    for (let x = -900; x <= 900; x += 30) for (const y of AVE_Y.slice(0, 2)) for (const s2 of [-1, 1]) if (!inCore(x, y + s2 * 10.6, 4)) SL.push([x, y + s2 * 10.6, s2 > 0 ? Math.PI : 0, 'y']);
    for (let y = -900; y <= 900; y += 30) for (const x of AVE_X.slice(0, 2)) for (const s2 of [-1, 1]) if (!inCore(x + s2 * 10.6, y, 4)) SL.push([x + s2 * 10.6, y, s2 > 0 ? Math.PI : 0, 'x']);
    for (let x = -8; x <= 128; x += 17) SL.push([x, 104, 0, 'y'], [x, 183, Math.PI, 'y']);
    for (let y = -36; y <= 104; y += 18) SL.push([-80, y, 0, 'x'], [100, y, Math.PI, 'x']);
    for (let x = -76; x <= 96; x += 18) SL.push([x, -38, 0, 'y']);
    const poleG = (() => { const p = new THREE.CylinderGeometry(.09, .14, 9, 6); p.translate(0, 4.5, 0); const a = new THREE.BoxGeometry(.08, .08, 1.4); a.translate(0, 8.9, .65);
      const h = new THREE.BoxGeometry(.32, .14, .7); h.translate(0, 8.85, 1.35); return merge([p, a, h]); })();
    const poleMat = new THREE.MeshStandardMaterial({ color: '#7d8084', roughness: .5, metalness: .5 }); envMats.push(poleMat);
    const poles = new THREE.InstancedMesh(poleG, poleMat, SL.length);
    SL.forEach(([x, y, r, ax], i) => { tm.compose(B(x, y), tq.setFromEuler(new THREE.Euler(0, (ax === 'y' ? 0 : Math.PI / 2) + r, 0)), ts.set(1, 1, 1)); poles.setMatrixAt(i, tm); });
    poles.castShadow = true; scene.add(poles); ENV.push(poles);
    const HG = [];
    for (let x = -6; x <= 126; x += 9) HG.push([x, 107.5, 7, 1.4], [x, 179.5, 7, 1.4]);
    for (let y = -34; y <= 100; y += 10) HG.push([-77.5, y, 1.4, 7.5]);
    for (let x = 12; x <= 172; x += 10) HG.push([x, 192, 7.5, 1.4]);
    const hedgeMat = new THREE.MeshStandardMaterial({ color: '#5f7a38', roughness: 1 }); envMats.push(hedgeMat);
    const hedges = new THREE.InstancedMesh(BOX, hedgeMat, HG.length);
    HG.forEach(([x, y, w, d], i) => { tm.compose(B(x, y, .55), tq.identity(), ts.set(w, 1.1, d)); hedges.setMatrixAt(i, tm); });
    hedges.castShadow = true; scene.add(hedges); ENV.push(hedges); }
  /* street trees in the neighbourhood lots */
  const treeP = []; cityP.forEach(p => { if (rnd() < .3) treeP.push([p[0] + (rnd() > .5 ? 21 : -21), p[1] + (rnd() - .5) * 30]); });
  const treeMat = new THREE.MeshStandardMaterial({ color: '#6d7a4a', roughness: 1 }); envMats.push(treeMat);
  const treeI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.4, 1), treeMat, treeP.length);
  treeP.forEach((p, i) => { tm.compose(B(p[0], p[1], 3), tq.identity(), ts.set(1, 1.1, 1)); treeI.setMatrixAt(i, tm); });
  treeI.castShadow = true; scene.add(treeI); ENV.push(treeI);
  /* traffic on the avenues */
  const CARS = []; const carCols = ['#f2f2f0', '#d8d8d6', '#1d1f22', '#9aa0a6', '#f2f2f0', '#6b6f75', '#e8e2d6', '#3b3b3b'];
  for (const y of AVE_Y.slice(0, 2)) for (const dir of [-1, 1]) for (let k = 0; k < 26; k++) CARS.push({ ax: 'x', line: y + dir * 3.5, dir, o: rnd() * 1900, v: 9 + rnd() * 5 });
  for (const x of AVE_X.slice(0, 2)) for (const dir of [-1, 1]) for (let k = 0; k < 26; k++) CARS.push({ ax: 'y', line: x + dir * 3.5, dir, o: rnd() * 1900, v: 9 + rnd() * 5 });
  const carMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .35, metalness: .4 }); envMats.push(carMat);
  const carI = new THREE.InstancedMesh(new THREE.BoxGeometry(4.4, 1.45, 1.9), carMat, CARS.length);
  CARS.forEach((c, i) => carI.setColorAt(i, tc.set(carCols[i % carCols.length]))); scene.add(carI); ENV.push(carI);
  const cqx = new THREE.Quaternion(), cqy = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0));
  function moveCars(time) { CARS.forEach((c, i) => { const d = ((c.o + time * c.v * c.dir) % 1900 + 1900) % 1900 - 950;
    if (c.ax === 'x') tv.copy(B(d, c.line, .9)); else tv.copy(B(c.line, d, .9));
    if (Math.hypot(tv.x - 40, -tv.z - 80) > 950) tv.y = -20;
    tm.compose(tv, c.ax === 'x' ? cqx : cqy, ts.set(1, 1, 1)); carI.setMatrixAt(i, tm); }); carI.instanceMatrix.needsUpdate = true; }
  /* the Olaya skyline in the haze: Al Faisaliah and Kingdom Centre silhouettes among the towers to the north */
  {
    const north = (dist, bear) => { const e = Math.sin(bear * Math.PI / 180) * dist, n = Math.cos(bear * Math.PI / 180) * dist; return [e * .438 + n * -.899, e * .899 + n * .438]; };
    const tw = []; const twMat = new THREE.MeshStandardMaterial({ color: '#b3aea8', roughness: .55, metalness: .25 }); envMats.push(twMat);
    for (let i = 0; i < 44; i++) { const [x, y] = north(1500 + rnd() * 1300, 315 + rnd() * 55); const h = 40 + rnd() * 150; tw.push(bx(18 + rnd() * 24, 18 + rnd() * 24, h, x, y)); }
    const [fx, fy] = north(1900, 336);
    const fais = new THREE.ConeGeometry(36, 267, 4, 1); fais.rotateY(Math.PI / 4); fais.translate(0, 133.5, 0); fais.applyMatrix4(tm.compose(B(fx, fy), tq.identity(), ts.set(1, 1, 1))); tw.push(fais);
    const ball = new THREE.SphereGeometry(11, 20, 12); ball.applyMatrix4(tm.compose(B(fx, fy, 205), tq.identity(), ts.set(1, 1, 1)));
    const [kx, ky] = north(2350, 349);
    const ks = new THREE.Shape(); ks.moveTo(-34, 0); ks.lineTo(-30, 150); ks.quadraticCurveTo(-24, 250, -6, 302); ks.lineTo(6, 302); ks.quadraticCurveTo(24, 250, 30, 150); ks.lineTo(34, 0); ks.closePath();
    const hole = new THREE.Path(); hole.moveTo(-21, 205); hole.quadraticCurveTo(0, 330, 21, 205); hole.closePath(); ks.holes.push(hole);
    const king = new THREE.ExtrudeGeometry(ks, { depth: 44, bevelEnabled: false }); king.translate(0, 0, -22); king.rotateY(-.4);
    king.applyMatrix4(tm.compose(B(kx, ky), tq.identity(), ts.set(1, 1, 1))); tw.push(king);
    const sky = new THREE.Mesh(merge(tw), twMat); scene.add(sky); ENV.push(sky);
    const gm = new THREE.MeshStandardMaterial({ color: '#d2a24a', roughness: .3, metalness: .7, emissive: '#5a3a10', emissiveIntensity: .3 }); envMats.push(gm);
    const gb = new THREE.Mesh(ball, gm); scene.add(gb); ENV.push(gb);
  }

  /* ---------- sky, ground, light ---------- */
  const skyU = { op: { value: 0 }, sunDir: { value: new THREE.Vector3(.5, .3, .5) } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 16), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, transparent: true, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vd; void main(){ vd = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform float op; uniform vec3 sunDir; varying vec3 vd;
      void main(){ float h = clamp(vd.y, 0., 1.); vec3 hor = vec3(.95,.84,.70), zen = vec3(.33,.53,.76);
        vec3 c = mix(hor, zen, pow(h, .55)); float s = max(dot(vd, normalize(sunDir)), 0.);
        c += vec3(1.,.78,.5) * (pow(s, 14.) * .45 + pow(s, 400.) * 1.4); c = mix(c, vec3(.9,.82,.7), smoothstep(.0,-.08, vd.y));
        gl_FragColor = vec4(c, op); }` }));
  sky.renderOrder = -1; scene.add(sky);
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x231d14, roughness: .92 });
  /* asphalt with road markings: dashed centre lines on the neighbourhood streets, lane lines, medians, edge lines and zebra crossings on the avenues */
  const GND = { value: 0 };
  groundMat.onBeforeCompile = sh => {
    sh.uniforms.uEnv = GND;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP = (modelMatrix * vec4(transformed, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vGP; uniform float uEnv;
      float hs2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ln(float d, float w){ return 1. - smoothstep(w * .5, w * .5 + .06, abs(d)); }
      float dash(float t, float L, float on){ return step(fract(t / L), on); }`).replace('#include <color_fragment>', `#include <color_fragment>
      {
        vec2 q = vec2(vGP.x, -vGP.z);
        float n = hs2(floor(q * 2.)) * .06 + hs2(floor(q * .25)) * .05;
        diffuseColor.rgb *= mix(1., .95 + n, uEnv);
        float m = 0.;
        bool core = q.x > -84. && q.x < 176. && q.y > -42. && q.y < 240.;
        float aY = min(abs(q.y + 52.), abs(q.y - 330.)), aX = min(abs(q.x + 150.), abs(q.x - 262.));
        float sx = mod(q.x + 940., 46.) - 23., sy = mod(q.y + 940., 46.) - 23.;
        if (!core) {
          if (aY > 14. && aX > 14.) {
            m = max(m, ln(sx, .14) * dash(q.y, 6., .5) * step(3.6, abs(sy)));
            m = max(m, ln(sy, .14) * dash(q.x, 6., .5) * step(3.6, abs(sx)));
          }
          float yy = abs(q.y + 52.) < abs(q.y - 330.) ? q.y + 52. : q.y - 330.;
          float xx = abs(q.x + 150.) < abs(q.x - 262.) ? q.x + 150. : q.x - 262.;
          if (aY < 12. && aX > 12.) {
            m = max(m, ln(abs(yy) - .35, .14));
            m = max(m, ln(abs(yy) - 7., .14) * dash(q.x, 9., .45));
            m = max(m, ln(abs(yy) - 10.6, .18));
            m = max(m, step(abs(sx), 2.2) * step(abs(yy), 10.2) * step(.5, fract(q.y * .9)) * step(.6, abs(yy)));
          }
          if (aX < 12. && aY > 12.) {
            m = max(m, ln(abs(xx) - .35, .14));
            m = max(m, ln(abs(xx) - 7., .14) * dash(q.y, 9., .45));
            m = max(m, ln(abs(xx) - 10.6, .18));
            m = max(m, step(abs(sy), 2.2) * step(abs(xx), 10.2) * step(.5, fract(q.x * .9)) * step(.6, abs(xx)));
          }
        }
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86, .84, .8), m * uEnv * .9);
      }`);
  };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -.05; ground.receiveShadow = true; scene.add(ground);
  /* until the city rises the floor is the page itself (DAO's warm brown); only the model's shadow is drawn on it */
  const shadowCatch = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.ShadowMaterial({ color: 0x0c0905, opacity: .45 }));
  shadowCatch.rotation.x = -Math.PI / 2; shadowCatch.position.y = -.04; shadowCatch.receiveShadow = true; scene.add(shadowCatch);
  const grid = new THREE.GridHelper(700, 140, 0x4a4a4a, 0x2a2a2a); grid.position.copy(CTR).setY(0); grid.material.transparent = true; grid.material.opacity = .45; grid.visible = false; scene.add(grid);
  const hemi = new THREE.HemisphereLight(0xfff0dc, 0x231d14, .5); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff4e6, 0); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 170, bottom: -170, near: 1, far: 1000 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .04;
  sun.target.position.copy(CTR); scene.add(sun, sun.target);
  const cWhite = new THREE.Color(0xfff4e6), cGold = new THREE.Color(0xffbf85);
  const cDark = new THREE.Color(0x231d14), cHaze = new THREE.Color(0xe7d7bf), cGround = new THREE.Color(0x46464a), cGround0 = new THREE.Color(0x231d14), cGroundUp = new THREE.Color(0x8a7258);

  /* ---------- load the measured model ---------- */
  const loader = new GLTFLoader();
  const failModel = e => { if (dead) return; console.warn('Grand Mosque model failed to load', e); AGA.ok = false; onFail(); };
  /* the model ships as plain JSON (glTF + base64 geometry) and is rebuilt into a GLB in memory: no data: URLs, no WASM decoder */
  fetch(model, { signal: abort.signal }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(({ gltf: json, bin }) => {
    const raw = atob(bin), binU = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) binU[i] = raw.charCodeAt(i);
    const pad4 = n => (n + 3) & ~3;
    let jsonU = new TextEncoder().encode(JSON.stringify(json)); const jl = pad4(jsonU.length), bl = pad4(binU.length);
    const out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
    dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
    dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.fill(0x20, 20, 20 + jl); out.set(jsonU, 20);
    dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); out.set(binU, 28 + jl);
    loader.parse(out.buffer, '', onModel, failModel);
  }).catch(failModel);
  function onModel(gltf) {
    if (dead) return;
    const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true);
    const edgeGeos = [];
    root.traverse(o => {
      if (!o.isMesh) return;
      let n = o; while (n && !/^[ESILGF]_/.test(n.name)) n = n.parent;
      const cat = n ? n.name[0] : 'E', mname = (o.material && o.material.name) || 'none';
      const def = DEF[cat + ':' + mname] || DEF[cat + ':' + mname.replace(/\.\d+$/, '')] || { c: '#d8c8b0' };
      if (cat === 'I' && /Carpet/.test(mname)) { o.visible = false; return; }
      const m = new THREE.MeshStandardMaterial({ color: def.c, roughness: def.r ?? .88, metalness: def.m ?? 0, transparent: true, opacity: 0, side: THREE.DoubleSide, emissive: '#000000' });
      if (def.glass) Object.assign(m, { emissive: new THREE.Color('#fff0d0'), emissiveIntensity: .7, roughness: .1 });
      if (def.stone) stone(m, ...def.stone, 0, cat === 'E' && /Limestone/.test(mname) ? 1 : 0); if (def.col) colShader(m, def.col);
      fC.set(m, new THREE.Color(def.c)); bC.set(m, new THREE.Color(def.b || (cat === 'S' ? '#8c8c8c' : def.c)));
      o.material = m; o.castShadow = cat === 'E' || cat === 'S'; o.receiveShadow = cat !== 'G' && cat !== 'L';
      MODEL[cat].push(o); MATS[cat].push(m); if (cat === 'E' && /Limestone/.test(mname)) WALL.m = m;
      if (cat === 'E') { const eg = new THREE.EdgesGeometry(o.geometry, 30); eg.applyMatrix4(o.matrixWorld); edgeGeos.push(eg); }
    });
    /* massing lines rise from the ground; the plan is the same set flattened */
    let len = 0; edgeGeos.forEach(g => len += g.attributes.position.count);
    const mp = new Float32Array(len * 3); let off = 0; edgeGeos.forEach(g => { mp.set(g.attributes.position.array, off); off += g.attributes.position.array.length; });
    const mt = new Float32Array(len); for (let i = 0; i < len; i += 2) { const y = Math.min(mp[i * 3 + 1], mp[i * 3 + 4]); mt[i] = mt[i + 1] = clamp(y / 52) * .95 + rnd() * .05; }
    const massG = new THREE.BufferGeometry(); massG.setAttribute('position', new THREE.BufferAttribute(mp, 3)); massG.setAttribute('t', new THREE.BufferAttribute(mt, 1));
    massMat = lineMat('#efe3cf', .8); scene.add(new THREE.LineSegments(massG, massMat));
    const pp = new Float32Array(mp.length), pt = new Float32Array(len);
    for (let i = 0; i < len; i++) { pp[i * 3] = mp[i * 3]; pp[i * 3 + 1] = .5; pp[i * 3 + 2] = mp[i * 3 + 2]; }
    for (let i = 0; i < len; i += 2) { const d = Math.hypot((pp[i * 3] + pp[i * 3 + 3]) / 2 - CTR.x, (pp[i * 3 + 2] + pp[i * 3 + 5]) / 2 - CTR.z) / 110; pt[i] = pt[i + 1] = clamp(d); }
    const planG = new THREE.BufferGeometry(); planG.setAttribute('position', new THREE.BufferAttribute(pp, 3)); planG.setAttribute('t', new THREE.BufferAttribute(pt, 1));
    planMat = lineMat('#f3e8d6', .8); scene.add(new THREE.LineSegments(planG, planMat));
    ready = true; onReady();
  }

  /* ---------- camera choreography ---------- */
  // walkthrough keys in Blender coordinates: [u, position, look-at]
  const CINE = [
    [0, [44, 29.4, 1.7], [10, 29.4, 4.2]],
    [.1, [28, 29.4, 1.8], [-6, 29.4, 4.8]],
    [.19, [10, 29.4, 2.0], [-20, 31, 5.5]],
    [.26, [-3.4, 31.6, 2.1], [-4.2, 62, 3.6]],
    [.32, [-4.2, 47, 2.1], [-4.2, 72, 3.4]],
    [.37, [-4.2, 59.4, 2.1], [-4.2, 76, 3.6]],
    [.41, [-6, 64.2, 1.9], [12, 74, 5]],
    [.46, [-17, 74, 1.75], [30, 66, 13]],
    [.52, [-26.5, 80.5, 1.7], [44.5, 63.4, 30]],
    [.6, [-24, 79, 1.75], [44.5, 63.4, 34]],
    [.65, [-8, 76, 18], [44.5, 63.4, 40]],
    [.71, [22, 44, 56], [44.5, 63.4, 46]],
    [.79, [-30, -50, 100], [20, 70, 6]],
    [.9, [95, -170, 170], [50, 110, 0]],
    [1, [170, -235, 225], [60, 120, 0]],
  ];
  const DIVE = [
    [0, [170, -235, 225], [60, 120, 0]],
    [.35, [90, -40, 90], [0, 75, 10]],
    [.7, [24, 96, 16], [-4, 70, 4]],
    [.88, [8, 80, 3.2], [-10, 64, 3.4]],
    [1, [4, 76.5, 2.4], [-12, 63, 3.6]],
  ];
  const KEYV = k => k.map(([u, p, l]) => [u, B(...p), B(...l)]);
  const CK = KEYV(CINE), DK = KEYV(DIVE);
  const cr = (a, b, c, d, t, out) => { const t2 = t * t, t3 = t2 * t; return out.set(
    .5 * (2 * b.x + (-a.x + c.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (-a.x + 3 * b.x - 3 * c.x + d.x) * t3),
    .5 * (2 * b.y + (-a.y + c.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (-a.y + 3 * b.y - 3 * c.y + d.y) * t3),
    .5 * (2 * b.z + (-a.z + c.z) * t + (2 * a.z - 5 * b.z + 4 * c.z - d.z) * t2 + (-a.z + 3 * b.z - 3 * c.z + d.z) * t3)); };
  function path(K, u, cp, lp) {
    let i = 0; while (i < K.length - 2 && u > K[i + 1][0]) i++;
    const s = clamp((u - K[i][0]) / (K[i + 1][0] - K[i][0])), a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)];
    cr(a[1], b[1], c[1], d[1], s, cp); cr(a[2], b[2], c[2], d[2], s, lp);
  }

  function size() {
    if (!R) return;
    const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; R.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  const planPos = new THREE.Vector3(), orbPos = new THREE.Vector3(), cp = new THREE.Vector3(), lp = new THREE.Vector3();
  let SP = 0, LT = 0;
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  /* one frame: ease the shown progress toward the target, as the prototype's loop did, then draw (t in ms) */
  function frame(TP, t, jump) {
    if (!ready) return;
    const dt = Math.min(.1, (t - LT) / 1000 || .016); LT = t;
    if (jump) SP = TP; else { SP += (TP - SP) * (1 - Math.exp(-dt * 5.5)); if (Math.abs(TP - SP) < .0004) SP = TP; }
    renderFrame(SP, t / 1000);
  }
  const setOp = (m, op) => { m.opacity = op; const tr = op < .999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = op > .9; };

  function renderFrame(p, time) {
    if (!ready) return;
    const ePlan = sstep(0, .07, p), eMass = sstep(.07, .17, p), eBim = sstep(.17, .22, p), eMep = sstep(.2, .3, p), eBuilt = sstep(.3, .35, p), eGold = sstep(.34, .78, p), eEnv = sstep(.335, .37, p);
    const cine = p > .416, eCut = sstep(.398, .414, p) * (1 - sstep(.418, .43, p));
    onBlack(eCut);
    /* drawings */
    planMat.uniforms.prog.value = ePlan * 1.05; planMat.uniforms.op.value = .8 * (1 - sstep(.15, .22, p));
    axMat.uniforms.prog.value = ePlan * 1.05; axMat.uniforms.op.value = .35 * (1 - sstep(.26, .34, p));
    massMat.uniforms.prog.value = eMass * 1.05; massMat.uniforms.op.value = (.8 - .45 * eBim) * (1 - eBuilt);
    /* envelope: invisible → x-ray → stone */
    STONE.value = eBuilt;
    MATS.E.forEach(m => { setOp(m, lerp(.13 * eBim, 1, eBuilt)); m.color.copy(bC.get(m)).lerp(fC.get(m), eBuilt); });
    MATS.S.forEach(m => { setOp(m, lerp(.55 * eBim, 1, eBuilt)); m.color.copy(BIM_STRUCT).lerp(fC.get(m), eBuilt); });
    [...MATS.I, ...MATS.L, ...MATS.F].forEach(m => setOp(m, eBuilt)); MATS.G.forEach(m => { m.opacity = .35 * eBuilt; m.transparent = true; m.depthWrite = false; });
    setOp(carpetMat, eBuilt); carpet.visible = eBuilt > .001;
    setOp(lanternMat, eBuilt); setOp(brassMat, eBuilt); [lanternI, capI, rodI].forEach(o => o.visible = eBuilt > .001);
    MODEL.E.forEach(o => o.visible = eBim > .001 || eBuilt > .001); MODEL.S.forEach(o => o.visible = eBim > .001);
    [...MODEL.I, ...MODEL.L, ...MODEL.G, ...MODEL.F].forEach(o => o.visible = eBuilt > .001 && !(/Carpet/.test(o.material.name)));
    /* services sweep through the hall */
    clipX.constant = lerp(-60, 60, eMep);
    const mepOp = sstep(.2, .23, p) * (1 - sstep(.3, .34, p));
    Object.values(MEP).forEach(o => { setOp(o.material, mepOp); o.visible = mepOp > .001; });
    /* the city rises */
    const rise = Math.max(.001, eEnv);
    ENV.forEach(o => { o.scale.y = rise; o.visible = eEnv > .001; });
    pads.visible = eEnv > .001; PLAZAS.forEach(pl => pl.visible = eEnv > .001);
    if (eEnv > .001) moveCars(time);
    grid.visible = false;
    skyU.op.value = eEnv; groundMat.color.copy(cGround0).lerp(cGround, eEnv); GND.value = eEnv; ground.visible = eEnv > .001; shadowCatch.visible = eEnv <= .001;
    scene.fog.color.copy(cDark).lerp(cHaze, eEnv); scene.fog.near = lerp(420, 380, eEnv); scene.fog.far = lerp(900, 3400, eEnv);
    hemi.intensity = .55 + .35 * eBuilt; hemi.groundColor.copy(cDark).lerp(cGroundUp, eEnv);
    sun.intensity = .9 * eBim + 2.1 * eBuilt;
    sun.color.copy(cWhite).lerp(cGold, eGold * .85);
    const sa = lerp(-.4, 1.3, sstep(.15, .78, p));
    sun.position.set(CTR.x + Math.cos(sa) * 260, lerp(300, 120, eGold), CTR.z + 40 + Math.sin(sa) * 260); skyU.sunDir.value.copy(sun.position).sub(CTR).normalize();
    /* camera */
    let fov = 30, offs = 1;
    if (!cine) {
      /* top-down plan → a slow orbit that settles on the qibla front from the south-west, the whole mosque in its city */
      planPos.set(CTR.x, 520, CTR.z + 30);
      const k = sstep(.08, .37, p), a = lerp(1.15, -.72, clamp((p - .08) / .32)) + Math.sin(time * .22) * .01;
      const rad = lerp(430, 300, k) - 22 * sstep(.37, .4, p), hy = lerp(280, 128, k) - 22 * sstep(.37, .4, p);
      orbPos.set(ORB.x + Math.sin(a) * rad, hy, ORB.z + Math.cos(a) * rad);
      camera.position.copy(planPos).lerp(orbPos, sstep(.05, .2, p));
      tv.copy(CTR).lerp(ORB, sstep(.05, .3, p)); camera.lookAt(tv);
    } else {
      const u = clamp((p - .416) / .364), dv = clamp((p - .78) / .08);
      if (dv > 0) path(DK, easeIO(dv), cp, lp); else path(CK, u, cp, lp);
      cp.y += Math.sin(time * .6) * .04;
      camera.position.copy(cp); camera.lookAt(lp);
      fov = lerp(lerp(56, 36, sstep(.5, .9, u)), 56, sstep(.8, .86, p)); offs = 0;
    }
    /* never wider than 70° across, whatever the screen's shape, so the walls and columns never look stretched at the edges */
    { const HMAX = 70, vmax = 2 * Math.atan(Math.tan(HMAX * Math.PI / 360) / camera.aspect) * 180 / Math.PI; fov = Math.min(fov, vmax); }
    if (Math.abs(camera.fov - fov) > .01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const w = R.domElement.width, h = R.domElement.height;
    if (innerWidth > 900) camera.setViewOffset(w, h, (rtl ? 1 : -1) * w * .18 * offs, 0, w, h); else camera.setViewOffset(w, h, 0, -h * .2 * offs, w, h);
    /* inside the prayer hall or under the riwaq: lamps on, interior glows */
    const bxc = camera.position.x, byc = -camera.position.z, bzc = camera.position.y;
    const dHall = Math.min(bxc - X0, X1 - bxc, byc, HD - byc, CEIL - bzc);
    const dCourt = Math.min(bzc < 10 ? 99 : -1, Math.min(bxc + 41, 41 - bxc, byc - HD, CRT_Y1 - byc));
    const inside = cine ? Math.max(clamp(dHall / 1.5 + .5), clamp(dCourt / 3) * .45) : 0;
    inLights.forEach(l => l.intensity = inside * 16);
    glowMat.opacity = Math.max(inside, cine ? .35 * eBuilt : 0) * .9; glow.visible = glowMat.opacity > .01;
    const em = inside * .55;
    [...MATS.S, ...MATS.I, WALL.m].forEach(m => { if (!m) return; m.emissive.set('#6a5236'); m.emissiveIntensity = em; });
    carpetMat.emissiveIntensity = inside * .8; lanternMat.emissiveIntensity = .35 + inside * .75;
    R.toneMappingExposure = 1.02 + .1 * eEnv + inside * .12;
    R.render(scene, camera);
  }
  size();

  return {
    frame, size,
    get ready() { return ready; },
    /* free everything the GPU holds, then the context itself */
    dispose() {
      dead = true; abort.abort();
      const seen = new Set();
      const free = m => { if (!m || seen.has(m)) return; seen.add(m); for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); };
      scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(free); if (o.dispose && o.isInstancedMesh) o.dispose(); });
      [carpetTex, glowTex, lanternTex, fanTex].forEach(t => t.dispose()); BOX.dispose(); triP.dispose();
      R.dispose(); R.forceContextLoss(); R.domElement.remove();
    },
  };

}
