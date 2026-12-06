import fs from 'node:fs';
import path from 'node:path';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import { ensureDemoUserIfNoUsers } from './services/seedService.js';

export async function startServer({ port = env.port, host = env.host, serveStatic } = {}) {
  await connectDB();
  if (env.nodeEnv !== 'test') {
    await ensureDemoUserIfNoUsers();
  }
  const distPath = path.join(env.projectRoot, 'dist');
  const shouldServeStatic = serveStatic ?? (env.nodeEnv === 'production' && fs.existsSync(distPath));

  const app = createApp({ serveStatic: shouldServeStatic, staticDir: distPath });

  return new Promise((resolve) => {
    const server = app.listen(port, host, () => {
      const address = server.address();
      const actualPort = typeof address === 'object' && address ? address.port : port;
      console.log(`Server running at http://${host}:${actualPort}`);
      resolve({ app, server, port: actualPort, host });
    });
  });
}

// Only auto-start when executed directly (not when imported by Electron or tests)
const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));

if (isMainModule) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}
