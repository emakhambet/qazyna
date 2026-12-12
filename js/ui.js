// ui.js — small helpers shared by pages.
import { t, tr } from './i18n.js';

// Always escape text before putting it into HTML.
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Lesson/article body blocks: {t:'p'|'h'|'ul'|'tip', x: text or [items]}
export function blocks(list = []) {
  return list.map((b) => {
    if (b.t === 'h') return `<h2>${esc(b.x)}</h2>`;
    if (b.t === 'img') return `<figure class="fig"><img src="${esc(b.src)}" alt="${esc(tr(b.alt))}" loading="lazy"><figcaption>${esc(tr(b.alt))}</figcaption></figure>`;
    if (b.t === 'code') return `<pre class="code"><code>${esc(b.x)}</code></pre>`;
    if (b.t === 'ul') return `<ul>${b.x.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
    if (b.t === 'tip') return `<aside class="tip"><span aria-hidden="true">💡</span> ${esc(b.x)}</aside>`;
    return `<p>${esc(b.x)}</p>`;
  }).join('');
}

export function bar(value, max) {
  const pct = max ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return `<div class="bar" role="progressbar" aria-label="${esc(t('bar.label'))}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${value}"><span style="width:${pct}%"></span></div>`;
}

export function toast(message) {
  const box = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  box.appendChild(el);
  setTimeout(() => el.remove(), 4500);
}
