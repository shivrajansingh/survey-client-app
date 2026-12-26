import { defineConfig, loadEnv, transformWithEsbuild, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

// The legacy code base contains React JSX inside `.js` files (Create React App convention).
// Vite only parses JSX by default in `.jsx` / `.tsx`, so transpile `.js` files under src/
// with the esbuild JSX loader before the React plugin runs.
const jsxInJs = (): Plugin => ({
  name: 'survey-client-app:jsx-in-js',
  enforce: 'pre',
  async transform(code, id) {
    const filepath = id.split('?')[0];
    if (!filepath.includes('/src/') || !/\.jsx?$/.test(filepath)) {
      return null;
    }
    if (!/<\/?[A-Za-z][\w.]*[\s/>]/.test(code)) {
      return null;
    }
    return transformWithEsbuild(code, filepath, {
      loader: 'jsx',
      jsx: 'automatic',
      sourcemap: true,
    });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const define: Record<string, string> = {
    'process.env.NODE_ENV': JSON.stringify(mode === 'production' ? 'production' : 'development'),
  };

  Object.keys(env).forEach((key) => {
    if (key.startsWith('VITE_')) {
      define[`process.env.${key}`] = JSON.stringify(env[key]);
    }
  });

  return {
    plugins: [jsxInJs(), react(), tsconfigPaths()],
    define,
    optimizeDeps: {
      esbuildOptions: {
        loader: { '.js': 'jsx' },
      },
    },
    server: {
      port: 5173,
      host: true,
    },
    preview: {
      port: 4173,
      host: true,
    },
    build: {
      outDir: 'dist',
      // The legacy single-page app ships as one bundle (~2.7 MB, ~750 KB gzip). Splitting vendor
      // chunks by hand caused a cross-chunk initialization cycle, so Rollup keeps one chunk.
      chunkSizeWarningLimit: 3000,
    },
    test: {
      environment: 'node',
      include: ['src/**/*.test.{js,ts}'],
    },
  } as any;
});
