import assert from "node:assert/strict";
import { test } from "node:test";
import { soundKeys } from "./hinglish.js";
import { searchSongs } from "./songSearch.js";

const spellings = [
  "श्याम shyam shyaam shyama",
  "जय jai jay",
  "में mein me",
  "मैं main mai",
  "साँवरे sanware saanvre sawre",
  "फूल phool fool phul",
  "ज़िंदगी zindagi jindagi",
  "भाई bhai bhaai",
  "आई aayi aai",
  "गये gaye",
  "छोड़ chhod chod",
  "ज्ञान gyan gyaan",
  "तुम tum",
  "नाम naam nam",
  "कन्हैया kanhaiya kanhaiyaa",
  "मैया maiya maiyya",
  "कृष्ण krishna krishn",
  "राधे radhe radhey raadhe",
  "वृन्दावन vrindavan vrindaavan",
  "यहाँ yahan yahaan",
  "चले chale",
  "दुःख dukh",
  "गोविन्द govind govinda",
  "यशोदा yashoda yasoda",
  "ॐ om",
  "नाथ nath naath",
  "लाल lal laal",
  "बाबा baba",
];

for (const line of spellings) {
  test(`same sound: ${line}`, () => {
    const [first, ...others] = line.split(" ");
    for (const other of others) assert.deepEqual(soundKeys(other), soundKeys(first), other);
  });
}

test("common short words stay apart", () => {
  const keys = soundKeys("नाथ लाल पाप बाबा नाच ता ला पा");
  assert.equal(new Set(keys).size, keys.length);
});

const songs = [
  { id: "1", title: "राधे राधे जपो चले आएंगे बिहारी", lyrics: "राधे राधे जपो चले आएंगे बिहारी\nआएंगे बिहारी चले आएंगे बिहारी" },
  { id: "2", title: "Achyutam Keshavam", artist: "Vikram Hazra", lyrics: "Achyutam keshavam krishna damodaram\nRama narayanam janaki vallabham" },
  { id: "3", title: "साँवरे को दिल में बसा के तो देखो", lyrics: "साँवरे को दिल में बसा के तो देखो\nदुनिया से मन को हटा के तो देखो" },
  { id: "4", title: "मेरा आपकी कृपा से", lyrics: "मेरा आपकी कृपा से सब काम हो रहा है\nकरते हो तुम कन्हैया मेरा नाम हो रहा है" },
  { id: "5", title: "Choti Choti Gaiya", lyrics: "Choti choti gaiya chote chote gwal\nChoto so mero madan gopal" },
  { id: "6", title: "राधे श्याम", lyrics: "जय श्री राधे श्याम" },
  { id: "7", title: "बांसुरी बजाए", lyrics: "मोर मुकुट सिर पे सोहे" },
  { id: "8", title: "माखन चोर", lyrics: "नटखट नंदलाल" },
];
const ids = (query) => searchSongs(songs, query).map((song) => song.id);

const firstResults = {
  "radhe radhe japo": "1",
  "aayenge bihari": "1",
  "अच्युतम केशवम": "2",
  "achutam": "2",
  "vikram hazra": "2",
  "jaanki": "2",
  "sanware ko dil mein": "3",
  "sawre": "3",
  "mera aapki kripa se": "4",
  "karte ho tum kanhaiya": "4",
  "छोटी छोटी गैया": "5",
  "chhoti chhoti gaiya": "5",
  "radheshyam": "6",
  "radhe shyam": "6",
  "shy": "6",
  "bansuri": "7",
  "baansuri": "7",
  "flute": "7",
  "Flut": "7",
  "songs about flute": "7",
  "peacock crown": "7",
  "butter thief": "8",
};
for (const [query, id] of Object.entries(firstResults)) {
  test(`"${query}" finds song ${id} first`, () => assert.equal(ids(query)[0], id));
}

test("an unrelated search finds nothing", () => {
  assert.deepEqual(ids("despacito"), []);
  assert.deepEqual(ids("???"), []);
});

test("an edited song is searched by its new words", () => {
  assert.deepEqual(searchSongs([{ id: "1", title: "Hanuman Chalisa" }], "hanuman").length, 1);
});
