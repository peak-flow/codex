# ADR 003: Markdown Renderer - markdown-it

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed a markdown renderer with GitLab-style features:
- Syntax highlighting
- Mermaid diagrams
- KaTeX math expressions
- Table of contents
- Task lists
- Footnotes
- Emoji shortcodes

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| **markdown-it** | Highly extensible, CommonMark compliant, huge plugin ecosystem | Slightly slower than some alternatives |
| **marked** | Fast, popular | Fewer plugins, less extensible |
| **remark/unified** | AST-based, very flexible | Complex, steep learning curve |
| **showdown** | Easy to use | Limited plugin ecosystem |
| **GitLab's kramdown** | Exact GitLab rendering | Ruby-based, not suitable for Node.js |

## Decision

We chose **markdown-it** because:

1. **Plugin ecosystem**: All required features available as plugins
2. **CommonMark compliant**: Predictable, standard behavior
3. **Active maintenance**: Regular updates and security fixes
4. **Performance**: Fast enough for real-time preview

## Plugins Selected

| Plugin | Purpose |
|--------|---------|
| markdown-it-anchor | Heading anchor links (`#heading-id`) |
| markdown-it-toc-done-right | Table of contents generation |
| markdown-it-highlightjs | Code syntax highlighting |
| markdown-it-task-lists | Checkbox task lists |
| markdown-it-footnote | Footnote references |
| markdown-it-emoji | `:emoji:` shortcode conversion |
| markdown-it-texmath | LaTeX math with KaTeX |

## Consequences

### Positive
- All GitLab-style features achieved
- Consistent rendering between server and client
- Easy to add more features via plugins
- Good documentation

### Negative
- Bundle size increases with each plugin
- Some plugins have inconsistent APIs
- Mermaid requires client-side rendering (not a plugin issue)

## Implementation Notes

```javascript
// Mermaid is handled specially - output div, render client-side
if (info === 'mermaid') {
  return `<div class="mermaid">${content}</div>`;
}
```

KaTeX renders server-side for instant display, Mermaid renders client-side because it requires DOM access.
