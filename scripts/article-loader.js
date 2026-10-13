// Markdown article loader for /content/<id>/ pages built from
// scripts/article-template.html. Lives in its own file because the
// page CSP (script-src 'self' https://esm.sh) blocks inline scripts.

import { marked } from 'https://esm.sh/marked@12';

marked.setOptions({ gfm: true, breaks: false });

// Vercel's cleanUrls strips trailing slashes, so window.location.pathname
// can be `/content/<id>` instead of `/content/<id>/`. Compute the dir
// explicitly so the relative source.md fetch always hits the right path.
const here = window.location.pathname;
const dir = here.endsWith('/') ? here : here + '/';

const article = document.getElementById('article');
try {
  const res = await fetch(dir + 'source.md', { cache: 'no-cache' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const md = await res.text();
  article.innerHTML = marked.parse(md);
  // Sources use " -- " as a dash; render it as an em dash outside code.
  const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (!n.parentElement.closest('code, pre') && n.nodeValue.includes(' -- ')) {
      n.nodeValue = n.nodeValue.replaceAll(' -- ', ' — ');
    }
  }
  const h1 = article.querySelector('h1');
  if (h1) document.title = `${h1.textContent} · philly-bitdevs`;
} catch (err) {
  article.innerHTML = `<p class="article-status">Failed to load article: ${err.message}</p>`;
}
