import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Local dev middleware mounting Vercel Serverless handlers (/api/*) for dev/prod parity.
 */
function localApiPlugin(): Plugin {
  return {
    name: 'local-api-plugin',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = (req.url ?? '').split('?')[0];
        if (url === '/api/lead-capture') {
          const mod = await server.ssrLoadModule('/api/lead-capture.ts');
          await mod.default(req, res);
          return;
        }
        if (url === '/api/consent-state') {
          const mod = await server.ssrLoadModule('/api/consent-state.ts');
          await mod.default(req, res);
          return;
        }
        if (url === '/api/webhook-status') {
          const mod = await server.ssrLoadModule('/api/webhook-status.ts');
          await mod.default(req, res);
          return;
        }
        next();
      });
    },
  };
}

/**
 * Post-build inlineCssPlugin: embeds compiled CSS directly into index.html <style>
 * so zero render-blocking stylesheet requests delay FCP/LCP on 4G mobile networks.
 */
function inlineCssPlugin(): Plugin {
  return {
    name: 'inline-css-plugin',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlChunk = bundle['index.html'];
      if (!htmlChunk || htmlChunk.type !== 'asset') return;

      let html = String(htmlChunk.source);
      const cssChunks: string[] = [];

      for (const [fileName, asset] of Object.entries(bundle)) {
        if (asset.type === 'asset' && fileName.endsWith('.css')) {
          cssChunks.push(String(asset.source));
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          html = html.replace(
            new RegExp(`<link[^>]+href=["']/?${escaped}["'][^>]*>\\s*`, 'gi'),
            ''
          );
          delete bundle[fileName];
        }
      }

      if (cssChunks.length > 0) {
        const inlineTag = `<style>${cssChunks.join('\n')}</style>\n  </head>`;
        html = html.replace('</head>', inlineTag);
        htmlChunk.source = html;
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin(), inlineCssPlugin()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: undefined,
      },
    },
  },
});
