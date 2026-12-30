// Plays each drawing once when it comes on screen, and again on hover or "Play again".
if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const countUp = (el) => {
    const end = 64000, began = performance.now();
    const run = (el.run = {}); // a newer run replaces this one
    const tick = (now) => {
      if (el.run !== run) return;
      const part = Math.min(1, Math.max(0, (now - began) / 1900));
      el.textContent = Math.round(end * (1 - (1 - part) ** 3)).toLocaleString('en-US') + (part === 1 ? '+' : '');
      if (part < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const play = (box) => {
    box.querySelectorAll('.art').forEach((art) => {
      art.classList.remove('ready', 'play');
      art.getBoundingClientRect(); // restarts the CSS animations
      art.classList.add('ready', 'play');
    });
    const number = box.querySelector('.huge');
    if (number) countUp(number);
  };
  const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    seen.unobserve(entry.target);
    play(entry.target);
  }), { threshold: 0.4 });
  document.querySelectorAll('.tile, .panel').forEach((box) => {
    box.querySelectorAll('.art').forEach((art) => art.classList.add('ready'));
    seen.observe(box);
    if (box.matches('.tile')) box.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') play(box); });
    const again = box.querySelector('button');
    if (again) { again.hidden = false; again.addEventListener('click', () => play(box)); }
  });
}
