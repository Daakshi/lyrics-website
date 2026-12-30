/**
 * What English words are called in bhajans, so that "flute" finds बांसुरी.
 * Any spelling will do, as the words are compared by sound.
 */
const HINDI_WORDS = {
  // Krishna and what goes with him
  flute: "बांसुरी बंसरी बंसी मुरली",
  peacock: "मोर मयूर",
  feather: "पंख",
  crown: "मुकुट मुकट ताज",
  butter: "माखन मक्खन",
  milk: "दूध",
  cow: "गाय गैया गौ",
  cows: "गाय गैया गौ",
  cowherd: "ग्वाला ग्वाल गोपाल",
  thief: "चोर",
  swing: "झूला झूले",
  anklet: "पायल पैंजनिया नूपुर घुंघरू",
  anklets: "पायल पैंजनिया नूपुर घुंघरू",
  chariot: "रथ",
  garland: "माला हार",
  dark: "सांवरा सांवरे सांवरिया श्याम काला",
  // Devotion
  god: "भगवान प्रभु ईश्वर हरि रब",
  lord: "प्रभु भगवान नाथ स्वामी",
  goddess: "देवी माता",
  devotion: "भक्ति",
  devotee: "भक्त",
  devotees: "भक्त भक्तों",
  prayer: "प्रार्थना अरदास विनती",
  worship: "पूजा आरती",
  temple: "मंदिर",
  blessing: "कृपा आशीर्वाद",
  grace: "कृपा मेहर",
  mercy: "कृपा दया मेहर",
  refuge: "शरण",
  shelter: "शरण सहारा",
  support: "सहारा",
  feet: "चरण चरणों",
  name: "नाम",
  vision: "दर्शन",
  sin: "पाप",
  sinner: "पापी",
  // Feelings
  love: "प्रेम प्यार प्रीत इश्क",
  heart: "दिल हृदय",
  mind: "मन",
  soul: "आत्मा रूह",
  life: "जीवन ज़िंदगी",
  happiness: "खुशी आनंद सुख",
  joy: "आनंद खुशी",
  peace: "शांति चैन",
  sorrow: "दुःख गम",
  pain: "दर्द पीड़ा",
  tears: "आंसू अश्क",
  dream: "सपना सपने ख्वाब",
  memory: "याद यादें",
  separation: "जुदाई विरह बिछोड़ा",
  crazy: "दीवाना दीवानी दीवाने पागल",
  // Family and friends
  mother: "मां मैया माता",
  father: "पिता बाबा",
  brother: "भाई भैया",
  sister: "बहन",
  friend: "यार सखा दोस्त मित्र सखी",
  child: "बालक लाल",
  king: "राजा",
  queen: "रानी",
  // The world around
  world: "दुनिया संसार जग जमाना",
  moon: "चांद चंदा चंद्र",
  sun: "सूरज सूर्य",
  star: "तारा तारे सितारा",
  stars: "तारे सितारे",
  sky: "आसमान गगन अंबर",
  river: "नदी",
  water: "पानी जल",
  boat: "नैया नाव कश्ती बेड़ा",
  rain: "बारिश बरसात सावन",
  flower: "फूल",
  flowers: "फूल फूलों",
  forest: "वन",
  garden: "बाग बगिया",
  village: "गांव",
  street: "गली",
  door: "दर द्वार दरवाजा",
  house: "घर",
  home: "घर",
  night: "रात रैन",
  morning: "सुबह सवेरा भोर",
  lamp: "दीप दीपक दीया ज्योति",
  color: "रंग",
  colour: "रंग",
  colors: "रंग",
  colours: "रंग",
  dance: "नाच नाचे नृत्य रास",
  festival: "त्योहार उत्सव",
  birthday: "जन्मदिन जन्म जन्माष्टमी",
  wedding: "विवाह शादी ब्याह",
  eyes: "आंखें अंखियां नैन नैना नयन",
  eye: "आंख नैन नयन",
  face: "मुखड़ा चेहरा मुख",
  smile: "मुस्कान मुस्कुराना हंसी",
  hand: "हाथ",
  beautiful: "सुंदर सोहना सोणा सलोना प्यारा",
  sweet: "मीठा मीठी मधुर",
};

const ENTRIES = Object.entries(HINDI_WORDS).map(([word, hindi]) => [word, hindi.split(" ")]);

/** The Hindi for an English word, also while it's being typed (from 4 letters). */
export function hindiFor(word) {
  if (Object.hasOwn(HINDI_WORDS, word)) return HINDI_WORDS[word].split(" ");
  if (word.length < 4) return [];
  return ENTRIES.filter(([english]) => english.startsWith(word)).flatMap(([, hindi]) => hindi);
}

/** Words that say what is searched for, not what's in it: "songs about the flute". */
export const FILLER_WORDS = new Set(["song", "songs", "lyrics", "about", "of", "and", "with"]);
