// The course. Each lesson teaches a few small ideas, then quizzes them.
// Every lesson links to the official guide its facts came from.

export type PictureName =
  | "record" | "network" | "object" | "wallet" | "google" | "coins" | "practice"
  | "blob" | "pieces" | "calendar" | "window" | "lock" | "keys" | "rules";

export type Idea = { title: string; text: string; example?: string };

export type Exercise =
  /** The first option is the right one. The page shuffles them. */
  | { kind: "pick"; ask: string; options: string[]; why: string }
  | { kind: "true"; ask: string; answer: boolean; why: string }
  | { kind: "match"; ask: string; pairs: [string, string][]; why: string }
  /** Put the words in order. `extra` are words that don't belong. */
  | { kind: "build"; ask: string; words: string[]; extra: string[]; why: string };

export type Lesson = {
  id: string;
  title: string;
  goal: string;
  picture: PictureName;
  source: string;
  ideas: Idea[];
  quiz: Exercise[];
};

const DOCS = "https://docs.sui.io";

/** One list of lessons per level on the map. The boss level has none. */
export const COURSE: Lesson[][] = [
  [
    {
      id: "blockchain",
      title: "What is a blockchain?",
      goal: "Know what a blockchain is, and why people trust it",
      picture: "record",
      source: `${DOCS}/concepts`,
      ideas: [
        { title: "It's a shared notebook", text: "A blockchain is a record that many computers keep together. Each one has its own copy.", example: "Picture a class where every student writes down the same scores." },
        { title: "Nobody can quietly change it", text: "If one person edits their copy, it no longer matches the others, so the change is ignored.", example: "You can change your own notebook. You can't change everyone's." },
        { title: "No single boss", text: "A bank keeps its records alone, and you trust the bank. On a blockchain, anyone can check the record." },
      ],
      quiz: [
        { kind: "pick", ask: "What is a blockchain?", options: ["A record many computers keep together", "A secret file on one computer", "A type of phone", "A very long necklace"], why: "Many computers each hold a copy of the same record." },
        { kind: "true", ask: "If you edit your own copy, everybody's copy changes too.", answer: false, why: "Your copy just stops matching the others, so your edit is ignored." },
        { kind: "match", ask: "Match each one with who keeps the record", pairs: [["Bank", "One company"], ["Blockchain", "Many computers"], ["Diary", "Just you"]], why: "What makes a blockchain different is that many computers keep it." },
        { kind: "build", ask: "Finish Kivo's sentence: a blockchain is…", words: ["a", "record", "anyone", "can", "check"], extra: ["hide", "bank"], why: "Being open to checking is why people can trust it." },
      ],
    },
    {
      id: "what-is-sui",
      title: "Meet Sui",
      goal: "Know what Sui is and who keeps it running",
      picture: "network",
      source: `${DOCS}/concepts`,
      ideas: [
        { title: "Sui is a blockchain", text: "People use it to send money, own digital things and run apps." },
        { title: "Validators keep it running", text: "Validators are computers that check what people do on Sui and agree on what goes in the record.", example: "Think of referees who must agree before a goal counts." },
        { title: "SUI is its coin", text: "Sui is the network. SUI, in capitals, is the coin you use on it. Apps on Sui are written in a language called Move." },
      ],
      quiz: [
        { kind: "match", ask: "Match each word with what it means", pairs: [["Sui", "The network"], ["SUI", "The coin"], ["Move", "The language"], ["Validator", "The referee"]], why: "Sui is the network, SUI is the coin, Move is the language, and validators check everything." },
        { kind: "pick", ask: "What do validators do?", options: ["Check what happens on Sui", "Design the logo", "Answer your emails", "Deliver parcels"], why: "Validators check what people do and agree on the record." },
        { kind: "true", ask: "Sui apps are written in a language called Move.", answer: true, why: "Move is the language used for apps on Sui." },
        { kind: "pick", ask: "What is SUI, in capital letters?", options: ["The coin used on the network", "A louder way to say Sui", "A wallet company", "A type of validator"], why: "Sui is the network, and SUI is its coin." },
      ],
    },
    {
      id: "objects",
      title: "Everything is an object",
      goal: "Understand how you own things on Sui",
      picture: "object",
      source: `${DOCS}/concepts/object-ownership`,
      ideas: [
        { title: "Things, not just numbers", text: "On Sui, a coin, a ticket or a game sword is stored as an object: a digital thing with its own details.", example: "Like a parcel with a label that says what it is and whose it is." },
        { title: "Most objects have one owner", text: "If an object belongs to your address, only you can use it. You can keep it, send it or sell it." },
        { title: "Some objects are different", text: "A shared object can be used by anyone, within its rules. An immutable object can be read by anyone but never changed.", example: "Your shoes, a public bench, and words carved in stone." },
      ],
      quiz: [
        { kind: "match", ask: "Match the object with who can use it", pairs: [["Owned", "Only its owner"], ["Shared", "Anyone, within its rules"], ["Immutable", "Read only, forever"]], why: "Owned is yours, shared is for everyone, and immutable never changes." },
        { kind: "pick", ask: "Your concert ticket is an object at your address. Who can send it to a friend?", options: ["Only you", "Anyone on Sui", "The band", "The validators"], why: "An object at your address can only be used by you." },
        { kind: "true", ask: "An immutable object can be changed on weekends.", answer: false, why: "Immutable means it can never be changed. Not even on weekends." },
        { kind: "pick", ask: "A game board that every player can move pieces on is probably…", options: ["A shared object", "An immutable object", "A validator", "A recovery phrase"], why: "Everyone needs to use it, so it's shared." },
      ],
    },
  ],
  [
    {
      id: "wallets",
      title: "Your wallet and your keys",
      goal: "Know what to share and what to keep secret",
      picture: "wallet",
      source: "https://www.sui.io/blog/getting-started-sui-understanding-your-wallet",
      ideas: [
        { title: "Your address is for sharing", text: "A wallet gives you an address, a long line starting with 0x. People use it to send you things.", example: "Like your email address." },
        { title: "Your private key is not", text: "The private key proves that you approve something. Whoever has it controls everything in your wallet.", example: "Like the only key to your house." },
        { title: "The recovery phrase opens everything", text: "It's usually 12 or 24 words that bring your wallet back if you lose it. Keep it offline. Anyone who asks for it is trying to rob you." },
      ],
      quiz: [
        { kind: "match", ask: "Share it or guard it?", pairs: [["Address", "Safe to share"], ["Private key", "Keep it secret"], ["Recovery phrase", "Secret, and offline"]], why: "Only your address is safe to share." },
        { kind: "pick", ask: "\"Support\" messages you and asks for your recovery phrase. What do you do?", options: ["Refuse, it's a scam", "Send it quickly", "Send only half of it", "Ask them to say please"], why: "Real support never asks for it. Every request is a scam." },
        { kind: "true", ask: "It's safe to give someone your address so they can send you SUI.", answer: true, why: "That's exactly what an address is for." },
        { kind: "build", ask: "Kivo's golden rule", words: ["never", "share", "your", "recovery", "phrase"], extra: ["always", "address"], why: "Those words open your whole wallet." },
      ],
    },
    {
      id: "zklogin",
      title: "Sign in with Google",
      goal: "See how zkLogin gives you a wallet without the scary words",
      picture: "google",
      source: "https://www.sui.io/blog/sui-wallets",
      ideas: [
        { title: "A wallet from a login you have", text: "zkLogin lets you open a Sui wallet with an account you already use, like Google. There's no recovery phrase to store." },
        { title: "Google can't touch your coins", text: "Google never learns your wallet address and can't move what's in it.", example: "It checks your face at the door, but it doesn't get a key." },
        { title: "Look after that login", text: "Your wallet depends on that account. If you lose the login, you can lose the way in. Turn on two-step sign-in." },
      ],
      quiz: [
        { kind: "pick", ask: "What does zkLogin let you do?", options: ["Open a Sui wallet with a login like Google", "Give Google your coins", "Log in without any account", "Read other people's email"], why: "You use a login you already have, so there's no recovery phrase." },
        { kind: "true", ask: "With zkLogin, Google can move the coins in your wallet.", answer: false, why: "Google doesn't learn your address and can't move your coins." },
        { kind: "pick", ask: "You use zkLogin. What should you protect most?", options: ["The account you sign in with", "Your wallet's colour", "Your screen brightness", "Your username on X"], why: "If you lose that login, you can lose the way into your wallet." },
      ],
    },
    {
      id: "gas",
      title: "Gas: paying for the ride",
      goal: "Understand fees and the tiny unit called MIST",
      picture: "coins",
      source: `${DOCS}/develop/transaction-payment/`,
      ideas: [
        { title: "Doing things costs a little", text: "Sending or changing something on Sui is called a transaction. The fee for it is called gas, and you pay it in SUI.", example: "Like a stamp on a letter." },
        { title: "You pay for two things", text: "Part of the fee is for the work the computers do. The other part is for storing your data. If you delete the data later, you get most of the storage part back." },
        { title: "MIST is SUI's small change", text: "1 SUI is 1,000,000,000 MIST. Small amounts are counted in MIST." },
        { title: "Someone else can pay", text: "An app can cover the gas for its users. That's called a sponsored transaction, and it lets new people start with nothing." },
      ],
      quiz: [
        { kind: "pick", ask: "What is gas on Sui?", options: ["The fee for a transaction", "Fuel for a car", "A type of wallet", "A prize"], why: "Gas is the small fee you pay to do something on Sui." },
        { kind: "match", ask: "Match the words", pairs: [["Gas", "The fee"], ["MIST", "Tiny unit of SUI"], ["Sponsored", "Someone else pays"]], why: "Gas is the fee, MIST is the small change, and a sponsor pays for you." },
        { kind: "true", ask: "If you delete something you stored on Sui, you get part of the storage fee back.", answer: true, why: "Sui gives back most of the storage fee when you free up the space." },
        { kind: "pick", ask: "Which is worth more?", options: ["1 SUI", "1,000 MIST", "1 million MIST", "They're all the same"], why: "It takes 1 billion MIST to make 1 SUI." },
      ],
    },
    {
      id: "networks",
      title: "Practice first",
      goal: "Tell the practice network from the real one",
      picture: "practice",
      source: "https://docs.wal.app/docs/testnet-reference",
      ideas: [
        { title: "Mainnet is real", text: "On Mainnet, coins have real value and mistakes cost real money." },
        { title: "Testnet is practice", text: "Testnet works in the same way, but its coins are worth nothing. Break things here.", example: "A flight simulator, not a plane full of people." },
        { title: "A faucet gives free test coins", text: "Paste your address into the Sui faucet, choose Testnet, and it sends you practice SUI." },
      ],
      quiz: [
        { kind: "match", ask: "Match the pairs", pairs: [["Mainnet", "Real value"], ["Testnet", "Practice"], ["Faucet", "Free test coins"]], why: "Practise on Testnet with faucet coins, then go to Mainnet." },
        { kind: "pick", ask: "You've never sent SUI before. Where should you try first?", options: ["Testnet", "Mainnet", "A stranger's wallet", "Nowhere, just guess"], why: "On Testnet, a mistake costs nothing." },
        { kind: "true", ask: "You can sell Testnet coins and buy a car.", answer: false, why: "Testnet coins have no value. Sorry about the car." },
      ],
    },
  ],
  [
    {
      id: "blobs",
      title: "A home for big files",
      goal: "Know what Walrus is for",
      picture: "blob",
      source: "https://docs.wal.app/docs/system-overview/red-stuff",
      ideas: [
        { title: "Sui is for records, Walrus is for files", text: "Storing a video on every validator would be slow and expensive. Walrus is built for big files such as photos, videos and websites.", example: "Sui is the receipt. Walrus is the warehouse." },
        { title: "A stored file is a blob", text: "It can be any kind of file. Once it's stored, a blob can't be edited. To change it, you store a new one." },
        { title: "Sui keeps track", text: "Every blob on Walrus has a matching object on Sui, so apps can see that it exists and who owns it." },
      ],
      quiz: [
        { kind: "match", ask: "Where does it belong?", pairs: [["A holiday video", "Walrus"], ["Who owns the video", "Sui"]], why: "Big files go on Walrus, and the record of who owns them goes on Sui." },
        { kind: "pick", ask: "What is a blob?", options: ["A file stored on Walrus", "A broken coin", "Kivo's cousin", "A slow validator"], why: "Any file you store on Walrus is called a blob." },
        { kind: "true", ask: "You can open a stored blob and edit it.", answer: false, why: "Blobs can't be edited. You store a new version instead." },
      ],
    },
    {
      id: "pieces",
      title: "Broken into pieces, safely",
      goal: "See why files survive when computers fail",
      picture: "pieces",
      source: "https://docs.wal.app/docs/system-overview/red-stuff",
      ideas: [
        { title: "Files are split up", text: "Walrus turns your file into many small pieces and spreads them across many storage computers." },
        { title: "You don't need every piece", text: "The pieces are made cleverly: about one third of them is enough to rebuild the whole file.", example: "Lose most of the jigsaw and still see the full picture." },
        { title: "Safer than one place", text: "If your file sits on one computer and it dies, your file dies too. On Walrus, many computers can fail and your file is still there." },
      ],
      quiz: [
        { kind: "pick", ask: "About how many pieces does Walrus need to rebuild your file?", options: ["One third", "Every single one", "Exactly two", "None"], why: "About one third of the pieces is enough." },
        { kind: "true", ask: "If one storage computer breaks, your file is lost.", answer: false, why: "The pieces on the other computers can rebuild it." },
        { kind: "build", ask: "How Walrus stores a file", words: ["split", "it", "and", "spread", "the", "pieces"], extra: ["burn", "email"], why: "Splitting and spreading is what keeps it safe." },
      ],
    },
    {
      id: "storage-time",
      title: "Renting the space",
      goal: "Know how storage is paid for, and when it ends",
      picture: "calendar",
      source: "https://docs.wal.app/docs/testnet-reference",
      ideas: [
        { title: "You buy time", text: "Storage is sold for a set number of epochs. An epoch is a fixed stretch of time on the network.", example: "Like renting a locker for a few months." },
        { title: "You pay in WAL", text: "WAL is Walrus's coin, and it pays for the storage. You also need a little SUI for the transaction fee." },
        { title: "Extend it or lose it", text: "When the time runs out, the file may no longer be there. If you still need it, extend the storage before then." },
      ],
      quiz: [
        { kind: "match", ask: "What does each coin pay for?", pairs: [["WAL", "The storage"], ["SUI", "The transaction fee"]], why: "WAL pays for the space, and SUI pays the fee." },
        { kind: "true", ask: "You pay once and Walrus keeps your file forever.", answer: false, why: "You pay for a set time, and you can extend it." },
        { kind: "pick", ask: "Your storage ends soon and you still need the file. What do you do?", options: ["Extend it before it ends", "Hope", "Delete your wallet", "Shout at Kivo"], why: "Extend it before the time runs out. Hope is not storage." },
      ],
    },
    {
      id: "public",
      title: "Everyone can look",
      goal: "Never upload something private by mistake",
      picture: "window",
      source: "https://docs.wal.app/docs/data-security",
      ideas: [
        { title: "Walrus is public", text: "Every file on Walrus can be read by anyone. Walrus doesn't lock anything for you.", example: "It's a shop window, not a safe." },
        { title: "A secret link isn't a lock", text: "Each blob has an ID, but IDs aren't secret. Don't count on nobody finding yours." },
        { title: "Lock first, then upload", text: "For anything private, encrypt the file before you store it. Encrypting means scrambling it so others can't read it. The next level shows you how." },
      ],
      quiz: [
        { kind: "true", ask: "A file on Walrus is private until you share its ID.", answer: false, why: "Files are public, and IDs aren't secret." },
        { kind: "pick", ask: "You want to store a photo of your passport. What comes first?", options: ["Encrypt it", "Upload it", "Post the ID on X", "Rename it \"not my passport\""], why: "Lock it before it leaves your device." },
        { kind: "build", ask: "The safe order for private files", words: ["lock", "first", "then", "upload"], extra: ["share", "never"], why: "Once a file is up without a lock, anyone can read it." },
      ],
    },
  ],
  [
    {
      id: "locking",
      title: "Locking a file",
      goal: "Know what Seal does to your file",
      picture: "lock",
      source: `${DOCS}/sui-stack/seal`,
      ideas: [
        { title: "Seal scrambles your file", text: "Seal encrypts it, so to anyone without the key it looks like nonsense." },
        { title: "It happens on your side", text: "The file is locked by you or your app before it's stored, so only the scrambled version goes to Walrus.", example: "You lock the box at home, then hand it to the warehouse." },
        { title: "Not for everything", text: "Seal isn't meant for wallet keys, medical records or government secrets. Its own guide says so." },
      ],
      quiz: [
        { kind: "pick", ask: "What does someone without the key see?", options: ["Nonsense", "The whole file", "Half of the file", "A nice message"], why: "Encrypted files are unreadable without the key." },
        { kind: "true", ask: "With Seal, the file is locked before it's stored.", answer: true, why: "It's locked on your side, so only the scrambled version is stored." },
        { kind: "pick", ask: "Which one should you NOT protect with Seal?", options: ["Your wallet's private key", "A paid video", "A members-only post", "Notes for your team"], why: "Seal's guide says not to use it for wallet keys." },
      ],
    },
    {
      id: "key-servers",
      title: "Nobody holds the whole key",
      goal: "Understand key servers",
      picture: "keys",
      source: `${DOCS}/sui-stack/seal`,
      ideas: [
        { title: "Key servers guard the door", text: "Seal uses computers called key servers. They hand out a key only to people who are allowed." },
        { title: "Use several, not one", text: "You can ask for several servers to agree. With 2 out of 3, one dishonest server can't open your file alone.", example: "A safe that needs two managers to turn their keys together." },
        { title: "It keeps working", text: "With 2 out of 3, one server can also be offline and you can still open your file." },
      ],
      quiz: [
        { kind: "pick", ask: "You chose 2 out of 3 key servers. One of them is dishonest. Can it open your file?", options: ["No, it needs another one", "Yes, easily", "Only at night", "Yes, if it asks nicely"], why: "It takes two, so one alone can't do it." },
        { kind: "true", ask: "With 2 out of 3, you can still open your file if one server is offline.", answer: true, why: "The other two are enough." },
        { kind: "match", ask: "Match the job", pairs: [["Walrus", "Stores the locked file"], ["Key servers", "Hand out keys"], ["Seal", "Locks the file"]], why: "Seal locks it, Walrus stores it, and key servers hand out keys." },
      ],
    },
    {
      id: "rules",
      title: "You write the rules",
      goal: "See how Sui, Walrus and Seal work together",
      picture: "rules",
      source: `${DOCS}/sui-stack/seal/example-patterns`,
      ideas: [
        { title: "Rules live on Sui", text: "You decide who can open your file, and the rule is written on Sui. Key servers check it before giving out a key." },
        { title: "Rules can be clever", text: "Only me. Only people on my list. Only subscribers. Or nobody until New Year's Day.", example: "A birthday message that can't be opened early." },
        { title: "The whole team", text: "Seal locks the file. Walrus stores it. Sui decides who can open it. That's the Sui Stack working together." },
      ],
      quiz: [
        { kind: "match", ask: "Match the rule with what you want", pairs: [["A list", "Only my five friends"], ["A time lock", "Open on New Year's Day"], ["A subscription", "Only paying members"]], why: "Each rule fits a different need, and all of them live on Sui." },
        { kind: "pick", ask: "Where is the rule about who can open your file?", options: ["On Sui", "In your notebook", "On X", "Kivo remembers it"], why: "Rules live on Sui, where key servers can check them." },
        { kind: "build", ask: "The whole team, in order", words: ["Seal", "locks", "Walrus", "stores", "Sui", "decides"], extra: ["Kivo", "sleeps"], why: "Lock it, store it, and let the rule decide who opens it." },
        { kind: "true", ask: "Key servers check the rule on Sui before giving out a key.", answer: true, why: "No match with the rule means no key." },
      ],
    },
  ],
  [],
];

export const LESSON_XP = 20;
export const PERFECT_XP = 10;
export const LESSONS = COURSE.flat();
