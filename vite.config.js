import path from 'path';
import { fileURLToPath } from 'url';
import { writeFileSync, mkdirSync } from 'fs';
import { defineConfig, loadEnv } from 'vite';

// FIX: `__dirname` is not available in ES modules. This line defines it for the current module.
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(({ mode, command }) => {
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
      'process.env.API_BASE_URL': JSON.stringify(apiBase),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'mobx', 'mobx-react-lite'],
            mui: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
            grid: ['@mui/x-data-grid'],
          },
        },
      },
    },
    plugins: [{
      name: 'seo-markdown-agents',
      transformIndexHtml: {
        order: 'post',
        handler: (html, ctx) => {
          // In build l'importmap di dev (AI Studio CDN) non serve al bundle Vite: lo rimuoviamo.
          const cleanHtml = command === 'build' ? html.replace(/<script type="importmap">[\s\S]*?<\/script>/, '') : html;
          const tags = [
            { tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'canonical', href: `${siteUrl}/` }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'alternate', hreflang: 'en', href: `${siteUrl}/` }, injectTo: 'head' },
            { tag: 'link', attrs: { rel: 'alternate', hreflang: 'x-default', href: `${siteUrl}/` }, injectTo: 'head' },
            // Markdown for Agents: annuncia la versione markdown della pagina
            { tag: 'link', attrs: { rel: 'alternate', type: 'text/markdown', href: `${siteUrl}/index.md`, title: 'Markdown version' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:type', content: 'website' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:site_name', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:title', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:url', content: `${siteUrl}/` }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:locale', content: 'en_US' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image', content: `${siteUrl}/og-image.png` }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:width', content: '1200' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:height', content: '630' }, injectTo: 'head' },
            { tag: 'meta', attrs: { property: 'og:image:alt', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:title', content: 'TnT - Terms and Translations' }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:description', content: description }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: `${siteUrl}/og-image.png` }, injectTo: 'head' },
            { tag: 'script', attrs: { type: 'application/ld+json' }, injectTo: 'head', children: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: 'TnT - Terms and Translations',
              applicationCategory: 'DeveloperApplication',
              operatingSystem: 'Web',
              description,
              url: `${siteUrl}/`,
              screenshot: `${siteUrl}/og-image.png`,
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            }) },
            { tag: 'script', attrs: { type: 'application/ld+json' }, injectTo: 'head', children: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'FAQPage',
              mainEntity: [
                { q: 'Is TnT free?', a: 'Yes. The open-source edition is free forever and self-hostable with unlimited projects, terms and team members. The cloud free plan includes 3 projects.' },
                { q: 'Can AI agents access my translations?', a: 'Yes. TnT exposes an MCP endpoint (POST /api/v1/mcp) so agents like Claude or Cursor can read and write translations, browse branches and commit history using a project API key. Agents can also self-register via the public register tool.' },
                { q: 'How do branches work?', a: 'Branches are git-like isolated environments per project (e.g. main/staging/prod). Every read/write accepts a branch parameter; changes are published with commits.' },
                { q: 'How is the REST API authenticated?', a: 'With a project API key sent as X-Api-Key-Prefix plus Authorization: Bearer <secret>. OpenAPI spec at /openapi.json, Swagger UI at /api-docs.' },
              ].map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
            }) },
          ];
          if (noindex) tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' });
          return { html: cleanHtml, tags };
        },
      },
      closeBundle() {
        const dist = path.resolve(__dirname, 'dist');
        writeFileSync(path.join(dist, 'robots.txt'), noindex
          ? 'User-agent: *\nDisallow: /\n'
          : `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`);
        const lastmod = new Date().toISOString().slice(0, 10);
        writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${siteUrl}/</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq></url>\n  <url><loc>${siteUrl}/docs</loc><lastmod>${lastmod}</lastmod><changefreq>weekly</changefreq></url>\n  <url><loc>${siteUrl}/explore</loc><lastmod>${lastmod}</lastmod><changefreq>daily</changefreq></url>\n  <url><loc>${siteUrl}/compare</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq></url>\n  <url><loc>${siteUrl}/privacy</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq></url>\n  <url><loc>${siteUrl}/terms</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq></url>\n</urlset>\n`);
        writeFileSync(path.join(dist, 'llms.txt'), `# TnT - Terms and Translations\n\n> ${description}\n\n## Pages\n\n- [Home](${siteUrl}/index.md): landing page, features, MCP section and plans (Markdown version of ${siteUrl}/)\n- [API & MCP Docs](${siteUrl}/docs.md): REST + MCP API authentication, endpoints, tool list, CI examples\n- [Explore public projects](${siteUrl}/explore.md): marketplace of public projects open to community contributions (Markdown version of ${siteUrl}/explore)\n- [Compare TnT vs Lokalise/POEditor/Crowdin](${siteUrl}/compare.md): feature comparison (Markdown version of ${siteUrl}/compare)\n- [Privacy Policy](${siteUrl}/privacy.md): GDPR data processing notice (Markdown version of ${siteUrl}/privacy)\n- [Terms of Service](${siteUrl}/terms.md): terms of use (Markdown version of ${siteUrl}/terms)\n\n## API\n\n- OpenAPI spec: ${apiBase.replace(/\/api\/v1$/, '')}/openapi.json (Swagger UI at /api-docs)\n- MCP endpoint for AI agents: POST ${apiBase}/mcp (API key auth, Streamable HTTP; public register + list_public_projects tools for agents)\n- MCP server card for agent discovery: ${siteUrl}/.well-known/mcp/server-card.json\n- Public marketplace API: GET ${apiBase}/public/projects (no auth)\n\n## Agent prompt\n\n- A ready-to-paste prompt for AI assistants (ChatGPT, Claude, Cursor, Codex) is on the docs page (${siteUrl}/docs, section "Use TnT from an AI agent", button "Copy agent prompt")\n`);
        // Server card MCP per la scoperta da parte di agenti MCP-aware (/.well-known/mcp/server-card.json)
        const wellKnownDir = path.join(dist, '.well-known', 'mcp');
        mkdirSync(wellKnownDir, { recursive: true });
        writeFileSync(path.join(wellKnownDir, 'server-card.json'), JSON.stringify({
          name: 'TnT - LocalizationPro MCP',
          description: 'Translation management for AI agents: list projects, read/write translations per locale and branch, commits, public marketplace.',
          version: '1.0.0',
          url: `${apiBase}/mcp`,
          transport: 'streamable-http',
        }, null, 2) + '\n');
      }
    }],
  };
});
