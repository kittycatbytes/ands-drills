# A&DS Drills

A game of rounds for array, matrix, set, and map methods, for building and locating cells in a matrix, and for `for`, `while`, `do...while`, `for...of`, and `for...in`. You pick which sections to include and take a quiz of 10, 15, or 20. Each round is a before/after board or a choice of which line produced the board. Points add up across quizzes. A name goes on the scoreboard only after Google sign-in.

Scores are stored in Postgres. With no `DATABASE_URL`, the dev server uses a local Postgres database in `data/pglite`. Set `DATABASE_URL` to use a hosted database instead. Google sign-in reads `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The local redirect URL is `http://127.0.0.1:5173/api/auth/google/callback`. The public site is [https://adsdrills.vercel.app](https://adsdrills.vercel.app), and its redirect URL is `https://adsdrills.vercel.app/api/auth/google/callback`.

```bash
npm install
npm run dev
npm run check
```
