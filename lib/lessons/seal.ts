import type { Lesson } from "../course.ts";

export const SEAL: Lesson[] = [
  {
    id: "locking",
    title: "Locking a file",
    goal: "Know exactly what Seal protects, and what it doesn't",
    picture: "lock",
    source: "https://docs.sui.io/sui-stack/seal",
    ideas: [
      { title: "Seal locks files to a rule", text: "Normal encryption needs the reader's public key before you can lock anything for them. Seal uses identity-based encryption. You lock the file to a name with two parts: the ID of the Sui package that holds the rule, and an ID you choose. Readers don't have to exist yet.", example: "You lock a video today to \"members of course 12\". Someone who joins in March can open it, and you don't touch the file." },
      { title: "It happens on your side", text: "Your device scrambles the file before it goes anywhere. Seal never sees what's inside, and Walrus only stores the scrambled version.", example: "What reaches Walrus is called ciphertext. Without the key, it can't be told apart from random bytes." },
      { title: "Opening it takes two things", text: "To read the file you need the scrambled version, which anyone can get, and a key, which you only get if you pass the rule. One without the other is useless." },
      { title: "It can't control what happens next", tag: "Watch out", text: "Once someone has opened a file, they can screenshot it, copy it or read it aloud. Seal decides who gets in, not what they do afterwards." },
      { title: "Not for everything", tag: "Watch out", text: "Seal's own guide says not to use it for wallet keys, medical records or government secrets. If a leak would ruin somebody's life, it needs more protection than this." },
    ],
    quiz: [
      { kind: "pick", ask: "What's special about locking a file with Seal?", options: ["You lock it to a rule, not to a person", "It needs every reader's public key first", "Seal keeps a readable copy as a backup", "The file is stored on Sui and not Walrus"], why: "Anyone who meets the rule can open it, even if they joined later." },
      { kind: "true", ask: "Seal can stop a paying member from taking a screenshot.", answer: false, why: "It controls who can open the file, not what they do afterwards." },
      { kind: "pick", ask: "A thief downloads your locked file from Walrus but doesn't pass the rule. What do they have?", options: ["Data that's useless without a key", "The file, but without its name", "The file, once the storage time runs out", "Enough to work out the key"], why: "Without a key, the scrambled version is useless." },
      { kind: "match", ask: "Is Seal the right tool?", pairs: [["Lessons for paying members", "Yes, a good fit"], ["Your wallet's private key", "No, its guide says so"], ["A poster for everyone", "No need to lock it"]], why: "Use it for access, not for life-ruining secrets or things everyone should see." },
    ],
  },
  {
    id: "key-servers",
    title: "Nobody holds the whole key",
    goal: "Choose how many key servers to trust",
    picture: "keys",
    source: "https://seal-docs.wal.app/Design",
    ideas: [
      { title: "Who hands out the keys?", text: "Computers called key servers. When you ask for a key, the server runs the rule, a function called seal_approve, against the current state of Sui. If it passes, the server calculates the key for that one ID and sends it to you. If not, you get nothing." },
      { title: "Don't trust just one", text: "You pick several servers and say how many must agree, such as 2 out of 3. One dishonest server can't open your file alone.", example: "With 2 out of 3, each server gives you one part. Any two parts are enough to open the file. One part alone tells you nothing." },
      { title: "It's a balance", tag: "Why it works this way", text: "Ask for more servers and it's harder to cheat, but easier to get stuck. With 3 out of 3, a single broken server locks everyone out. With 1 out of 3, a single bad one can leak everything." },
      { title: "You approve the app once", text: "Your wallet asks whether the app may fetch your keys. After you say yes, it can do so for a limited time without asking you again and again." },
      { title: "Your choice is final", tag: "Watch out", text: "Once a file is locked, you can't change which servers it uses. If too many close down, nobody can open it. For files that must last, encrypt them with a key of your own and use Seal to lock only that key. A key is tiny, so locking it again is easy." },
    ],
    quiz: [
      { kind: "match", ask: "Match the setup with its result", pairs: [["1 out of 3", "One bad server leaks it"], ["3 out of 3", "One broken server blocks it"], ["2 out of 3", "Survives either one"]], why: "The middle setting survives one bad server, or one broken one." },
      { kind: "pick", ask: "You chose 2 out of 3. One server is dishonest. What can it do alone?", options: ["Nothing, as it needs a second server", "Open your file whenever it likes", "Change the rule on Sui", "Delete the file from Walrus"], why: "It takes two, and it's only one." },
      { kind: "true", ask: "You can switch a locked file to new key servers whenever you like.", answer: false, why: "The servers are fixed when you lock it. You'd have to lock the original again." },
      { kind: "pick", ask: "What does a key server check before giving you a key?", options: ["Whether you pass the rule on Sui", "Whether you own the blob on Walrus", "Whether the file's owner is online", "Whether the other servers said yes"], why: "The rule on Sui decides, not the server's mood." },
      { kind: "pick", ask: "You're locking a family archive for 20 years. What matters most?", options: ["Room for some servers to disappear", "Using one server that you trust completely", "Needing every server to agree", "Choosing the servers that answer fastest"], why: "Over 20 years, some will close. With 3 out of 5, two can vanish and the archive still opens." },
    ],
  },
  {
    id: "rules",
    title: "You write the rules",
    goal: "Match the right access rule to a real situation",
    picture: "rules",
    source: "https://seal-docs.wal.app/ExamplePatterns",
    ideas: [
      { title: "Rules live on Sui", text: "The rule is a small piece of Move code on Sui. A key server runs it and asks one question: does this person pass? The rule is public, so changes to it can't happen quietly.", example: "The time-lock rule is one comparison: is the time on Sui's clock equal to or later than the time written in the file's ID?" },
      { title: "Four rules you'll meet most", text: "Private: only the current owner. Allowlist: only people on a list. Subscription: only people who paid, until it expires. Time-lock: nobody until a set moment, then anyone." },
      { title: "The file never moves", tag: "Why it works this way", text: "Add someone to the list and they can open the file. Nothing gets locked again or re-sent, because you changed the list, not the file." },
      { title: "Removing isn't erasing", tag: "Watch out", text: "Take someone off the list and they can't fetch new keys. But a key they already have keeps working for anything locked in the same way, even later files. So lock new content differently." },
      { title: "Who can change the rule?", tag: "Watch out", text: "If the rule's code can be upgraded, its owner can change who gets in. Everyone can see the change, but by then it's done. Check who holds that power." },
    ],
    quiz: [
      { kind: "match", ask: "Pick the rule for each job", pairs: [["Exam paper, secret until 9am", "Time-lock"], ["A paid newsletter", "Subscription"], ["Plans for a team of six", "Allowlist"], ["An NFT's hidden message", "Private"]], why: "Time, payment, a list of names, or simply the current owner." },
      { kind: "pick", ask: "You remove Ben from the list. What can he still do?", options: ["Open things he already has the key for", "Ask for new keys until the epoch ends", "Open everything, as the file didn't change", "Nothing, as his old key stops working"], why: "Removal blocks new keys. It can't take back old ones." },
      { kind: "true", ask: "To let a new member read an old file, you have to lock the file again.", answer: false, why: "You just add them to the list. The file doesn't change." },
      { kind: "pick", ask: "An app promises that \"only members can open it\". What's worth checking first?", options: ["Who is able to change the rule", "Which wallet the members use", "How large the locked files are", "How many members have joined"], why: "Whoever can upgrade the rule can change who gets in." },
      { kind: "build", ask: "The whole team at work", words: ["Seal", "locks,", "Walrus", "stores,", "Sui", "decides"], extra: ["DeepBook", "hides"], why: "Locked on your side, stored on Walrus, and opened by a rule on Sui." },
    ],
  },
];
