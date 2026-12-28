// Header
const header = document.getElementById('header');
const onScroll = () => {
  if (header) header.classList.toggle('scrolled', window.scrollY > 16);
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Mobile menu
const menuToggle = document.getElementById('menu-toggle');
const navMenu = document.getElementById('nav-menu');
if (menuToggle && navMenu) {
  menuToggle.addEventListener('click', () => {
    const open = navMenu.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });
  navMenu.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => {
      navMenu.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

// Counters
const counters = document.querySelectorAll('.counter[data-target]');
const formatNum = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
const animateCounter = (el) => {
  const target = Number(el.dataset.target || 0);
  const duration = 1800;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = formatNum(Math.round(eased * target));
    if (p < 1) requestAnimationFrame(step);
    else el.textContent = formatNum(target);
  };
  requestAnimationFrame(step);
};
if ('IntersectionObserver' in window) {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { animateCounter(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.35 });
  counters.forEach((c) => obs.observe(c));
} else {
  counters.forEach((c) => (c.textContent = formatNum(Number(c.dataset.target || 0))));
}

// Reveal
const revealTargets = document.querySelectorAll('.p-card, .kpi-card, .panel, .impact-card, .site-row, .g-item, .doc-file, .mode-card, .showcase-card, .tech-mini-card');
revealTargets.forEach((el) => el.classList.add('reveal'));
if ('IntersectionObserver' in window) {
  const ro = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  revealTargets.forEach((el) => ro.observe(el));
} else {
  revealTargets.forEach((el) => el.classList.add('visible'));
}

// Smooth anchors with fixed header offset
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const headerH = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
    window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
    history.pushState(null, '', id);
    if (navMenu) navMenu.classList.remove('open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  });
});

// Back to top
const toTop = document.getElementById('to-top');
const toggleTop = () => { if (toTop) toTop.classList.toggle('visible', window.scrollY > 600); };
window.addEventListener('scroll', toggleTop, { passive: true });
toggleTop();
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
// Lightbox gallery
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lb-img');
const lbCaption = document.getElementById('lb-caption');
const lbClose = document.getElementById('lb-close');
const lbPrev = document.getElementById('lb-prev');
const lbNext = document.getElementById('lb-next');
const triggers = Array.from(document.querySelectorAll('[data-full]'));
let currentIdx = 0;

function renderLb() {
  if (!triggers.length || !lightbox) return;
  const item = triggers[currentIdx];
  const full = item.getAttribute('data-full');
  const cap = item.getAttribute('data-caption') || '';
  if (lbImg) {
    lbImg.src = full;
    lbImg.alt = cap;
  }
  if (lbCaption) lbCaption.textContent = (cap + '  ·  ' + (currentIdx + 1) + ' / ' + triggers.length);
}

function openLb(index) {
  if (!lightbox) return;
  currentIdx = index;
  renderLb();
  lightbox.hidden = false;
  document.body.classList.add('lb-open');
}
function closeLb() {
  if (!lightbox) return;
  lightbox.hidden = true;
  document.body.classList.remove('lb-open');
}
function stepLb(dir) {
  if (!triggers.length) return;
  currentIdx = (currentIdx + dir + triggers.length) % triggers.length;
  renderLb();
}

triggers.forEach((el, i) => {
  el.addEventListener('click', () => openLb(i));
});
if (lbClose) lbClose.addEventListener('click', closeLb);
if (lbPrev) lbPrev.addEventListener('click', () => stepLb(-1));
if (lbNext) lbNext.addEventListener('click', () => stepLb(1));
if (lightbox) {
  lightbox.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeLb));
}
document.addEventListener('keydown', (e) => {
  if (!lightbox || lightbox.hidden) return;
  if (e.key === 'Escape') closeLb();
  else if (e.key === 'ArrowLeft') stepLb(-1);
  else if (e.key === 'ArrowRight') stepLb(1);
});
