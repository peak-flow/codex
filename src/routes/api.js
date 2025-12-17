import { documentDb } from '../services/database.js';
import { renderMarkdown, getTitle } from '../services/markdown.js';
import { generateSlug } from '../utils/slug.js';

export default async function apiRoutes(fastify) {
  // Create document
  fastify.post('/api/documents', async (request, reply) => {
    const { title, content, slug: customSlug } = request.body;

    if (!content || !content.trim()) {
      return reply.status(400).send({ error: 'Content is required' });
    }

    const docTitle = title || getTitle(content);
    const slug = customSlug || generateSlug(docTitle);

    if (documentDb.slugExists(slug)) {
      return reply.status(409).send({ error: 'Slug already exists' });
    }

    const rendered_html = renderMarkdown(content);
    const doc = documentDb.create({
      slug,
      title: docTitle,
      content,
      rendered_html
    });

    return reply.status(201).send(doc);
  });

  // Get document by slug
  fastify.get('/api/documents/:slug', async (request, reply) => {
    const { slug } = request.params;
    const doc = documentDb.getBySlug(slug);

    if (!doc) {
      return reply.status(404).send({ error: 'Document not found' });
    }

    return doc;
  });

  // Update document
  fastify.put('/api/documents/:slug', async (request, reply) => {
    const { slug } = request.params;
    const { title, content } = request.body;

    const existing = documentDb.getBySlug(slug);
    if (!existing) {
      return reply.status(404).send({ error: 'Document not found' });
    }

    if (!content || !content.trim()) {
      return reply.status(400).send({ error: 'Content is required' });
    }

    const docTitle = title || getTitle(content);
    const rendered_html = renderMarkdown(content);

    const doc = documentDb.update({
      slug,
      title: docTitle,
      content,
      rendered_html
    });

    return doc;
  });

  // Delete document
  fastify.delete('/api/documents/:slug', async (request, reply) => {
    const { slug } = request.params;

    const existing = documentDb.getBySlug(slug);
    if (!existing) {
      return reply.status(404).send({ error: 'Document not found' });
    }

    documentDb.delete(slug);
    return { success: true };
  });

  // List documents
  fastify.get('/api/documents', async (request, reply) => {
    const docs = documentDb.list();
    return docs;
  });

  // Search documents
  fastify.get('/api/search', async (request, reply) => {
    const { q } = request.query;

    if (!q || !q.trim()) {
      return [];
    }

    return documentDb.search(q);
  });
}
