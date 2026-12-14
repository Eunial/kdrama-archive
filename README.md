# K-Archive

Web frontend katalog drama Korea berbasis Node.js (Vite) dengan HTML, CSS, dan JavaScript.
Tugas akhir mata kuliah Pemrograman Web.

## Fitur
- Daftar drama Korea trending dengan infinite scroll
- Pencarian berdasarkan judul
- Detail: sinopsis, rating, episode, genre, pemeran
- My Library: simpan drama, status tonton, rating, dan catatan (localStorage)

## Web API
[TMDB API](https://developer.themoviedb.org): `/discover/tv`, `/search/tv`, `/tv/{id}`

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Cara menjalankan
1. `npm install`
2. Salin `.env.example` menjadi `.env`, lalu isi `TMDB_TOKEN` (API Read Access Token)
3. `npm run dev`, buka http://localhost:5173

Token dibaca oleh server Vite (lihat `vite.config.js`) sehingga tidak terkirim ke browser.
