import { documentDb } from '../services/database.js';
import { renderMarkdown, getTitle } from '../services/markdown.js';
import { generateSlug } from '../utils/slug.js';

export default async function viewRoutes(fastify) {
  // Document list / home page
  fastify.get('/', async (request, reply) => {
    const docs = documentDb.list();
    return reply.view('list.ejs', { docs, title: 'Documents' });
  });

  // New document editor
  fastify.get('/new', async (request, reply) => {
    return reply.view('editor.ejs', {
      doc: null,
      title: 'New Document'
    });
  });

  // View document
  fastify.get('/:slug', async (request, reply) => {
    const { slug } = request.params;

    // Skip favicon requests
    if (slug === 'favicon.ico') {
      return reply.status(404).send();
    }

    const doc = documentDb.getBySlug(slug);

    if (!doc) {
      return reply.status(404).view('404.ejs', { title: 'Not Found', slug });
    }

    return reply.view('document.ejs', { doc, title: doc.title });
  });

  // Edit document
  fastify.get('/:slug/edit', async (request, reply) => {
    const { slug } = request.params;
    const doc = documentDb.getBySlug(slug);

    if (!doc) {
      return reply.status(404).view('404.ejs', { title: 'Not Found', slug });
    }

    return reply.view('editor.ejs', { doc, title: `Edit: ${doc.title}` });
  });

  // Raw markdown
  fastify.get('/:slug/raw', async (request, reply) => {
    const { slug } = request.params;
    const doc = documentDb.getBySlug(slug);

    if (!doc) {
      return reply.status(404).send('Document not found');
    }

    return reply
      .header('Content-Type', 'text/plain; charset=utf-8')
      .send(doc.content);
  });

  // Form submit for create (non-JS fallback)
  fastify.post('/new', async (request, reply) => {
    const { title, content } = request.body;

    if (!content || !content.trim()) {
      return reply.view('editor.ejs', {
        doc: { title, content },
        title: 'New Document',
        error: 'Content is required'
      });
    }

    const docTitle = title || getTitle(content);
    const slug = generateSlug(docTitle);
    const rendered_html = renderMarkdown(content);

    documentDb.create({
      slug,
      title: docTitle,
      content,
      rendered_html
    });

    return reply.redirect(`/${slug}`);
  });

  // Form submit for update (non-JS fallback)
  fastify.post('/:slug/edit', async (request, reply) => {
    const { slug } = request.params;
    const { title, content } = request.body;

    const existing = documentDb.getBySlug(slug);
    if (!existing) {
      return reply.status(404).view('404.ejs', { title: 'Not Found', slug });
    }

    if (!content || !content.trim()) {
      return reply.view('editor.ejs', {
        doc: { ...existing, title, content },
        title: `Edit: ${existing.title}`,
        error: 'Content is required'
      });
    }

    const docTitle = title || getTitle(content);
    const rendered_html = renderMarkdown(content);

    documentDb.update({
      slug,
      title: docTitle,
      content,
      rendered_html
    });

    return reply.redirect(`/${slug}`);
  });

  // Delete (form submit)
  fastify.post('/:slug/delete', async (request, reply) => {
    const { slug } = request.params;
    documentDb.delete(slug);
    return reply.redirect('/');
  });
}
