// "Email me" opens the mail app and also copies the address, for people without one.
const email = document.querySelector('.button[href^="mailto:"]');
if (email && navigator.clipboard) {
  const label = email.querySelector('span');
  email.addEventListener('click', () => navigator.clipboard.writeText(email.href.slice(7)).then(() => {
    label.textContent = 'Copied';
    setTimeout(() => { label.textContent = 'Email me'; }, 2000);
  }, () => {}));
}

// Soft sounds on buttons and cards. Browsers allow them only after the first click or key press.
let audio, muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch {}
const beep = (from, to, volume, length) => {
  if (muted || !audio || audio.state !== 'running') return;
  const now = audio.currentTime, tone = audio.createOscillator(), gain = audio.createGain();
  tone.frequency.setValueAtTime(from, now);
  tone.frequency.exponentialRampToValueAtTime(to, now + length);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(.0001, now + length);
  tone.connect(gain).connect(audio.destination);
  tone.start(now);
  tone.stop(now + length);
};
const click = () => beep(520, 260, .07, .09);
const target = '.button, .tile, .next, .panel button, .sound';
if (window.AudioContext) {
  const wake = () => { audio ??= new AudioContext(); return audio.resume(); };
  addEventListener('pointerdown', (event) => { const hit = event.target.closest(target); wake().then(() => hit && click(), () => {}); });
  addEventListener('keydown', () => wake().catch(() => {}));
  document.querySelectorAll(target).forEach((el) => el.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') beep(880, 990, .018, .05);
  }));
  const toggle = document.createElement('button');
  toggle.className = 'sound';
  toggle.type = 'button';
  toggle.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10v4h3l5 4V6l-5 4z"/><path class="on" d="M15.500 9.500a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10"/><path class="off" d="m16 10 5 5m0-5-5 5"/></svg>';
  const show = () => { toggle.ariaPressed = String(!muted); toggle.ariaLabel = toggle.title = 'Sounds'; };
  toggle.addEventListener('click', () => {
    muted = !muted;
    try { localStorage.setItem('muted', muted ? '1' : '0'); } catch {}
    show();
    click();
  });
  show();
  document.body.append(toggle);
}

// Plays the drawing on a project page when it comes on screen, and on "Play again".
const panel = document.querySelector('.panel');
if (panel && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const arts = panel.querySelectorAll('.art');
  const play = () => arts.forEach((art) => {
    art.classList.remove('ready', 'play');
    art.getBoundingClientRect(); // restarts the CSS animations
    art.classList.add('ready', 'play');
  });
  arts.forEach((art) => art.classList.add('ready'));
  new IntersectionObserver((entries, seen) => {
    if (!entries.some((entry) => entry.isIntersecting)) return;
    seen.disconnect();
    play();
  }, { threshold: 0.4 }).observe(panel);
  const again = panel.querySelector('button');
  again.hidden = false;
  again.addEventListener('click', play);
}
