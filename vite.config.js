import path from 'path';
import { fileURLToPath } from 'url';
import { writeFileSync } from 'fs';
import { defineConfig, loadEnv } from 'vite';

// FIX: `__dirname` is not available in ES modules. This line defines it for the current module.
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  // NOINDEX=true (build-time, es. staging): il sito non deve essere indicizzato dai motori di ricerca.
  const noindex = env.NOINDEX === 'true';
  return {
    server: {
      hmr: false,
    },
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.API_BASE_URL': JSON.stringify(env.API_BASE_URL || (env.REACT_APP_IS_PROD === 'true' ? 'https://localizationpro-api.tnl.one/api/v1' : 'http://localhost:3001/api/v1')),
      // AI gateway custom (OpenAI-compatible): se AI_BASE_URL e' vuota si usa Google GenAI con GEMINI_API_KEY
      'process.env.AI_BASE_URL': JSON.stringify(env.AI_BASE_URL || ''),
      'process.env.AI_API_KEY': JSON.stringify(env.AI_API_KEY || ''),
      'process.env.AI_MODEL': JSON.stringify(env.AI_MODEL || ''),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    plugins: noindex ? [{
      name: 'noindex',
      transformIndexHtml: {
        order: 'post',
        handler: () => ({ tags: [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' }] }),
      },
      closeBundle() {
        writeFileSync(path.resolve(__dirname, 'dist/robots.txt'), 'User-agent: *\nDisallow: /\n');
      }
    }] : [],
  };
});
