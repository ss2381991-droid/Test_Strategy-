# Tester's Handbook

An interactive book on manual, functional, automation, API, performance, mobile, database and accessibility testing, with quizzes, interview questions and a resume builder. Installable on Android and iPhone, and works offline after the first visit.

## Publish
Repository **Settings → Pages → Deploy from a branch → main / (root)**. The app opens at
https://ss2381991-droid.github.io/Test_Strategy-/

## Install
- **Android (Chrome):** open the link, then menu → Add to Home screen / Install app.
- **iPhone (Safari):** open the link, tap Share → Add to Home Screen.

## API practice
Needs Node.js, no packages: `node api-server.js`, then open http://localhost:3000/health.
Import `api-collection.json` and `api-environment.json` into Postman and pick the "QA Practice local" environment.
The server has 2 planted bugs to find.

## AI testing

The app has an **AI Testing** tab. Practice files:

- `ai-bot.js`: a rule-based practice chatbot with planted flaws (no real AI, no network).
- `ai-eval.js`: run `node ai-eval.js`. Several checks fail on purpose.
- `promptfooconfig.yaml`: template for evaluating a real model (needs an API key; not run here).

## Other practice files

- `sqli.py`: safe, in-memory SQL injection demo.
- `git-practice.sh`: creates a merge conflict to resolve. Run it in an empty folder.
- `etl.sql`: source and target tables with planted migration defects.
