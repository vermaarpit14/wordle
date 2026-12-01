Structure
  public/index.html   the only thing the browser can download
  api/                server code (answer is encrypted, guesses are checked here)
  data/valid.json     your full word list (array of words). Never served to users.
  data/answers.json   common words the game picks the secret word from
  vercel.json         serves only /public, bundles /data with the API

Deploy on Vercel: deploy this folder, then add env var WORD_SECRET (long random string) and redeploy.
Local test: npx vercel dev
