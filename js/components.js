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
});
