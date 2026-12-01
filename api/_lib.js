const crypto = require("crypto");

// Word lists live in /data (outside /public), so they are never served to the browser.
const asArray = d => Array.isArray(d) ? d : Array.isArray(d.words) ? d.words : Object.keys(d);
const clean = d => asArray(d).map(w => String(w).trim().toLowerCase()).filter(w => /^[a-z]{5}$/.test(w));
const ANSWERS = clean(require("../data/answers.json")); // common words the game can pick from
const VALID = new Set([...clean(require("../data/valid.json")), ...ANSWERS]); // every guess that is accepted

// The answer travels only inside this encrypted token. Without WORD_SECRET nobody can read it.
const key = () => crypto.createHash("sha256").update(process.env.WORD_SECRET || "set-WORD_SECRET-in-vercel").digest();
function seal(obj) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(JSON.stringify(obj)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64url");
}
function open(token) {
  try {
    const b = Buffer.from(String(token), "base64url");
    const d = crypto.createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString());
  } catch (e) { return null; }
}
function judge(g, a) {
  const res = Array(5).fill("ab"), pool = {};
  [...a].forEach((ch, i) => { if (g[i] === ch) res[i] = "ok"; else pool[ch] = (pool[ch] || 0) + 1; });
  [...g].forEach((ch, i) => { if (res[i] !== "ok" && pool[ch]) { res[i] = "pr"; pool[ch]--; } });
  return res;
}
const isWord = w => VALID.has(w);
const randomWord = () => ANSWERS[crypto.randomInt(ANSWERS.length)];
module.exports = { seal, open, judge, isWord, randomWord };
