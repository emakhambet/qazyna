// game.js — XP, levels, streaks, achievements, daily challenges.
// Rules live in config/site.json and content/achievements.json, content/challenges.json.
import * as store from './store.js';
import * as content from './content.js';

let cfg;
const listeners = [];
export const setConfig = (c) => { cfg = c; };
export const on = (fn) => listeners.push(fn);
const emit = (e) => listeners.forEach((f) => f(e));

export function levelInfo(xp = store.state.xp) {
  const per = cfg.xpPerLevel;
  return { level: Math.floor(xp / per) + 1, into: xp % per, per };
}

// Today's counters (used by daily challenges). Old days are removed so storage stays small.
export function dayData() {
  const s = store.state, d = store.today();
  s.daily[d] ??= { lessons: 0, questions: 0, quizzes: 0, cards: 0, claimed: [] };
  Object.keys(s.daily).sort().slice(0, -14).forEach((k) => delete s.daily[k]);
  return s.daily[d];
}

function addXp(n) {
  if (n > 0) { store.state.xp += n; emit({ type: 'xp', n }); }
}

function stats() {
  const s = store.state;
  return {
    lessons: Object.keys(s.lessons).length,
    quizzes: Object.keys(s.quizzes).length,
    perfect: Object.values(s.quizzes).filter((q) => q.perfect).length,
    streak: s.streak.best, xp: s.xp, correct: s.correct,
  };
}

// Check challenges and achievements after every learning action.
function evaluate() {
  const s = store.state, day = dayData();
  for (const ch of content.challenges) {
    if (!day.claimed.includes(ch.id) && (day[ch.kind] || 0) >= ch.target) {
      day.claimed.push(ch.id);
      addXp(ch.xp);
      emit({ type: 'challenge', item: ch });
    }
  }
  const st = stats();
  for (const a of content.achievements) {
    if (!s.achievements[a.id] && st[a.type] >= a.value) {
      s.achievements[a.id] = store.today();
      emit({ type: 'achievement', item: a });
    }
  }
  store.save();
}

export function recordLesson(courseId, lessonId) {
  const s = store.state, key = `${courseId}/${lessonId}`;
  if (s.lessons[key]) return 0; // XP only for the first completion
  s.lessons[key] = store.today();
  store.touchStreak();
  addXp(cfg.xp.lesson);
  dayData().lessons++;
  evaluate();
  return cfg.xp.lesson;
}

export function recordQuiz(courseId, score, total) {
  const s = store.state;
  const prev = s.quizzes[courseId] || { best: 0, perfect: false, attempts: 0 };
  const perfect = score === total;
  // XP only for IMPROVING your best score, so repeating a quiz cannot be farmed.
  let gain = Math.max(0, score - prev.best) * cfg.xp.perCorrect;
  if (perfect && !prev.perfect) gain += cfg.xp.perfectBonus;
  s.quizzes[courseId] = { best: Math.max(prev.best, score), total, perfect: prev.perfect || perfect, attempts: prev.attempts + 1 };
  s.correct += score;
  store.touchStreak();
  addXp(gain);
  const day = dayData(); day.questions += total; day.quizzes++;
  evaluate();
  return gain;
}

export function recordCards(deckId, count) {
  const s = store.state;
  store.touchStreak();
  dayData().cards += count;
  let gain = 0;
  if (s.flashcards[deckId] !== store.today()) { // XP once per deck per day
    s.flashcards[deckId] = store.today();
    gain = cfg.xp.flashcards;
    addXp(gain);
  }
  evaluate();
  return gain;
}
