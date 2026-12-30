/**
 * Song addresses in Latin letters: नंगे-पैरी → nange-pairi. Hindi ones turn into
 * %E0%A4%A8… when they're shared.
 *
 * Addresses of songs with a Hindi slug are worked out here each time. Changing the
 * outcome for a word changes those addresses and breaks links people have shared.
 */

const DEVANAGARI = /[\u0900-\u097F]/;

const CONSONANTS = {
  क: "k", ख: "kh", ग: "g", घ: "gh", ङ: "n", च: "ch", छ: "chh", ज: "j", झ: "jh", ञ: "n",
  ट: "t", ठ: "th", ड: "d", ढ: "dh", ण: "n", त: "t", थ: "th", द: "d", ध: "dh", न: "n",
  प: "p", फ: "ph", ब: "b", भ: "bh", म: "m", य: "y", र: "r", ल: "l", ळ: "l", व: "v",
  श: "sh", ष: "sh", स: "s", ह: "h",
};
const VOWELS = {
  अ: "a", आ: "aa", इ: "i", ई: "i", उ: "u", ऊ: "u", ऋ: "ri", ए: "e", ऐ: "ai", ओ: "o", औ: "au", ऑ: "o", ऍ: "e",
};
const VOWEL_SIGNS = {
  "ा": "aa", "ि": "i", "ी": "i", "ु": "u", "ू": "u", "ृ": "ri", "े": "e", "ै": "ai", "ो": "o", "ौ": "au", "ॉ": "o", "ॅ": "e",
};
const NUKTA = "\u093C";
const VIRAMA = "\u094D";

/** Splits a word into consonants with the vowel after them, like क् + आ. */
function syllables(word) {
  const units = [];
  for (const char of word.normalize("NFD")) {
    const last = units[units.length - 1];
    if (CONSONANTS[char]) units.push({ consonant: CONSONANTS[char], vowel: "a", implied: true });
    else if (VOWELS[char]) units.push({ consonant: "", vowel: VOWELS[char] });
    else if (char >= "०" && char <= "९") units.push({ consonant: String(char.charCodeAt(0) - 0x966), vowel: "" });
    else if (!DEVANAGARI.test(char)) units.push({ consonant: char, vowel: "" });
    else if (!last) continue;
    else if (VOWEL_SIGNS[char]) Object.assign(last, { vowel: VOWEL_SIGNS[char], implied: false });
    else if (char === VIRAMA) Object.assign(last, { vowel: "", implied: false, joined: true });
    else if (char === NUKTA) last.consonant = { j: "z", ph: "f" }[last.consonant] ?? last.consonant;
    else if (char === "ं" || char === "ँ") last.nasal = true;
  }
  return units;
}

/** Leaves out the "a" that is written but not spoken: करना is karna, नाम is naam. */
function dropSilentA(units) {
  const end = units.length - 1;
  const last = units[end];
  if (end > 0 && last.implied && !last.nasal) {
    const spoken = units[end - 1].joined && /^[rnmyvl]$/.test(last.consonant); // कृष्ण, चंद्र
    if (!spoken) last.vowel = "";
  }
  for (let i = end - 1; i > 0; i--) {
    const [before, unit, after] = [units[i - 1], units[i], units[i + 1]];
    if (
      unit.implied && !unit.nasal && !before.nasal && before.vowel &&
      after.vowel && after.consonant && after.consonant !== unit.consonant
    ) {
      unit.vowel = "";
    }
  }
}

function wordToLatin(word) {
  if (!DEVANAGARI.test(word)) return word;
  if (/^मा[ँं]$/.test(word)) return "maa";
  const units = syllables(word.replaceAll("ॐ", "ओम"));
  if (units.length === 0) return "";
  dropSilentA(units);

  return units
    .map(({ consonant, vowel, nasal }, i) => {
      const next = units[i + 1];
      // One "a" reads better, except in words like आते and गाय
      const long = (i === 0 && !consonant) || (next?.consonant === "y" && !next.vowel);
      const plain = vowel === "aa" && !long ? "a" : vowel;
      if (!nasal) return consonant + plain;
      if (!next && plain === "e") return `${consonant}ein`; // में
      return consonant + plain + (/^[pbm]/.test(next?.consonant ?? "") ? "m" : "n");
    })
    .join("")
    .replace(/jn(?=y?[aeiou])/g, (match, at) => (at === 0 && word.startsWith("ज्ञ") ? "gy" : match));
}

/** A text with its Hindi words in Latin letters. */
export function toLatin(text) {
  return text.replace(/[\u0900-\u0963\u0966-\u097F]+/g, wordToLatin).replace(/[।॥]/g, " ");
}

const MAX_LENGTH = 60;

/** Cuts a slug between words, keeping the number that tells equal titles apart. */
export function shortenSlug(slug) {
  if (slug.length <= MAX_LENGTH) return slug;
  const number = slug.match(/-\d+$/)?.[0] ?? "";
  const cut = slug.slice(0, MAX_LENGTH - number.length + 1);
  return cut.slice(0, cut.lastIndexOf("-")) + number;
}

function toSlug(text) {
  return shortenSlug(toLatin(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""));
}

// The one older song whose title gives an address that's taken: it was added twice
const TAKEN = { "----------1778982579954": "mai-jab-bhi-tujhe-dekhu-shyam-tujhse-tujhe-mangu-2" };

/**
 * The slug in a song's address. Latin ones are used as they are. Some older songs
 * have one without words, like ------1779514102545 or 1; they get theirs from the title.
 */
export function publicSlug({ slug, title }) {
  if (Object.hasOwn(TAKEN, slug)) return TAKEN[slug];
  if (DEVANAGARI.test(slug)) return toSlug(slug);
  if (/^-|^[\d-]+$|^song-\d{10,}$/.test(slug)) return toSlug(title ?? "") || slug;
  return slug;
}

/** Whether a slug from an address may be one that `publicSlug` made up. */
export function isLatinSlug(slug) {
  return /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug);
}
