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
  const siteUrl = (env.SITE_URL || 'https://localizationpro.tnl.one').replace(/\/+$/, '');
  const apiBase = env.API_BASE_URL || (env.REACT_APP_IS_PROD === 'true' ? 'https://localizationpro-api.tnl.one/api/v1' : 'http://localhost:3001/api/v1');
  const description = 'TnT - Terms and Translations: a powerful localization platform inspired by POEditor. Git-like branching, AI translations, team management and a REST + MCP API for your projects.';
  return {
    server: {
      hmr: false,
    },
    define: {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.API_BASE_URL': JSON.stringify(apiBase),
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
    plugins: [{
      name: 'seo-markdown-agents',
      transformIndexHtml: {
        order: 'post',
        handler: () => {
          const tags = [
            { tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
            // Markdown for Agents: annuncia la versione markdown della pagina
            { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: `${siteUrl}/index.md`, title: 'Markdown version' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:type', content: 'website' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:site_name', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:title', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:url', content: `${siteUrl}/` }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:title', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:description', content: description }, injectTo: 'head' },
            { tag: 'script', attrs: { type: 'application/ld+json' }, injectTo: 'head', children: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: 'TnT - Terms and Translations',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Web',
              description,
              url: `${siteUrl}/`,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            }) },
          ];
          if (noindex) tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' });
          return { tags };
        },
      },
      closeBundle() {
        const dist = path.resolve(__dirname, 'dist');
        writeFileSync(path.join(dist, 'robots.txt'), noindex
          ? 'User-agent: *\nDisallow: /\n'
          : `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
        writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc></url>\n</urlset>\n`);
        writeFileSync(path.join(dist, 'llms.txt'), `# TnT - Terms and Translations\n\n> ${description}\n\n## Pages\n\n- [Home](${siteUrl}/index.md): landing page, features and plans (Markdown version of ${siteUrl}/)\n- [API Docs](${siteUrl}/docs.md): REST + MCP API authentication and translation-fetch endpoints\n\n## API\n\n- OpenAPI spec: ${apiBase.replace(/\/api\/v1$/, '')}/openapi.json (Swagger UI at /api-docs)\n- MCP endpoint for AI agents: POST ${apiBase}/mcp (API key auth, Streamable HTTP)\n`);
      }
    }],
  };
});
