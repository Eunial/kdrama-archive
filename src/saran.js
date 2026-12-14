import { cariDrama } from './api.js';

// Saran judul yang muncul saat pengguna mengetik di kolom pencarian
export function pasangSaran(input, kotak) {
  let timer;
  let controller;

  function tutup() {
    clearTimeout(timer);
    controller?.abort();
    kotak.hidden = true;
  }

  function baris(drama) {
    const link = document.createElement('a');
    link.href = `#/drama/${drama.id}`;

    const gambar = document.createElement('img');
    if (drama.poster_path) gambar.src = `https://image.tmdb.org/t/p/w92${drama.poster_path}`;
    gambar.alt = '';

    const teks = document.createElement('span');
    const tahun = drama.first_air_date?.slice(0, 4);
    teks.textContent = tahun ? `${drama.name} (${tahun})` : drama.name;

    link.append(gambar, teks);
    link.onclick = () => { input.value = ''; tutup(); };
    return link;
  }

  input.addEventListener('input', () => {
    tutup();
    const q = input.value.trim();
    if (q.length < 2) return;

    // Tunggu pengguna berhenti mengetik sebentar (debounce) agar tidak boros request
    timer = setTimeout(async () => {
      controller = new AbortController();
      const { signal } = controller;
      try {
        const { results } = await cariDrama(q, 1, signal);
        if (signal.aborted) return;
        kotak.replaceChildren(...results.slice(0, 6).map(baris));
        if (!results.length) kotak.textContent = 'Drama tidak ditemukan';
        kotak.hidden = false;
      } catch {
        kotak.hidden = true;
      }
    }, 150);
  });

  // Tutup saran saat menekan Escape, mengirim form, pindah halaman, atau klik di luar
  input.addEventListener('keydown', (e) => e.key === 'Escape' && tutup());
  input.form.addEventListener('submit', tutup);
  window.addEventListener('hashchange', tutup);
  document.addEventListener('click', (e) => !input.form.contains(e.target) && tutup());
}
