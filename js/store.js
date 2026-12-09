// store.js — saves learner progress. Only this file touches localStorage.
// To add a backend later, write another adapter with load()/save() that talks to an API.
const PROGRESS_KEY = 'qazyna.progress.v1';
const SETTINGS_KEY = 'qazyna.settings';

const adapter = {
  load() { try { return JSON.parse(localStorage.getItem(PROGRESS_KEY)); } catch { return null; } },
  save(data) { try { localStorage.setItem(PROGRESS_KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ } },
};

const fresh = () => ({
  version: 1, xp: 0, correct: 0,
  lessons: {},      // "courseId/lessonId": date completed
  quizzes: {},      // "courseId": {best, total, perfect, attempts}
  flashcards: {},   // "deckId": date of last XP reward
  streak: { last: null, count: 0, best: 0 },
  achievements: {}, // "id": date unlocked
  daily: {},        // "YYYY-MM-DD": {lessons, questions, quizzes, cards, claimed: []}
});

export let state = Object.assign(fresh(), adapter.load() || {});

const pad = (n) => String(n).padStart(2, '0');
const dateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => dateStr(new Date());
export const save = () => adapter.save(state);

export function touchStreak() {
  const s = state.streak, now = today();
  if (s.last === now) return;
  const y = new Date(); y.setDate(y.getDate() - 1);
  s.count = s.last === dateStr(y) ? s.count + 1 : 1;
  s.last = now;
  s.best = Math.max(s.best, s.count);
}
// A streak is "alive" only if the last activity was today or yesterday.
export function currentStreak() {
  const y = new Date(); y.setDate(y.getDate() - 1);
  return [today(), dateStr(y)].includes(state.streak.last) ? state.streak.count : 0;
}

// Settings (language, theme) are kept separately from progress.
export const settings = {
  get() { try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch { return {}; } },
  set(patch) { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings.get(), ...patch })); } catch {} },
};

// Backup: download / restore progress as a JSON file.
export function exportFile() {
  const data = { app: 'qazyna', version: 1, exportedAt: new Date().toISOString(), progress: state };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `qazyna-progress-${today()}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}
export function importText(text) {
  const data = JSON.parse(text); // throws on invalid JSON
  if (data?.app !== 'qazyna' || typeof data.progress !== 'object' || data.progress === null) throw new Error('Not a Qazyna file');
  state = Object.assign(fresh(), data.progress);
  save();
}
export function reset() { state = fresh(); save(); }
