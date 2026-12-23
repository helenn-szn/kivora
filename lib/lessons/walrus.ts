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
      { title: "Copying everything is expensive", text: "Every Sui validator stores the full record. That's right for ownership, which is small and must be exact, and far too expensive for video. Walrus is a separate network that stores large files without a full copy on every computer.", example: "Copy a 1 GB video to 100 computers and you use 100 GB. On Walrus, the same video takes about 4.6 GB in total." },
      { title: "A file becomes a blob", text: "Walrus doesn't care whether it's a photo, a song or a website. It stores the raw data and calls it a blob. A stored blob can't be edited. To change it, you store a new one." },
      { title: "The ID comes from the contents", tag: "Why it works this way", text: "A blob's ID is a hash: a short code calculated from the contents. The same file always gives the same ID, and changing one letter gives a completely different one. So you can recalculate it after downloading and prove you got the exact file." },
      { title: "Every blob has a twin on Sui", text: "Storing a blob also creates an object on Sui that describes it, including how long it's paid for. Someone owns that object, and apps can build rules around it." },
      { title: "The moment it becomes safe", text: "Each storage computer checks its part of the file and signs to say it has it. Once two thirds have signed, the signatures go to Sui as a certificate. That's the point of availability. Before it, the file is your problem. After it, Walrus must keep it available." },
      { title: "See what's being stored", tag: "See it for real", text: "Walruscan shows blobs being stored right now. Notice that you can see them, and so can everyone else. That matters in a later lesson.", link: { url: "https://walruscan.com/mainnet/home", text: "Open Walruscan" } },
    ],
    quiz: [
      { kind: "match", ask: "You're building a music app. Where does each thing go?", pairs: [["The song file", "Walrus"], ["Who owns the song", "Sui"], ["The search box", "Your website"]], why: "Big data on Walrus, ownership on Sui, and the rest in your own app." },
      { kind: "pick", ask: "You fix one typo in a stored document and upload it again. What happens to the blob ID?", options: ["The new version gets a different ID", "Both versions share the same ID", "The old version loses its ID", "The ID goes up by one"], why: "The ID is made from the contents, so new contents mean a new ID." },
      { kind: "true", ask: "Someone running a storage computer could swap your file for another without you being able to tell.", answer: false, why: "You can check the file against its ID, so a swap would show." },
      { kind: "pick", ask: "Your upload stops halfway, before any notice appears on Sui. Whose job is the file?", options: ["Yours, so keep your copy and try again", "Walrus's, so you can delete your copy", "The nearest Sui validator's", "Nobody's, as it's already safe"], why: "Without a certificate on Sui, Walrus has promised nothing. It only takes over once two thirds of the storage has signed." },
      { kind: "pick", ask: "Why not just put the video on Sui itself?", options: ["Every validator would have to keep it", "Sui objects can only hold numbers", "Sui deletes its data after each epoch", "A video can't have an owner on Sui"], why: "Copies everywhere are great for ownership and far too expensive for video." },
    ],
  },
  {
    id: "pieces",
    title: "Broken into pieces, safely",
    goal: "Explain how files survive without full copies",
    picture: "pieces",
    source: `${DOCS}/system-overview/red-stuff`,
    ideas: [
      { title: "Two bad options", text: "Keep one copy and a single failure destroys it. Keep a full copy on every computer and you pay for all of them. Walrus gets close to the safety of the second at a cost nearer to the first." },
      { title: "Pieces with spare information", text: "Your file is arranged in a grid, and a calculation called erasure coding adds extra rows and columns. The results are stored as pieces called slivers. The extra ones aren't copies. They're calculated from the originals, so missing pieces can be calculated back.", example: "Walrus's guide shows a small network with 7 storage slots. Any 3 of the 7 row slivers rebuild the whole file, so 4 can vanish." },
      { title: "The numbers", text: "The real network has 1,000 slots, called shards, and about a third of them are enough to read a file. All the pieces together take up about 4.5 times its size. Full copies on every shard would take 1,000 times." },
      { title: "Why RedStuff is special", tag: "Why it works this way", text: "When a computer fails, its replacement must recover the missing slivers. Simpler methods download enough to rebuild the whole file. RedStuff codes the grid in both directions, so the others each send one small symbol from where their column crosses the missing row." },
      { title: "It has a limit", tag: "Watch out", text: "Walrus's promises depend on about two thirds of the storage being run honestly. That's a strong promise, not magic. For something you can't replace, keep your own copy too." },
    ],
    quiz: [
      { kind: "pick", ask: "Half of the storage computers go offline. Can you still read your file?", options: ["Yes, about a third is enough", "No, you need every piece", "Yes, but only the first half of it", "No, you need at least 90%"], why: "Half are still there, and you only need around a third." },
      { kind: "pick", ask: "You store a 10 GB video. Roughly how much space do all its pieces use?", options: ["About 45 GB", "About 10 GB", "About 30 GB", "About 10,000 GB"], why: "The spare information brings it to about 4.5 times the original." },
      { kind: "true", ask: "Walrus keeps your file safe by putting a complete copy on every computer.", answer: false, why: "Each computer holds pieces, not a full copy. That's what keeps it affordable." },
      { kind: "match", ask: "Match the method with its catch", pairs: [["One copy", "Gone if it breaks"], ["Copies everywhere", "Far too expensive"], ["Coded pieces", "Needs a third online"]], why: "Coded pieces give you most of the safety at a fraction of the cost." },
      { kind: "pick", ask: "A storage computer dies and a new one replaces it. What does RedStuff save?", options: ["Rebuilding the whole file to fix one part", "Storing any extra pieces in the first place", "Asking the owner to upload the file again", "Checking the pieces against the blob ID"], why: "It only fetches about as much data as the part it's replacing." },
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
      { title: "Two coins, two jobs", text: "WAL pays for the storage. SUI pays the fee for the transactions that record it. The price is $0.023 per GB a month, charged on the size after encoding. It's set in dollars, so the amount of WAL changes as its price moves.", example: "A 50 GB file becomes about 225 GB once encoded. That's roughly $5.18 a month." },
      { title: "Small files are bad value", tag: "Watch out", text: "Every blob is billed for about 64 MB of fixed extra data, however tiny the file is. So storing a thousand small pictures one by one costs far more than it should.", example: "600 files of 10 KB are only 6 MB. Stored one by one, you pay for about 38.4 GB, or $0.88 a month." },
      { title: "Quilt fixes that", text: "Quilt packs up to 666 small files into one blob, so they share one fixed cost. You can still fetch each file separately. The catch is that you can only delete or extend the quilt as a whole.", example: "Those same 600 files in one quilt cost about $0.002 a month. That's hundreds of times less." },
      { title: "Put the date in your calendar", tag: "Watch out", text: "When the time runs out, the file can disappear. Only the owner can extend a normal blob. If you make it a shared blob, anyone who cares about it can pay to keep it alive." },
      { title: "Do the maths yourself", tag: "See it for real", text: "Try the official calculator with one 1 GB video for a year. Then try 1,000 files of 1 MB each. The total size is about the same, but the price isn't.", link: { text: "Open the cost calculator", url: "https://costcalculator.wal.app/" } },
    ],
    quiz: [
      { kind: "pick", ask: "Your game has 5,000 tiny icons. What's the smart way to store them?", options: ["Pack them into quilts of up to 666", "Make one deletable blob for each icon", "Store them as objects on Sui", "Make one blob each, and share them all"], why: "Eight quilts hold 5,000 icons, so you pay the fixed 64 MB eight times and not 5,000 times." },
      { kind: "true", ask: "An epoch on Walrus Mainnet lasts as long as an epoch on Sui.", answer: false, why: "On Walrus Mainnet it's two weeks. On Sui it's about a day." },
      { kind: "pick", ask: "You run a public archive and may not always be around. How do you keep its files alive?", options: ["Make them shared blobs", "Store each file twice", "Make them deletable blobs", "Pack them all into one quilt"], why: "Anyone who cares can pay to extend a shared blob." },
      { kind: "match", ask: "What does each one do?", pairs: [["WAL", "Pays for storage"], ["SUI", "Pays the transaction fee"], ["Quilt", "Groups small files"], ["Extend", "Buys more time"]], why: "Two coins, one packing trick, and a date to remember." },
      { kind: "pick", ask: "You store one 100 GB archive. At $0.023 per GB a month, what's the bill?", options: ["About $10.35 a month", "About $2.30 a month", "About $23 a month", "About $103.50 a month"], why: "You're charged on the encoded size: 100 GB becomes about 450 GB, and 450 times $0.023 is about $10.35." },
    ],
  },
  {
    id: "public",
    title: "Everyone can look",
    goal: "Never upload something private by mistake",
    picture: "window",
    source: `${DOCS}/data-security`,
    ideas: [
      { title: "Walrus is public", text: "Every file can be read by anyone. Walrus promises that a file is available and unchanged. It never promises that it's secret.", example: "Every blob you saw on Walruscan can be downloaded by anyone who copies its ID." },
      { title: "A hidden link isn't a lock", text: "Blob IDs are public and can be found by anyone. \"Nobody knows the link\" isn't protection. You saw the list yourself on Walruscan." },
      { title: "Deleting can't undo copies", tag: "Watch out", text: "You can delete a blob early if it was stored as deletable. But anyone who saw it could have saved it, and if someone else uploaded the same file, it's still there." },
      { title: "Why build it like this?", tag: "Why it works this way", text: "Being public is what lets anyone check a file and serve it quickly. Privacy is a separate job, so it gets a separate tool. You'll meet it in the next level." },
      { title: "Lock first, then upload", text: "For anything private, encrypt it on your own device first. Encrypting means scrambling it so that only someone with the key can read it. Then all Walrus holds is nonsense." },
    ],
    quiz: [
      { kind: "pick", ask: "You uploaded a contract by mistake and deleted it a minute later. Is it private again?", options: ["You can't be sure, as it may have been copied", "Yes, once its blob object is deleted", "Yes, as long as you never shared the ID", "Yes, once the current epoch ends"], why: "Deleting can't reach copies that other people already made." },
      { kind: "match", ask: "Does Walrus promise it?", pairs: [["It's available", "Yes, while it's paid for"], ["It's unchanged", "Yes, check the ID"], ["It's secret", "No, never"]], why: "Available and unchanged, yes. Secret is your job." },
      { kind: "build", ask: "The safe order for private files", words: ["lock", "first", "then", "upload"], extra: ["share", "never"], why: "Once a file is up without a lock, it's too late." },
      { kind: "true", ask: "A photo on Walrus stays private as long as you never post its ID anywhere.", answer: false, why: "IDs aren't secret. You don't have to post it for it to be found." },
    ],
  },
];
