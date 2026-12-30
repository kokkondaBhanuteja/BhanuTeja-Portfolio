/* ============================================================
   components.js — inject shared nav + footer, wire nav behaviour
   Runs first; fetches partials then initialises nav interactions.
   (Requires the site to be SERVED over http, not opened as file://)
   ============================================================ */

async function injectPartial(targetId, url) {
  const host = document.getElementById(targetId);
  if (!host) return;
  try {
    const res = await fetch(url);
    host.innerHTML = await res.text();
  } catch (err) {
    console.error(`Failed to load ${url} — serve the site over http (e.g. python3 -m http.server).`, err);
  }
}

function initNav() {
  const nav = document.getElementById('nav');
  const menu = document.getElementById('navMenu');
  const toggle = document.querySelector('.nav__toggle');

  // Highlight the current page
  const page = document.body.dataset.page;
  document.querySelectorAll('.nav__menu a[data-nav]').forEach((a) => {
    if (a.dataset.nav === page) a.classList.add('is-active');
  });

  // Sticky nav background on scroll
  const onScroll = () => nav && nav.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Mobile menu
  if (toggle && menu) {
    toggle.addEventListener('click', () => {
      const open = menu.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    menu.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        menu.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
      })
    );
  }
}

/* Slow dotted wave behind the top of every page. Still when the visitor
   prefers reduced motion or presses "Pause background" in the footer. */
function initBackground() {
  const canvas = document.createElement('canvas');
  canvas.className = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const button = document.getElementById('motionToggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const GAP = 26;
  let paused = false;
  let onScreen = true;
  let frame = 0;
  let last = 0;
  let time = 8;
  let textBoxes = [];
  try { paused = localStorage.getItem('background-paused') === '1'; } catch { /* storage blocked */ }

  // Measure every line of text near the top so no dot is drawn behind it
  const measureText = () => {
    const top = canvas.getBoundingClientRect().top;
    textBoxes = [];
    document.querySelectorAll('main :is(h1, h2, h3, p, li, a, span)').forEach((el) => {
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) {
        if (r.width && r.top - top < canvas.clientHeight) {
          textBoxes.push([r.left - 14, r.top - top - 8, r.right + 14, r.bottom - top + 12]);
        }
      }
    });
  };
  const behindText = (x, y) => textBoxes.some(([l, t, r, b]) => x > l && x < r && y > t && y < b);

  const draw = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0071e3';
    for (let y = GAP / 2; y < h; y += GAP) {
      for (let x = GAP / 2; x < w; x += GAP) {
        if (behindText(x, y)) continue;
        const wave = Math.sin(x * 0.006 + y * 0.004 - time * 0.55) + Math.sin(x * 0.003 - y * 0.008 + time * 0.35);
        const lift = Math.max(0, wave / 2);
        ctx.globalAlpha = 0.13 + lift * 0.42;
        ctx.beginPath();
        ctx.arc(x, y - lift * 5, 1 + lift * 0.9, 0, 6.3);
        ctx.fill();
      }
    }
  };
  const tick = (now) => {
    frame = requestAnimationFrame(tick);
    if (now - last < 33) return; // about 30 frames a second is plenty
    time += Math.min(now - last, 100) / 1000;
    last = now;
    draw();
  };
  const update = () => {
    cancelAnimationFrame(frame);
    if (button) {
      button.hidden = reduced.matches;
      button.textContent = paused ? 'Play background' : 'Pause background';
    }
    if (!paused && !reduced.matches && onScreen) frame = requestAnimationFrame(tick);
  };

  new ResizeObserver(() => {
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    measureText();
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); }).observe(canvas);
  reduced.addEventListener('change', update);
  button?.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('background-paused', paused ? '1' : '0'); } catch { /* storage blocked */ }
    update();
  });
  document.fonts?.ready.then(() => { measureText(); draw(); });
  update();
}

function initFooter() {
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
}

document.addEventListener('DOMContentLoaded', async () => {
  await Promise.all([
    injectPartial('site-nav', 'partials/nav.html'),
    injectPartial('site-footer', 'partials/footer.html'),
  ]);
  initNav();
  initFooter();
  initBackground();
});
