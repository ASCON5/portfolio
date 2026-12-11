// 3D-модельки проектов. Всё нарисовано кодом, каждая примерно 3 единицы в поперечнике.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const M = {
  dark: new THREE.MeshPhysicalMaterial({ color: 0x1a1d25, metalness: 0.6, roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 }),
  key: new THREE.MeshStandardMaterial({ color: 0x272b35, metalness: 0.3, roughness: 0.5 }),
  facade: new THREE.MeshPhysicalMaterial({ color: 0x2a303c, metalness: 0.15, roughness: 0.55, clearcoat: 0.3 }),
  light: new THREE.MeshPhysicalMaterial({ color: 0xdfe3ee, metalness: 0.05, roughness: 0.45, clearcoat: 0.5 }),
  paper: new THREE.MeshPhysicalMaterial({ color: 0xf1f3f9, roughness: 0.5, clearcoat: 0.3, side: THREE.DoubleSide, flatShading: true }),
  glass: new THREE.MeshPhysicalMaterial({
    color: 0xe6ecff, roughness: 0.12, transmission: 1, thickness: 0.6, ior: 1.45,
    iridescence: 0.5, iridescenceIOR: 1.3, clearcoat: 1, envMapIntensity: 1.2,
    attenuationColor: new THREE.Color(0x9db2ff), attenuationDistance: 2.5,
  }),
};
const glow = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

// Плоскость с картинкой, нарисованной на canvas. Шрифты могут догрузиться позже, тогда перерисуем.
const redraws = [];
function canvasPlane(w, h, px, draw) {
  const c = document.createElement('canvas');
  c.width = px;
  c.height = Math.round(px * h / w);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
  const redraw = (...args) => {
    ctx.clearRect(0, 0, c.width, c.height);
    draw(ctx, c.width, c.height, ...args);
    tex.needsUpdate = true;
  };
  redraw();
  redraws.push(redraw);
  return { mesh: m, redraw };
}
const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill(); };

// CyberClub: монитор с экраном блокировки и клавиатура с подсветкой
function cyberclub() {
  const g = new THREE.Group();
  const mon = new THREE.Group();
  mon.position.y = 0.4;
  g.add(mon);
  mon.add(mesh(new RoundedBoxGeometry(2.6, 1.55, 0.1, 4, 0.045), M.dark));
  const screen = canvasPlane(2.46, 1.42, 1024, (ctx, w, h, sec = 3599) => {
    const gr = ctx.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#15103a');
    gr.addColorStop(1, '#0a2c3c');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.3;
    ctx.strokeStyle = '#eef0f5';
    ctx.lineWidth = 14;
    ctx.beginPath(); ctx.arc(cx, cy, 38, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#eef0f5';
    rr(ctx, cx - 58, cy, 116, 86, 14);
    ctx.fillStyle = '#15103a';
    ctx.beginPath(); ctx.arc(cx, cy + 38, 11, 0, Math.PI * 2); ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#eef0f5';
    ctx.font = '700 76px Unbounded, sans-serif';
    ctx.fillText('PC 3', cx, h * 0.66);
    const m = Math.floor(sec / 60), s = sec % 60;
    ctx.font = '500 46px Manrope, sans-serif';
    ctx.fillStyle = '#8fd3ff';
    ctx.fillText(`${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`, cx, h * 0.8);
    ctx.textAlign = 'left';
    ctx.font = '700 26px Unbounded, sans-serif';
    ctx.fillStyle = 'rgba(238,240,245,.5)';
    ctx.fillText('CyberClub', 36, 58);
  });
  screen.mesh.position.z = 0.052;
  mon.add(screen.mesh);
  g.add(mesh(new THREE.BoxGeometry(0.16, 0.56, 0.08), M.dark, 0, -0.64, -0.1));
  g.add(mesh(new RoundedBoxGeometry(0.9, 0.05, 0.45, 3, 0.02), M.dark, 0, -0.94, -0.05));

  g.add(mesh(new RoundedBoxGeometry(1.9, 0.06, 0.6, 3, 0.02), M.dark, 0, -0.94, 0.75));
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(0.105, 0.035, 0.105, 2, 0.015), M.key, 56);
  const mx = new THREE.Matrix4();
  for (let r = 0, k = 0; r < 4; r++) for (let c = 0; c < 14; c++, k++) {
    keys.setMatrixAt(k, mx.makeTranslation(-0.81 + c * 0.125, -0.9, 0.56 + r * 0.125));
  }
  g.add(keys);
  const stripMat = glow(0x8b6cff);
  g.add(mesh(new THREE.BoxGeometry(1.94, 0.014, 0.64), stripMat, 0, -0.975, 0.75));

  let lastSec = -1;
  return {
    group: g,
    update(t) {
      g.rotation.set(0.12, Math.sin(t * 0.4) * 0.5, 0);
      stripMat.color.setHSL((t * 0.08) % 1, 0.8, 0.6);
      const sec = Math.floor(t);
      if (sec !== lastSec) { lastSec = sec; screen.redraw(3599 - (sec % 3600)); }
    },
  };
}

// Code Mind: телефон с карточкой термина и кодом, вокруг летают стеклянные плашки
function codemind() {
  const g = new THREE.Group();
  const phone = new THREE.Group();
  g.add(phone);
  phone.add(mesh(new RoundedBoxGeometry(1.15, 2.3, 0.11, 5, 0.13), M.dark));
  const screen = canvasPlane(1.05, 2.18, 512, (ctx, w, h) => {
    ctx.fillStyle = '#0d1017';
    rr(ctx, 0, 0, w, h, 44);
    ctx.fillStyle = '#eef0f5';
    ctx.font = '700 34px Unbounded, sans-serif';
    ctx.fillText('CodeMind', 36, 96);
    ctx.fillStyle = 'rgba(255,255,255,.07)';
    rr(ctx, 28, 130, w - 56, 420, 26);
    ctx.fillStyle = '#9b7cff';
    rr(ctx, 52, 158, 110, 42, 21);
    ctx.fillStyle = '#0d1017';
    ctx.font = '700 22px Manrope, sans-serif';
    ctx.fillText('OOP', 80, 187);
    ctx.fillStyle = '#eef0f5';
    ctx.font = '700 50px Manrope, sans-serif';
    ctx.fillText('self', 52, 268);
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    for (let i = 0; i < 5; i++) rr(ctx, 52, 306 + i * 40, w - 104 - (i === 4 ? 140 : 0), 16, 8);
    ctx.fillStyle = '#070a10';
    rr(ctx, 28, 580, w - 56, 280, 22);
    ctx.font = '500 25px Consolas, monospace';
    const lines = [
      [['class ', '#ff7ab6'], ['User', '#8fd3ff'], [':', '#c9cdd6']],
      [['  def ', '#ff7ab6'], ['__init__', '#7ee787'], ['(self):', '#c9cdd6']],
      [['    self', '#ffb86b'], ['.name = ', '#c9cdd6'], ['"Asad"', '#a5d6ff']],
      [['  def ', '#ff7ab6'], ['hi', '#7ee787'], ['(self):', '#c9cdd6']],
      [['    print', '#8fd3ff'], ['(self.name)', '#c9cdd6']],
    ];
    lines.forEach((runs, i) => {
      let x = 52;
      for (const [txt, col] of runs) { ctx.fillStyle = col; ctx.fillText(txt, x, 634 + i * 46); x += ctx.measureText(txt).width; }
    });
    ctx.fillStyle = '#eef0f5';
    rr(ctx, 28, h - 140, (w - 70) / 2, 76, 22);
    ctx.fillStyle = 'rgba(255,255,255,.1)';
    rr(ctx, 42 + (w - 70) / 2, h - 140, (w - 70) / 2, 76, 22);
  });
  screen.mesh.position.z = 0.058;
  phone.add(screen.mesh);

  const chips = ['def', 'class', 'print()'].map((word, i) => {
    const c = new THREE.Group();
    c.add(mesh(new RoundedBoxGeometry(0.66, 0.32, 0.08, 3, 0.06), M.glass));
    const label = canvasPlane(0.62, 0.3, 256, (ctx, w, h) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 46px Consolas, monospace';
      ctx.fillStyle = ['#ff7ab6', '#8fd3ff', '#7ee787'][i];
      ctx.fillText(word, w / 2, h / 2 + 2);
    });
    label.mesh.position.z = 0.045;
    c.add(label.mesh);
    g.add(c);
    return c;
  });

  return {
    group: g,
    update(t) {
      phone.rotation.set(0, Math.sin(t * 0.45) * 0.35, 0.06);
      chips.forEach((c, i) => {
        const a = t * 0.5 + i * 2.094;
        c.position.set(Math.cos(a) * 1.2, -0.6 + i * 0.6 + Math.sin(t + i) * 0.08, Math.sin(a) * 0.6);
      });
    },
  };
}

// Давомат для ТТЖ: общежитие, окна загораются по одному, зелёная вспышка — студент отметился
function davomat() {
  const g = new THREE.Group();
  const b = new THREE.Group();
  b.position.y = -0.3;
  g.add(b);
  b.add(mesh(new RoundedBoxGeometry(2.0, 2.0, 0.95, 3, 0.03), M.facade));
  b.add(mesh(new THREE.BoxGeometry(2.1, 0.07, 1.05), M.dark, 0, 1.03, 0));
  b.add(mesh(new RoundedBoxGeometry(2.8, 0.06, 1.7, 3, 0.03), M.dark, 0, -1.04, 0.2));
  b.add(mesh(new THREE.PlaneGeometry(0.36, 0.4), glow(0x3a4a60), 0, -0.79, 0.476));
  b.add(mesh(new THREE.BoxGeometry(0.6, 0.03, 0.3), M.glass, 0, -0.56, 0.6));

  const COLS = 5, ROWS = 5, N = COLS * ROWS;
  const win = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.24), new THREE.MeshBasicMaterial({ toneMapped: false }), N);
  const mx = new THREE.Matrix4();
  const lit = [], flash = [];
  for (let r = 0, k = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++, k++) {
    win.setMatrixAt(k, mx.makeTranslation(-0.72 + c * 0.36, -0.5 + r * 0.33, 0.476));
    lit.push(Math.random() < 0.45);
    flash.push(0);
  }
  b.add(win);
  const cDark = new THREE.Color(0x1c2430), cLit = new THREE.Color(0xffcf7a), cGreen = new THREE.Color(0x4ade80), tmp = new THREE.Color();

  const badge = new THREE.Group();
  const disc = mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 40), M.glass);
  disc.rotation.x = Math.PI / 2;
  badge.add(disc);
  const green = glow(0x4ade80);
  const arm = (x1, y1, x2, y2) => {
    const len = Math.hypot(x2 - x1, y2 - y1) + 0.06;
    const m = mesh(new THREE.BoxGeometry(len, 0.07, 0.04), green, (x1 + x2) / 2, (y1 + y2) / 2, 0.06);
    m.rotation.z = Math.atan2(y2 - y1, x2 - x1);
    return m;
  };
  badge.add(arm(-0.16, 0.0, -0.05, -0.11), arm(-0.05, -0.11, 0.17, 0.12));
  g.add(badge);

  let nextTick = 0, pulse = 0;
  return {
    group: g,
    update(t, dt) {
      g.rotation.set(0.05, Math.sin(t * 0.35) * 0.45 + 0.3, 0);
      if (t >= nextTick) {
        nextTick = t + 0.35;
        const k = Math.floor(Math.random() * N);
        if (!lit[k]) { lit[k] = true; flash[k] = 1; pulse = 1; }
        else if (Math.random() < 0.35) lit[k] = false;
      }
      pulse = Math.max(0, pulse - dt * 2.5);
      for (let k = 0; k < N; k++) {
        flash[k] = Math.max(0, flash[k] - dt * 0.9);
        tmp.copy(lit[k] ? cLit : cDark).lerp(cGreen, flash[k]);
        win.setColorAt(k, tmp);
      }
      win.instanceColor.needsUpdate = true;
      badge.position.set(0, 1.2 + Math.sin(t * 1.5) * 0.06, 0.2);
      badge.rotation.y = -g.rotation.y;
      badge.scale.setScalar(1 + pulse * 0.15);
    },
  };
}

// News Feed: бумажный самолётик, к нему летят карточки новостей
function newsfeed() {
  const g = new THREE.Group();
  const N = [0, 0, 1.0], L = [-0.95, 0.06, -0.55], R = [0.95, 0.06, -0.55], T = [0, 0.1, -0.45], K = [0, -0.32, -0.42];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...N, ...L, ...T, ...N, ...T, ...R, ...N, ...T, ...K], 3));
  geo.computeVertexNormals();
  const plane = new THREE.Group();
  plane.add(new THREE.Mesh(geo, M.paper));
  plane.scale.setScalar(0.85);
  g.add(plane);

  const tags = [['IT', '#8fd3ff'], ['AI', '#9b7cff'], ['TECH', '#7ee787'], ['SCIENCE', '#ffb86b'], ['GAMES', '#ff7ab6']];
  const cards = tags.map(([tag, col]) => {
    const c = new THREE.Group();
    c.add(mesh(new RoundedBoxGeometry(0.95, 0.58, 0.04, 3, 0.05), M.glass));
    const face = canvasPlane(0.9, 0.54, 360, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(10,12,20,.55)';
      rr(ctx, 0, 0, w, h, 22);
      ctx.font = '700 22px Manrope, sans-serif';
      const tw = ctx.measureText(tag).width;
      ctx.fillStyle = col;
      rr(ctx, 20, 18, tw + 28, 36, 18);
      ctx.fillStyle = '#0a0c14';
      ctx.fillText(tag, 34, 43);
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      rr(ctx, 20, 74, w - 120, 18, 9);
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      rr(ctx, 20, 106, w - 40, 12, 6);
      rr(ctx, 20, 130, w - 80, 12, 6);
      rr(ctx, 20, 154, w - 140, 12, 6);
      ctx.fillStyle = col + '55';
      rr(ctx, w - 88, 18, 68, 46, 10);
    });
    face.mesh.position.z = 0.025;
    c.add(face.mesh);
    g.add(c);
    return c;
  });

  const S = new THREE.Vector3(-1.5, -1.35, 0.3), C = new THREE.Vector3(-1.7, 0.5, 0.5), E = new THREE.Vector3();
  const p = new THREE.Vector3();
  return {
    group: g,
    update(t) {
      g.rotation.y = Math.sin(t * 0.3) * 0.25;
      plane.position.set(0.45 + Math.cos(t * 0.6) * 0.3, 0.75 + Math.sin(t * 1.2) * 0.12, Math.sin(t * 0.6) * 0.2);
      plane.rotation.set(-0.15, Math.PI / 2 - 0.55, Math.sin(t * 0.6) * 0.25);
      E.copy(plane.position);
      cards.forEach((c, i) => {
        const u = (t * 0.12 + i / cards.length) % 1;
        const a = 1 - u;
        p.set(0, 0, 0).addScaledVector(S, a * a).addScaledVector(C, 2 * a * u).addScaledVector(E, u * u);
        c.position.copy(p);
        const grow = THREE.MathUtils.smoothstep(u, 0, 0.15) * (1 - THREE.MathUtils.smoothstep(u, 0.7, 1));
        c.scale.setScalar(Math.max(0.001, grow));
        c.rotation.set(0, 0.35 - g.rotation.y, (u - 0.5) * 0.4);
      });
    },
  };
}

// UyHisob: домик, вокруг летают значки света, газа и интернета
function uyhisob() {
  const g = new THREE.Group();
  const h = new THREE.Group();
  h.position.y = -0.45;
  g.add(h);
  h.add(mesh(new RoundedBoxGeometry(1.5, 1.1, 1.2, 3, 0.03), M.light));
  const tri = new THREE.Shape();
  tri.moveTo(-0.82, 0); tri.lineTo(0.82, 0); tri.lineTo(0, 0.62); tri.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: 1.7, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  roofGeo.translate(0, 0, -0.85);
  roofGeo.rotateY(Math.PI / 2);
  h.add(mesh(roofGeo, M.dark, 0, 0.55, 0));
  h.add(mesh(new THREE.BoxGeometry(0.18, 0.4, 0.18), M.dark, 0.45, 0.95, -0.2));
  h.add(mesh(new THREE.PlaneGeometry(0.32, 0.55), M.dark, -0.35, -0.27, 0.602));
  h.add(mesh(new THREE.PlaneGeometry(0.38, 0.32), glow(0xffcf7a), 0.3, 0.02, 0.602));
  h.add(mesh(new RoundedBoxGeometry(2.4, 0.06, 1.9, 3, 0.03), M.dark, 0, -0.58, 0));

  const bolt = new THREE.Shape();
  [[0.06, 0.22], [-0.11, -0.02], [0, -0.02], [-0.06, -0.22], [0.12, 0.04], [0.02, 0.04]].forEach(([x, y], i) => (i ? bolt.lineTo(x, y) : bolt.moveTo(x, y)));
  bolt.closePath();
  const flame = new THREE.Shape();
  flame.moveTo(0, -0.19);
  flame.bezierCurveTo(0.17, -0.19, 0.18, 0.03, 0.0, 0.22);
  flame.bezierCurveTo(-0.02, 0.08, -0.16, 0.06, -0.13, -0.06);
  flame.bezierCurveTo(-0.11, -0.15, -0.05, -0.19, 0, -0.19);
  const ext = s => new THREE.ExtrudeGeometry(s, { depth: 0.04, bevelEnabled: false });
  const wifi = new THREE.Group();
  [0.09, 0.16, 0.23].forEach(r => {
    const arc = mesh(new THREE.TorusGeometry(r, 0.024, 8, 24, Math.PI / 2), glow(0x5eead4), 0, -0.1, 0);
    arc.rotation.z = Math.PI / 4;
    wifi.add(arc);
  });
  wifi.add(mesh(new THREE.SphereGeometry(0.034, 12, 12), glow(0x5eead4), 0, -0.1, 0));

  const icons = [mesh(ext(bolt), glow(0xffd34d)), mesh(ext(flame), glow(0x5ab8ff)), wifi].map(icon => {
    const tok = new THREE.Group();
    const d = mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.07, 40), M.glass);
    d.rotation.x = Math.PI / 2;
    icon.position.z = 0.05;
    tok.add(d, icon);
    g.add(tok);
    return tok;
  });

  return {
    group: g,
    update(t) {
      g.rotation.set(0.08, Math.sin(t * 0.35) * 0.4 + 0.5, 0);
      icons.forEach((tok, i) => {
        const a = t * 0.45 + i * 2.094;
        tok.position.set(Math.cos(a) * 1.4, 0.65 + Math.sin(t * 1.3 + i) * 0.1, Math.sin(a) * 0.9);
        tok.rotation.y = -g.rotation.y;
      });
    },
  };
}

export function makeModels() {
  const list = [cyberclub(), codemind(), davomat(), newsfeed(), uyhisob()];
  document.fonts?.ready.then(() => redraws.forEach(r => r()));
  return list;
}
