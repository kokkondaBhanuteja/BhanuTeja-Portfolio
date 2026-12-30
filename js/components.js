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

/* Quiet dots on the white page. Only the dots around the mouse react: they
   move aside and light up in colour, then settle back. Nothing moves by itself. */
function initBackground() {
  const canvas = document.createElement('canvas');
  canvas.className = 'backdrop';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const GAP = 24;
  const REACH = 170;
  const COLOURS = ['#4285f4', '#7c4dff', '#ea4335', '#fb8c00', '#34a853'];
  const mouse = { x: 0, y: 0, glow: 0, inside: false };
  const eased = { x: 0, y: 0 };
  let dots = [];
  let frame = 0;

  // Lay out the dots over the whole page, leaving space around the menu and text
  const layout = () => {
    const width = document.documentElement.clientWidth;
    const height = document.body.scrollHeight;
    const boxes = [];
    document.querySelectorAll('main :is(h1, h2, h3, p, li, a, span, div)').forEach((el) => {
      if (![...el.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) return;
      const range = document.createRange();
      range.selectNodeContents(el);
      for (const r of range.getClientRects()) {
        boxes.push([r.left - 10, r.top + scrollY - 6, r.right + 10, r.bottom + scrollY + 6]);
      }
    });
    dots = [];
    for (let y = 84; y < height; y += GAP) {
      const row = boxes.filter(([, top, , bottom]) => y > top && y < bottom);
      for (let x = GAP / 2; x < width; x += GAP) {
        if (row.some(([left, , right]) => x > left && x < right)) continue;
        dots.push([x, y, COLOURS[Math.floor(Math.random() * COLOURS.length)]]);
      }
    }
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * scale;
    canvas.height = canvas.clientHeight * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  };

  const draw = () => {
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, canvas.clientWidth, h);
    for (const [x, pageY, colour] of dots) {
      const y = pageY - scrollY;
      if (y < -GAP || y > h + GAP) continue;
      const dx = x - eased.x;
      const dy = y - eased.y;
      const distance = Math.hypot(dx, dy) || 1;
      const pull = Math.max(0, 1 - distance / REACH);
      const near = pull * pull * (3 - 2 * pull) * mouse.glow;
      const push = reduced.matches ? 0 : near * 16;
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#dfe2e7';
      if (near > 0.02) {
        ctx.globalAlpha = Math.min(1, 0.25 + near * 1.3);
        ctx.fillStyle = colour;
      }
      ctx.beginPath();
      ctx.arc(x + (dx / distance) * push, y + (dy / distance) * push, 1.1 + near * 1.9, 0, 6.3);
      ctx.fill();
    }
  };

  // Runs only while the dots are still catching up with the mouse
  const tick = () => {
    const target = mouse.inside ? 1 : 0;
    eased.x += (mouse.x - eased.x) * 0.16;
    eased.y += (mouse.y - eased.y) * 0.16;
    mouse.glow += (target - mouse.glow) * 0.1;
    const settled = Math.abs(target - mouse.glow) < 0.004 && Math.hypot(mouse.x - eased.x, mouse.y - eased.y) < 0.3;
    if (settled) mouse.glow = target;
    draw();
    frame = settled ? 0 : requestAnimationFrame(tick);
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!mouse.inside && mouse.glow < 0.05) { eased.x = e.clientX; eased.y = e.clientY; }
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.inside = true;
    wake();
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { mouse.inside = false; wake(); });
  addEventListener('scroll', draw, { passive: true });
  new ResizeObserver(layout).observe(document.body);
  addEventListener('resize', layout);
  document.fonts?.ready.then(layout);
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
