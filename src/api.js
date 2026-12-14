async function ambil(path, params, signal) {
  const res = await fetch(`/api${path}?${new URLSearchParams(params)}`, { signal });
  if (res.status === 401) throw new Error('Token TMDB salah atau belum diisi di file .env');
  if (!res.ok) throw new Error(`Gagal mengambil data (kode ${res.status})`);
  return res.json();
}

// TMDB memakai judul asli (Hangul) jika terjemahan Indonesia belum ada,
// jadi data bahasa Inggris diambil juga sebagai cadangan
const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7af]/;

function gabung(indo, inggris) {
  if (!inggris) return indo;
  return {
    ...indo,
    name: HANGUL.test(indo.name) ? inggris.name : indo.name,
    overview: indo.overview || inggris.overview,
  };
}

async function ambilDaftar(path, params, signal) {
  const [indo, inggris] = await Promise.all(
    ['id-ID', 'en-US'].map((language) => ambil(path, { ...params, language }, signal)),
  );
  indo.results = indo.results.map((d) => gabung(d, inggris.results.find((e) => e.id === d.id)));
  return indo;
}

// Drama populer yang tayang perdana dalam 12 bulan terakhir
export function ambilTrending(page, signal) {
  const hariIni = new Date();
  const setahunLalu = new Date(hariIni);
  setahunLalu.setFullYear(hariIni.getFullYear() - 1);
  const tanggal = (d) => d.toISOString().slice(0, 10);

  return ambilDaftar('/discover/tv', {
    with_original_language: 'ko',
    with_genres: '18', // Drama
    without_genres: '16,10762,10764,10767', // animasi, anak, reality show, talk show
    'first_air_date.gte': tanggal(setahunLalu),
    'first_air_date.lte': tanggal(hariIni),
    sort_by: 'popularity.desc',
    page,
  }, signal);
}

export async function cariDrama(query, page, signal) {
  const data = await ambilDaftar('/search/tv', { query, page }, signal);
  // TMDB mencari semua negara, jadi hanya drama berbahasa Korea yang ditampilkan
  data.results = data.results.filter((d) => d.original_language === 'ko');
  return data;
}

export async function ambilDetail(id, signal) {
  const [indo, inggris] = await Promise.all(
    ['id-ID', 'en-US'].map((language) => ambil(`/tv/${id}`, { language, append_to_response: 'credits' }, signal)),
  );
  // nama pemeran diambil dari data Inggris agar memakai huruf latin
  return { ...gabung(indo, inggris), credits: inggris.credits };
}
