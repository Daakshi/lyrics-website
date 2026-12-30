import { FILLER_WORDS, hindiFor } from "./englishWords.js";
import { latinWords, soundKeys } from "./hinglish.js";

const FIELDS = [
  { name: "title", weight: 4 },
  { name: "artist", weight: 2 },
  { name: "lyrics", weight: 1 },
];

// Turning lyrics into keys is the slow part, so keep them while a song is unchanged
const indexed = new Map();

function indexSong(song) {
  const source = FIELDS.map(({ name }) => song[name] ?? "").join("\n");
  const known = indexed.get(song.id);
  if (known?.source === source) return known;

  const fields = FIELDS.map(({ name, weight }) => {
    const keys = soundKeys(song[name]);
    return { weight, words: new Set(keys), joined: keys.join("") };
  });
  const entry = { source, fields };
  indexed.set(song.id, entry);
  return entry;
}

/** Whether one letter added, dropped or replaced turns `a` into `b`. */
function isOneEditApart(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let start = 0;
  while (start < a.length && a[start] === b[start]) start++;
  const skipA = a.length >= b.length ? 1 : 0;
  const skipB = b.length >= a.length ? 1 : 0;
  return a.slice(start + skipA) === b.slice(start + skipB);
}

/** How well a searched word is found among a field's words, from 0 to 1. */
function matchWord(key, words) {
  if (words.has(key)) return 1;
  let best = 0;
  for (const word of words) {
    if (word.startsWith(key)) return 0.8;
    // Short keys are too alike for guessing at typos
    if (key.length >= 4 && word.length >= 4 && isOneEditApart(key, word)) best = 0.5;
  }
  return best;
}

/** A search as words, each with its sound key and those of its translations. */
function parseQuery(query) {
  const words = latinWords(query);
  const telling = words.filter((word) => !FILLER_WORDS.has(word));
  return (telling.length > 0 ? telling : words).map((word) => ({
    key: soundKeys(word)[0],
    translations: soundKeys(hindiFor(word).join(" ")),
  }));
}

/** The best match of a searched word or, counting a little less, a translation. */
function matchTerm({ key, translations }, words) {
  const translated = translations.some((hindi) => words.has(hindi)) ? 0.9 : 0;
  return Math.max(matchWord(key, words), translated);
}

function scoreSong(terms, { fields }) {
  const joined = terms.map(({ key }) => key).join("");
  let score = 0;
  let found = 0;

  for (const term of terms) {
    const best = Math.max(...fields.map(({ words, weight }) => matchTerm(term, words) * weight));
    if (best > 0) found++;
    score += best / terms.length;
  }

  // The words in a row, however they're split up: radheshyam and radhe shyam
  let inARow = false;
  if (joined.length >= 4) {
    for (const field of fields) {
      if (field.joined.includes(joined)) {
        inARow = true;
        score += field.weight;
      }
    }
  }

  // A longer search may have one word in three that isn't in the song
  return inARow || found >= Math.ceil((terms.length * 2) / 3) ? score : 0;
}

/** The songs that match a search in Hindi, Hinglish or English, best first. */
export function searchSongs(songs, query) {
  const terms = parseQuery(query);
  if (terms.length === 0) return [];

  return songs
    .map((song) => ({ song, score: scoreSong(terms, indexSong(song)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ song }) => song);
}
