import markdownIt from 'markdown-it';
import anchor from 'markdown-it-anchor';
import tocPlugin from 'markdown-it-toc-done-right';
import highlightjs from 'markdown-it-highlightjs';
import taskLists from 'markdown-it-task-lists';
import footnote from 'markdown-it-footnote';
import { full as emojiPlugin } from 'markdown-it-emoji';
import texmath from 'markdown-it-texmath';
import katex from 'katex';

// Configure markdown-it with GitLab-style features
const md = markdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: false
});

// Add plugins
md.use(anchor, {
  permalink: anchor.permalink.ariaHidden({
    placement: 'before',
    symbol: '#',
    class: 'header-anchor'
  }),
  slugify: s => s.toLowerCase().replace(/[^\w]+/g, '-').replace(/(^-|-$)/g, '')
});

md.use(tocPlugin, {
  containerClass: 'toc',
  listType: 'ul',
  listClass: 'toc-list',
  itemClass: 'toc-item',
  linkClass: 'toc-link',
  level: [1, 2, 3]
});

md.use(highlightjs, {
  inline: true,
  auto: true,
  code: true
});

md.use(taskLists, {
  enabled: true,
  label: true,
  labelAfter: true
});

md.use(footnote);
md.use(emojiPlugin);

// KaTeX math rendering
md.use(texmath, {
  engine: katex,
  delimiters: ['dollars', 'brackets'],
  katexOptions: {
    throwOnError: false,
    displayMode: true
  }
});

// Custom renderer for mermaid code blocks
const defaultFence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  const info = token.info.trim();

  if (info === 'mermaid') {
    return `<div class="mermaid">${md.utils.escapeHtml(token.content)}</div>`;
  }

  return defaultFence(tokens, idx, options, env, self);
};

// Extract title from first H1
function extractTitle(markdown) {
  const match = markdown.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : 'Untitled';
}

// Check if document needs TOC
function needsToc(markdown) {
  const headings = markdown.match(/^#{1,3}\s+.+$/gm);
  return headings && headings.length >= 3;
}

// Render markdown to HTML
export function renderMarkdown(content) {
  // Check for [[toc]] marker or auto-add if many headings
  let processedContent = content;
  const hasTocMarker = /\[\[toc\]\]/i.test(content);

  if (!hasTocMarker && needsToc(content)) {
    // Auto-insert TOC after first heading
    processedContent = content.replace(
      /^(#\s+.+\n)/m,
      '$1\n[[toc]]\n\n'
    );
  }

  return md.render(processedContent);
}

export function getTitle(content) {
  return extractTitle(content);
}

export { md };
