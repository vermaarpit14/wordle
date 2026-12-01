const { seal, randomWord } = require("./_lib");

module.exports = (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({ token: seal({ w: randomWord(), n: 0 }) }); // the word is encrypted, never sent in plain text
};
