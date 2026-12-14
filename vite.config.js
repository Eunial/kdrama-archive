import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'TMDB_');

  // Request ke /api diteruskan server Node ke TMDB. Token ditambahkan di sini,
  // jadi tidak pernah ikut terkirim ke browser
  const proxy = {
    '/api': {
      target: env.TMDB_BASE_URL || 'https://api.themoviedb.org/3',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
      headers: { Authorization: `Bearer ${env.TMDB_TOKEN}` },
    },
  };

  return { server: { proxy }, preview: { proxy } };
});
