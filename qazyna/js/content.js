// content.js — loads all learning content from JSON files in /content.
import { LANGS } from './i18n.js';

export let categories = [], courses = [], library = [], decks = [], achievements = [], challenges = [];

const json = async (path) => {
  const r = await fetch(path);
  if (!r.ok) throw new Error(`${path} (${r.status})`);
  return r.json();
};

export async function load() {
  const [cats, ids, lib, dk, ach, ch] = await Promise.all([
    json('content/categories.json'), json('content/courses.json'), json('content/library.json'),
    json('content/flashcards.json'), json('content/achievements.json'), json('content/challenges.json'),
  ]);
  categories = cats; library = lib; decks = dk; achievements = ach; challenges = ch;
  // One broken course file must not break the whole site: skip it and report in the console.
  const loaded = await Promise.all(ids.map((id) => json(`content/courses/${id}.json`).catch((e) => { console.error('Course skipped:', e.message); return null; })));
  courses = loaded.filter(Boolean);
}

export const getCourse = (id) => courses.find((c) => c.id === id);
export const getDeck = (id) => decks.find((d) => d.id === id);
export const getArticle = (id) => library.find((a) => a.id === id);
export const getCategory = (id) => categories.find((c) => c.id === id);
// A course is "available" in a language only if EVERY lesson has text in it.
export const courseLangs = (c) => LANGS.filter((l) => c.lessons.every((x) => x.content?.[l]?.length));
