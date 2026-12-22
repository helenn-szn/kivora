export type Question = {
  text: string;
  /** The first option is always the right one. The game shuffles them. */
  options: [string, string, string, string];
  why: string;
  source: string;
  /** What Kivo says to a wrong answer: Mild, Rude, Full Madness. */
  roasts: [string, string, string];
};

export const QUESTIONS: Question[] = [
  {
    text: "What is Sui?",
    options: ["A blockchain","A phone company","A web browser","A type of bank card"],
    why: "Sui is a blockchain: a public record that many computers keep together.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "That was close to being an answer.",
      "You joined a Sui quiz without knowing what Sui is. Incredible confidence.",
      "What the hell was that answer?",
    ],
  },
  {
    text: "What do you use to pay fees on Sui?",
    options: ["SUI","Bitcoin","Phone credit","Nothing accepts payment"],
    why: "Fees on Sui are called gas, and you pay them in SUI.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "It has the same name as the network. Just saying.",
      "The answer was in the question. In the name. On the page.",
      "It's called SUI. On Sui. For fuck's sake.",
    ],
  },
  {
    text: "On Sui, everything you own is stored as what?",
    options: ["An object","A password","An email","A screenshot"],
    why: "Coins, tickets, game items: on Sui, each one is an object with an owner.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "Not quite. Think of things you can hold.",
      "You guessed, and it showed.",
      "That answer is an object too. An object of shame, damn it.",
    ],
  },
  {
    text: "What is Walrus for?",
    options: ["Storing files","Sending emails","Mining gold","Making passwords"],
    why: "Walrus stores big files like photos and videos across many computers.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "A fair guess, if you were asleep.",
      "It stores files. That answer belongs in the bin, not the storage.",
      "It stores shit safely. You just lost yours.",
    ],
  },
  {
    text: "You upload a photo to Walrus without locking it. Who can see it?",
    options: ["Anyone","Only you","Only your friends","Nobody"],
    why: "Files on Walrus are public by default. Lock them first if they're private.",
    source: "https://docs.wal.app/docs/data-security",
    roasts: [
      "Careful. That mistake has consequences.",
      "Please stay away from other people's photos.",
      "Congratulations, your private photo is now everyone's damn wallpaper.",
    ],
  },
  {
    text: "Which tool locks a file so only certain people can open it?",
    options: ["Seal","DeepBook","The faucet","Testnet"],
    why: "Seal locks your files and lets you set who can open them.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "The name is a small clue.",
      "Seal. It seals things. Take your time.",
      "It's called SEAL. How much more help do you bloody need?",
    ],
  },
  {
    text: "What is the Sui Testnet for?",
    options: ["Trying things safely before the real network","Earning real money faster","Taking school exams","Checking your internet speed"],
    why: "Testnet is the practice network. Mainnet is the real one.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "It has \"test\" in the name. We move on.",
      "Testnet. For testing. I'll wait.",
      "It's for testing, and you still failed the damn test.",
    ],
  },
  {
    text: "Where do you get free practice SUI?",
    options: ["A faucet","A cash machine","A supermarket","You have to mine it"],
    why: "A faucet gives out free test coins. They have no real value.",
    source: "https://docs.wal.app/docs/testnet-reference",
    roasts: [
      "Sadly, no. That would be convenient.",
      "Free money was on the table and you missed it.",
      "They give it away for free and you still fucked it up.",
    ],
  },
  {
    text: "How many MIST make 1 SUI?",
    options: ["1 billion","100","1,000","12"],
    why: "MIST is the tiny unit of SUI, like cents, but far smaller: 1 SUI is 1,000,000,000 MIST.",
    source: "https://docs.wal.app/docs/testnet-reference",
    roasts: [
      "Off by a little. Or by millions.",
      "Please never count anyone's change.",
      "You were wrong by hundreds of millions. That's almost a damn talent.",
    ],
  },
  {
    text: "You store a file on Walrus. How long does it stay?",
    options: ["For the time you paid for","Until you log out","One hour","It moves to your phone"],
    why: "You buy Walrus storage for a set time, and you can extend it.",
    source: "https://docs.wal.app/llms.txt",
    roasts: [
      "Hmm. No. But said with feeling.",
      "That answer expired before the file did.",
      "Wrong as hell. Even the file is embarrassed.",
    ],
  },
  {
    text: "Which language are the rules of Sui apps written in?",
    options: ["Move","French","HTML","Morse code"],
    why: "Move is the language people use to write apps on Sui.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "A nice language. Not that one.",
      "Move. As in, move on from that answer.",
      "It's Move. Now move your damn finger to the right button.",
    ],
  },
  {
    text: "Who keeps the Sui network running?",
    options: ["Validators","One big company","The police","Your phone provider"],
    why: "Validators are the computers that check and record what happens on Sui.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "No, but I admire the imagination.",
      "If that were true, we'd all be in trouble.",
      "Validators, damn it. They work all day and you forgot them.",
    ],
  },
  {
    text: "What is Sui Mainnet?",
    options: ["The real network","A practice network","A fishing net","A chat group"],
    why: "Mainnet is the real one. What happens there counts.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "That one's a different net.",
      "Mix those two up and it gets expensive.",
      "Confuse those with real money and you're royally screwed.",
    ],
  },
  {
    text: "On Sui, what is an epoch?",
    options: ["A set period of time","A type of coin","A broken file","A secret password"],
    why: "An epoch is a period of time. Sui can update its settings when one ends.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "Time will tell. It just did.",
      "It's time. You ran out of it.",
      "It means a period of time, like the one you just bloody wasted.",
    ],
  },
  {
    text: "Which token pays for storage on Walrus?",
    options: ["WAL","FISH","USD","FILE"],
    why: "You pay for Walrus storage in WAL.",
    source: "https://docs.wal.app/docs/testnet-reference",
    roasts: [
      "So close to spelling the first half.",
      "WAL. For Walrus. They tried to help you.",
      "WAL. WAL-rus. How the hell did you miss it?",
    ],
  },
  {
    text: "What does Walrus call a file you store?",
    options: ["A blob","A scroll","A brick","A pebble"],
    why: "Files on Walrus are called blobs. Yes, really.",
    source: "https://docs.wal.app/docs/data-security",
    roasts: [
      "A better name, honestly. Still wrong.",
      "It's a blob. Like that answer.",
      "A blob. A damn blob. The funniest word here and you missed it.",
    ],
  },
  {
    text: "What does Seal do to your file?",
    options: ["Scrambles it so others can't read it","Makes it smaller","Prints it","Sends it to your friends"],
    why: "Seal encrypts the file: it scrambles it until someone allowed opens it.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "Gentle correction: no.",
      "That's a printer. You're thinking of a printer.",
      "That would be the worst damn lock ever made.",
    ],
  },
  {
    text: "Who decides who can open a file locked with Seal?",
    options: ["Rules you set on Sui","Whoever asks nicely","The oldest user","Nobody, it's random"],
    why: "You set the rules on Sui, and Seal follows them.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "Manners are lovely. They're not security.",
      "Remind me never to lend you my keys.",
      "Hell of a security plan. Burglars love you.",
    ],
  },
  {
    text: "Does Walrus lock your files for you?",
    options: ["No, you lock them first","Yes, always","Only at night","Only small files"],
    why: "Walrus doesn't lock files. You do that first, for example with Seal.",
    source: "https://docs.wal.app/docs/data-security",
    roasts: [
      "Wishful thinking. I respect it.",
      "Confident, and completely unlocked.",
      "Bold as hell. Your files are now public.",
    ],
  },
  {
    text: "How does Seal protect the key to your file?",
    options: ["It's split, so nobody holds all of it","It's emailed to you","It's written on a note","One person keeps it"],
    why: "The key is split between several parties, so no single one can open your file.",
    source: "https://mystenlabs.github.io/walrus/dev-guide/data-security.html",
    roasts: [
      "One person losing it would be awkward.",
      "That's how secrets become news.",
      "One key, one idiot, one disaster. No, damn it.",
    ],
  },
];

export type Stage = { name: string; about: string; questions: number[]; seconds: number };

const ALL = QUESTIONS.map((_, i) => i);

export const STAGES: Stage[] = [
  { name: "The Shallows", about: "Sui basics", questions: [0,1,2,10,11], seconds: 10 },
  { name: "The Reef", about: "Coins and networks", questions: [6,7,8,12,13], seconds: 10 },
  { name: "The Wreck", about: "Walrus storage", questions: [3,4,9,14,15], seconds: 10 },
  { name: "The Trench", about: "Seal and secrets", questions: [5,16,17,18,19], seconds: 10 },
  { name: "Kivo's Cave", about: "Boss fight: a mix of everything, 7 seconds each", questions: ALL, seconds: 7 },
];
