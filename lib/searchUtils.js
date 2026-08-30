import Sanscript from "@indic-transliteration/sanscript";

/**
 * Cleans diacritics and special markers from IAST transliteration to yield a clean,
 * standard English representation of phonetic Devanagari sounds.
 */
export function cleanIAST(text) {
  if (!text) return "";
  let clean = text.toLowerCase();
  const diacriticsMap = {
    'ā': 'a',
    'ī': 'i',
    'ū': 'u',
    'ṛ': 'ri',
    'ṃ': 'n', // anusvara: nasal/dot sound often written as 'n' or 'm' in Hinglish
    'ḥ': 'h',
    'ś': 'sh',
    'ṣ': 'sh',
    'ñ': 'n',
    'ṅ': 'n',
    'ṭ': 't',
    'ḍ': 'd',
    'ṇ': 'n',
  };
  for (const [key, value] of Object.entries(diacriticsMap)) {
    clean = clean.replaceAll(key, value);
  }
  return clean;
}

/**
 * Phonetically normalizes Hinglish, Devanagari, and English words.
 * This maps interchangeable sounds (like w <-> v, ee <-> i, oo <-> u, sh <-> s)
 * to a canonical representation, neutralizing spelling variants for robust fuzzy search.
 */
export function normalizeHinglish(str) {
  if (!str) return "";
  let s = str.toLowerCase();
  
  // If it contains Devanagari script characters, transliterate first
  if (/[\u0900-\u097F]/.test(s)) {
    s = cleanIAST(Sanscript.t(s, "devanagari", "iast"));
  }
  
  // Standard Hinglish normalizations
  s = s.replace(/sh/g, "s");
  s = s.replace(/w/g, "v");
  s = s.replace(/ee/g, "i");
  s = s.replace(/oo/g, "u");
  s = s.replace(/aa/g, "a");
  s = s.replace(/y/g, "i");
  
  // Remove nasal consonants (n/m) before other consonants (e.g. sanwre -> savre)
  s = s.replace(/[nm](?=[bcdfghjklpqrstvxz])/g, "");
  
  // Normalize aspirated consonants (th -> t, dh -> d, etc.)
  s = s.replace(/th/g, "t");
  s = s.replace(/dh/g, "d");
  s = s.replace(/bh/g, "b");
  s = s.replace(/gh/g, "g");
  s = s.replace(/kh/g, "k");
  s = s.replace(/jh/g, "j");
  s = s.replace(/ch/g, "c");
  s = s.replace(/chh/g, "c");
  s = s.replace(/ph/g, "p");
  
  // Reduce duplicated characters to a single character (e.g. nnu -> nu, ooo -> o)
  s = s.replace(/(.)\1+/g, "$1");
  
  // Strip non-alphanumeric characters (keep spaces)
  s = s.replace(/[^a-z0-9 ]/g, "");
  
  return s.trim();
}

/**
 * Automatically generates a readable, standard Roman transliteration of a Devanagari string.
 */
export function generateTransliteration(title, lyrics = "") {
  const text = `${title || ""} ${lyrics || ""}`.trim();
  // Transliterate Devanagari to IAST and then clean diacritics
  const iast = Sanscript.t(text, "devanagari", "iast");
  return cleanIAST(iast);
}
