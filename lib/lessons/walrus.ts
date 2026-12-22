import type { Lesson } from "../course.ts";

const DOCS = "https://docs.wal.app/docs";

export const WALRUS: Lesson[] = [
  {
    id: "blobs",
    title: "A home for big files",
    goal: "Decide what belongs on Sui and what belongs on Walrus",
    picture: "blob",
    source: `${DOCS}/system-overview/core-concepts`,
    ideas: [
      { title: "Copying everything is expensive", text: "Every Sui validator keeps the record. That's right for ownership and awful for video. Walrus is a separate network, made to hold large files cheaply.", example: "Sui is the receipt. Walrus is the warehouse." },
      { title: "A file becomes a blob", text: "Walrus doesn't care whether it's a photo, a song or a website. It stores the raw data and calls it a blob. A stored blob can't be edited. To change it, you store a new one." },
      { title: "The ID comes from the contents", tag: "Why it works this way", text: "A blob's ID is worked out from the file itself. Change one letter and you get a completely different ID. So when you download a blob, you can check that it's exactly the one you asked for." },
      { title: "Every blob has a twin on Sui", text: "Storing a blob also creates an object on Sui that describes it, including how long it's paid for. Someone owns that object, and apps can build rules around it." },
      { title: "The moment it becomes safe", text: "While you're uploading, the file is still your problem. Once enough storage computers confirm they hold it, a notice appears on Sui. From that point, Walrus is responsible for keeping it available." },
      { title: "Look inside the warehouse", tag: "See it for real", text: "Walruscan shows blobs being stored right now. Notice that you can see them, and so can everyone else. That matters in a later lesson.", link: { text: "Open Walruscan", url: "https://walruscan.com/mainnet/home" } },
    ],
    quiz: [
      { kind: "match", ask: "You're building a music app. Where does each thing go?", pairs: [["The song file", "Walrus"], ["Who owns the song", "Sui"], ["The search box", "Your website"]], why: "Big data on Walrus, ownership on Sui, and the rest in your own app." },
      { kind: "pick", ask: "You fix one typo in a stored document and upload it again. What happens to the blob ID?", options: ["The new version gets a different ID", "Both versions share the same ID", "The old version loses its ID", "The ID goes up by one"], why: "The ID is made from the contents, so new contents mean a new ID." },
      { kind: "true", ask: "Someone running a storage computer could swap your file for another without you being able to tell.", answer: false, why: "You can check the file against its ID, so a swap would show." },
      { kind: "pick", ask: "Your upload stops halfway, before any notice appears on Sui. Whose job is the file?", options: ["Yours, so keep your copy and try again", "Walrus's, so you can delete your copy", "The nearest Sui validator's", "Nobody's, as it's already safe"], why: "Walrus only takes over once enough storage computers have confirmed it." },
      { kind: "pick", ask: "Why not just put the video on Sui itself?", options: ["Every validator would have to keep it", "Sui can't store any data at all", "Videos are against Sui's rules", "Sui only accepts files with owners"], why: "Copies everywhere are great for ownership and far too expensive for video." },
    ],
  },
  {
    id: "pieces",
    title: "Broken into pieces, safely",
    goal: "Explain how files survive without full copies",
    picture: "pieces",
    source: `${DOCS}/system-overview/red-stuff`,
    ideas: [
      { title: "Two bad options", text: "Keep one copy and it can vanish. Keep a copy on every computer and it costs a fortune. Walrus does something smarter in between." },
      { title: "Pieces with spare information", text: "Your file is turned into many small pieces, called slivers, with extra information mixed in. The trick is called erasure coding: any big enough group of pieces can rebuild the whole file.", example: "Lose most of the jigsaw and still see the full picture." },
      { title: "The numbers", text: "All the pieces together take up about 4.5 times the size of your file. That sounds like a lot until you compare it with a full copy on every computer. And you can still read the file when only about a third of the storage can be reached." },
      { title: "Why RedStuff is special", tag: "Why it works this way", text: "Computers break, and the replacement must rebuild its missing pieces. With simpler methods, it has to download enough to rebuild the whole file. Walrus's method, RedStuff, only needs about as much data as the part that was lost." },
      { title: "It has a limit", tag: "Watch out", text: "Walrus's promises depend on about two thirds of the storage being run honestly. That's a strong promise, not magic. For something you can't replace, keep your own copy too." },
    ],
    quiz: [
      { kind: "pick", ask: "Half of the storage computers go offline. Can you still read your file?", options: ["Yes, about a third is enough", "No, you need every piece", "Yes, but only the first half of it", "No, you need at least 90%"], why: "Half are still there, and you only need around a third." },
      { kind: "pick", ask: "You store a 10 GB video. Roughly how much space do all its pieces use?", options: ["About 45 GB", "Exactly 10 GB", "About 3 GB", "About 10,000 GB"], why: "The spare information brings it to about 4.5 times the original." },
      { kind: "true", ask: "Walrus keeps your file safe by putting a complete copy on every computer.", answer: false, why: "Each computer holds pieces, not a full copy. That's what keeps it affordable." },
      { kind: "match", ask: "Match the method with its catch", pairs: [["One copy", "Gone if it breaks"], ["Copies everywhere", "Far too expensive"], ["Coded pieces", "Needs a third online"]], why: "Coded pieces give you most of the safety at a fraction of the cost." },
      { kind: "pick", ask: "A storage computer dies and a new one replaces it. What does RedStuff save?", options: ["Rebuilding the whole file to fix one part", "Paying the electricity bill", "Asking the owner to upload again", "Keeping any other computers"], why: "It only fetches about as much data as the part it's replacing." },
    ],
  },
  {
    id: "storage-time",
    title: "Renting the space",
    goal: "Plan what storage costs and when it runs out",
    picture: "calendar",
    source: `${DOCS}/system-overview/storage-costs`,
    ideas: [
      { title: "You rent, by the epoch", text: "On Mainnet, a Walrus epoch lasts two weeks, not one day like Sui's. You can buy up to 53 of them ahead, which is about two years, and extend later." },
      { title: "Two coins, two jobs", text: "WAL pays for the storage. SUI pays the fee for the transaction that records it. The storage price is set in dollars, so the amount of WAL changes as its price moves." },
      { title: "Small files are bad value", tag: "Watch out", text: "Every blob is billed for about 64 MB of fixed extra data, however tiny the file is. So storing a thousand small pictures one by one costs far more than it should." },
      { title: "Quilt fixes that", text: "Quilt packs many small files into one blob, so they share that fixed cost. You can still fetch each file separately.", example: "One van for fifty parcels instead of fifty vans." },
      { title: "Put the date in your calendar", tag: "Watch out", text: "When the time runs out, the file can disappear. Only the owner can extend a normal blob. If you make it a shared blob, anyone who cares about it can pay to keep it alive." },
      { title: "Do the maths yourself", tag: "See it for real", text: "Try the official calculator with one 1 GB video for a year. Then try 1,000 files of 1 MB each. The total size is about the same, but the price isn't.", link: { text: "Open the cost calculator", url: "https://costcalculator.wal.app/" } },
    ],
    quiz: [
      { kind: "pick", ask: "Your game has 5,000 tiny icons. What's the smart way to store them?", options: ["Pack them together with Quilt", "Make one blob for each icon", "Put every icon on Sui", "Email them to the players"], why: "Quilt shares the fixed cost across all of them." },
      { kind: "true", ask: "An epoch on Walrus Mainnet lasts as long as an epoch on Sui.", answer: false, why: "On Walrus Mainnet it's two weeks. On Sui it's about a day." },
      { kind: "pick", ask: "You run a public archive and may not always be around. How do you keep its files alive?", options: ["Make them shared blobs", "Buy one epoch and hope", "Keep the blob IDs secret", "Name every file \"important\""], why: "Anyone who cares can pay to extend a shared blob." },
      { kind: "match", ask: "What does each one do?", pairs: [["WAL", "Pays for storage"], ["SUI", "Pays the transaction fee"], ["Quilt", "Groups small files"], ["Extend", "Buys more time"]], why: "Two coins, one packing trick, and a date to remember." },
      { kind: "pick", ask: "How far ahead can you pay for storage on Mainnet?", options: ["About two years", "About two weeks", "About ten years", "Forever"], why: "53 epochs of two weeks is a little over two years. After that, you extend." },
    ],
  },
  {
    id: "public",
    title: "Everyone can look",
    goal: "Never upload something private by mistake",
    picture: "window",
    source: `${DOCS}/data-security`,
    ideas: [
      { title: "Walrus is public", text: "Every file can be read by anyone. Walrus promises that a file is available and unchanged. It never promises that it's secret.", example: "It's a shop window, not a safe." },
      { title: "A hidden link isn't a lock", text: "Blob IDs are public and can be found by anyone. \"Nobody knows the link\" isn't protection. You saw the list yourself on Walruscan." },
      { title: "Delete isn't an eraser", tag: "Watch out", text: "You can delete a blob early if it was stored as deletable. But anyone who saw it could have saved it, and if someone else uploaded the same file, it's still there." },
      { title: "Why build it like this?", tag: "Why it works this way", text: "Being public is what lets anyone check a file and serve it quickly. Privacy is a separate job, so it gets a separate tool. You'll meet it in the next level." },
      { title: "Lock first, then upload", text: "For anything private, encrypt it on your own device first. Encrypting means scrambling it so that only someone with the key can read it. Then all Walrus holds is nonsense." },
    ],
    quiz: [
      { kind: "pick", ask: "You uploaded a contract by mistake and deleted it a minute later. Is it private again?", options: ["You can't be sure, as it may have been copied", "Yes, deleting always erases every copy", "Yes, as long as nobody replied to it", "Yes, once the next epoch starts"], why: "Deleting can't reach copies that other people already made." },
      { kind: "match", ask: "Does Walrus promise it?", pairs: [["It's available", "Yes, while it's paid for"], ["It's unchanged", "Yes, check the ID"], ["It's secret", "No, never"]], why: "Available and unchanged, yes. Secret is your job." },
      { kind: "build", ask: "The safe order for private files", words: ["lock", "first", "then", "upload"], extra: ["share", "never"], why: "Once a file is up without a lock, it's too late." },
      { kind: "true", ask: "A photo on Walrus stays private as long as you never post its ID anywhere.", answer: false, why: "IDs aren't secret. You don't have to post it for it to be found." },
    ],
  },
];
