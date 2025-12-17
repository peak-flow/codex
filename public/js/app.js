// Theme toggle
const html = document.documentElement;
const themeToggle = document.querySelector('.theme-toggle');

// Load saved theme or use system preference
function initTheme() {
  const saved = localStorage.getItem('theme');
  if (saved) {
    html.dataset.theme = saved;
  } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    html.dataset.theme = 'dark';
  }
  updateHighlightTheme();
}

function updateHighlightTheme() {
  const isDark = html.dataset.theme === 'dark';
  const lightStyle = document.getElementById('hljs-light');
  const darkStyle = document.getElementById('hljs-dark');

  if (lightStyle) lightStyle.disabled = isDark;
  if (darkStyle) darkStyle.disabled = !isDark;
}

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = html.dataset.theme;
    const next = current === 'dark' ? 'light' : 'dark';
    html.dataset.theme = next;
    localStorage.setItem('theme', next);
    updateHighlightTheme();
  });
}

initTheme();

// Initialize mermaid
if (typeof mermaid !== 'undefined') {
  mermaid.initialize({
    startOnLoad: true,
    theme: html.dataset.theme === 'dark' ? 'dark' : 'default',
    securityLevel: 'loose'
  });
}

// Search form enhancement
const searchForm = document.querySelector('.search-form');
const searchInput = document.querySelector('.search-input');

if (searchForm && searchInput) {
  searchForm.addEventListener('submit', (e) => {
    if (!searchInput.value.trim()) {
      e.preventDefault();
    }
  });
}

// Copy code blocks
document.querySelectorAll('.markdown-body pre').forEach(pre => {
  const btn = document.createElement('button');
  btn.className = 'copy-btn';
  btn.textContent = 'Copy';
  btn.style.cssText = `
    position: absolute;
    top: 8px;
    right: 8px;
    padding: 4px 8px;
    font-size: 12px;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: 4px;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.15s;
  `;

  pre.style.position = 'relative';
  pre.appendChild(btn);

  pre.addEventListener('mouseenter', () => btn.style.opacity = '1');
  pre.addEventListener('mouseleave', () => btn.style.opacity = '0');

  btn.addEventListener('click', async () => {
    const code = pre.querySelector('code')?.textContent || pre.textContent;
    await navigator.clipboard.writeText(code);
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy', 2000);
  });
});
