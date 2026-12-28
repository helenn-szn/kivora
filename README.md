# Kivora

**Learn Sui. Get roasted. Beat your friends.**

Kivora is a full course on Sui, Walrus and Seal, taught in plain language by Lofi the Yeti, who has no patience. Read a lesson, or join his live class and let him teach you out loud. Then he quizzes you, and yells when you're wrong.

Built for CLAY Hackathon III.

![Kivora's first page: Lofi the Yeti under the words "Learn Sui from a teacher who talks back"](docs/screenshots/landing.jpg)

## See it in two minutes

- **[Try a class](https://kivora-weld.vercel.app)** from the first page. No account needed
- **[For judges](https://kivora-weld.vercel.app/judge):** starts you one battle from the end of a course, on your own copy, so you can see the money come back and the certificate. A certificate earned this way says "Judge's preview" on it
- **[Check it on Sui](https://kivora-weld.vercel.app/sui):** every program, wallet and record, with links

## Screenshots

| Lofi teaches out loud | Lessons on real events |
|---|---|
| ![A live class, with Lofi talking beside a picture of coins on Sui](docs/screenshots/live-class.jpg) | ![A lesson page about Team Liquid moving 250 TB to Walrus](docs/screenshots/lesson.jpg) |
| **Ten questions against the clock** | **Finish, and your money comes back with a certificate** |
| ![A battle: a wrong answer in red, the right one in green, and Lofi's remark](docs/screenshots/battle.jpg) | ![The end of a course, with $20 returned and a certificate ready to claim](docs/screenshots/certificate.jpg) |

**On a phone**

| | | | |
|---|---|---|---|
| ![First page on a phone](docs/screenshots/phone-landing.jpg) | ![Live class on a phone](docs/screenshots/phone-live-class.jpg) | ![Lesson on a phone](docs/screenshots/phone-lesson.jpg) | ![Battle on a phone](docs/screenshots/phone-battle.jpg) |

## What works today

- **Nine courses, 58 lessons, 888 quiz questions:** the basics, staying safe, Walrus, Seal, money and apps, NFTs, AI agents, writing Sui code and Sui Basecamp. They go from "what is a blockchain?" to designing a whole app
- **Real events, not just theory:** ten lessons about things that really happened, such as Team Liquid's 250 TB on Walrus, the app that closed while its files stayed, Seal's 5-of-8 committee and the stolen key at Volo
- **Sui Basecamp:** a free course on what each one promised and what came true: Paris 2024, Dubai 2025 and Singapore 2026
- **Certificates on Sui Testnet:** finish a course and get a certificate in your own Sui wallet. It can't be sold or passed on, one player gets one per course, and Kivora pays the fee. Anyone can open its page, which reads it straight from Sui. The Move code and its tests are in `move/`
- **Every page shows the real thing:** over 250 visuals in `lib/shows.ts`: wallet screens, explorer records, comparisons, and real events with their source, from the $1.5 billion Bybit theft to the Myspace songs that vanished
- **Learning by doing, on Sui Testnet:** send your first SUI and read its receipt, put a public note on Walrus and read it back, then lock a note with Seal and open it with your wallet. Kivora checks each one on the network. The payment only counts if your own wallet really sent it
- **Your Lofi NFT as your face:** when you sign up, or later from your profile or wallet, connect a wallet that owns a Mystic Yeti, Lofi's own collection, and wear it, even if it sits in a kiosk. Popkins, Suiball and Aeon work too. Sign a free message and other players see it too: on the podium, in contests and in your battle links. The server checks the signature, asks Sui Mainnet who owns the NFT, and checks again each day you play (`supabase/functions/wear`)
- **Ask Lofi:** a live AI (Groq) that answers questions about Sui from the lessons, and remembers which quiz questions you got wrong. Needs `GROQ_API_KEY`
- **His voice:** recorded once with ElevenLabs and kept in `public/voice` (`tools/voice-script.mts` lists what to record, and `tools/cut-voice.py` cuts the recordings into passages). Live answers are read out by `/api/voice`, which only says what his AI just said. Needs `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`. Without them he uses the browser's voice
- **He remembers your mistakes:** a question you got wrong comes back the next time you take that lesson, and he can bring it up when you talk to him
- **Questions that follow how you're doing:** two right in a row brings a harder question, and a slip brings an easier one. He tells you when he does it. This is in written lessons
- **A memory only you can open:** Lofi remembers what you ask him and builds on it. Turn on the lock, and [Seal](https://seal-docs.wal.app/) encrypts it in your browser for your Sui wallet, and Walrus stores the locked file. Open it on another device with a signature. Any two of three independent key services must agree that it's your wallet, and the rule they check (`move-memory/`) was published so that nobody can change it, Kivora included. Nothing you ask is saved in Kivora's database
- **Shared leaderboard:** every player by XP, on the Contest page, with your own place on it
- **Sui wallet:** connect any Sui wallet on Testnet, see its balance, and deposit or withdraw test SUI
- **A free first lesson in every course,** then a commitment you get back when you finish, however long you take: 0.5 test SUI held on Sui Testnet, or $20 in test dollars if you have no wallet
- **Three skill levels:** beginner, intermediate or expert. Each gets its own path through the courses
- **Host a contest:** anyone can. Pick a name, a topic, 5 to 20 questions, how long each one lasts, when it starts, how long it runs, and a prize in test dollars for one winner or the top three. Then share the link or the six-letter code. Everyone gets the same questions and one try. The host can't play, and prizes nobody wins go back to them. Over 500 questions on eight topics, with Basecamp 2026 on its own and 2024 with 2025, and a host's next contest starts with ones their last three didn't use. The clock, the marking and the scores are kept in the database (the SQL files in `supabase/`)
- **Join with only a name:** open a contest link, type a name, pick a face and play. No email needed. To claim a prize or a badge afterwards, you create an account
- **Winner's badges on Sui Testnet:** when a contest ends, each of the top three can put a badge in their own Sui wallet, with their name, place and points on it. It can't be sold or passed on, and Kivora pays the fee. At least three people must have scored
- **Sign up:** Google or email, with a username nobody else has. Progress follows you to any device
- **The end of a course on one screen:** your money comes back and your certificate is ready, together
- **A quiz after every lesson:** at least 12 questions in every lesson, five at a time, so a second try is new. Choose one, true or false, match the pairs, put words in order, and tap the broken line of code. Missed questions come back at the end
- **Live class:** Lofi teaches the lesson out loud, with captions. Raise your hand to ask him anything about it, and he answers and carries on. Then he asks the questions, and you answer by speaking or tapping
- **Battles:** ten timed questions end each level, with a boss fight in the final
- **Battle links:** finish ten questions, share the link on X, and your friend gets the same ten. The podium shows friends you've really battled
- Nine badges, stars, XP, ranks and a daily streak
- Three roast levels: Mild, Rude and Full Madness. None of them swear

Every lesson links to where its facts came from: an official guide, or a report of the event. The working Move examples were compiled with the Sui compiler.

## What comes next

- [ ] Reset a forgotten password by email. It's built, and needs an email account to send from

## On Sui Testnet

- **Certificates and winners' badges:** `0x7d3534a1f9db1110696cb556cc70efcad7aa9f10521ae9693cad87fba71a1090`
- **Memory lock, for Seal:** `0x93d20f0c8c9d35ea838527ee6ce4d66d8065e7db2c0b7375b8aaa5040e00a912`
- **Course deposit:** `0xcbfe7ceb1b91c760af2415f64be6b534640d182632419590bd1b3b6b55bd2a0a`
- **Book of certificates and badges given out:** `0x4f275edf24720b4bb6b2846188e48909c0cb0fc86839df2af230b7054a260341`

The server checks your login and your saved progress before it issues a certificate. That progress is saved by your browser, so a certificate shows you finished the course in Kivora. It isn't an exam.

**A winner's badge** uses the same Move code as a certificate, with the contest's name where the course goes and the place where the level goes. It proves more than a certificate does: contest answers are marked in the database, never in the browser. The server reads the final scores from there and ignores any place or score a player sends. One player gets one badge per contest, and the book on Sui refuses a second. It can't tell whether one person played under several names, so treat it as a trophy, not proof of identity.

**The course deposit** is in `move-deposit/`, and it's published so that nobody can change it. A player's coins can only ever go back to the address that put them down. There's no deadline, nobody can take them early, and Kivora can't move them anywhere else. Kivora's server is what says a course is finished, so if Kivora ever shut down, coins still held would stay held. It's for Testnet's free coins only.

What you ask Lofi still goes to Groq at that moment, with a few related things you asked before, because they run his AI. Testnet's Walrus keeps a file for 53 days at most, and each save starts that again. Testnet's key services come with no promise to run forever, so the memory on your device stays the main copy.

## Run it

You need Node 22.18 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

```bash
npm test           # 96 checks on lessons, battles, contests, voice and more
npm run typecheck
npm run build
```

To run it in production, set `CHALLENGE_SECRET`. Lofi's live AI, his voice and the deposit on Sui each need settings of their own, all listed in `.env.example`.

## How battle links work

A link carries the questions, the player's name, their character and their score. The server works out the score from the answers and signs the link, so editing the score breaks it.

The answers are checked in the player's browser first, so someone technical could still find them. That is fine between friends, and it will move to the server before battles ever carry a prize. Contests already keep their answers on the server.

## How the live class works

In 30 lessons, including all of Sui Basecamp and the free lesson of every course, Lofi teaches in his own recorded voice. In the rest he uses the voice built into the player's phone or browser. Spoken answers use the browser's own speech recognition, which may send the sound to the browser maker's service. Kivora doesn't record anything. Without a voice or a microphone, classes fall back to captions and tapping.

## Where things are

| Folder | What's inside |
|---|---|
| `lib/lessons/` | The lessons. `events.ts` has the ones about real events |
| `lib/bank/` | More quiz questions, for beginners and for experts |
| `lib/shows.ts` | The picture on each lesson page |
| `lib/spoken.ts`, `public/voice/` | What Lofi says in his recorded classes, and the recordings |
| `lib/voice.ts`, `components/LiveClass.tsx` | Live classes: Lofi's voice, and understanding spoken answers |
| `lib/badges.ts` | Badges and how to earn them |
| `lib/questions.ts` | Battle questions, roasts and levels |
| `lib/roasts.ts` | Lofi's other lines |
| `lib/game.ts` | Dealing and scoring |
| `lib/challenge.ts` | Making and checking battle links |
| `lib/fish.ts` | Draws the characters players pick |
| `move/`, `move-deposit/`, `move-memory/` | The Sui programs: certificates and winners' badges, deposits and the memory lock |
| `supabase/` | The database: accounts, contests and the leaderboard |
| `components/` | The screens |
