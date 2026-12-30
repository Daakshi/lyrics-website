import assert from "node:assert/strict";
import { test } from "node:test";
import { publicSlug, toLatin } from "./latinSlug.js";

test("Hindi reads naturally in Latin letters", () => {
  const words = {
    "राधे श्याम": "radhe shyam", कृष्ण: "krishna", करना: "karna", भगवान: "bhagvan", मदन: "madan",
    सांवरे: "sanvare", में: "mein", गाय: "gaay", ज्ञान: "gyan", "ॐ": "om", चंद्र: "chandra", भक्त: "bhakt",
    ज़िंदगी: "zindagi", संभल: "sambhal", "माँ": "maa", मां: "maa", "आ गया": "aa gaya", आते: "aate", "१२": "12",
  };
  for (const [hindi, latin] of Object.entries(words)) assert.equal(toLatin(hindi), latin);
});

// These are in links people have shared: a change here breaks them
test("addresses stay the same", () => {
  const slug = (slug, title = "") => publicSlug({ slug, title });
  assert.equal(
    slug("नंगे-पैरी-आंवा-दस-कि-देयेंगी-चोला-भी-लेयावा-दस-कि-देयेंगी"),
    "nange-pairi-aanva-das-ki-deyengi-chola-bhi-leyava-das-ki"
  );
  assert.equal(slug("राधे-राधे-2"), "radhe-radhe-2");
  assert.equal(slug("hare-krishna"), "hare-krishna");
  assert.equal(slug("-----------1779514102545", "मेरे श्याम!"), "mere-shyam");
  assert.equal(slug("1", "श्याम 1"), "shyam-1");
  assert.equal(slug("song-1780757232347", "जय श्री राधे"), "jay-shri-radhe");
  assert.equal(slug("song-1780757232347", "???"), "song-1780757232347");
});
