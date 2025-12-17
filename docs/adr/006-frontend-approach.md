# ADR 006: Frontend - Vanilla JS + CSS

**Status:** Accepted
**Date:** 2024-12-17

## Context

We needed to decide on a frontend approach for:
- Document listing and viewing
- Live preview in editor
- Theme switching (dark/light mode)
- Code copy buttons

## Options Considered

| Option | Pros | Cons |
|--------|------|------|
| **Vanilla JS + CSS** | No build step, fast loading, simple | More manual DOM work |
| **React/Vue/Svelte** | Component model, reactive updates | Build step, larger bundle, complexity |
| **HTMX** | HTML-first, minimal JS | Learning curve, less control |
| **Alpine.js** | Reactive without build step | Another dependency to learn |
| **Server-rendered only** | Simplest, works without JS | No live preview, no theme toggle |

## Decision

We chose **Vanilla JavaScript + CSS** because:

1. **No build step**: Edit files, refresh browser
2. **Fast loading**: Minimal JavaScript (~2KB)
3. **Future-proof**: No framework churn
4. **Simplicity**: Easy to understand and modify
5. **Progressive enhancement**: Works without JS (form submissions)

## Implementation Details

### CSS Theming
```css
:root {
  --color-bg: #ffffff;
  --color-text: #24292f;
}

[data-theme="dark"] {
  --color-bg: #0d1117;
  --color-text: #c9d1d9;
}
```

### Theme Toggle
```javascript
html.dataset.theme = current === 'dark' ? 'light' : 'dark';
localStorage.setItem('theme', html.dataset.theme);
```

### Live Preview
Uses `marked.js` (CDN) for client-side preview in editor:
```javascript
editor.addEventListener('input', () => {
  preview.innerHTML = marked.parse(editor.value);
});
```

## Consequences

### Positive
- Zero build configuration
- Fast initial page load
- Easy to debug (view source works)
- No node_modules for frontend
- Forms work without JavaScript

### Negative
- Manual DOM manipulation
- No component reusability
- No TypeScript type checking
- Live preview uses different renderer than server

## External Dependencies (CDN)

| Library | Purpose | Size |
|---------|---------|------|
| highlight.js CSS | Syntax highlighting themes | ~3KB |
| KaTeX CSS | Math rendering styles | ~25KB |
| Mermaid.js | Diagram rendering | ~1MB (loaded async) |
| marked.js | Live preview in editor | ~40KB |

All loaded from CDN to keep the app bundle small.

## Future Considerations

If the frontend grows more complex:
1. Consider Alpine.js for reactive islands
2. Keep server-rendered HTML as the foundation
3. Avoid full SPA unless truly necessary
