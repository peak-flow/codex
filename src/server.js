import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import fastifyView from '@fastify/view';
import fastifyFormbody from '@fastify/formbody';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import ejs from 'ejs';

import apiRoutes from './routes/api.js';
import viewRoutes from './routes/views.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const fastify = Fastify({
  logger: true
});

// Register plugins
await fastify.register(fastifyFormbody);

await fastify.register(fastifyStatic, {
  root: join(__dirname, '../public'),
  prefix: '/public/'
});

await fastify.register(fastifyView, {
  engine: { ejs },
  root: join(__dirname, '../views'),
  defaultContext: {
    siteName: 'Markdown Sharer'
  }
});

// Register routes
await fastify.register(apiRoutes);
await fastify.register(viewRoutes);

// Start server
const start = async () => {
  try {
    const port = process.env.PORT || 3000;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server running at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
