// Koleksi pribadi disimpan di localStorage browser (pengganti database)
const KUNCI = 'k-archive-library';
export function semua() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI)) ?? {};
  } catch {
    return {};
  }
}

export function simpan(drama) {
  const data = semua();
  data[drama.id] = { id: drama.id, name: drama.name, poster_path: drama.poster_path };
  localStorage.setItem(KUNCI, JSON.stringify(data));
}

export function hapus(id) {
  const data = semua();
  delete data[id];
  localStorage.setItem(KUNCI, JSON.stringify(data));
}
