import Sanscript from "@indic-transliteration/sanscript";

const DEVANAGARI = /[\u0900-\u097F]/;

/** Devanagari to plain Latin letters, close to how people type it. */
function romanize(text) {
  const iast = Sanscript.t(
    text.normalize("NFD")
      .replace(/\u093C/g, "") // without nukta: ज़ → ज
      .replace(/\u0901/g, "\u0902") // chandrabindu like anusvara: हाँ → हां
      .replaceAll("ॐ", "ओम"),
    "devanagari",
    "iast"
  ).normalize("NFC");

  return iast
    // The "a" after a last consonant isn't spoken: जय is jay, not jaya
    .replace(/([^\saāiīuūeoṛ])a(?!\p{L})/gu, "$1")
    .replace(/jñ/g, "gy")
    .replace(/ṛ/g, "ri")
    .replace(/[śṣ]/g, "sh")
    .replace(/[ṃṁ]/g, "n")
    .replace(/ḥ/g, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036F]/g, "");
}

/**
 * Turns a word into a key for how it sounds, so that the ways to write it give
 * the same key: श्याम, shyam, shyaam and shyama are all "sim". Keys are only for
 * comparing with each other. The order of the steps matters.
 */
function soundKey(word) {
  const key = word
    // Consonants with several spellings, and aspirates (bh → b)
    .replace(/ph|f/g, "p")
    .replace(/x/g, "ks")
    .replace(/q/g, "k")
    .replace(/z/g, "j")
    .replace(/w/g, "v")
    .replace(/c+h*/g, "c")
    .replace(/([bdgjkst])h+/g, "$1")
    // Vowels: long and short alike, ai/ay/aayi → e, au/ao → o
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/([a-z])\1+/g, "$1")
    .replace(/a(y?[ie]+|y(?![aeiou]))/g, "e")
    .replace(/a[uo]+|ou/g, "o")
    .replace(/e[iy](?![aeiou])/g, "e")
    .replace(/y/g, "i")
    // Nasals before a consonant: sanvre → savre
    .replace(/[nm](?=[bcdgjklprstv])/g, "")
    // The "a" that Devanagari implies is often not typed, or not told from "aa"
    .replace(/(?!^)a/g, "")
    // Again for n, now that janaki and janki are alike
    .replace(/(?!^)n(?=[bcdgjklprstv])/g, "")
    // Nasal endings: mein → me
    .replace(/([eo])n$/, "$1");
  return key;
}

/** The words of a text in Hindi, Hinglish or English, in lowercase Latin letters. */
export function latinWords(text) {
  if (!text) return [];
  const latin = DEVANAGARI.test(text) ? romanize(text) : text;
  return latin.toLowerCase().replace(/['’]/g, "").match(/[a-z]+|[0-9]+/g) ?? [];
}

/** The words of a text as sound keys. */
export function soundKeys(text) {
  return latinWords(text).map(soundKey);
}
