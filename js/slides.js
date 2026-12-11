// Слайды, языки и проекты: переключение колесом, стрелками, свайпом, точками и меню.
import { LANGS, get } from './i18n.js';
import { PROJECTS } from './projects.js';

const slides = [...document.querySelectorAll('.slide')];
const dotsBox = document.querySelector('.dots');
const counterNum = document.querySelector('.counter .num');
const counterName = document.querySelector('.counter .name');
const navLinks = [...document.querySelectorAll('.topbar [data-go]')];
const pad = n => String(n + 1).padStart(2, '0');
const PROJECTS_SLIDE = slides.findIndex(s => s.id === 'projects');

document.querySelector('.counter .total').textContent = '/ ' + pad(slides.length - 1);

// 3D грузится отдельно: если что-то не так с WebGL или интернетом, слайды всё равно работают
let scene = null;
import('./scene.js')
  .then(m => {
    scene = m.initScene(document.getElementById('scene'), {
      stage: document.querySelector('.stage'),
      spots: slides.map(s => s.querySelector('.cube-spot')),
      stageSlide: PROJECTS_SLIDE,
    });
    scene.setProject(project, 1);
    scene.setSlide(cur, 1);
  })
  .catch(err => console.warn('3D недоступно:', err));

const dots = slides.map((s, i) => {
  s.querySelectorAll('[data-anim]').forEach((el, k) => el.style.setProperty('--i', k));
  const b = document.createElement('button');
  b.className = 'dot';
  b.innerHTML = '<span></span>';
  b.addEventListener('click', () => go(i));
  dotsBox.append(b);
  return b;
});

// ---------- Языки ----------
let lang = localStorage.getItem('lang');
if (!LANGS.includes(lang)) {
  const nav = (navigator.language || 'ru').slice(0, 2);
  lang = nav === 'uz' ? 'uz' : nav === 'en' ? 'en' : 'ru';
}
function applyLang(l) {
  lang = l;
  localStorage.setItem('lang', l);
  document.documentElement.lang = l;
  document.title = get(l, 'title');
  document.querySelector('meta[name="description"]').content = get(l, 'description');
  document.querySelectorAll('[data-i]').forEach(el => { el.innerHTML = get(l, el.dataset.i); });
  document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
  slides.forEach((s, i) => {
    const name = get(l, 'slides.' + s.id);
    dots[i].setAttribute('aria-label', name);
    dots[i].firstChild.textContent = name;
  });
  if (cur >= 0) counterName.textContent = get(l, 'slides.' + slides[cur].id);
  renderProjectList();
  fillProject();
  fitSoon();
}
document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));

// ---------- Проекты ----------
const list = document.querySelector('.proj-list');
const info = document.querySelector('.proj-info');
let project = 0;
function renderProjectList() {
  list.innerHTML = '';
  PROJECTS.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'proj-item' + (i === project ? ' on' : '');
    b.innerHTML = `<span class="n">${pad(i)}</span><span class="t"><b></b><small></small></span>`;
    b.querySelector('b').textContent = p.name[lang];
    b.querySelector('small').textContent = p.short[lang];
    b.addEventListener('click', () => setProject(i));
    list.append(b);
  });
}
function fillProject() {
  const p = PROJECTS[project];
  info.querySelector('.pi-num').textContent = pad(project);
  info.querySelector('.pi-name').textContent = p.name[lang];
  info.querySelector('.pi-role').textContent = p.role[lang];
  info.querySelector('.pi-desc').textContent = p.desc[lang];
  info.querySelector('.pi-tags').innerHTML = p.tags.map(t => `<span>${t}</span>`).join('');
  const links = info.querySelector('.pi-links');
  links.innerHTML = '';
  for (const l of p.links) {
    const a = document.createElement('a');
    a.className = 'pi-link' + (l.kind === 'open' ? ' main' : '');
    a.href = l.href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = get(lang, 'projects.' + l.kind) + ' ↗';
    links.append(a);
  }
}
let swapTimer = 0;
function setProject(i) {
  i = (i + PROJECTS.length) % PROJECTS.length;
  if (i === project) return;
  const dir = i > project ? 1 : -1;
  project = i;
  [...list.children].forEach((b, k) => b.classList.toggle('on', k === i));
  list.children[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  info.style.setProperty('--pdir', dir);
  info.classList.add('swap');
  clearTimeout(swapTimer);
  swapTimer = setTimeout(() => { fillProject(); info.classList.remove('swap'); }, 220);
  scene?.setProject(i, dir);
}

// ---------- Чтобы всё влезало в экран ----------
// Если текст слайда не влезает по высоте, уменьшаем его общий масштаб --k (но не меньше minK).
// Меряем по вёрстке (offsetHeight), а не по картинке, поэтому анимация входа не мешает.
const narrow = matchMedia('(max-width: 760px), (max-aspect-ratio: 9/10)');
function overflowOf(s) {
  let r = s.querySelector('.inner').offsetHeight / s.clientHeight;
  // В «Проектах» колонки фиксированной высоты: смотрим, не вылез ли их контент
  s.querySelectorAll('.proj-side, .proj-main').forEach(box => {
    const kids = [...box.children].filter(el => el.offsetHeight);
    if (!kids.length || !box.clientHeight) return;
    const last = kids[kids.length - 1];
    const used = last.offsetTop + last.offsetHeight - kids[0].offsetTop;
    r = Math.max(r, used / box.clientHeight);
  });
  return r;
}
function fit() {
  const minK = narrow.matches ? 0.86 : 0.72;
  for (const s of slides) {
    let k = 1;
    s.style.setProperty('--k', 1);
    for (let n = 0; n < 6; n++) {
      const r = overflowOf(s);
      if (r <= 1.003 || k <= minK) break;
      k = Math.max(minK, k * Math.pow(1 / r, 1.4));
      s.style.setProperty('--k', k.toFixed(3));
    }
  }
}
let fitFrame = 0;
function fitSoon() {
  cancelAnimationFrame(fitFrame);
  fitFrame = requestAnimationFrame(fit);
}
addEventListener('resize', fitSoon);
document.fonts?.ready.then(fitSoon);

// ---------- Переходы между слайдами ----------
let cur = -1, lastGo = 0;
function go(i) {
  i = Math.max(0, Math.min(slides.length - 1, i));
  if (i === cur) return;
  const dir = i > cur ? 1 : -1;
  document.documentElement.style.setProperty('--dir', dir);

  const prev = slides[cur];
  if (prev) {
    prev.classList.remove('active');
    prev.classList.add('leaving');
    prev.setAttribute('aria-hidden', 'true');
    setTimeout(() => prev.classList.remove('leaving'), 750);
  }
  const next = slides[i];
  next.classList.remove('leaving');
  void next.offsetWidth; // чтобы анимация входа стартовала с нужной стороны
  next.scrollTop = 0;
  next.classList.add('active');
  next.removeAttribute('aria-hidden');

  cur = i;
  lastGo = performance.now();
  dots.forEach((d, k) => d.classList.toggle('on', k === i));
  navLinks.forEach(a => a.classList.toggle('on', +a.dataset.go === i));
  counterNum.textContent = pad(i);
  counterName.textContent = get(lang, 'slides.' + next.id);
  history.replaceState(null, '', i ? '#' + next.id : location.pathname);
  scene?.setSlide(i, dir);
}

document.addEventListener('click', e => {
  const a = e.target.closest('[data-go]');
  if (!a) return;
  e.preventDefault();
  go(+a.dataset.go);
});

// Может ли слайд сам прокрутиться в эту сторону (если контент не влез в экран)
const canScroll = (el, dy) => (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2);

// Колесо и тачпад: один жест — один слайд, инерция тачпада не перелистывает дальше
let lastWheel = 0, acc = 0, needFresh = false;
addEventListener('wheel', e => {
  const now = performance.now();
  const gap = now - lastWheel;
  lastWheel = now;
  if (gap > 180) { needFresh = false; acc = 0; }
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  if (canScroll(slides[cur], e.deltaY)) { needFresh = true; return; }
  e.preventDefault();
  if (needFresh || now - lastGo < 850) return;
  acc += e.deltaY;
  if (Math.abs(acc) > 30) {
    go(cur + Math.sign(acc));
    acc = 0;
    needFresh = true;
  }
}, { passive: false });

addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (cur === PROJECTS_SLIDE && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    setProject(project + (e.key === 'ArrowRight' ? 1 : -1));
    return;
  }
  const s = slides[cur];
  let dir = 0;
  if (['ArrowDown', 'PageDown', ' '].includes(e.key)) dir = 1;
  else if (['ArrowUp', 'PageUp'].includes(e.key)) dir = -1;
  else if (e.key === 'Home') { e.preventDefault(); go(0); return; }
  else if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); return; }
  if (!dir) return;
  e.preventDefault();
  if (canScroll(s, dir)) s.scrollBy({ top: dir * s.clientHeight * 0.7, behavior: 'smooth' });
  else if (performance.now() - lastGo > 500) go(cur + dir);
});

// Свайп на телефоне: вверх/вниз — слайды, влево/вправо на «Проектах» — проекты
let touch = null;
addEventListener('touchstart', e => {
  const s = slides[cur];
  touch = {
    x: e.touches[0].clientX, y: e.touches[0].clientY, top: s.scrollTop, h: s.scrollHeight - s.clientHeight,
    inList: !!e.target.closest('.proj-list'),
  };
}, { passive: true });
addEventListener('touchend', e => {
  if (!touch) return;
  const dx = touch.x - e.changedTouches[0].clientX, dy = touch.y - e.changedTouches[0].clientY;
  const t = touch;
  touch = null;
  if (Math.abs(dx) > Math.abs(dy)) {
    if (cur === PROJECTS_SLIDE && !t.inList && Math.abs(dx) > 50) setProject(project + Math.sign(dx));
    return;
  }
  if (Math.abs(dy) < 55) return;
  const dir = Math.sign(dy);
  const atEdge = dir > 0 ? t.top >= t.h - 2 : t.top <= 2;
  if (atEdge && performance.now() - lastGo > 500) go(cur + dir);
}, { passive: true });

applyLang(lang);
const startId = location.hash.slice(1);
go(Math.max(0, slides.findIndex(s => s.id === startId)));
