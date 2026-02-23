// Dev server with bundling for React app
async function startServer() {
  console.log('🔨 Building application...');

  // Build the app
  const buildResult = await Bun.build({
    entrypoints: ['./index.tsx'],
    outdir: './dist',
    naming: '[name].js',
    target: 'browser',
    minify: false,
    sourcemap: 'external',
  });

  if (!buildResult.success) {
    console.error('❌ Build failed:', buildResult.logs);
    process.exit(1);
  }

  console.log('✅ Build successful!');

  // Serve the built files
  const server = Bun.serve({
    port: 3001,
    async fetch(req) {
      const url = new URL(req.url);

      // Serve index.html for root
      if (url.pathname === '/' || url.pathname === '/index.html') {
        const html = await Bun.file('index.html').text();
        // Update the script tag to point to bundled file
        const modifiedHtml = html.replace(
          '<script type="module" src="./index.tsx"></script>',
          '<script type="module" src="/dist/index.js"></script>'
        );
        return new Response(modifiedHtml, {
          headers: { 'Content-Type': 'text/html' }
        });
      }

      // Serve bundled JS
      if (url.pathname.startsWith('/dist/')) {
        const filePath = url.pathname.slice(1);
        const file = Bun.file(filePath);
        if (await file.exists()) {
          return new Response(file, {
            headers: { 'Content-Type': 'application/javascript' }
          });
        }
      }

      return new Response('Not Found', { status: 404 });
    },
  });

  console.log(`🚀 Frontend server running at http://localhost:${server.port}`);
  console.log(`📧 Open http://localhost:${server.port} in your browser`);
  console.log(`🔗 Connected to backend at http://localhost:3000`);
}

startServer();
