// Lesson questions also turn up in mixed battles and contests, away from their lesson. Some need clearer words there,
// and some only make sense right after the pages they were written for, or repeat another one, so those stay out.
// Both lists name a question by its lesson and its place in the quiz.

/** The same question, saying what it's about. The options and the answer don't change. */
export const CLEAR: Record<string, Record<number, string>> = {
  "camp-paris": { 4: "Sui's Mysticeti reached 390 milliseconds in tests. What did that measure?" },
  "camp-paris-build": { 8: "Why did Basecamp Paris spend so long on easy sign-in?" },
  "camp-paris-people": {
    1: "What was Evan Cheng's main point at Basecamp Paris?",
    4: "Why did Sui's team care about games in 2024?",
    5: "At Basecamp Paris, what were Panzerdogs and E4C: Fallen Arena?",
    8: "In 2024, Sui apps held close to $700 million. What does that mean?",
    11: "Which idea from Basecamp Paris came back strongly in Singapore?",
  },
  "camp-dubai": {
    3: "In 2025, over 10% of the money in Sui apps was Bitcoin. What does that tell you?",
    4: "What did Basecamp Dubai add to the story from Paris?",
    9: "Why does Sui present its tools as one stack?",
  },
  "camp-dubai-tools": { 9: "Ika was shown at Basecamp in May 2025 and opened in late July. What does that teach you?" },
  "camp-dubai-people": {
    0: "What was special about the SuiPlay0X1 console at Basecamp Dubai?",
    2: "What did 21Shares announce at Basecamp Dubai?",
    6: "How many SuiPlay0X1 consoles were in the first run?",
    10: "Which parts of the internet did Basecamp Dubai's opening talk want to replace?",
  },
  "camp-singapore": {
    3: "What was the prize in the trading contest at Basecamp 2026?",
    5: "Which of these was live on the day Basecamp 2026 announced it?",
    7: "Someone says \"Rooms launched at Basecamp 2026\". What's more accurate?",
    10: "What could you do in the AI Builder Lab at Basecamp 2026?",
    16: "Which conference was running alongside Basecamp 2026?",
    17: "How long after Hashi was announced on stage did it officially launch?",
  },
  "camp-agents": { 2: "In the Rooms demo at Basecamp 2026, what happened when an agent bid twice?" },
  "camp-dollars": {
    0: "Samsung's USDC news said 82 million. What does that number count?",
    5: "Why was holding only USDC on Sui once a problem?",
    17: "What did free dollar transfers on Sui change for app makers?",
  },
  "camp-bitcoin": {
    5: "Hashi's headline said \"$500 million committed\". What does that mean?",
    9: "What does the speed limit on Hashi's Guardian protect against?",
    13: "You deposit Bitcoin into Hashi. Roughly how long before your hBTC appears?",
  },
  "camp-speed": {
    2: "Sui's tunnels reached 40.6 million a second. What did CertiK's report say that number is not?",
    5: "In a tunnel, one side sends Sui an old update that suits them better. What can the other side do?",
    11: "Why does a tunnel go back to Sui at the end?",
    14: "The tunnels test aimed for 20 million a second and reached 40.6 million. By how much did it beat the target?",
    18: "Why would AI agents need millions of transactions?",
  },
  "camp-talks": {
    12: "What was the name of Adeniyi Abiodun's talk at Basecamp 2026?",
    13: "What was Richard Socher known for before Basecamp 2026?",
  },
  "safe-hack": {
    2: "Why did some people dislike the Cetus freeze, even though it helped?",
    6: "After the Cetus theft, how was about $162 million frozen?",
    8: "What did the Cetus vote on 29 May 2025 decide?",
  },
  "nft-kiosk": { 3: "Why do royalties hold up better in a Kiosk sale?" },
  "nft-closing": {
    0: "Why did the Abstract blockchain close?",
    1: "What happened to things left on the Abstract blockchain after 15 December 2026?",
    4: "When the Abstract blockchain closed, why were soulbound items a special problem?",
    5: "Who could switch the Abstract blockchain off?",
  },
  "agents-pay": { 9: "Sui Agent Payments opened in December 2026 as a beta. What does beta mean?" },
};

export const ALONE_NOT: Record<string, number[]> = {
  wallets: [0, 6], zklogin: [0], ptbs: [4, 8], networks: [5],
  staking: [6], deepbook: [0], combining: [2, 4, 5, 6, 9], "deepbook-app": [5, 7, 8, 9],
  blobs: [15, 18], pieces: [1], "storage-time": [13, 14], public: [12], "walrus-memory": [5, 8, 10],
  "key-servers": [1], rules: [18], "seal-committee": [5], "seal-apps": [1, 9, 10], "seal-treasury": [0, 9, 10],
  "move-functions": [10], "move-moving": [14], "move-abilities": [14], "move-checks": [3], "move-caps": [0], "move-testing": [14],
  "camp-paris": [5], "camp-agents": [8], "camp-speed": [15], "camp-talks": [14],
  "safe-scams": [6, 7, 9], "safe-sign": [3, 4, 7, 9], "safe-hack": [0, 9], "safe-volo": [5, 10],
  "nft-closing": [9], "agents-pay": [4], "agents-proof": [13, 16],
};
