// views.js — one function per page. Each returns {title, html, after(root)}.
// "html" is drawn into <main>; "after" attaches button/filter behaviour.
import { t, tr, pick, getLang, NAMES, fmt } from './i18n.js';
import * as C from './content.js';
import * as store from './store.js';
import * as game from './game.js';
import { esc, blocks, bar, toast } from './ui.js';
import { runQuiz, runCards } from './practice.js';

const allText = (o) => (typeof o === 'string' ? o : Object.values(o || {}).join(' ')).toLowerCase();
const catTitle = (id) => tr(C.getCategory(id)?.title);
const bodyText = (c) => Object.values(c || {}).flat().map((b) => [].concat(b.x).join(' ')).join(' ').toLowerCase();
const lessonDone = (c, l) => !!store.state.lessons[`${c.id}/${l.id}`];
const doneCount = (c) => c.lessons.filter((l) => lessonDone(c, l)).length;

function courseCard(c) {
  const have = C.courseLangs(c);
  return `<article class="card" data-cat="${esc(c.category)}" data-search="${esc(allText(c.title) + ' ' + allText(c.description))}">
    <div class="card-icon" aria-hidden="true">${esc(c.icon)}</div>
    <p class="eyebrow">${esc(catTitle(c.category))}</p>
    <h3><a href="#/course/${esc(c.id)}">${esc(tr(c.title))}</a></h3>
    <p>${esc(tr(c.description))}</p>
    <p class="meta">${esc(t('count.lessons', { n: c.lessons.length }))} ${['kk', 'ru', 'en'].map((l) => `<span class="badge ${have.includes(l) ? '' : 'dim'}" title="${esc(NAMES[l])}">${l.toUpperCase()}</span>`).join('')}</p>
    ${bar(doneCount(c), c.lessons.length)}
  </article>`;
}

export function notFound() {
  return { title: t('notfound.title'), html: `<h1>${esc(t('notfound.title'))}</h1><p>${esc(t('notfound.text'))}</p><a class="btn" href="#/">${esc(t('nav.home'))}</a>` };
}

export function home() {
  const lv = game.levelInfo();
  const sections = [['courses', '📚'], ['library', '📖'], ['practice', '🎯'], ['progress', '🏆'], ['challenges', '⚡'], ['explore', '🧭']];
  return {
    title: '',
    html: `<section class="hero">
        <p class="eyebrow">Qazyna · Қазына</p>
        <h1>${esc(t('home.title'))}</h1>
        <p class="lead">${esc(t('home.text'))}</p>
        <div class="actions"><a class="btn" href="#/courses">${esc(t('home.start'))}</a><a class="btn ghost" href="#/explore">${esc(t('nav.explore'))}</a></div>
        <div class="stats">
          <div class="stat"><b>${lv.level}</b><span>${esc(t('progress.level'))}</span></div>
          <div class="stat"><b>${fmt(store.state.xp)}</b><span>XP</span></div>
          <div class="stat"><b>${store.currentStreak()}</b><span>${esc(t('progress.streak'))}</span></div>
        </div>
      </section>
      <h2>${esc(t('home.sections'))}</h2>
      <div class="grid">${sections.map(([k, ic]) => `<article class="card"><div class="card-icon" aria-hidden="true">${ic}</div><h3><a href="#/${k}">${esc(t('nav.' + k))}</a></h3><p>${esc(t('home.desc.' + k))}</p></article>`).join('')}</div>`,
  };
}

export function courses(_, q) {
  const withCourses = C.categories.filter((c) => C.courses.some((x) => x.category === c.id));
  return {
    title: t('nav.courses'),
    html: `<h1>${esc(t('nav.courses'))}</h1><p class="lead">${esc(t('courses.text'))}</p>
      <label class="sr" for="fq">${esc(t('filter.label'))}</label>
      <input type="search" id="fq" class="field" placeholder="${esc(t('filter.label'))}" style="width:min(100%,380px)">
      <div class="chips" role="group" aria-label="${esc(t('filter.category'))}">
        <button type="button" class="chip" data-chip="all" aria-pressed="true">${esc(t('filter.all'))}</button>
        ${withCourses.map((c) => `<button type="button" class="chip" data-chip="${esc(c.id)}" aria-pressed="false">${esc(tr(c.title))}</button>`).join('')}
      </div>
      <div class="grid">${C.courses.map(courseCard).join('')}</div>
      <p id="empty" class="muted" hidden>${esc(t('filter.none'))}</p>`,
    after(root) {
      const input = root.querySelector('#fq'), chips = [...root.querySelectorAll('[data-chip]')];
      const cards = [...root.querySelectorAll('.card')], empty = root.querySelector('#empty');
      let cat = chips.some((b) => b.dataset.chip === q.cat) ? q.cat : 'all';
      const apply = () => {
        const text = input.value.trim().toLowerCase();
        let n = 0;
        cards.forEach((c) => { const ok = (cat === 'all' || c.dataset.cat === cat) && c.dataset.search.includes(text); c.hidden = !ok; if (ok) n++; });
        empty.hidden = n > 0;
        chips.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.chip === cat)));
      };
      chips.forEach((b) => (b.onclick = () => { cat = b.dataset.chip; apply(); }));
      input.oninput = apply;
      apply();
    },
  };
}

export function course({ id }) {
  const c = C.getCourse(id);
  if (!c) return notFound();
  const q = c.quiz;
  return {
    title: tr(c.title),
    html: `<p class="crumbs"><a href="#/courses">${esc(t('nav.courses'))}</a></p>
      <p class="eyebrow">${esc(catTitle(c.category))}</p>
      <h1>${esc(tr(c.title))}</h1><p class="lead">${esc(tr(c.description))}</p>
      <p class="meta">${esc(t('course.progress', { done: doneCount(c), total: c.lessons.length }))}</p>${bar(doneCount(c), c.lessons.length)}
      <h2>${esc(t('course.lessons'))}</h2>
      <ul class="list">${c.lessons.map((l) => `<li><a class="row" href="#/lesson/${esc(c.id)}/${esc(l.id)}"><span>${esc(tr(l.title))}</span><span class="meta">${lessonDone(c, l) ? '✓ ' + esc(t('lesson.completed')) : esc(t('min', { n: l.minutes }))}</span></a></li>`).join('')}</ul>
      ${q ? `<h2>${esc(t('course.quiz'))}</h2><ul class="list"><li><a class="row" href="#/quiz/${esc(c.id)}"><span>${esc(tr(q.title))}</span><span class="meta">${esc(t('count.questions', { n: q.questions.length }))}</span></a></li></ul>` : ''}`,
  };
}

export function lesson({ cid, lid }) {
  const c = C.getCourse(cid);
  const idx = c ? c.lessons.findIndex((l) => l.id === lid) : -1;
  if (idx < 0) return notFound();
  const l = c.lessons[idx], prev = c.lessons[idx - 1], next = c.lessons[idx + 1];
  const { value, lang } = pick(l.content);
  const done = lessonDone(c, l);
  const notice = lang && lang !== getLang() ? `<p class="notice">${esc(t('notice.fallback', { lang: NAMES[getLang()], shown: NAMES[lang] }))}</p>` : '';
  return {
    title: tr(l.title),
    html: `<p class="crumbs"><a href="#/course/${esc(c.id)}">${esc(tr(c.title))}</a></p>
      <h1>${esc(tr(l.title))}</h1>${notice}
      <div class="prose">${blocks(value || [])}</div>
      <div class="actions"><button type="button" class="btn" id="done" ${done ? 'disabled' : ''}>${esc(done ? '✓ ' + t('lesson.completed') : t('lesson.done'))}</button>${l.quiz ? `<a class="btn ghost" href="#/quiz/${esc(c.id)}/${esc(l.id)}">${esc(t('lesson.practice', { n: l.quiz.questions.length }))}</a>` : ''}</div>
      <nav class="pager" aria-label="${esc(t('course.lessons'))}">
        ${prev ? `<a class="btn ghost" href="#/lesson/${esc(c.id)}/${esc(prev.id)}">← ${esc(t('lesson.prev'))}</a>` : '<span></span>'}
        ${next ? `<a class="btn ghost" href="#/lesson/${esc(c.id)}/${esc(next.id)}">${esc(t('lesson.next'))} →</a>`
               : c.quiz ? `<a class="btn" href="#/quiz/${esc(c.id)}">${esc(t('lesson.toQuiz'))}</a>` : `<a class="btn ghost" href="#/course/${esc(c.id)}">${esc(t('lesson.back'))}</a>`}
      </nav>`,
    after(root) {
      const b = root.querySelector('#done');
      b.onclick = () => { game.recordLesson(c.id, l.id); b.disabled = true; b.textContent = '✓ ' + t('lesson.completed'); };
    },
  };
}

export function quiz({ cid }) {
  const c = C.getCourse(cid);
  if (!c?.quiz) return notFound();
  return {
    title: tr(c.quiz.title),
    html: `<p class="crumbs"><a href="#/course/${esc(c.id)}">${esc(tr(c.title))}</a></p><h1>${esc(tr(c.quiz.title))}</h1><div class="panel" id="quiz"></div>`,
    after: (root) => runQuiz(root.querySelector('#quiz'), c),
  };
}

export function quizLesson({ cid, lid }) {
  const c = C.getCourse(cid), l = c?.lessons.find((x) => x.id === lid);
  if (!l?.quiz) return notFound();
  return {
    title: tr(l.quiz.title),
    html: `<p class="crumbs"><a href="#/lesson/${esc(cid)}/${esc(lid)}">${esc(tr(l.title))}</a></p><h1>${esc(tr(l.quiz.title))}</h1><div class="panel" id="quiz"></div>`,
    after: (root) => runQuiz(root.querySelector('#quiz'), c, l.quiz, `${cid}/${lid}`),
  };
}

export function flashcards({ id }) {
  const d = C.getDeck(id);
  if (!d) return notFound();
  return {
    title: tr(d.title),
    html: `<p class="crumbs"><a href="#/practice">${esc(t('nav.practice'))}</a></p><h1>${esc(tr(d.title))}</h1><div class="panel" id="cards"></div>`,
    after: (root) => runCards(root.querySelector('#cards'), d),
  };
}

export function practice() {
  const quizzes = C.courses.filter((c) => c.quiz);
  const row = (href, title, right) => `<li><a class="row" href="${href}"><span>${esc(title)}</span><span class="meta">${esc(right)}</span></a></li>`;
  return {
    title: t('nav.practice'),
    html: `<h1>${esc(t('nav.practice'))}</h1><p class="lead">${esc(t('practice.text'))}</p>
      <h2>${esc(t('practice.quizzes'))}</h2>
      <ul class="list">${quizzes.map((c) => { const r = store.state.quizzes[c.id]; return row(`#/quiz/${c.id}`, tr(c.quiz.title), r ? t('practice.best', { score: r.best, total: r.total }) : t('practice.new')); }).join('')}</ul>
      <ul class="list">${C.courses.flatMap((c) => c.lessons.filter((l) => l.quiz).map((l) => { const r = store.state.quizzes[`${c.id}/${l.id}`]; return row(`#/quiz/${c.id}/${l.id}`, tr(l.quiz.title), r ? t('practice.best', { score: r.best, total: r.total }) : t('practice.new')); })).join('')}</ul>
      <h2>${esc(t('practice.flashcards'))}</h2>
      <ul class="list">${C.decks.map((d) => row(`#/flashcards/${d.id}`, tr(d.title), t('count.cards', { n: d.cards.length }))).join('')}</ul>`,
  };
}

export function library() {
  return {
    title: t('nav.library'),
    html: `<h1>${esc(t('nav.library'))}</h1><p class="lead">${esc(t('library.text'))}</p>
      <div class="grid">${C.library.map((a) => `<article class="card"><p class="eyebrow">${esc(catTitle(a.category))}</p><h3><a href="#/article/${esc(a.id)}">${esc(tr(a.title))}</a></h3><p>${esc(tr(a.summary))}</p></article>`).join('')}</div>`,
  };
}

export function article({ id }) {
  const a = C.getArticle(id);
  if (!a) return notFound();
  const { value, lang } = pick(a.content);
  const notice = lang && lang !== getLang() ? `<p class="notice">${esc(t('notice.fallback', { lang: NAMES[getLang()], shown: NAMES[lang] }))}</p>` : '';
  return {
    title: tr(a.title),
    html: `<p class="crumbs"><a href="#/library">${esc(t('nav.library'))}</a></p><p class="eyebrow">${esc(catTitle(a.category))}</p><h1>${esc(tr(a.title))}</h1>${notice}<div class="prose">${blocks(value || [])}</div>`,
  };
}

export function explore() {
  return {
    title: t('nav.explore'),
    html: `<h1>${esc(t('nav.explore'))}</h1><p class="lead">${esc(t('explore.text'))}</p>
      <div class="grid">${C.categories.map((cat) => {
        const n = C.courses.filter((c) => c.category === cat.id).length;
        const m = C.library.filter((a) => a.category === cat.id).length;
        const body = `<div class="card-icon" aria-hidden="true">${esc(cat.icon)}</div><h3>${n ? `<a href="#/courses?cat=${esc(cat.id)}">${esc(tr(cat.title))}</a>` : esc(tr(cat.title))}</h3><p>${esc(tr(cat.description))}</p>`;
        return `<article class="card ${n ? '' : 'soon'}">${body}<p class="meta">${n ? esc(t('count.courses', { n })) + (m ? ' · ' + esc(t('count.articles', { n: m })) : '') : '<span class="badge">' + esc(t('explore.soon')) + '</span>'}</p></article>`;
      }).join('')}</div>`,
  };
}

export function challenges() {
  const day = game.dayData();
  return {
    title: t('nav.challenges'),
    html: `<h1>${esc(t('nav.challenges'))}</h1><p class="lead">${esc(t('challenges.text'))}</p>
      <ul class="list">${C.challenges.map((ch) => {
        const v = Math.min(day[ch.kind] || 0, ch.target), ok = day.claimed.includes(ch.id);
        return `<li class="card"><h3>${esc(tr(ch.title))} <span class="badge ${ok ? 'gold' : ''}">+${ch.xp} XP</span></h3>
          <p class="meta">${esc(ok ? '✓ ' + t('challenges.done') : t('challenges.progress', { value: v, target: ch.target }))}</p>${bar(v, ch.target)}</li>`;
      }).join('')}</ul>
      <p class="muted">${esc(t('challenges.reset'))}</p>`,
  };
}

export function progress() {
  const s = store.state, lv = game.levelInfo();
  return {
    title: t('nav.progress'),
    html: `<h1>${esc(t('nav.progress'))}</h1>
      <section class="panel level-box"><h2 style="margin-top:0">${esc(t('level', { n: lv.level }))} · ${fmt(s.xp)} XP</h2>
        <p class="meta">${esc(t('progress.toNext', { n: lv.per - lv.into }))}</p>${bar(lv.into, lv.per)}</section>
      <div class="stats">
        <div class="stat"><b>${Object.keys(s.lessons).length}</b><span>${esc(t('progress.lessons'))}</span></div>
        <div class="stat"><b>${Object.keys(s.quizzes).length}</b><span>${esc(t('progress.quizzes'))}</span></div>
        <div class="stat"><b>${s.correct}</b><span>${esc(t('progress.correct'))}</span></div>
        <div class="stat"><b>${store.currentStreak()}</b><span>${esc(t('progress.streak'))}</span></div>
      </div>
      <h2>${esc(t('progress.achievements'))}</h2>
      <div class="ach-grid">${C.achievements.map((a) => { const got = s.achievements[a.id]; return `<div class="ach ${got ? '' : 'locked'}"><div class="ic" aria-hidden="true">${esc(a.icon)}</div><strong>${esc(tr(a.title))}</strong><p class="meta" style="margin:0">${esc(tr(a.desc))}</p><p class="meta" style="margin:4px 0 0">${esc(got ? '✓ ' + t('progress.unlocked') : t('progress.locked'))}</p></div>`; }).join('')}</div>
      <h2>${esc(t('progress.data'))}</h2><p class="muted">${esc(t('progress.privacy'))}</p>
      <div class="actions">
        <button type="button" class="btn" id="exp">${esc(t('progress.export'))}</button>
        <label class="btn ghost" for="imp" style="cursor:pointer">${esc(t('progress.import'))}</label>
        <input type="file" id="imp" accept="application/json,.json" class="sr">
        <button type="button" class="btn ghost" id="rst">${esc(t('progress.reset'))}</button>
      </div><p id="msg" class="muted" role="status"></p>`,
    after(root) {
      const msg = root.querySelector('#msg');
      root.querySelector('#exp').onclick = () => store.exportFile();
      root.querySelector('#imp').onchange = async (e) => {
        const f = e.target.files[0]; if (!f) return;
        try { store.importText(await f.text()); document.dispatchEvent(new Event('qazyna:refresh')); toast(t('progress.importOk')); }
        catch { msg.textContent = t('progress.importErr'); }
      };
      root.querySelector('#rst').onclick = () => { if (confirm(t('progress.resetConfirm'))) { store.reset(); document.dispatchEvent(new Event('qazyna:refresh')); } };
    },
  };
}

export function search(_, q) {
  const term = (q.q || '').trim().toLowerCase();
  const hits = [];
  if (term) {
    C.courses.forEach((c) => {
      if ((allText(c.title) + ' ' + allText(c.description)).includes(term)) hits.push([`#/course/${c.id}`, tr(c.title), t('nav.courses')]);
      c.lessons.forEach((l) => { if ((allText(l.title) + ' ' + bodyText(l.content)).includes(term)) hits.push([`#/lesson/${c.id}/${l.id}`, tr(l.title), tr(c.title)]); });
    });
    C.library.forEach((a) => { if ((allText(a.title) + ' ' + allText(a.summary) + ' ' + bodyText(a.content)).includes(term)) hits.push([`#/article/${a.id}`, tr(a.title), t('nav.library')]); });
    C.decks.forEach((d) => { if ((allText(d.title) + ' ' + d.cards.map((x) => allText(x.front) + ' ' + allText(x.back)).join(' ')).includes(term)) hits.push([`#/flashcards/${d.id}`, tr(d.title), t('practice.flashcards')]); });
  }
  return {
    title: t('search.title', { q: q.q || '' }),
    html: `<h1>${esc(t('search.title', { q: q.q || '' }))}</h1>${hits.length ? `<ul class="list">${hits.map(([h, a, b]) => `<li><a class="row" href="${esc(h)}"><span>${esc(a)}</span><span class="meta">${esc(b)}</span></a></li>`).join('')}</ul>` : `<p class="muted">${esc(t('search.none'))}</p>`}`,
  };
}
