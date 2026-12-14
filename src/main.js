import { ambilTrending, cariDrama, ambilDetail } from './api.js';
import { pasangSaran } from './saran.js';

const app = document.querySelector('#app');
const form = document.querySelector('#search-form');
const input = document.querySelector('#search-input');

let controller; // membatalkan request halaman sebelumnya
let pengamat;   // memantau posisi scroll untuk infinite scroll

// Membuat elemen. Teks dari API tidak dimasukkan sebagai HTML (aman dari XSS)
function el(tag, props = {}, ...anak) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...anak.filter(Boolean));
  return node;
}

function poster(path, alt) {
  if (!path) return el('div', { className: 'no-image', textContent: 'No Image' });
  return el('img', { src: `https://image.tmdb.org/t/p/w500${path}`, alt, loading: 'lazy' });
}

function kartu(drama) {
  return el('div', { className: 'card' },
    el('a', { href: `#/drama/${drama.id}` },
      poster(drama.poster_path, drama.name),
      el('div', { className: 'overlay' },
        el('h4', { textContent: drama.name }),
        el('p', { textContent: drama.overview || 'Deskripsi belum tersedia.' }),
      ),
    ),
  );
}

const judulBagian = (teks) => el('div', { className: 'section-title' }, el('h3', { textContent: teks }), el('hr'));
const pesan = (teks) => el('p', { className: 'status', textContent: teks });

// Daftar trending atau hasil pencarian, dengan infinite scroll
function halamanDaftar(q, signal) {
  const grid = el('div', { className: 'grid' });
  const info = pesan('Memuat...');
  const penanda = el('div');
  let page = 1;
  let sibuk = false;

  async function muat() {
    if (sibuk) return;
    sibuk = true;
    info.replaceChildren('Memuat...');
    try {
      const data = q ? await cariDrama(q, page, signal) : await ambilTrending(page, signal);
      grid.append(...data.results.map(kartu));
      const habis = page >= data.total_pages;
      page++;
      info.textContent = habis ? (grid.children.length ? 'Sudah sampai akhir daftar.' : 'Drama tidak ditemukan. Coba judul lain?') : '';
      pengamat.unobserve(penanda);
      sibuk = false;
      if (!habis) pengamat.observe(penanda); // cek ulang apakah penanda masih terlihat
    } catch (error) {
      if (signal.aborted) return;
      sibuk = false;
      info.replaceChildren(error.message, el('br'), el('button', { className: 'btn', textContent: 'Coba lagi', onclick: muat }));
    }
  }

  pengamat = new IntersectionObserver(([e]) => e.isIntersecting && muat(), { rootMargin: '600px' });

  const hero = !q && el('header', { className: 'hero' },
    el('span', { textContent: 'Katalog Drama Korea' }),
    el('h2', { textContent: 'Temukan Drakormu' }),
    el('p', { textContent: 'Jelajahi drama Korea terbaru yang sedang populer, cari judul favoritmu, lalu lihat sinopsis dan pemerannya.' }),
  );

  app.replaceChildren(...[hero, el('section', {}, judulBagian(q ? `Hasil pencarian "${q}"` : 'Drama Korea Populer'), grid, info, penanda)].filter(Boolean));
  muat();
}

async function halamanDetail(id, signal) {
  app.replaceChildren(pesan('Memuat...'));
  const drama = await ambilDetail(id, signal);
  const nama = (list) => list?.map((x) => x.name).join(', ') || '-';
  const latar = el('div', { className: 'backdrop' });
  if (drama.poster_path) latar.style.backgroundImage = `url(https://image.tmdb.org/t/p/w500${drama.poster_path})`;

  app.replaceChildren(latar, el('article', { className: 'detail' },
    el('div', { className: 'detail-poster' }, poster(drama.poster_path, drama.name)),
    el('div', {},
      el('span', { className: 'year', textContent: drama.first_air_date?.slice(0, 4) ?? '' }),
      el('h1', { textContent: drama.name }),
      el('div', { className: 'badges' },
        el('span', { textContent: `⭐ ${drama.vote_average?.toFixed(1) ?? '-'}/10` }),
        el('span', { textContent: `${drama.number_of_episodes ?? '-'} episode` }),
        el('span', { textContent: nama(drama.genres) }),
      ),
      el('h3', { textContent: 'Sinopsis' }),
      el('p', { textContent: drama.overview || 'Sinopsis belum tersedia.' }),
      el('h3', { textContent: 'Pemeran' }),
      el('p', { textContent: nama(drama.credits?.cast.slice(0, 6)) }),
    ),
  ));
}

// Router berbasis hash: #/, #/?q=..., #/drama/{id}
async function render() {
  controller?.abort();
  pengamat?.disconnect();
  controller = new AbortController();
  const { signal } = controller;

  const [path, query] = location.hash.slice(1).split('?');
  const params = new URLSearchParams(query);
  const id = path?.match(/^\/drama\/(\d+)$/)?.[1];
  const q = params.get('q') ?? '';
  input.value = q;
  window.scrollTo(0, 0);

  if (!id) return halamanDaftar(q, signal);

  try {
    await halamanDetail(id, signal);
  } catch (error) {
    if (!signal.aborted) app.replaceChildren(pesan(error.message), el('button', { className: 'btn center', textContent: 'Coba lagi', onclick: render }));
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const q = input.value.trim();
  location.hash = q ? `#/?${new URLSearchParams({ q })}` : '#/';
});

pasangSaran(input, document.querySelector('#saran'));
window.addEventListener('hashchange', render);
render();
