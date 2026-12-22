# Kivora

**Learn Sui. Get roasted. Beat your friends.**

Kivora is a game that teaches Sui, Walrus and Seal in plain language. You take short lessons, pass a quiz after each one, then battle Kivo, a rude pufferfish who has opinions about your answers.

Built for CLAY Hackathon III.

## What works today

- A 14-lesson course on Sui, wallets, Walrus and Seal, with a course outline
- A quiz after every lesson: choose, true or false, match the pairs, and put the words in order. Missed questions come back at the end
- A timed battle to finish each level, and a boss fight in Kivo's Cave
- An explanation for every answer, and a link to the official guide each lesson came from
- Hearts, combos, two power-ups, stars, XP, ranks and a daily streak
- Three roast levels: Mild, Rude and Full Madness (which swears)
- Battle links: finish five questions, share the link on X, and your friend gets the same five
- Your own picture, or a random pufferfish

## What comes next

- [ ] Kivo's live AI: lessons made for you, and roasts that remember your mistakes
- [ ] Sign in with Google through zkLogin
- [ ] A commitment deposit on Sui Testnet that you get back when you finish
- [ ] Battle results and a certificate on Sui
- [ ] Private learning memory on Walrus, locked with Seal
- [ ] A shared leaderboard
- [ ] Mystic Yeti NFTs as player pictures

Nothing is stored on Sui or Walrus yet.

## Run it

You need Node 22.18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm test           # scoring, questions and battle links
npm run typecheck
npm run build
```

To run it in production, set `CHALLENGE_SECRET` (see `.env.example`).

## How battle links work

A link carries the five questions, the player's name, their fish and their score. The server works out the score from the answers and signs the link, so editing the score breaks it.

The answers are checked in the player's browser first, so someone technical could still find them. That is fine between friends, and it will move to the server before the shared leaderboard arrives.

## Where things are

| Folder | What's inside |
|---|---|
| `lib/course.ts` | The lessons and their quizzes |
| `lib/questions.ts` | Battle questions, roasts and levels |
| `lib/roasts.ts` | Kivo's other lines |
| `lib/game.ts` | Dealing and scoring |
| `lib/challenge.ts` | Making and checking battle links |
| `lib/fish.ts` | Draws every pufferfish |
| `components/` | The screens |
