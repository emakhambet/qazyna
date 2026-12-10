// practice.js — the interactive parts: quiz runner and flashcard runner.
import { t, tr, fmt } from './i18n.js';
import { esc, bar } from './ui.js';
import * as game from './game.js';

// Quiz question types: "choice" (options + answer index) and "tf" (answer true/false).
export function runQuiz(el, course, quiz = course.quiz, key = course.id) {
  const qs = quiz.questions;
  let i = 0, score = 0;

  function show() {
    const q = qs[i];
    const opts = q.type === 'tf'
      ? [{ label: t('quiz.true'), ok: q.answer === true }, { label: t('quiz.false'), ok: q.answer === false }]
      : q.options.map((o, k) => ({ label: tr(o), ok: k === q.answer }));
    el.innerHTML = `
      <p class="meta">${esc(t('quiz.progress', { current: i + 1, total: qs.length }))}</p>
      ${bar(i, qs.length)}
      ${q.level ? `<p class="meta"><span class="badge gold">${esc(t('quiz.level' + q.level))}</span></p>` : ''}
      <h2 id="qt" tabindex="-1">${esc(tr(q.q))}</h2>
      <div class="options" role="group" aria-labelledby="qt">
        ${opts.map((o, k) => `<button type="button" class="opt" data-k="${k}">${esc(o.label)}</button>`).join('')}
      </div>
      <div id="fb" aria-live="polite"></div>`;
    el.querySelector('#qt').focus();
    el.querySelectorAll('.opt').forEach((b) => (b.onclick = () => answer(+b.dataset.k, opts, q)));
  }

  function answer(k, opts, q) {
    const ok = opts[k].ok;
    if (ok) score++;
    el.querySelectorAll('.opt').forEach((b, j) => {
      b.disabled = true;
      // Mark with a symbol too, so colour is not the only signal.
      if (opts[j].ok) { b.classList.add('right'); b.insertAdjacentText('beforeend', '  ✓'); }
      else if (j === k) { b.classList.add('wrong'); b.insertAdjacentText('beforeend', '  ✗'); }
    });
    const last = i + 1 >= qs.length;
    el.querySelector('#fb').innerHTML = `
      <p class="fb ${ok ? 'right' : 'wrong'}"><strong>${esc(ok ? t('quiz.correct') : t('quiz.wrong'))}</strong> ${esc(tr(q.explain))}</p>
      <button type="button" class="btn" id="next">${esc(last ? t('quiz.finish') : t('quiz.next'))}</button>`;
    const next = el.querySelector('#next');
    next.focus();
    next.onclick = () => { if (last) finish(); else { i++; show(); } };
  }

  function finish() {
    const gain = game.recordQuiz(key, score, qs.length);
    el.innerHTML = `
      <h2 tabindex="-1" id="res">${esc(t('quiz.result', { score, total: qs.length }))}</h2>
      <p>${esc(gain > 0 ? t('quiz.xpGained', { n: gain }) : t('quiz.noXp'))}</p>
      <div class="actions">
        <button type="button" class="btn" id="retry">${esc(t('quiz.retry'))}</button>
        <a class="btn ghost" href="#/course/${esc(course.id)}">${esc(t('lesson.back'))}</a>
        <a class="btn ghost" href="#/practice">${esc(t('nav.practice'))}</a>
      </div>`;
    el.querySelector('#res').focus();
    el.querySelector('#retry').onclick = () => { i = 0; score = 0; show(); };
  }
  show();
}

export function runCards(el, deck) {
  const cards = deck.cards;
  let i = 0, flipped = false;

  function show() {
    const c = cards[i];
    const last = i === cards.length - 1;
    el.innerHTML = `
      <p class="meta">${esc(t('flash.card', { current: i + 1, total: cards.length }))}</p>
      <div class="flash" id="face" tabindex="-1" aria-live="polite">${esc(flipped ? tr(c.back) : tr(c.front))}</div>
      <div class="actions">
        <button type="button" class="btn ghost" id="prev" ${i === 0 ? 'disabled' : ''}>${esc(t('flash.prev'))}</button>
        <button type="button" class="btn" id="flip">${esc(flipped ? t('flash.hide') : t('flash.show'))}</button>
        ${last ? `<button type="button" class="btn" id="finish">${esc(t('flash.finish'))}</button>`
               : `<button type="button" class="btn ghost" id="next">${esc(t('flash.next'))}</button>`}
      </div>`;
    el.querySelector('#flip').onclick = () => { flipped = !flipped; show(); el.querySelector('#flip').focus(); };
    el.querySelector('#prev').onclick = () => { i--; flipped = false; show(); };
    const n = el.querySelector('#next'); if (n) n.onclick = () => { i++; flipped = false; show(); };
    const f = el.querySelector('#finish'); if (f) f.onclick = done;
  }

  function done() {
    const gain = game.recordCards(deck.id, cards.length);
    el.innerHTML = `
      <h2 id="res" tabindex="-1">${esc(t('flash.done'))}</h2>
      <p>${esc(gain > 0 ? t('quiz.xpGained', { n: gain }) : t('quiz.noXp'))}</p>
      <div class="actions">
        <button type="button" class="btn" id="again">${esc(t('quiz.retry'))}</button>
        <a class="btn ghost" href="#/practice">${esc(t('nav.practice'))}</a>
      </div>`;
    el.querySelector('#res').focus();
    el.querySelector('#again').onclick = () => { i = 0; flipped = false; show(); };
  }
  show();
}
