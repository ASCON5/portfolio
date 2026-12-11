// 3D-сцена: живой фон и стеклянный кубик, который перелетает между слайдами.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeModels } from './models.js';

// Где стоит кубик на каждом слайде: x и y в долях экрана от центра, s — размер, open — насколько раскрыт.
// stage — на этом слайде кубик прячется, а вместо него показываются модельки проектов.
const POSES_WIDE = [
  { x: 0.25, y: -0.02, s: 1.0, open: 0 },    // Главная
  { x: -0.28, y: 0.0, s: 0.85, open: 0 },    // Обо мне
  { x: 0.2, y: 0.1, s: 0, open: 0.6, stage: true }, // Проекты
  { x: 0.0, y: -0.06, s: 0.95, open: 0.3 },  // Достижения
  { x: 0.26, y: 0.0, s: 0.85, open: 0 },     // Навыки
  { x: 0.0, y: 0.17, s: 0.72, open: 0 },     // Контакты
];
const POSES_NARROW = [
  { x: 0.0, y: 0.2, s: 0.95, open: 0 },
  { x: 0.3, y: 0.36, s: 0.45, open: 0 },
  { x: 0.0, y: 0.15, s: 0, open: 0.6, stage: true },
  { x: 0.0, y: 0.27, s: 0.75, open: 0.25 },
  { x: 0.3, y: 0.36, s: 0.45, open: 0 },
  { x: 0.0, y: 0.24, s: 0.85, open: 0 },
];

export function initScene(canvas, { stage: stageEl } = {}) {
  const narrowDevice = matchMedia('(max-width: 760px)').matches;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, narrowDevice ? 1.5 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, 0.1, 100);
  camera.position.set(0, 0, 9);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const key = new THREE.PointLight(0x8b6cff, 40, 0, 2);
  key.position.set(-4, 3, 4);
  const rim = new THREE.PointLight(0x2dd4ee, 40, 0, 2);
  rim.position.set(4, -2, 3);
  scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

  // Фон: мягкие цветные пятна, на каждом слайде они немного сдвигаются.
  // Он непрозрачный, поэтому стекло его преломляет.
  const bgMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uAspect: { value: 1 }, uSlide: { value: 0 } },
    depthWrite: false,
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uTime; uniform float uAspect; uniform float uSlide; varying vec2 vUv;
      vec3 blob(vec2 p, vec2 c, float r, vec3 col) { float d = length(p - c); return col * exp(-(d * d) / (r * r)); }
      void main() {
        vec2 p = vec2(vUv.x * uAspect, vUv.y);
        float t = uTime, s = uSlide;
        vec3 col = vec3(0.022, 0.024, 0.04);
        vec2 c1 = vec2(0.20 + 0.06 * sin(t * 0.13) + 0.10 * sin(s * 1.7), 0.80 + 0.07 * cos(t * 0.11) - 0.08 * sin(s * 1.1));
        vec2 c2 = vec2(0.84 + 0.05 * cos(t * 0.09) - 0.12 * sin(s * 1.3), 0.20 + 0.08 * sin(t * 0.12) + 0.10 * sin(s * 0.9));
        vec2 c3 = vec2(0.64 + 0.08 * sin(t * 0.07 + 1.3) + 0.14 * cos(s * 1.5), 0.60 + 0.08 * cos(t * 0.10) + 0.06 * sin(s * 2.1));
        col += blob(p, vec2(c1.x * uAspect, c1.y), 0.40, vec3(0.30, 0.18, 0.85)) * 0.85;
        col += blob(p, vec2(c2.x * uAspect, c2.y), 0.36, vec3(0.02, 0.42, 0.55)) * 0.85;
        col += blob(p, vec2(c3.x * uAspect, c3.y), 0.22, vec3(0.75, 0.32, 0.12)) * 0.40;
        float vig = smoothstep(1.3, 0.2, length(vUv - 0.5) * 1.6);
        col *= mix(0.65, 1.0, vig);
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        col += (n - 0.5) * 0.015;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bgMat);
  bg.position.z = -6;
  bg.renderOrder = -1;
  scene.add(bg);

  const rig = new THREE.Group();
  scene.add(rig);
  const cube = makeCube(narrowDevice);
  rig.add(cube);

  // Модельки проектов: каждая в своей обёртке, чтобы при смене влетать с поворотом
  const stageRig = new THREE.Group();
  stageRig.scale.setScalar(0.0001);
  scene.add(stageRig);
  const models = makeModels().map(m => {
    const wrap = new THREE.Group();
    wrap.add(m.group);
    wrap.scale.setScalar(0.0001);
    wrap.visible = false;
    stageRig.add(wrap);
    return { ...m, wrap };
  });
  let project = 0;

  // Раскладка под размер экрана
  let poses = POSES_WIDE, baseScale = 1, vw = 1, vh = 1;
  function resize() {
    const w = innerWidth, h = innerHeight, aspect = w / h;
    renderer.setSize(w, h, false);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    const dist = camera.position.z - bg.position.z;
    const bh = 2 * dist * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    bg.scale.set(bh * aspect * 1.1, bh * 1.1, 1);
    bgMat.uniforms.uAspect.value = aspect;
    vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    vw = vh * aspect;
    if (aspect > 1.05) { poses = POSES_WIDE; baseScale = Math.min(1, vw / 9.5); }
    else { poses = POSES_NARROW; baseScale = Math.min(0.85, vw / 4.2); }
  }
  addEventListener('resize', resize);
  resize();

  let slide = 0, slideSmooth = 0;
  const pointer = new THREE.Vector2(), smooth = new THREE.Vector2();

  // Мышка над кубиком? Сравниваем с кругом вокруг его центра на экране.
  const wp = new THREE.Vector3();
  function overCube(x, y) {
    cube.getWorldPosition(wp).project(camera);
    const cx = (wp.x + 1) / 2 * innerWidth, cy = (1 - wp.y) / 2 * innerHeight;
    return Math.hypot(x - cx, y - cy) < cube.userData.radius * rig.scale.x / vh * innerHeight;
  }
  let drag = null, hovering = false;
  const blocked = e => e.target.closest('a, button, .glass, .topbar, .dots');
  addEventListener('pointerdown', e => {
    if (e.button !== 0 || blocked(e) || !overCube(e.clientX, e.clientY)) return;
    drag = { x: e.clientX, y: e.clientY, moved: 0, id: e.pointerId, touch: e.pointerType === 'touch' };
    if (!drag.touch) {
      cube.userData.grab(true);
      document.body.classList.add('grabbing');
      e.preventDefault();
    }
  });
  addEventListener('pointermove', e => {
    pointer.set(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
    if (drag && e.pointerId === drag.id) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
      if (!drag.touch) cube.userData.drag(dx, dy);
      return;
    }
    if (e.pointerType !== 'mouse') return;
    const over = !blocked(e) && overCube(e.clientX, e.clientY);
    if (over !== hovering) { hovering = over; cube.userData.hover(over); }
    document.body.classList.toggle('can-grab', over);
  });
  const endDrag = () => {
    if (!drag) return;
    const click = drag.moved < (drag.touch ? 12 : 6);
    if (drag.touch) { if (click) cube.userData.burst(); }
    else cube.userData.grab(false, click);
    drag = null;
    document.body.classList.remove('grabbing');
  };
  addEventListener('pointerup', endDrag);
  addEventListener('pointercancel', endDrag);

  const clock = new THREE.Clock();
  let t = 0, firstFrame = true;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05) * (reduceMotion ? 0.3 : 1);
    t += dt;
    slideSmooth = THREE.MathUtils.damp(slideSmooth, slide, 2.2, dt);
    bgMat.uniforms.uTime.value = t;
    bgMat.uniforms.uSlide.value = slideSmooth;
    smooth.lerp(pointer, 0.05);

    const pose = poses[slide];
    rig.position.x = THREE.MathUtils.damp(rig.position.x, pose.x * vw, 3.2, dt);
    rig.position.y = THREE.MathUtils.damp(rig.position.y, pose.y * vh, 3.2, dt);
    rig.scale.setScalar(THREE.MathUtils.damp(rig.scale.x, pose.s * baseScale, pose.stage ? 2.2 : 3.2, dt));
    rig.rotation.set(smooth.y * 0.25, smooth.x * 0.4, 0);
    rig.visible = rig.scale.x > 0.004;
    cube.userData.update(t, dt);

    // Модельки встают в пустую область .stage на слайде «Проекты»
    if (pose.stage && stageEl) {
      const r = stageEl.getBoundingClientRect();
      const sx = ((r.left + r.width / 2) / innerWidth - 0.5) * vw;
      const sy = -((r.top + r.height / 2) / innerHeight - 0.5) * vh;
      const ss = Math.min(r.width / innerWidth * vw, r.height / innerHeight * vh) / 3.3;
      stageRig.position.x = THREE.MathUtils.damp(stageRig.position.x, sx, 4, dt);
      stageRig.position.y = THREE.MathUtils.damp(stageRig.position.y, sy, 4, dt);
      stageRig.scale.setScalar(THREE.MathUtils.damp(stageRig.scale.x, ss, 3, dt));
    } else {
      stageRig.scale.setScalar(THREE.MathUtils.damp(stageRig.scale.x, 0.0001, 5, dt));
    }
    stageRig.rotation.set(smooth.y * 0.15, smooth.x * 0.3, 0);
    const stageOn = stageRig.scale.x > 0.004;
    models.forEach((m, k) => {
      const sc = THREE.MathUtils.damp(m.wrap.scale.x, k === project ? 1 : 0.0001, 7, dt);
      m.wrap.scale.setScalar(sc);
      m.wrap.rotation.y = THREE.MathUtils.damp(m.wrap.rotation.y, 0, 4, dt);
      m.wrap.visible = stageOn && sc > 0.004;
      if (m.wrap.visible) m.update(t, dt);
    });

    renderer.render(scene, camera);
    if (firstFrame) { firstFrame = false; canvas.classList.add('ready'); }
  });

  return {
    setSlide(i, dir) {
      slide = i;
      cube.userData.setOpen(poses[i].open);
      cube.userData.kick(dir);
      if (poses[i].stage) cube.userData.burst();
    },
    setProject(i, dir) {
      if (i !== project) models[i].wrap.rotation.y = -1.6 * (dir || 1);
      project = i;
    },
  };
}

// Кубик 3×3: слои поворачиваются по очереди, потом он раскрывается и собирается обратно.
function makeCube(light) {
  const g = new THREE.Group();
  const spin = new THREE.Group();
  g.add(spin);

  const SIZE = 0.6, STEP = 0.68;
  const geo = new RoundedBoxGeometry(SIZE, SIZE, SIZE, light ? 3 : 5, 0.09);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xe6ecff, metalness: 0, roughness: 0.14,
    transmission: 1, thickness: 0.9, ior: 1.45, dispersion: light ? 0 : 0.25,
    attenuationColor: new THREE.Color(0x9db2ff), attenuationDistance: 2.2,
    iridescence: 0.55, iridescenceIOR: 1.3, iridescenceThicknessRange: [100, 450],
    clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25,
  });
  // Светящаяся рамка внутри каждого кубика: непрозрачная, поэтому видна сквозь стекло
  const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(SIZE * 0.82, SIZE * 0.82, SIZE * 0.82));
  const frameMat = new THREE.LineBasicMaterial({ color: 0x3a6f8f, toneMapped: false });
  const frameDim = new THREE.Color(0x2c5570), frameLit = new THREE.Color(0x8fe3ff);

  const cubes = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    if (!x && !y && !z) continue;
    const m = new THREE.Mesh(geo, mat);
    m.add(new THREE.LineSegments(frameGeo, frameMat));
    m.userData = {
      c: new THREE.Vector3(x, y, z),
      q: new THREE.Quaternion(),
      wob: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5),
    };
    spin.add(m);
    cubes.push(m);
  }

  const coreMat = new THREE.MeshStandardMaterial({ color: 0x0a0a12, emissive: 0x7c5cff, emissiveIntensity: 2, roughness: 0.35 });
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 3), coreMat);
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), new THREE.MeshBasicMaterial({ color: 0x5fa8d8, wireframe: true, toneMapped: false }));
  const coreLight = new THREE.PointLight(0x7c5cff, 4, 5, 2);
  spin.add(core, shell, coreLight);

  // Пыль вокруг кубика
  const DUST = light ? 140 : 260, dp = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    const r = 1.9 + Math.random() * 1.5, u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, k = Math.sqrt(1 - u * u);
    dp.set([r * k * Math.cos(a), r * u, r * k * Math.sin(a)], i * 3);
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0xbfd4ff, size: 0.022, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }));
  dust.rotation.x = 0.25;
  g.add(dust);

  const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  const tq = new THREE.Quaternion(), wq = new THREE.Quaternion(), we = new THREE.Euler();
  const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  let turn = null, lastAxis = -1;
  let phase = 'turns', turnsLeft = 3, nextAt = 1.0;
  let spread = 1, spreadVel = 0, extra = 0, hold = 0, hoverBoost = 0, flash = 0;
  let rotX = 0.5, rotY = 0.6, velX = 0, velY = 0.22, dragging = false;

  const inLayer = d => Math.round(d.c.getComponent(turn.a)) === turn.layer;
  function startTurn(t) {
    let a;
    do { a = Math.floor(Math.random() * 3); } while (a === lastAxis);
    lastAxis = a;
    turn = { a, layer: Math.floor(Math.random() * 3) - 1, dir: Math.random() < 0.5 ? 1 : -1, t0: t, dur: 0.8 };
  }
  function finishTurn() {
    tq.setFromAxisAngle(AX[turn.a], turn.dir * Math.PI / 2);
    for (const m of cubes) {
      const d = m.userData;
      if (!inLayer(d)) continue;
      d.c.applyQuaternion(tq);
      d.c.set(Math.round(d.c.x), Math.round(d.c.y), Math.round(d.c.z));
      d.q.premultiply(tq);
    }
    turn = null;
  }
  const burst = () => { spreadVel += 7; flash = 1; };

  g.userData = {
    radius: 1.5,
    burst,
    hover(on) { hoverBoost = on ? 0.1 : 0; },
    grab(down, click) { dragging = down; if (!down && click) burst(); },
    drag(dx, dy) {
      rotY += dx * 0.009; rotX += dy * 0.009;
      velY = THREE.MathUtils.clamp(dx * 0.5, -6, 6);
      velX = THREE.MathUtils.clamp(dy * 0.5, -6, 6);
    },
    setOpen(v) { hold = v; },
    // Толчок при смене слайда: кубик крутится в сторону перехода и чуть раскрывается
    kick(dir) { velY += 2.6 * (dir || 1); spreadVel += 2.2; },
    update(t, dt) {
      if (turn && t - turn.t0 >= turn.dur) finishTurn();
      if (!turn && t >= nextAt) {
        if (phase === 'turns') {
          if (turnsLeft > 0) { startTurn(t); turnsLeft--; nextAt = t + 1.1; }
          else { phase = 'open'; extra = 0.45; nextAt = t + 2.6; }
        } else if (phase === 'open') { phase = 'close'; extra = 0; nextAt = t + 1.4; }
        else { phase = 'turns'; turnsLeft = 3 + Math.floor(Math.random() * 2); nextAt = t + 0.3; }
      }

      // Пружина: раскрывается с лёгким отскоком
      const target = 1 + Math.max(extra, hold) + hoverBoost;
      spreadVel += ((target - spread) * 30 - spreadVel * 9) * dt;
      spread += spreadVel * dt;
      const open = Math.max(0, spread - 1);

      if (turn) tq.setFromAxisAngle(AX[turn.a], turn.dir * Math.PI / 2 * ease(Math.min(1, (t - turn.t0) / turn.dur)));
      for (const m of cubes) {
        const d = m.userData;
        m.position.copy(d.c).multiplyScalar(STEP * spread);
        m.quaternion.copy(d.q);
        if (turn && inLayer(d)) { m.position.applyQuaternion(tq); m.quaternion.premultiply(tq); }
        if (open > 0.001) m.quaternion.multiply(wq.setFromEuler(we.set(d.wob.x * open * 1.6, d.wob.y * open * 1.6, d.wob.z * open * 1.6)));
      }

      if (!dragging) {
        velY = THREE.MathUtils.damp(velY, 0.22, 1.6, dt);
        velX = THREE.MathUtils.damp(velX, 0, 3, dt);
        rotX = THREE.MathUtils.damp(rotX, 0.5, 1.2, dt);
        rotY += velY * dt;
        rotX += velX * dt;
      }
      rotX = THREE.MathUtils.clamp(rotX, -1.3, 1.3);
      spin.rotation.set(rotX, rotY, 0);

      // Ядро переливается от фиолетового к голубому, при раскрытии светит ярче
      flash = Math.max(0, flash - dt * 1.5);
      const glow = Math.min(1, open * 1.8 + flash);
      coreMat.emissive.setHSL(0.66 + 0.08 * Math.sin(t * 0.6), 0.85, 0.55);
      coreMat.emissiveIntensity = 1.8 + glow * 1.2;
      coreLight.color.copy(coreMat.emissive);
      coreLight.intensity = 3 + glow * 7;
      core.scale.setScalar(1 + open * 0.6 + flash * 0.3);
      shell.scale.setScalar(1 + open * 0.9);
      shell.rotation.y -= dt * 0.6;
      shell.rotation.x += dt * 0.35;
      frameMat.color.copy(frameDim).lerp(frameLit, glow);
      dust.rotation.y += dt * 0.03;
    },
  };
  return g;
}
