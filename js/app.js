// app.js — starts the site: loads data, draws header/footer, switches pages.
import * as i18n from './i18n.js';
import { t, getLang, setLang, LANGS, NAMES } from './i18n.js';
import * as content from './content.js';
import * as store from './store.js';
import * as game from './game.js';
import * as router from './router.js';
import * as V from './views.js';
import { esc, toast } from './ui.js';

const main = document.getElementById('main');
const NAV = ['courses', 'library', 'practice', 'progress', 'challenges', 'explore'];

router.route('/', V.home);
router.route('/courses', V.courses);
router.route('/course/:id', V.course);
router.route('/lesson/:cid/:lid', V.lesson);
router.route('/quiz/:cid', V.quiz);
router.route('/quiz/:cid/:lid', V.quizLesson);
router.route('/flashcards/:id', V.flashcards);
router.route('/practice', V.practice);
router.route('/library', V.library);
router.route('/article/:id', V.article);
router.route('/explore', V.explore);
router.route('/challenges', V.challenges);
router.route('/progress', V.progress);
router.route('/search', V.search);

function applyTheme(theme) { document.documentElement.setAttribute('data-theme', theme); store.settings.set({ theme }); }

function renderHeader(path) {
  const lv = game.levelInfo();
  const theme = document.documentElement.getAttribute('data-theme');
  const header = document.getElementById('header');
  header.innerHTML = `
    <a class="brand" href="#/"><img src="assets/logo.svg" alt="" width="34" height="34">Qazyna</a>
    <button type="button" class="icon-btn menu-btn" id="menu" aria-expanded="false" aria-controls="nav" aria-label="${esc(t('menu'))}">☰</button>
    <nav class="nav" id="nav" aria-label="${esc(t('menu'))}">
      ${NAV.map((k) => `<a href="#/${k}" ${path.startsWith('/' + k) || (k === 'courses' && /^\/(course|lesson|quiz)/.test(path)) ? 'aria-current="page"' : ''}>${esc(t('nav.' + k))}</a>`).join('')}
    </nav>
    <div class="tools">
      <form class="search" id="search" role="search"><label class="sr" for="q">${esc(t('search.label'))}</label>
        <input type="search" id="q" placeholder="${esc(t('search.placeholder'))}">
        <button type="submit" class="icon-btn" aria-label="${esc(t('search.label'))}">🔍</button></form>
      <a class="xp-chip" href="#/progress">${esc(t('level', { n: lv.level }))} · ${store.state.xp} XP</a>
      <label class="sr" for="lang">${esc(t('lang.label'))}</label>
      <select id="lang">${LANGS.map((l) => `<option value="${l}" ${l === getLang() ? 'selected' : ''}>${NAMES[l]}</option>`).join('')}</select>
      <button type="button" class="icon-btn" id="theme" aria-label="${esc(t('theme.toggle'))}">${theme === 'dark' ? '☀️' : '🌙'}</button>
    </div>`;
  document.getElementById('menu').onclick = (e) => {
    const nav = document.getElementById('nav'), open = nav.classList.toggle('open');
    e.currentTarget.setAttribute('aria-expanded', String(open));
  };
  document.getElementById('search').onsubmit = (e) => { e.preventDefault(); const v = document.getElementById('q').value.trim(); if (v) location.hash = '#/search?q=' + encodeURIComponent(v); };
  document.getElementById('lang').onchange = (e) => { setLang(e.target.value); store.settings.set({ lang: e.target.value }); renderAll(); };
  document.getElementById('theme').onclick = () => { applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'); renderHeader(router.current().path); };
}

function renderFooter() {
  document.getElementById('skip').textContent = t('skip');
  document.getElementById('footer').innerHTML = `<p><strong>${esc(t('slogan'))}</strong></p><p>${esc(t('footer.sample'))}</p><p>${esc(t('footer.independent'))}</p><p>${esc(t('footer.rights', { year: new Date().getFullYear() }))}</p>`;
}

async function renderPage() {
  const r = router.resolve();
  const view = r ? await r.handler(r.params, r.query) : V.notFound();
  main.innerHTML = view.html;
  document.title = view.title ? `${view.title} — Qazyna` : 'Qazyna — ' + t('slogan');
  view.after?.(main);
  renderHeader(r ? r.path : '');
}

function renderAll() { renderFooter(); renderPage(); }

// Toasts for XP, achievements and challenges
game.on((e) => {
  if (e.type === 'xp') toast(t('toast.xp', { n: e.n }));
  if (e.type === 'achievement') toast(t('toast.achievement', { name: i18n.tr(e.item.title) }));
  if (e.type === 'challenge') toast(t('toast.challenge', { name: i18n.tr(e.item.title) }));
  renderHeader(router.current().path); // refresh the XP chip
});

async function init() {
  try {
    const cfg = await (await fetch('config/site.json')).json();
    game.setConfig(cfg);
    await Promise.all([i18n.load(), content.load()]);
    const saved = store.settings.get().lang;
    setLang(LANGS.includes(saved) ? saved : cfg.defaultLang);
    renderAll();
    window.addEventListener('hashchange', () => { renderPage(); main.focus(); window.scrollTo(0, 0); document.getElementById('nav')?.classList.remove('open'); });
    document.addEventListener('qazyna:refresh', renderAll);
  } catch (err) {
    console.error(err);
    main.innerHTML = `<h1>Qazyna</h1><p>Could not load the site files (${esc(err.message)}). If you opened index.html by double-clicking, use a local server instead — see README.md.</p>`;
  }
}
init();
