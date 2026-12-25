const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const WA = 'https://wa.me/6285121342871?text=';
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
$$('[data-wa]').forEach(a => { a.href = WA + encodeURIComponent(a.dataset.wa === 'nib' ? 'Halo, saya ingin pemesanan NIB' : 'Halo, saya ingin pemesanan npwp'); a.target = '_blank'; a.rel = 'noopener'; });

/* halaman berbasis #hash */
const pages = ['beranda', 'harga', 'nib', 'cara', 'tanya'];
function show() {
  const h = location.hash.slice(1), id = pages.includes(h) ? h : 'beranda';
  $$('.page').forEach(p => p.classList.toggle('on', p.id === 'p-' + id));
  $$('nav a').forEach(a => a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  const dock = $('.dock'), nib = id === 'nib';
  dock.textContent = nib ? 'Pesan NIB' : 'Pesan NPWP, Rp50.000';
  dock.href = WA + encodeURIComponent(nib ? 'Halo, saya ingin pemesanan NIB' : 'Halo, saya ingin pemesanan npwp');
  window.scrollTo({ top: 0, behavior: 'instant' });
  if (id === 'harga') count();
  onScroll();
}
addEventListener('hashchange', () => document.startViewTransition && !still ? document.startViewTransition(show) : show());

/* harga turun dari 100.000 ke 50.000 */
function count() {
  const t0 = performance.now();
  (function f(t) {
    const k = Math.min(1, Math.max(0, (t - t0 - 600) / 1600));
    $('#angka').textContent = (Math.round(100 - 50 * (1 - (1 - k) ** 3)) * 1000).toLocaleString('id-ID');
    if (k < 1) requestAnimationFrame(f);
  })(t0);
}

/* benang: campuran antara gulungan kusut (p=0) dan garis lurus (p=1) */
const N = 260;
function knot(p) {
  let d = '';
  for (let i = 0; i <= N; i++) {
    const u = i / N, a = u * Math.PI * 22, env = Math.sin(Math.PI * u);
    const kx = 200 + Math.cos(a) * (38 + 30 * Math.sin(a * .37)) * env + (u - .5) * 110;
    const ky = 50 + Math.sin(a * 1.13) * (34 + 14 * Math.cos(a * .53)) * env;
    const e = Math.min(1, Math.max(0, p * 1.5 - Math.abs(u - .5)));
    d += (i ? 'L' : 'M') + (kx + (8 + u * 384 - kx) * e).toFixed(1) + ' ' + (ky + (50 - ky) * e).toFixed(1);
  }
  $('#knot').setAttribute('d', d);
}

const clamp = v => Math.min(1, Math.max(0, v));
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#bar').style.transform = `scaleX(${max > 0 ? clamp(scrollY / max) : 0})`;
  const story = $('#story');
  if (story.offsetParent) {
    const r = story.getBoundingClientRect();
    const top = $('.top').offsetHeight;
    const g = clamp((top - r.top) / (r.height - $('.stage').offsetHeight));
    const p = clamp(g / .45);               /* adegan 1: kusut jadi lurus */
    const h = clamp((g - .52) / .16);       /* adegan 2: muncul harga */
    const c = clamp((g - .66) / .24);       /* adegan 3: harga turun */
    story.style.setProperty('--h', h.toFixed(3));
    story.style.setProperty('--cut', clamp(c * 3).toFixed(3));
    story.classList.toggle('sale', h > .5);
    $('#angka-hero').textContent = (Math.round(100 - 50 * c) * 1000).toLocaleString('id-ID');
    story.style.setProperty('--p', p.toFixed(3));
    story.style.setProperty('--q', clamp((p - .4) / .3).toFixed(3));
    knot(p);
  }
  $$('[data-tilt]').forEach(el => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--t', still ? 0 : Math.max(-1, Math.min(1, (r.top + r.height / 2 - innerHeight / 2) / innerHeight)).toFixed(3));
  });
  const bedah = $('#bedah');
  if (bedah.offsetParent) {
    const items = $$('.ket article'), line = innerHeight * (innerWidth <= 760 ? .82 : .6);
    let now = items[0];
    items.forEach(el => { if (el.getBoundingClientRect().top < line) now = el; });
    items.forEach(el => el.classList.toggle('lit', el === now));
    $('#sorot').style.top = now.dataset.y + '%';
    $('#sorot').style.height = now.dataset.h + '%';
  }
  const steps = $('#steps');
  if (steps.offsetParent) {
    const r = steps.getBoundingClientRect(), line = innerHeight * .65;
    const bottom = scrollY >= max - 4;
    steps.style.setProperty('--s', still || bottom ? 1 : clamp((line - r.top) / r.height));
    $$('#steps li').forEach(li => li.classList.toggle('lit', still || bottom || li.getBoundingClientRect().top < line));
  }
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* pesan WhatsApp */
function compose() {
  const n = $('#nama').value.trim();
  const m = `Halo, saya ingin pemesanan npwp.${n ? ' Nama saya ' + n + '.' : ''} Keperluan: ${$('#perlu').value.toLowerCase()}.`;
  $('#preview').textContent = m;
  $('#kirim').href = WA + encodeURIComponent(m);
}
$('#order').addEventListener('input', compose);
$('#order').addEventListener('change', compose);
$('#order').addEventListener('submit', e => e.preventDefault());

function composeNib() {
  const n = $('#n-nama').value.trim(), u = $('#n-usaha').value.trim();
  const m = `Halo, saya ingin pemesanan NIB.${n ? ' Nama saya ' + n + '.' : ''}${u ? ' Usaha saya: ' + u + '.' : ''}`;
  $('#preview-nib').textContent = m;
  $('#kirim-nib').href = WA + encodeURIComponent(m);
}
$('#order-nib').addEventListener('input', composeNib);
$('#order-nib').addEventListener('submit', e => e.preventDefault());
$('#zoom').addEventListener('click', () => $('#besar').showModal());

function check() {
  const b = $$('#checks input'), n = b.filter(x => x.checked).length;
  $('#status').textContent = n === b.length ? 'Lengkap. Anda bisa langsung pesan.' : `${n} dari ${b.length} sudah siap.`;
}
$('#checks').addEventListener('change', check);

composeNib(); compose(); check(); show();

/* pertahankan isian jika halaman dimuat ulang oleh versi baru */
(() => {
  const h = window.claude?.hot, f = () => $$('input, select');
  h?.snapshot(() => f().map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value]));
  h?.ready(d => { (d || []).forEach(([id, v]) => { const e = document.getElementById(id); if (e) e.type === 'checkbox' ? e.checked = v : e.value = v; }); compose(); composeNib(); check(); });
})();
