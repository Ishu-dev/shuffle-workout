// A posable athletic male mannequin drawn live, as a marker sketch or as a 3D render.
// Axes: x forward, y up, z to the figure's right. Units are metres.
import * as T from './lib/three.module.min.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D = Math.PI / 180;
const L = { thigh: .43, shin: .42, ua: .29, fa: .31, wrist: .26 };
const INK = '#17171c', PAPER = '#f7f4ea', RED = '#d3202a';

/* ---------- materials ---------- */
const uni = { uT: { value: 0 }, uPR: { value: 1 } };
const sketchMat = (col, shade = 1) => new T.ShaderMaterial({
  uniforms: { ...uni, c: { value: new T.Color(col) }, s: { value: shade } },
  vertexShader: `varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 n;uniform vec3 c;uniform float s,uPR;void main(){float d=dot(normalize(n),normalize(vec3(-.45,.75,.5)));vec3 k=c;
 k*=mix(1.,.86,step(d,.35)*s);float h=mod((gl_FragCoord.x+gl_FragCoord.y)/uPR,5.);if(d<-.12&&s>0.&&h<1.2)k=mix(k,vec3(.09,.09,.11),.8);gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}`
});
const inkMat = new T.ShaderMaterial({
  side: T.BackSide,
  uniforms: uni,
  vertexShader: `uniform float uT;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);
 float w=.0055+.0016*sin(position.y*34.+position.x*21.+uT*1.9);p.xyz+=n*w;gl_Position=projectionMatrix*p;}`,
  fragmentShader: `void main(){gl_FragColor=vec4(.009,.009,.012,1.);\n#include <colorspace_fragment>\n}`
});
const pal = {
  skin: ['#fffdf6', '#d5ad86', .56],
  joint: ['#e9e3d3', '#b58b64', .58],
  shorts: ['#363942', '#1f2229', .82],
  shoe: ['#ffcf0d', '#f5c400', .46],
  on: [RED, RED, .42],
  steel: ['#c9ccd2', '#b9bec7', .25],
  dark: ['#4a4c55', '#23242a', .62],
  wood: ['#ead9b0', '#c79a5b', .7],
  pad: ['#5a6cae', '#1b48b8', .6],
  rope: [RED, RED, .5],
  mat: ['#dfe6f7', '#8ea4dc', .9]
};
const M = {};
for (const k in pal) {
  const [a, b, r] = pal[k];
  M[k] = {
    sk: sketchMat(a),
    re: new T.MeshStandardMaterial({ color: b, roughness: r, metalness: k === 'steel' ? .8 : 0 })
  };
}

/* ---------- sculpted anatomical geometry helpers ---------- */
const lathe = (pts, sx = 1, sz = 1, segs = 24) => {
  const curve = new T.SplineCurve(pts.map(([r, y]) => new T.Vector2(Math.max(r, .0005), y)));
  const g = new T.LatheGeometry(curve.getPoints(22).map(p => new T.Vector2(Math.max(p.x, .0005), p.y)), segs);
  g.scale(sx, 1, sz);
  g.computeVertexNormals();
  return g;
};
const ball = (r, x = 1, y = 1, z = 1) => {
  const g = new T.SphereGeometry(r, 22, 16);
  g.scale(x, y, z);
  g.computeVertexNormals();
  return g;
};
const rbox = (x, y, z) => new T.BoxGeometry(x, y, z);
const cyl = (r, h, s = 20) => new T.CylinderGeometry(r, r, h, s);

/**
 * Builds a watertight, smooth vertex-sculpted anatomical surface around the Y axis.
 * theta = 0 is +X (anterior midline), +PI/2 is +Z (right), PI is -X (posterior midline).
 * fn(theta, v) returns [x, y, z].
 */
const sculptGeo = (uSegs, vSegs, fn) => {
  const cols = uSegs + 1, pos = [], idx = [];
  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const th = (iu === uSegs ? 0 : iu / uSegs) * Math.PI * 2;
      const [x, y, z] = fn(th, v);
      pos.push(x, y, z);
    }
  }
  // Bottom and top cap centers for watertight BackSide ink outlines
  const bCtr = [0, 0, 0], tCtr = [0, 0, 0];
  for (let iu = 0; iu < uSegs; iu++) {
    for (let k = 0; k < 3; k++) {
      bCtr[k] += pos[iu * 3 + k] / uSegs;
      tCtr[k] += pos[(vSegs * cols + iu) * 3 + k] / uSegs;
    }
  }
  const bi = pos.length / 3; pos.push(...bCtr);
  const ti = pos.length / 3; pos.push(...tCtr);

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * cols + iu, b = (iv + 1) * cols + iu, c = a + 1, d = b + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  for (let iu = 0; iu < uSegs; iu++) {
    idx.push(bi, iu, iu + 1);
    const t0 = vSegs * cols + iu;
    idx.push(ti, t0 + 1, t0);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // Weld seam normals across iu=0 and iu=uSegs so there is zero lighting seam on +X midline
  const nrm = g.attributes.normal;
  for (let iv = 0; iv <= vSegs; iv++) {
    const i0 = iv * cols, i1 = iv * cols + uSegs;
    const nx = nrm.getX(i0) + nrm.getX(i1), ny = nrm.getY(i0) + nrm.getY(i1), nz = nrm.getZ(i0) + nrm.getZ(i1);
    const l = Math.hypot(nx, ny, nz) || 1;
    nrm.setXYZ(i0, nx / l, ny / l, nz / l);
    nrm.setXYZ(i1, nx / l, ny / l, nz / l);
  }
  return g;
};

/**
 * Builds a conformal anatomical muscle highlight patch directly from the exact body surface fn(theta, v),
 * feathered smoothly into the skin at its border so it is 100% invisible until highlighted in red.
 */
const sculptPatch = (th0, th1, v0, v1, uSegs, vSegs, fn, lift = .0016) => {
  const cols = uSegs + 1, pos = [], idx = [];
  for (let iv = 0; iv <= vSegs; iv++) {
    const sv = iv / vSegs, v = v0 + (v1 - v0) * sv;
    const fv = Math.sin(Math.PI * sv);
    for (let iu = 0; iu <= uSegs; iu++) {
      const su = iu / uSegs, th = th0 + (th1 - th0) * su;
      const fu = Math.sin(Math.PI * su);
      const edge = Math.pow(fu * fv, .45);
      const off = -0.0018 + (lift + 0.0018) * edge;
      const [x, y, z] = fn(th, v);
      const nx = Math.cos(th), nz = Math.sin(th);
      pos.push(x + nx * off, y, z + nz * off);
    }
  }
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * cols + iu, b = (iv + 1) * cols + iu, c = a + 1, d = b + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
};

const musclePlate = (pts2d, depth = .018, bev = .008) => {
  const sh = new T.Shape();
  pts2d.forEach(([u, v], i) => (i ? sh.lineTo(u, v) : sh.moveTo(u, v)));
  sh.closePath();
  const g = new T.ExtrudeGeometry(sh, {
    depth,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: bev,
    bevelThickness: bev
  });
  g.rotateY(Math.PI / 2);
  g.computeVertexNormals();
  return g;
};

const sm = (a, b, x) => {
  const t = T.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const band = (a, b, f, x) => sm(a, a + f, x) * (1 - sm(b - f, b, x));

class Part extends T.Group {
  constructor(geo, mat, ink = true) {
    super();
    this.m = new T.Mesh(geo, M[mat].re);
    this.m.castShadow = true;
    this.m.receiveShadow = true;
    this.k = mat;
    this.add(this.m);
    if (ink) {
      this.o = new T.Mesh(geo, inkMat);
      this.add(this.o);
    }
  }
  set mat(k) { this.k = k; }
  look(s) {
    this.m.material = M[this.k][s ? 'sk' : 're'];
    if (this.o) this.o.visible = s;
  }
}

/* ---------- athletic male body ---------- */
export class Body extends T.Group {
  constructor() {
    super();
    this.seg = {};
    this.mus = {};
    const seg = n => { const g = new T.Group(); this.seg[n] = g; this.add(g); return g; };
    const put = (g, geo, mat, p = [0, 0, 0], rotEuler = [0, 0, 0], mu = null, ink = true) => {
      const a = new Part(geo, mat, ink);
      a.position.set(...p);
      if (typeof rotEuler === 'number') a.rotation.z = rotEuler;
      else a.rotation.set(rotEuler[0] * D, rotEuler[1] * D, rotEuler[2] * D);
      g.add(a);
      if (mu) (this.mus[mu] ??= []).push([a, mat]);
      return a;
    };

    const pel = seg('pel'), lum = seg('lum'), tho = seg('tho'), hd = seg('head');

    // 1. Pelvis: fitted athletic compression shorts + sculpted male glutes (sits cleanly outside lower waist)
    const pelFn = (th, v) => {
      const y = -.052 + v * .168;
      const bCap = sm(0, .12, v), tCap = 1 - .55 * sm(.93, 1.0, v);
      const cap = (.35 + .65 * bCap) * tCap;
      const c = Math.cos(th), s = Math.sin(th);
      let rx = (.099 + .005 * sm(.2, .85, v)) * cap;
      let rz = (.141 + .005 * sm(.2, .85, v)) * cap;
      const glute = Math.max(0, -c) * Math.pow(Math.abs(s), .55) * (1 - .45 * Math.exp(-(s * s) / .04)) * band(.08, .80, .24, v);
      rx += .022 * glute;
      return [rx * c - .003 * (1 - v), y, rz * s];
    };
    put(pel, sculptGeo(20, 10, pelFn), 'shorts');
    for (const s of [1, -1]) {
      put(pel, sculptPatch(s > 0 ? 1.95 : -2.95, s > 0 ? 2.95 : -1.95, .12, .78, 8, 6, pelFn), 'shorts', [0, 0, 0], 0, 'glutes', false);
    }

    // 2. Lumbar & Abdomen: continuous athletic waist tucked cleanly inside shorts waistband at v=0
    const lumFn = (th, v) => {
      const y = -.010 + v * .200;
      const c = Math.cos(th), s = Math.sin(th), az = Math.abs(s);
      const waistTuck = sm(0, .18, v);
      let rx = .088 + .006 * waistTuck - .004 * band(.20, .72, .20, v) + .012 * sm(.62, 1.0, v);
      let rz = .126 + .007 * waistTuck - .005 * band(.20, .68, .20, v) + .014 * sm(.58, 1.0, v);

      // Flat athletic male abdominal wall + subtle organic 6-pack rectus abdominis + linea alba groove
      const front = Math.pow(Math.max(0, c), 1.6);
      const abCol = band(.04, .46, .12, az); // paired rectus columns astride midline
      const rows = band(.14, .34, .06, v) + band(.38, .58, .06, v) + band(.62, .82, .06, v);
      const lineaAlba = Math.exp(-(s * s) / .006) * front * band(.10, .88, .15, v);
      const xOffset = .0055 * front * abCol * (.45 + .55 * rows) - .0035 * lineaAlba;

      // External obliques / iliac taper on waist flanks
      const obl = Math.pow(az, 2.2) * band(.08, .76, .22, v);
      // Posterior lumbar erector spinae columns + spinal furrow
      const back = Math.pow(Math.max(0, -c), 1.8);
      const erector = back * band(.10, .48, .14, az) * band(.08, .92, .18, v);
      const spineGroove = back * Math.exp(-(s * s) / .008) * band(.05, .95, .15, v);

      return [
        rx * c + xOffset + .006 * erector - .005 * spineGroove,
        y,
        (rz + .005 * obl) * s
      ];
    };
    put(lum, sculptGeo(22, 12, lumFn), 'skin');
    put(lum, sculptPatch(-.52, .52, .12, .84, 8, 8, lumFn), 'skin', [0, 0, 0], 0, 'abs', false);
    for (const s of [1, -1]) {
      put(lum, sculptPatch(s * .58, s * 1.65, .10, .78, 6, 6, lumFn), 'skin', [0, 0, 0], 0, 'obliques', false);
      put(lum, sculptPatch(s > 0 ? 2.45 : -3.06, s > 0 ? 3.06 : -2.45, .10, .88, 6, 6, lumFn), 'skin', [0, 0, 0], 0, 'lowback', false);
    }

    // 3. Broad Masculine V-Taper Thorax: seamless squared male pectorals, lats, clavicles & traps
    const thoFn = (th, v) => {
      const y = -.02 + v * .278;
      const c = Math.cos(th), s = Math.sin(th), az = Math.abs(s);
      const topCap = 1 - .62 * sm(.84, 1.0, v);
      // V-taper ribcage: lean lower ribs flaring smoothly into broad male upper back & shoulders
      let rx = (.104 + .015 * band(.18, .86, .24, v)) * (1 - .45 * sm(.86, 1.0, v));
      let rz = (.144 + .038 * sm(.12, .74, v)) * topCap;

      // Masculine squared flat-plane pectoralis major integrated smoothly into anterior chest
      // (broad across chest, crisp sternal cleavage at z=0, flat upper clavicular shelf, subtle lower costal line)
      const front = Math.pow(Math.max(0, c), 1.45);
      const pecLat = sm(.04, .18, az) * (1 - sm(.72, .94, az));
      const pecVert = sm(.34, .46, v) * (1 - sm(.74, .90, v));
      // Flatten the curved cylinder front slightly before adding squared pec plate so profile is athletic, never conical
      const flattenFront = -.005 * Math.pow(Math.max(0, c), 3.0) * band(.30, .88, .15, v);
      const pecRelief = .0135 * front * pecLat * pecVert * (1 - .25 * sm(.44, .82, v));
      const sternum = -.0045 * front * Math.exp(-(s * s) / .005) * band(.34, .86, .12, v);
      const clavicle = .0035 * front * band(.12, .88, .15, az) * band(.81, .90, .035, v);

      // Sweeping V-taper latissimus dorsi wings & scapular/spine back contour
      const back = Math.pow(Math.max(0, -c), 1.5);
      const latWing = (.4 + .6 * back) * Math.pow(az, 1.6) * band(.14, .82, .22, v);
      const scap = back * band(.14, .64, .16, az) * band(.38, .86, .16, v);
      const spine = back * Math.exp(-(s * s) / .008) * band(.05, .92, .12, v);

      // Upper trapezius slope bridging neck to acromion
      const trapY = .016 * band(.18, .72, .18, az) * sm(.76, .96, v) * (.3 + .7 * Math.max(0, -c));

      return [
        rx * c + flattenFront + pecRelief + sternum + clavicle + .008 * scap - .005 * spine - .004,
        y + trapY,
        (rz + .016 * latWing) * s
      ];
    };
    put(tho, sculptGeo(24, 14, thoFn), 'skin');
    for (const s of [1, -1]) {
      // Conformal red highlight patches: fan-shaped masculine pectoralis major contour
      const pecPatchFn = (th, v) => {
        // Fan wider laterally toward the shoulder insertion at the top of the pec
        const widen = .82 + .26 * sm(.38, .84, v);
        return thoFn(th * widen, v);
      };
      const p0 = s > 0 ? .07 : -.92, p1 = s > 0 ? .92 : -.07;
      put(tho, sculptPatch(p0, p1, .38, .83, 8, 8, pecPatchFn), 'skin', [0, 0, 0], 0, 'chest', false);
      const l0 = s > 0 ? 1.18 : -2.62, l1 = s > 0 ? 2.62 : -1.18;
      put(tho, sculptPatch(l0, l1, .14, .78, 8, 8, thoFn), 'skin', [0, 0, 0], 0, 'lats', false);
      const t0 = s > 0 ? 1.45 : -2.95, t1 = s > 0 ? 2.95 : -1.45;
      put(tho, sculptPatch(t0, t1, .68, .96, 6, 6, thoFn), 'skin', [0, 0, 0], 0, 'traps', false);
    }

    // 4. Sculpted Male Neck, Jawline, Brow, Nose & Solid Short Tapered Hair
    const headFn = (th, v) => {
      const y = -.015 + v * .298;
      const c = Math.cos(th), s = Math.sin(th), az = Math.abs(s);
      // v: 0..0.34 muscular neck, 0.34..1.00 rounded cranium + masculine jaw/chin
      const inHead = sm(.28, .40, v);
      const crown = Math.sqrt(Math.max(.004, 1 - Math.pow(sm(.70, 1.0, v), 2.1) * .996));
      let rx = T.MathUtils.lerp(.055, .094, inHead) * crown;
      let rz = T.MathUtils.lerp(.057, .078, inHead) * crown;

      // Squared male jawline & chin projection (v = 0.35..0.56)
      const jaw = Math.max(0, c) * band(.34, .58, .08, v);
      const jawCorner = Math.pow(az, 1.4) * Math.max(0, c + .2) * band(.36, .56, .07, v);
      const chin = Math.pow(Math.max(0, c), 3.2) * band(.34, .47, .05, v);
      // Subtle brow ridge & clean narrow nasal bridge
      const brow = Math.pow(Math.max(0, c), 3.0) * band(.62, .72, .035, v) * (1 - .4 * az);
      const nose = Math.pow(Math.max(0, c), 6.0) * Math.exp(-(s * s) / .018) * band(.49, .67, .045, v);
      const eyeSocket = -Math.pow(Math.max(0, c), 2.5) * band(.16, .48, .10, az) * band(.59, .68, .03, v);

      return [
        rx * c + .014 * inHead + .011 * jaw + .007 * chin + .004 * brow + .011 * nose + .0035 * eyeSocket,
        y,
        (rz + .006 * jawCorner) * s
      ];
    };
    put(hd, sculptGeo(22, 14, headFn), 'skin');
    for (const s of [1, -1]) {
      put(hd, ball(.016, .62, 1.15, .34), 'skin', [.010, .162, s * .078], 0, null, false);
      // Clean athletic eyebrow ridge
      const browBar = rbox(.010, .0065, .026);
      put(hd, browBar, 'dark', [.092, .186, s * .026], [s * 6, s * -16, 0], null, false);
    }
    // Watertight solid short-cropped athletic male hair cap (zero negative offsets, zero bald spots)
    const hairFn = (th, v) => {
      const c = Math.cos(th), sn = Math.sin(th), az = Math.abs(sn);
      // Clean masculine hairline: low nape (-X), sideburn dip above ears (|sin(th)| ~ 0.9), higher forehead (+X)
      const sideburn = -.045 * band(.58, .92, .14, az) * sm(.0, .4, c + .4);
      const hairline = T.MathUtils.clamp(.44 + .28 * sm(-.35, .72, c) + sideburn, .38, .74);
      const hv = hairline + (1.0 - hairline) * v;
      const [x, y, z] = headFn(th, hv);
      // Strictly positive thickness everywhere: no seam dips, no crown holes
      const taperIn = sm(0, .08, v);
      const lift = .0038 + (.0032 + .0038 * sm(.45, .95, v)) * taperIn;
      const topDome = .0065 * Math.pow(sm(.55, 1.0, v), 1.2) + .003 * Math.max(0, c) * band(.10, .55, .18, v);
      const rad = Math.hypot(x - .014, z) || 1;
      const nx = (x - .014) / rad, nz = z / rad;
      return [
        x + nx * lift + .002 * Math.max(0, c) * sm(.0, .25, v),
        y + topDome + .002 * v,
        z + nz * lift
      ];
    };
    put(hd, sculptGeo(24, 10, hairFn), 'dark', [0, 0, 0], 0, null, true);

    // 5. Bilateral Sculpted Arms, Hands, Legs & Sneakers
    for (const s of ['R', 'L']) {
      const z = s === 'R' ? 1 : -1;

      // Upper arm: sculpted 3-head deltoid + biceps/triceps humeral contour
      let g = seg('ua' + s);
      const uaFn = (th, v) => {
        const y = -.295 + v * .325;
        const c = Math.cos(th), sn = Math.sin(th);
        const top = 1 - .55 * sm(.86, 1.0, v);
        let rx = (.037 + .013 * band(.15, .82, .22, v) + .015 * sm(.62, .88, v)) * top;
        let rz = (.035 + .011 * band(.15, .82, .22, v) + .018 * sm(.60, .88, v)) * top;
        // Biceps brachii belly (+X), triceps lateral/long head (-X), lateral deltoid cap (z*sn > 0)
        const bic = Math.pow(Math.max(0, c), 1.8) * band(.18, .68, .16, v);
        const tri = Math.pow(Math.max(0, -c), 1.7) * band(.24, .76, .18, v);
        const delt = Math.max(0, z * sn * .65 + .35) * band(.58, .96, .14, v);
        return [
          rx * c + .009 * bic - .009 * tri,
          y,
          rz * sn + z * .011 * delt
        ];
      };
      put(g, sculptGeo(24, 18, uaFn), 'skin');
      put(g, sculptPatch(-Math.PI, Math.PI, .60, .96, 14, 8, uaFn), 'skin', [0, 0, 0], 0, 'delts', false);
      put(g, sculptPatch(-.95, .95, .18, .66, 10, 8, uaFn), 'skin', [0, 0, 0], 0, 'biceps', false);
      put(g, sculptPatch(2.15, 4.13, .24, .74, 10, 8, uaFn), 'skin', [0, 0, 0], 0, 'triceps', false);

      // Forearm: elbow olecranon + sculpted brachioradialis/flexor taper to wrist
      g = seg('fa' + s);
      put(g, ball(.034, .96, .95, .90), 'joint', [0, 0, 0], 0, null, false);
      const faFn = (th, v) => {
        const y = -.262 + v * .275;
        const c = Math.cos(th), sn = Math.sin(th);
        const swell = band(.34, .92, .22, v);
        const rx = .026 + .018 * swell;
        const rz = .022 + .015 * swell;
        return [rx * c + .003 * swell * c, y, rz * sn];
      };
      put(g, sculptGeo(20, 14, faFn), 'skin', [0, 0, 0], 0, 'forearms');

      // Hand: sculpted palm + angled thumb + grip/open fingers
      g = seg('ha' + s);
      const palm = musclePlate([[-.035, -.042], [.035, -.042], [.031, .005], [-.031, .005]], .017, .006);
      put(g, palm, 'skin', [-.011, -.005, 0]);
      put(g, ball(.013, .85, 1.8, .75), 'skin', [.024, -.031, -z * .022], [0, 0, -28], null, false);
      put(g, ball(.030, .72, .84, 1.04), 'skin', [.004, -.051, 0], 0, null, false);
      const flatFingers = musclePlate([[-.033, -.046], [.033, -.046], [.034, .0], [-.034, .0]], .012, .005);
      this['fl' + s] = put(g, flatFingers, 'skin', [-.009, -.045, 0]);

      // Thigh: sculpted quadriceps sweep, teardrop vastus medialis, hamstrings & fitted shorts leg
      g = seg('th' + s);
      const thFn = (th, v) => {
        const y = -.432 + v * .472;
        const c = Math.cos(th), sn = Math.sin(th);
        const taper = .56 + .44 * sm(.0, .72, v);
        const cap = 1 - .38 * sm(.88, 1.0, v);
        const rx = .086 * taper * cap;
        const rz = .081 * taper * cap;
        const quad = Math.pow(Math.max(0, c), 1.5) * band(.10, .78, .20, v);
        const ham = Math.pow(Math.max(0, -c), 1.6) * band(.16, .80, .20, v);
        const add = Math.max(0, -z * sn) * band(.28, .84, .20, v);
        return [
          rx * c + .012 * quad - .009 * ham,
          y,
          rz * sn - z * .008 * add
        ];
      };
      put(g, sculptGeo(26, 18, thFn), 'skin');
      // Fitted compression shorts leg sleeve wrapping full upper thigh & hip socket cleanly (+3mm proud)
      const thShortsFn = (th, v) => {
        const tv = .56 + .44 * v;
        const [x, y, z0] = thFn(th, tv);
        const lift = .0032 * (1 - .35 * sm(.92, 1.0, v));
        return [x + Math.cos(th) * lift, y + .004 * sm(.85, 1.0, v), z0 + Math.sin(th) * lift];
      };
      put(g, sculptGeo(24, 10, thShortsFn), 'shorts');
      put(g, sculptPatch(-1.05, 1.05, .08, .56, 12, 10, thFn), 'skin', [0, 0, 0], 0, 'quads', false);
      put(g, sculptPatch(2.10, 4.18, .12, .56, 10, 10, thFn), 'skin', [0, 0, 0], 0, 'hams', false);
      const ad0 = z > 0 ? -2.25 : .88, ad1 = z > 0 ? -.88 : 2.25;
      put(g, sculptPatch(ad0, ad1, .16, .56, 8, 8, thFn), 'skin', [0, 0, 0], 0, 'adductors', false);

      // Shin: patella knee contour + high athletic gastrocnemius calf tapering to Achilles & ankle
      g = seg('sh' + s);
      put(g, ball(.046, 1.04, .98, .92), 'joint', [.004, 0, 0], 0, null, false);
      const shFn = (th, v) => {
        const y = -.422 + v * .428;
        const c = Math.cos(th), sn = Math.sin(th);
        const calf = band(.38, .90, .20, v);
        const rx = .031 + .019 * sm(.08, .75, v) + .006 * calf;
        const rz = .029 + .017 * sm(.08, .75, v) + .007 * calf;
        const gastroc = Math.pow(Math.max(0, -c), 1.6) * calf;
        const shinRidge = Math.pow(Math.max(0, c), 3.0) * band(.15, .88, .15, v);
        return [rx * c + .003 * shinRidge - .013 * gastroc, y, rz * sn];
      };
      put(g, sculptGeo(24, 16, shFn), 'skin');
      put(g, sculptPatch(2.05, 4.23, .36, .88, 10, 10, shFn), 'skin', [0, 0, 0], 0, 'calves', false);

      // Foot: sculpted athletic sneaker with angled upper, heel counter & dark rubber outsole
      g = seg('fo' + s);
      const shoeUpper = lathe([
        [.022, -.035], [.042, .01], [.045, .07], [.041, .14], [.026, .185], [.005, .198]
      ], .82, .96);
      shoeUpper.rotateZ(-Math.PI / 2);
      put(g, shoeUpper, 'shoe', [-.038, -.038, 0]);
      put(g, cyl(.033, .034, 16), 'dark', [-.002, -.018, 0], 0, null, false);
      put(g, rbox(.225, .018, .082), 'dark', [.056, -.068, 0]);
    }
  }

  target(list = []) {
    for (const k in this.mus) {
      for (const [a, m] of this.mus[k]) a.mat = list.includes(k) ? 'on' : m;
    }
  }
}

/* ---------- biomechanical quaternion swing-twist IK solver ---------- */
const frame = (g, o, up, front) => {
  const y = up.clone().normalize();
  const z = V().crossVectors(front, y);
  if (z.lengthSq() < 1e-6) z.set(0, 0, 1);
  z.normalize();
  const x = V().crossVectors(y, z);
  g.position.copy(o);
  g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z));
};

const ik = (a, t, l1, l2, pole) => {
  const d = V().subVectors(t, a);
  let n = d.length();
  const mx = l1 + l2 - .002, mn = Math.abs(l1 - l2) + .02, over = Math.max(0, n - mx);
  if (n < 1e-5) d.set(0, -1, 0), n = 1;
  d.divideScalar(n);
  n = T.MathUtils.clamp(n, mn, mx);
  const c = (l1 * l1 + n * n - l2 * l2) / (2 * l1 * n);
  const h = l1 * Math.sqrt(Math.max(0, 1 - c * c));
  const p = pole.clone().addScaledVector(d, -pole.dot(d));
  if (p.lengthSq() < 1e-6) {
    p.set(1, 0, 0).addScaledVector(d, -d.x);
    if (p.lengthSq() < 1e-6) p.set(0, 1, 0).addScaledVector(d, -d.y);
  }
  p.normalize();
  return {
    mid: a.clone().addScaledVector(d, l1 * c).addScaledVector(p, h),
    end: a.clone().addScaledVector(d, n),
    pole: p,
    over
  };
};

/* ---------- pose ---------- */
// Upper-case keys are the figure's left side. Missing left keys mirror the right.
export const BASE = {
  p: [0, .93, 0], r: [0, 0, 0], sp: [0, 0, 0, 0], hd: 0, hy: 0, sh: [0, 0],
  f: [0, .08, .1, 0, 0], h: [.03, -.57, .07], e: [-.6, -.25, .35], k: 0, kr: 0, ph: 0
};

export function solve(b, q, o) {
  const S = b.seg;
  const rot = (p, y, r) =>
    new T.Quaternion().setFromEuler(new T.Euler(0, y * D, 0))
      .multiply(new T.Quaternion().setFromEuler(new T.Euler(r * D, 0, 0)))
      .multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, -p * D)));

  let over = 0;
  const P = V(...q.p), Q = rot(...q.r), ax = (Qu, x, y, z) => V(x, y, z).applyQuaternion(Qu);

  S.pel.position.copy(P);
  S.pel.quaternion.copy(Q);

  const w = P.clone().add(ax(Q, 0, .12, 0));
  const Q1 = Q.clone().multiply(rot(q.sp[0], q.sp[2] * .4, q.sp[3] * .5));
  S.lum.position.copy(w).add(ax(Q1, 0, -.03, 0));
  S.lum.quaternion.copy(Q1);

  const c = w.clone().add(ax(Q1, 0, .16, 0));
  const Q2 = Q1.clone().multiply(rot(q.sp[1], q.sp[2] * .6, q.sp[3] * .5));
  S.tho.position.copy(c);
  S.tho.quaternion.copy(Q2);

  const t = c.clone().add(ax(Q2, 0, .24, 0));
  const Q3 = Q2.clone().multiply(rot(q.hd, q.hy, 0));
  S.head.position.copy(t).add(ax(Q2, -.005, 0, 0));
  S.head.quaternion.copy(Q3);

  const J = { hip: P, chest: t, Q, Q2 };
  const restLegLocal = V(0, -1, 0);

  for (const s of ['R', 'L']) {
    const z = s === 'R' ? 1 : -1;
    const g = k => { const l = k.toUpperCase(); return s === 'L' && q[l] ? q[l] : q[k]; };
    const own = k => s === 'L' && q[k.toUpperCase()] !== undefined;

    // 1. Leg IK with quaternion swing-twist anatomical knee pole (prevents 180-deg backwards knees)
    const hip = P.clone().add(ax(Q, 0, 0, z * .095));
    const f = g('f');
    const kn = (own('k') ? q.K : q.k) * D;
    const fz = own('f') ? f[2] : z * f[2];
    const yaw = (f[4] || 0) * (own('f') ? 1 : z);
    const tgt = o.fm === 'c'
      ? hip.clone().add(ax(Q, f[0], f[1], own('f') ? f[2] : z * f[2]))
      : V(f[0], f[1], fz);

    let pole;
    if (o.kw) {
      pole = V(...(o.kw.length ? o.kw : [1, 0, 0]));
      pole.z += z * Math.sin(kn);
    } else {
      // Transform hip->ankle into pelvis frame and decompose into continuous sagittal flexion + abduction
      // (eliminates antipodal 180-deg flip in deep tucks, candlestick & kip-up)
      const legWorld = V().subVectors(tgt, hip);
      if (legWorld.lengthSq() < 1e-5) legWorld.set(0, -1, 0);
      else legWorld.normalize();

      const invQ = Q.clone().invert();
      const legLocal = legWorld.clone().applyQuaternion(invQ);
      let flex = Math.atan2(legLocal.x, -legLocal.y);
      // Human hips cannot hyperextend >115 deg backward; angles past -115 deg are deep forward tucks (>180 deg)
      if (flex < -115 * D) flex += Math.PI * 2;
      const abd = Math.asin(T.MathUtils.clamp(legLocal.z, -1, 1));
      const qFlex = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), flex);
      const qAbd = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -abd);
      const restKneeLocal = V(Math.cos(kn), 0, z * Math.sin(kn));
      pole = restKneeLocal.applyQuaternion(qAbd).applyQuaternion(qFlex).applyQuaternion(Q);
    }

    const A = ik(hip, tgt, L.thigh, L.shin, pole);
    over = Math.max(over, A.over);
    const front = A.pole;
    frame(S['th' + s], hip, V().subVectors(hip, A.mid), front);
    frame(S['sh' + s], A.mid, V().subVectors(A.mid, A.end), front);

    const F = S['fo' + s];
    F.position.copy(A.end);
    if (o.fm === 'c') {
      F.quaternion.copy(S['sh' + s].quaternion).multiply(rot(f[3] || 0, 0, 0));
    } else {
      F.quaternion.copy(
        new T.Quaternion().setFromEuler(new T.Euler(0, -yaw * D - (o.fy || 0) * D, 0))
          .multiply(new T.Quaternion().setFromEuler(new T.Euler(0, 0, -(f[3] || 0) * D)))
      );
    }

    // 2. Arm IK (fixing JS falsy `flat: 0` bug across all 20 floor/handstand moves)
    const sh = t.clone().add(ax(Q2, q.sh[1] * .05, -.035 + q.sh[0] * .045, z * .182));
    const h = g('h');
    const e = own('e') ? q.E : [q.e[0], q.e[1], z * q.e[2]];
    const hz = own('h') ? h[2] : z * h[2];
    const ht = (s === 'L' && o.HM || o.hm) === 'w'
      ? V(h[0], h[1], hz)
      : sh.clone().add(ax(Q2, h[0], h[1], hz));

    const rawFlat = (o.flat !== undefined && o.flat !== false) && (s === 'R' || !o.oneFlat);
    // Smoothly uncurl flat floor palms when a reaching hand lifts off the mat (e.g. thoracic reach, bird-dog)
    const flatAmt = !rawFlat ? 0 : (o.fn || o.oneFlat) ? 1 : 1 - T.MathUtils.smoothstep(ht.y, .14, .30);
    const armPole = ax(Q2, ...e);
    const B = ik(sh, ht, L.ua, T.MathUtils.lerp(L.fa, L.wrist, flatAmt), armPole);
    over = Math.max(over, B.over);

    frame(S['ua' + s], sh, V().subVectors(sh, B.mid), B.pole.clone().negate());
    frame(S['fa' + s], B.mid, V().subVectors(B.mid, B.end), B.pole.clone().negate());

    const H = S['ha' + s];
    b['fl' + s].visible = flatAmt > .25 || !!o.open;
    const dv = V().subVectors(B.end, B.mid).normalize();
    const inlinePos = B.mid.clone().addScaledVector(dv, L.wrist);
    if (flatAmt > 1e-3) {
      const yw = (o.flat === true ? 0 : o.flat) * D;
      const dir = V(Math.cos(yw), 0, -z * Math.sin(yw));
      const nrm = o.fn ? V(...o.fn) : V(0, 1, 0);
      if (o.fd) dir.set(...o.fd);
      frame(H, B.end, dir.clone().negate(), nrm);
      if (flatAmt < .999) {
        H.position.lerpVectors(inlinePos, B.end, flatAmt);
        H.quaternion.slerpQuaternions(S['fa' + s].quaternion, H.quaternion.clone(), flatAmt);
      }
    } else {
      H.position.copy(inlinePos);
      H.quaternion.copy(S['fa' + s].quaternion);
    }

    J['hand' + s] = B.end.clone();
    J['foot' + s] = A.end.clone();
    J['Qf' + s] = F.quaternion.clone();
    J['Qh' + s] = H.quaternion.clone();
    J['knee' + s] = A.mid.clone();
    J['elb' + s] = B.mid.clone();
  }
  J.over = over;
  return J;
}

/* ---------- timeline ---------- */
const num = (a, b, u) => a + (b - a) * u;
const cat = (a, b, c, d, u) => .5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3);
const sl = (a, b, u) => {
  const A = V(...a), B = V(...b), la = A.length(), lb = B.length();
  if (la < 1e-4 || lb < 1e-4) return a.map((x, i) => num(x, b[i], u));
  const w = A.angleTo(B);
  // Only fall back to linear very close to 180 deg where sin(w) -> 0
  if (w < 1e-3 || w > 3.04) return a.map((x, i) => num(x, b[i] ?? x, u));
  const s = Math.sin(w);
  const v = A.multiplyScalar(Math.sin((1 - u) * w) / s / la)
    .add(B.multiplyScalar(Math.sin(u * w) / s / lb))
    .multiplyScalar(num(la, lb, u));
  return [v.x, v.y, v.z, ...a.slice(3).map((x, i) => num(x, b[i + 3] ?? 0, u))];
};

export function prep(a) {
  if (a.K) return a;
  const b = { ...BASE, ...a.b };
  a.K = a.k.map(([d, o]) => ({ d, q: { ...b, ...o } }));
  const keys = new Set(a.K.flatMap(k => Object.keys(k.q)));
  for (const k of a.K) {
    for (const n of keys) {
      if (k.q[n] === undefined) {
        const l = n.toLowerCase(), v = k.q[l];
        k.q[n] = n === 'E' || n === 'F' || n === 'H'
          ? [v[0], v[1], -v[2], ...v.slice(3).map((x, i) => (i === 1 ? -x : x))]
          : n === 'KR' ? -v : v;
      }
    }
  }
  a.dur = a.K.reduce((s, k) => s + k.d, 0);
  return a;
}

export function sample(a, t) {
  prep(a);
  t = ((t % a.dur) + a.dur) % a.dur;
  let i = 0, s = 0;
  const n = a.K.length;
  while (t > s + a.K[i].d && i < n - 1) s += a.K[i++].d;
  const B = a.K[i], A = a.K[(i + n - 1) % n];
  let u = B.d ? (t - s) / B.d : 1;
  const q = {};
  if (!a.lin) u = u * u * (3 - 2 * u);
  const Z = a.K[(i + n - 2) % n], C = a.K[(i + 1) % n];
  for (const k in B.q) {
    const x = A.q[k], y = B.q[k];
    if (typeof y === 'number') {
      q[k] = a.lin && k !== 'ph' ? cat(Z.q[k], x, y, C.q[k], u) : num(x, y, u);
      continue;
    }
    const l = k.toLowerCase();
    const polar = (l === 'h' && (k === 'H' && a.HM || a.hm) !== 'w') || (l === 'f' && a.fm === 'c');
    q[k] = a.lin
      ? y.map((v, j) => cat(Z.q[k][j] ?? 0, x[j] ?? 0, v ?? 0, C.q[k][j] ?? 0, u))
      : polar ? sl(x, y, u) : y.map((v, j) => num(x[j] ?? 0, v ?? 0, u));
  }
  q.u = t / a.dur;
  return q;
}

// The dance count for time t, or '' for moves that have none. The last count stays up until the next one lands.
export function countAt(a, t) {
  if (!a.k.some(k => k[2])) return '';
  const dur = a.k.reduce((s, k) => s + k[0], 0);
  t = ((t % dur) + dur) % dur;
  let s = 0, now = a.k.findLast(k => k[2])[2];
  for (const [d, , n] of a.k) {
    s += d;
    if (s > t + 1e-6) break;
    if (n) now = n;
  }
  return now;
}

/* ---------- props ---------- */
const tube = (pts, r = .008) => new T.TubeGeometry(new T.CatmullRomCurve3(pts), Math.max(8, pts.length * 2), r, 6);
function barbell(len = 1.9, pr = .225) {
  const g = new T.Group(), a = (geo, m, z) => { geo.rotateX(Math.PI / 2); const p = new Part(geo, m); p.position.z = z; g.add(p); };
  a(cyl(.014, len), 'steel', 0);
  for (const s of [1, -1]) {
    a(cyl(pr, .045, 28), 'on', s * (len / 2 - .2));
    a(cyl(pr * .75, .035, 28), 'dark', s * (len / 2 - .155));
    a(cyl(.03, .1), 'steel', s * (len / 2 - .08));
  }
  return g;
}
function dumbbell() {
  const g = new T.Group(), a = (geo, m, z) => { geo.rotateX(Math.PI / 2); const p = new Part(geo, m); p.position.z = z; g.add(p); };
  a(cyl(.014, .2), 'steel', 0);
  for (const s of [1, -1]) a(cyl(.055, .07, 12), 'dark', s * .1);
  return g;
}
const PR = {
  bb: () => { const g = barbell(); return [g, J => g.position.addVectors(J.handR, J.handL).multiplyScalar(.5)]; },
  bbat: (w, x, y, len) => { const g = barbell(len); return [g, J => g.position.copy(w === 'hip' ? J.hip : J.chest).add(V(x, y, 0).applyQuaternion(w === 'hip' ? J.Q : J.Q2))]; },
  db: (who = 'RL', rx = 0, ry = 0) => { const g = new T.Group(), l = [...who].map(s => { const d = dumbbell(); g.add(d); return [s, d]; }); return [g, J => l.forEach(([s, d]) => { d.position.copy(J['hand' + s]); d.rotation.set(rx * D, ry * D, 0); })]; },
  box: (x, y, z, w, h, d, m = 'wood', rz = 0) => { const p = new Part(rbox(w, h, d), m); p.position.set(x, y, z); p.rotation.z = rz * D; return [p]; },
  rod: (x, y, z, len, ax = 'z', m = 'steel', r = .017) => { const c = cyl(r, len, 14); if (ax === 'z') c.rotateX(Math.PI / 2); if (ax === 'x') c.rotateZ(Math.PI / 2); const p = new Part(c, m); p.position.set(x, y, z); return [p]; },
  rig: (y = 2.25, x = 0, w = .75) => { const g = new T.Group(), a = (gm, q) => { const p = new Part(gm, 'steel'); p.position.set(...q); g.add(p); }; const c = cyl(.017, w * 2 + .1, 14); c.rotateX(Math.PI / 2); a(c, [x, y, 0]); for (const s of [1, -1]) a(cyl(.025, y, 12), [x, y / 2, s * (w + .05)]); return [g]; },
  mat: (x = 0, w = 1.9, d = .75) => { const p = new Part(rbox(w, .015, d), 'mat'); p.position.set(x, .004, 0); return [p]; },
  follow: (w, x, y, sx, sy, sz, m = 'pad') => { const p = new Part(rbox(sx, sy, sz), m); return [p, J => { if (w === 'feet') { p.position.addVectors(J.footR, J.footL).multiplyScalar(.5).add(V(x, y, 0).applyQuaternion(J.QfR)); p.quaternion.copy(J.QfR); } else { const c = w === 'hip'; p.position.copy(c ? J.hip : J.chest).add(V(x, y, 0).applyQuaternion(c ? J.Q : J.Q2)); p.quaternion.copy(c ? J.Q : J.Q2); } }]; },
  cable: (x, y, z, who = 'RL', m = 'dark', mirror = true) => { const g = new T.Group(), l = [...who].map(s => { const p = new Part(tube([V(), V(0, .1, 0)]), m); g.add(p); return [s, p]; }); return [g, J => l.forEach(([s, p]) => { const a = V(x, y, mirror && s === 'L' ? -z : z), t = tube([a, a.clone().lerp(J['hand' + s], .5), J['hand' + s]], .007); p.m.geometry.dispose(); p.m.geometry = t; p.o.geometry = t; })]; },
  pdbar: (w = .5) => { const c = cyl(.016, w * 2, 12); c.rotateX(Math.PI / 2); const p = new Part(c, 'steel'); return [p, J => p.position.addVectors(J.handR, J.handL).multiplyScalar(.5)]; },
  rope: (turns = 1, ph = 0, o = {}) => { const p = new Part(tube([V(), V(0, .1, 0)]), 'rope'); return [p, (J, q) => { const a = -(q.u * turns + ph) * Math.PI * 2 - Math.PI / 2, R = o.R || Math.max(.5, (J.handR.y + J.handL.y) / 2 - .02), n = 22, pts = []; for (let i = 0; i <= n; i++) { const s = i / n, b = Math.pow(Math.sin(Math.PI * s), .55), c = J.handR.clone().lerp(J.handL, s), wide = Math.sin(Math.PI * 2 * s) * .12; pts.push(c.add(V(Math.cos(a) * b * R, Math.sin(a) * b * R, wide * (o.x ? -1 : 1)))); } const t = tube(pts, .0075); p.m.geometry.dispose(); p.m.geometry = t; p.o.geometry = t; }]; },
  pdband: () => { const p = new Part(tube([V(), V(0, .1, 0)]), 'rope'); return [p, J => { const t = tube([J.handR, J.handR.clone().lerp(J.handL, .5), J.handL], .012); p.m.geometry.dispose(); p.m.geometry = t; p.o.geometry = t; }]; },
  flow: () => { const p = new Part(tube([V(), V(0, .1, 0)]), 'rope'); return [p, (J, q) => { const A = J.handR, B = J.handL, a = q.u * Math.PI * 4, s = Math.sin(q.u * Math.PI * 2) > 0 ? 1 : -1, pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20, b = Math.sin(Math.PI * k); pts.push(A.clone().lerp(B, k).add(V(Math.sin(a) * b * .55, -Math.cos(a) * b * .6, s * b * .5))); } const t = tube(pts, .012); p.m.geometry.dispose(); p.m.geometry = t; p.o.geometry = t; }]; },
};

/* ---------- stage: one renderer, many small canvases ---------- */
export class Stage {
  constructor() {
    const r = this.r = new T.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true });
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;
    r.setClearColor(PAPER);
    r.autoClear = false;

    const s = this.s = new T.Scene();
    this.cam = new T.PerspectiveCamera(26, 1, .1, 30);
    s.add(this.body = new Body());

    s.add(this.amb = new T.HemisphereLight('#ffffff', '#c9b898', 1.65));
    const d = this.sun = new T.DirectionalLight('#fffaf2', 2.55);
    d.position.set(1.8, 4.2, 2.5);
    d.castShadow = true;
    d.shadow.mapSize.set(1024, 1024);
    d.shadow.radius = 3.5;
    Object.assign(d.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -1.6, near: .5, far: 9 });
    d.shadow.bias = -.0006;
    d.shadow.normalBias = .02;
    s.add(d);

    // Subtle rim light to sculpt shoulder/chest/quad separation in 3D view
    const rim = new T.DirectionalLight('#dde8ff', .65);
    rim.position.set(-2.4, 2.4, -2.2);
    s.add(rim);

    this.floor = new T.Mesh(new T.PlaneGeometry(40, 40), new T.ShadowMaterial({ opacity: .26 }));
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    s.add(this.floor);
    this.cache = new Map();
  }

  load(id, a) {
    let c = this.cache.get(id);
    if (!c) {
      prep(a);
      c = { g: new T.Group(), up: [], over: 0 };
      for (const [n, ...x] of a.P || []) {
        const [o, u] = PR[n](...x);
        c.g.add(o);
        if (u) c.up.push(u);
      }
      const big = new T.Box3(), pt = V();
      for (let i = 0; i < 12; i++) {
        const q = sample(a, a.dur * i / 12), J = solve(this.body, q, a);
        c.over = Math.max(c.over, J.over);
        for (const p of [J.hip, J.chest, J.handR, J.handL, J.footR, J.footL, J.kneeR, J.kneeL, J.elbR, J.elbL, this.body.seg.head.position]) {
          big.expandByPoint(p);
        }
        // Account for head crown height and shoe/shoulder width without scanning 10k+ mesh vertices per frame
        pt.copy(this.body.seg.head.position).add(V(0, .28, 0).applyQuaternion(J.Q2));
        big.expandByPoint(pt);
      }
      big.expandByVector(V(.22, .12, .22));
      if (a.fit) big.union(new T.Box3(V(...a.fit[0]), V(...a.fit[1])));
      c.box = big;
      c.ctr = big.getCenter(V());
      c.rad = big.getSize(V()).length() / 2;
      this.cache.set(id, c);
    }
    return c;
  }

  draw(id, a, t, cv, { az, el, wipe = 0, w, h, dpr = 2 } = {}) {
    const c = this.load(id, a), W = Math.round(w * dpr), H = Math.round(h * dpr), r = this.r;
    if (r.domElement.width < W || r.domElement.height < H) {
      r.setSize(Math.max(W, r.domElement.width), Math.max(H, r.domElement.height), false);
    }
    if (this.g !== c.g) {
      if (this.g) this.s.remove(this.g);
      this.s.add(this.g = c.g);
      this.body.target(a.m);
    }
    const q = sample(a, t), J = solve(this.body, q, a);
    c.up.forEach(u => u(J, q));
    const y = (az ?? a.c?.[0] ?? 32) * D, e = (el ?? a.c?.[1] ?? 9) * D, asp = W / H, cam = this.cam, fv = cam.fov * D;
    cam.aspect = asp;

    const dir = V(Math.sin(y) * Math.cos(e), Math.sin(e), Math.cos(y) * Math.cos(e));
    const rt = V(Math.cos(y), 0, -Math.sin(y)), up = V().crossVectors(dir, rt);
    let mw = 0, mh = 0;
    const b = c.box;
    for (let i = 0; i < 8; i++) {
      const p = V(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(c.ctr);
      mw = Math.max(mw, Math.abs(p.dot(rt)));
      mh = Math.max(mh, Math.abs(p.dot(up)));
    }
    const dist = Math.max(mh * 1.1 / Math.tan(fv / 2), mw * 1.08 / (Math.tan(fv / 2) * asp)) + c.rad * .45;
    cam.position.copy(c.ctr).addScaledVector(dir, dist);
    cam.lookAt(c.ctr);
    cam.updateProjectionMatrix();

    uni.uT.value = Math.floor(performance.now() / 130) % 60;
    uni.uPR.value = dpr;
    r.setViewport(0, 0, W, H);
    r.setScissorTest(true);
    r.setScissor(0, 0, W, H);
    r.clear();
    const cut = Math.round(W * wipe), P = k => this.s.traverse(o => o.look?.(k));
    if (cut < W) { r.setScissor(cut, 0, W - cut, H); P(true); this.floor.material.opacity = .16; r.render(this.s, cam); }
    if (cut > 0) { r.setScissor(0, 0, cut, H); P(false); this.floor.material.opacity = .28; r.render(this.s, cam); }
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    cv.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H);
    return c;
  }
}
