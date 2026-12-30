// Home page scene: a sale is saved at the store first, then sent when connected.
const stage = document.getElementById('stage');
const layer = document.getElementById('packets');
const statusText = document.getElementById('syncStatus');
const linkButton = document.getElementById('link');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';

let online = true;
let sending = false;
let stored = 0;
const waiting = [];
const travelling = new Set();

const sales = (n) => `${n} ${n === 1 ? 'sale' : 'sales'}`;
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
// Same projection as the drawn scene: x runs right and down, y left and down, z up.
const at = ([x, y, z = 0]) => `${(x - y) * 0.866}px ${(x + y) * 0.5 - z}px`;
// Waiting parcels stack in front of the store, four across, two deep, three high.
const slot = (i) => {
  const n = Math.min(i, 23);
  return [178 - (n % 4) * 26, 148 + (Math.floor(n / 4) % 2) * 26, Math.floor(n / 8) * 15];
};

function move(parcel, to, ms) {
  const from = parcel.style.translate;
  parcel.style.translate = at(to);
  if (calm) return Promise.resolve();
  parcel.animate({ translate: [from, at(to)] }, { duration: ms, easing: 'ease-in-out' });
  return pause(ms); // a timer, because animations stop reporting in background tabs
}

function showStatus() {
  const n = waiting.length;
  if (!online) statusText.textContent = n ? `No connection. ${sales(n)} waiting at the store.` : 'No connection. New sales will wait at the store.';
  else if (n) statusText.textContent = `Connected. Sending ${sales(n)}.`;
  else statusText.textContent = stored ? `Connected. ${sales(stored)} in the cloud.` : 'Connected.';
}

async function deliver(parcel) {
  await move(parcel, [200, 160], 250);
  await move(parcel, [386, 160], 800);
  await move(parcel, [480, 126], 420);
  parcel.remove();
  stored += 1;
  if (!calm) stage.querySelectorAll('.led').forEach((led) => led.animate({ opacity: [0.2, 1] }, 350));
  showStatus();
}

async function sendWaiting() {
  if (sending) return;
  sending = true;
  while (online && waiting.length) {
    const trip = deliver(waiting.shift());
    travelling.add(trip);
    trip.then(() => travelling.delete(trip));
    waiting.forEach((parcel, i) => move(parcel, slot(i), 200));
    showStatus();
    await pause(calm ? 0 : 330);
  }
  sending = false;
}

function makeSale() {
  const parcel = document.createElementNS(NS, 'g');
  parcel.innerHTML =
    '<path class="pk-t" d="M0-25 17.3-15 0-5-17.3-15z"/><path class="pk-l" d="M-17.3-15 0-5V10L-17.3 0z"/><path class="pk-r" d="M17.3-15 0-5V10L17.3 0z"/>';
  parcel.style.translate = at([120, 120]);
  waiting.push(parcel);
  layer.append(parcel);
  move(parcel, slot(waiting.length - 1), 300);
  showStatus();
  if (online) setTimeout(sendWaiting, calm ? 0 : 320);
}

document.getElementById('sale').addEventListener('click', makeSale);
linkButton.addEventListener('click', async () => {
  online = !online;
  linkButton.textContent = online ? 'Cut the connection' : 'Reconnect';
  showStatus();
  // Let parcels already on the bridge get across before it goes.
  if (!online) await Promise.all(travelling);
  stage.classList.toggle('is-offline', !online);
  if (online) {
    await pause(calm ? 0 : 450);
    sendWaiting();
  }
});

if (!calm) [500, 1000, 1500].forEach((ms) => setTimeout(() => online && makeSale(), ms));
