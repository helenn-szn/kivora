import { ALONE_NOT, CLEAR } from "./bank/mixed.ts";
import { COURSE, quizPool, type Know } from "./course.ts";
import { CAMP } from "./lessons/camp.ts";
import { WRONG } from "./roasts.ts";

export type Question = {
  text: string;
  /** The first option is always the right one. The game shuffles them. */
  options: [string, string, string, string];
  why: string;
  source: string;
  /** What Lofi says to a wrong answer: Mild, Rude, Full Madness. */
  roasts: [string, string, string];
};

// Battle links store these by position, so only ever add to the end.
export const QUESTIONS: Question[] = [
  {
    text: "What is Sui?",
    options: ["A blockchain", "A crypto exchange", "A wallet app", "A coin that runs on Ethereum"],
    why: "Sui is a blockchain: a public record that many computers keep together.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "That was close to being an answer.",
      "You joined a Sui quiz without knowing what Sui is. Incredible confidence.",
      "WHAT was that answer?",
    ],
  },
  {
    text: "What do you use to pay fees on Sui?",
    options: ["SUI", "WAL", "ETH", "DEEP"],
    why: "Fees on Sui are called gas, and you pay them in SUI.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "It has the same name as the network. Just saying.",
      "The answer was in the question. In the name. On the page.",
      "It's called SUI. On Sui. It's in the NAME!",
    ],
  },
  {
    text: "On Sui, everything you own is stored as what?",
    options: ["An object", "A row in a balance table", "A file on Walrus", "A smart contract"],
    why: "Coins, tickets, game items: on Sui, each one is an object with an owner.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "Not quite. Think of things you can hold.",
      "You guessed, and it showed.",
      "That answer is an object too. An object of SHAME!",
    ],
  },
  {
    text: "What is Walrus for?",
    options: ["Storing files", "Trading coins", "Locking files", "Signing in"],
    why: "Walrus stores big files like photos and videos across many computers.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "A fair guess, if you were asleep.",
      "It stores files. That answer belongs in the bin, not the storage.",
      "It stores things SAFELY! You just lost yours!",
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
      "Congratulations! Your private photo is now everyone's WALLPAPER!",
    ],
  },
  {
    text: "Which tool locks a file so only certain people can open it?",
    options: ["Seal", "Walrus", "DeepBook", "Kiosk"],
    why: "Seal locks your files and lets you set who can open them.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "The name is a small clue.",
      "Seal. It seals things. Take your time.",
      "It's called SEAL! How much more help do you NEED?",
    ],
  },
  {
    text: "What is the Sui Testnet for?",
    options: ["Trying things safely before the real network", "Earning real SUI by testing apps", "Storing backups of Mainnet", "Checking new validators each epoch"],
    why: "Testnet is the practice network. Mainnet is the real one.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "It has \"test\" in the name. We move on.",
      "Testnet. For testing. I'll wait.",
      "It's for TESTING! And you still failed the test!",
    ],
  },
  {
    text: "Where do you get free practice SUI?",
    options: ["A faucet", "A validator", "An exchange", "A Kiosk"],
    why: "A faucet gives out free test coins. They have no real value.",
    source: "https://docs.wal.app/docs/testnet-reference",
    roasts: [
      "Sadly, no. That would be convenient.",
      "Free money was on the table and you missed it.",
      "They give it away for FREE and you still missed it!",
    ],
  },
  {
    text: "How many MIST make 1 SUI?",
    options: ["1 billion", "1 million", "100 million", "10 billion"],
    why: "MIST is the tiny unit of SUI, like cents, but far smaller: 1 SUI is 1,000,000,000 MIST.",
    source: "https://docs.wal.app/docs/testnet-reference",
    roasts: [
      "Off by a little. Or by millions.",
      "Please never count anyone's change.",
      "You were wrong by hundreds of MILLIONS! That's almost a talent!",
    ],
  },
  {
    text: "You store a file on Walrus. How long does it stay?",
    options: ["For the time you paid for", "Forever, once it's certified", "Until the next Sui epoch", "Until you sell the blob object"],
    why: "You buy Walrus storage for a set time, and you can extend it.",
    source: "https://docs.wal.app/llms.txt",
    roasts: [
      "Hmm. No. But said with feeling.",
      "That answer expired before the file did.",
      "So wrong! Even the FILE is embarrassed!",
    ],
  },
  {
    text: "Which language are the rules of Sui apps written in?",
    options: ["Move", "Solidity", "Rust", "JavaScript"],
    why: "Move is the language people use to write apps on Sui.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "A nice language. Not that one.",
      "Move. As in, move on from that answer.",
      "It's MOVE! Now move your finger to the right button!",
    ],
  },
  {
    text: "Who keeps the Sui network running?",
    options: ["Validators", "Mysten Labs alone", "Wallet companies", "Miners"],
    why: "Validators are the computers that check and record what happens on Sui.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "No, but I admire the imagination.",
      "If that were true, we'd all be in trouble.",
      "VALIDATORS! They work all day and you forgot them!",
    ],
  },
  {
    text: "What is Sui Mainnet?",
    options: ["The real network", "The network for testing", "The biggest validator", "Sui's official wallet"],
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
    options: ["A period of about 24 hours", "A group of 1,000 transactions", "The time one transaction takes", "A two-week storage period"],
    why: "An epoch is a period of time. Sui can update its settings when one ends.",
    source: "https://docs.sui.io/concepts",
    roasts: [
      "Time will tell. It just did.",
      "It's time. You ran out of it.",
      "It means a period of TIME! Like the one you just wasted!",
    ],
  },
  {
    text: "Which token pays for storage on Walrus?",
    options: ["WAL", "SUI", "USDC", "DEEP"],
    why: "You pay for Walrus storage in WAL.",
    source: "https://docs.wal.app/docs/testnet-reference",
    roasts: [
      "So close to spelling the first half.",
      "WAL. For Walrus. They tried to help you.",
      "WAL! WAL-rus! HOW did you miss it?",
    ],
  },
  {
    text: "What does Walrus call a file you store?",
    options: ["A blob", "A sliver", "A shard", "A quilt"],
    why: "Files on Walrus are called blobs. Yes, really.",
    source: "https://docs.wal.app/docs/data-security",
    roasts: [
      "A better name, honestly. Still wrong.",
      "It's a blob. Like that answer.",
      "A BLOB! The funniest word here and you missed it!",
    ],
  },
  {
    text: "What does Seal do to your file?",
    options: ["Encrypts it, so only some can read it", "Splits it across storage computers", "Moves it onto Sui", "Deletes it after a set time"],
    why: "Seal encrypts the file: it scrambles it until someone allowed opens it.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "Gentle correction: no.",
      "That's a printer. You're thinking of a printer.",
      "That would be the WORST lock ever made!",
    ],
  },
  {
    text: "Who decides who can open a file locked with Seal?",
    options: ["Rules you set on Sui", "The key servers, by a vote", "Whoever owns the blob on Walrus", "Sui's validators, each epoch"],
    why: "You set the rules on Sui, and Seal follows them.",
    source: "https://docs.sui.io/sui-stack/walrus-seal/",
    roasts: [
      "Manners are lovely. They're not security.",
      "Remind me never to lend you my keys.",
      "What a security plan! Burglars LOVE you!",
    ],
  },
  {
    text: "Does Walrus lock your files for you?",
    options: ["No, you lock them first", "Yes, every file is encrypted", "Yes, if you pay for longer", "Only files under 10 MB"],
    why: "Walrus doesn't lock files. You do that first, for example with Seal.",
    source: "https://docs.wal.app/docs/data-security",
    roasts: [
      "Wishful thinking. I respect it.",
      "Confident, and completely unlocked.",
      "Bold! Very bold! Your files are now PUBLIC!",
    ],
  },
  {
    text: "How does Seal protect the key to your file?",
    options: ["Several servers each hold a part", "It's stored on Walrus with the file", "Your wallet keeps the only copy", "It's written on Sui, but hidden"],
    why: "The key is split between several parties, so no single one can open your file.",
    source: "https://mystenlabs.github.io/walrus/dev-guide/data-security.html",
    roasts: [
      "One person losing it would be awkward.",
      "That's how secrets become news.",
      "One key, one mistake, one DISASTER! No!",
    ],
  },
  {
    text: "An object's version just went up. What happened?",
    options: ["It was changed", "It was copied", "A new epoch started", "Its package was upgraded"],
    why: "The ID stays the same, and the version goes up with every change.",
    source: "https://docs.sui.io/develop/objects/versioning",
    roasts: [
      "Not that. Think about what a version is for.",
      "Versions. Like the ones on your phone. The ones you ignore.",
      "Changed! It CHANGED! I need to lie down!",
    ],
  },
  {
    text: "How much voting power does Sui need to approve something?",
    options: ["More than two thirds", "More than half", "More than one third", "All of it"],
    why: "Over two thirds, so a dishonest group with less than a third can't cheat.",
    source: "https://docs.sui.io/concepts/sui-architecture/consensus",
    roasts: [
      "Sui is a bit pickier than that.",
      "With maths like that, I'd rob your blockchain by lunch.",
      "You just handed the network to CROOKS! Lovely work!",
    ],
  },
  {
    text: "Step 3 of 5 in your transaction fails. What happens to steps 1 and 2?",
    options: ["They're cancelled", "They stay done", "They're refunded next epoch", "They run again without step 3"],
    why: "All or nothing. If one step fails, none of them happen.",
    source: "https://docs.sui.io/develop/transactions/ptbs",
    roasts: [
      "All or nothing, remember?",
      "Half a transaction. Like half a parachute.",
      "It's ALL or NOTHING! That's the whole point!",
    ],
  },
  {
    text: "You delete something you stored on Sui. What do you get?",
    options: ["Most of the storage fee back", "The computation fee back", "Half of all the gas you paid", "Nothing, as storage is paid once"],
    why: "Sui refunds nearly all of the storage fee when you free up the space.",
    source: "https://docs.sui.io/develop/transaction-payment/gas-in-sui",
    roasts: [
      "There's money in cleaning up. Hint.",
      "You left money on the floor and walked past it.",
      "FREE money! And you said NO! Unbelievable!",
    ],
  },
  {
    text: "You change one letter in a file and store it on Walrus again. Its blob ID is…",
    options: ["Different","The same","Blank","One higher"],
    why: "The ID is worked out from the contents, so new contents mean a new ID.",
    source: "https://docs.wal.app/docs/system-overview/core-concepts",
    roasts: [
      "IDs come from the contents. Try that thought.",
      "The ID is made from the file. You changed the file. Join the dots.",
      "New file, new ID! HOW is this hard?",
    ],
  },
  {
    text: "What's the best way to store thousands of tiny files on Walrus?",
    options: ["Pack them with Quilt","One blob each","Put them all on Sui","Hide the links"],
    why: "Every blob carries about 64 MB of fixed extra data. Quilt shares it.",
    source: "https://docs.wal.app/docs/system-overview/quilt",
    roasts: [
      "That would get expensive.",
      "Fifty vans for fifty parcels. You'd bankrupt a pizza shop.",
      "That bill would make you CRY! Quilt! QUILT!",
    ],
  },
  {
    text: "You remove Ben from a Seal list. What can he still open?",
    options: ["Things he already has the key for", "Everything locked before today", "Everything, until the epoch ends", "Nothing, as his key stops working"],
    why: "Removing him blocks new keys. It can't take back old ones.",
    source: "https://seal-docs.wal.app/SecurityBestPractices",
    roasts: [
      "Think about what he already has.",
      "You changed the lock and forgot he's inside.",
      "He still has the KEY! Genius plan or not!",
    ],
  },
  {
    text: "You need all 3 out of 3 key servers, and one breaks. What now?",
    options: ["Nobody can open the file", "The other two are enough", "You move it to a new server", "Validators release the key"],
    why: "Needing every server is hard to cheat, but one failure locks everyone out.",
    source: "https://seal-docs.wal.app/Design",
    roasts: [
      "Count them again.",
      "3 out of 3 means three. I checked. Twice.",
      "Three means THREE! Two is not three! It never was!",
    ],
  },
  {
    text: "Who holds your SUI while it's staked?",
    options: ["You do, in a stake object", "The validator you chose", "Sui's storage fund", "A shared pool that anyone can use"],
    why: "Your SUI is wrapped in an object you own. The validator can't spend it.",
    source: "https://docs.sui.io/learn/tokenomics/proof-of-stake",
    roasts: [
      "It stays closer to home than that.",
      "You'd hand your wallet to a stranger with a server.",
      "You just gave your coins AWAY! In your HEAD!",
    ],
  },
  {
    text: "You'll buy only if the price hits $2. Which order?",
    options: ["A limit order", "A market order", "A flash loan", "A sponsored order"],
    why: "A limit order waits for your price.",
    source: "https://docs.sui.io/onchain-finance/deepbook/deepbookv3/deepbook",
    roasts: [
      "That one wouldn't wait for your price.",
      "Congratulations, you bought it at any price. Any.",
      "You just paid WHATEVER they asked!",
    ],
  },
  {
    text: "A huge market order gets worse prices as it goes. What's that called?",
    options: ["Slippage", "Commission", "A rebate", "Finality"],
    why: "It eats the best offers first, then carries on into worse ones.",
    source: "https://docs.sui.io/onchain-finance/deepbook/deepbookv3/deepbook",
    roasts: [
      "Something was slipping. Hint.",
      "The price slipped. So did you.",
      "It slips! SLIPPAGE! It's in the NAME!",
    ],
  },
  {
    text: "Which part of an app does NOT need to be on Sui?",
    options: ["The search box","Who owns the ticket","The payment","The access rule"],
    why: "Use Sui where people would otherwise have to trust you. Nobody needs to trust a search box.",
    source: "https://docs.sui.io/sui-stack/",
    roasts: [
      "That one really does need trust.",
      "You'd put the search box on a blockchain. I can tell.",
      "That's the ONE part people care about!",
    ],
  },
  {
    text: "Why use DeepBook instead of starting your own market?",
    options: ["Traders are already there", "It's the only market Sui allows", "It hides your trades from others", "Its trades never pay a fee"],
    why: "A shared market means more buyers and sellers, and better prices.",
    source: "https://docs.sui.io/onchain-finance/deepbook/deepbookv3/deepbook",
    roasts: [
      "Think about who's already in the room.",
      "Enjoy your empty market. Bring a book.",
      "An empty shop with a SIGN! That's your plan!",
    ],
  },
  {
    text: "In Move, what does the drop ability allow?",
    options: ["Throwing a value away", "Copying a value", "Sending a value to an address", "Storing a value in an object"],
    why: "drop lets a value be discarded. A coin or a loan should never have it.",
    source: "https://move-book.com/move-basics/drop-ability",
    roasts: [
      "Drop. As in, let go of.",
      "The answer was the word. The actual word.",
      "It drops! It just DROPS!",
    ],
  },
  {
    text: "Which abilities suit a concert ticket?",
    options: ["key and store", "copy and drop", "key and copy", "store and drop"],
    why: "It lives on Sui and can move around, but it can't be copied or thrown away.",
    source: "https://move-book.com/move-basics/abilities-introduction",
    roasts: [
      "Would you want tickets people can copy?",
      "You just let everyone photocopy the front row.",
      "Ten thousand FAKE tickets! Well done!",
    ],
  },
  {
    text: "What does fish: &Fish let a function do?",
    options: ["Only look at the fish", "Change the fish and return it", "Take the fish for good", "Copy the fish"],
    why: "& allows reading only. &mut can change it, and no symbol takes it.",
    source: "https://move-book.com/move-basics/references",
    roasts: [
      "One small symbol, one small power.",
      "Look. Don't touch. Like a museum.",
      "It can LOOK! Hands OFF the fish!",
    ],
  },
  {
    text: "When does a package's init function run?",
    options: ["Once, when it's published", "Each time the package is upgraded", "The first time someone calls it", "At the start of every epoch"],
    why: "It runs a single time, which makes it perfect for setting things up.",
    source: "https://move-book.com/programmability/module-initializer",
    roasts: [
      "Fewer times than that.",
      "init. As in initial. As in first. As in once.",
      "Once! ONE time!",
    ],
  },
  {
    text: "A shared object can later become owned. True?",
    options: ["No, sharing is permanent", "Yes, if its creator signs", "Yes, when a new epoch starts", "Yes, if nobody has used it"],
    why: "Sui has no function that turns a shared object back into an owned one.",
    source: "https://move-book.com/storage/storage-functions",
    roasts: [
      "Some doors only open one way.",
      "You can't unshare. Ask anyone with a group chat.",
      "It's PERMANENT! Like this mistake!",
    ],
  },
  {
    text: "What happens when assert! fails?",
    options: ["Everything is undone", "Only the last step is undone", "It logs a warning and carries on", "The object is deleted"],
    why: "The whole transaction stops, as if it had never run.",
    source: "https://move-book.com/move-basics/assert-and-abort",
    roasts: [
      "Something more final than that.",
      "It says stop. It doesn't say please.",
      "It STOPS! Everything! FULL stop!",
    ],
  },
  {
    text: "What's an AdminCap?",
    options: ["An object that proves you're in charge", "A limit on what an admin can spend", "A list of admin addresses", "A password stored in the code"],
    why: "Whoever owns it can call the functions that ask for it.",
    source: "https://move-book.com/programmability/capability",
    roasts: [
      "Cap is short for something. Not headwear.",
      "It's a key. You've met keys.",
      "It's not a HAT!",
    ],
  },
  {
    text: "You publish a fixed version. What about the old one?",
    options: ["People can still call it","It's deleted","It's blocked by Sui","It updates itself"],
    why: "Every version stays on Sui. You have to block old code yourself.",
    source: "https://move-book.com/programmability/package-upgrades",
    roasts: [
      "It hangs around longer than that.",
      "Old code never leaves. Like glitter.",
      "It's still THERE! With the BUG! Oh no!",
    ],
  },
  {
    text: "What can an upgrade never do?",
    options: ["Remove a public function","Fix a bug","Add a function","Add a module"],
    why: "Other people's apps depend on your public functions, so they have to stay.",
    source: "https://move-book.com/programmability/package-upgrades",
    roasts: [
      "That one's allowed, actually.",
      "Read it again. NEVER do.",
      "That's the WHOLE reason upgrades exist!",
    ],
  },
  {
    text: "Which test should you write first?",
    options: ["Strangers can't withdraw money", "Two items can have the same name", "The shop opens with zero visitors", "The price shows correctly"],
    why: "Start where the money moves.",
    source: "https://move-book.com/testing/",
    roasts: [
      "Follow the money.",
      "Lovely title. Shame about the empty bank.",
      "They stole EVERYTHING! But the title was perfect!",
    ],
  },
  {
    text: "What are the 82 million phones in the Samsung news?",
    options: ["Phones that could use it", "Phones already using it", "Phones sold this year", "Phones sold outside the US"],
    why: "They're US Galaxy phones that qualify. It isn't a count of users.",
    source: "https://www.sui.io/basecamp",
    roasts: ["Could use. Not do use.","That's how headlines get you.","Could! It says COULD!"],
  },
  {
    text: "What is hBTC?",
    options: ["A coin on Sui backed by Bitcoin", "A faster version of Bitcoin", "Bitcoin's own test coin", "A share in Hashi"],
    why: "The Bitcoin stays on its own network, and hBTC is the matching coin on Sui.",
    source: "https://www.sui.io/blog/hashi-mainnet-is-live",
    roasts: ["Look at the first letter after the h.","It has BTC in the name. In capitals.","H! B! T! C! What did you THINK the BTC was?"],
  },
  {
    text: "What stops an AI agent from overspending on Sui?",
    options: ["Limits written in code", "Limits written in its prompt", "A person who approves each payment", "The validator that runs it"],
    why: "The limit sits outside the AI, so it can't talk its way past.",
    source: "https://www.sui.io/blog/ai-lessons-from-sui-basecamp-2026",
    roasts: ["Something firmer than that.","You'd hand it your card and a smile, wouldn't you?","It would rob you blind and say THANK YOU!"],
  },
  {
    text: "What does Sui record for a tunnel?",
    options: ["Its opening and final result", "Every update inside it", "One update every epoch", "Nothing until someone disputes it"],
    why: "The updates in between stay with the two sides. Sui records only the opening and the settlement.",
    source: "https://www.sui.io/blog/sui-sets-record-for-highest-verified-throughput-settled-to-a-blockchain",
    roasts: ["Think of a bar tab.","Do they charge you per sip? No.","It's a TAB! You've had a tab before!"],
  },
  {
    text: "Why can you send USDC on Sui without holding SUI?",
    options: ["Those transfers have no network fee", "The fee is taken in USDC", "Samsung sponsors each transfer", "The fee is added to your next one"],
    why: "Since May 2026, certain dollar coins move on Sui with no network fee.",
    source: "https://www.sui.io/blog/sui-launches-gasless-stablecoin-transfers",
    roasts: ["Much simpler than that.","Free. The word is free.","It's FREE! Free! Say it with me!"],
  },
  {
    text: "What was the big message at Sui Basecamp 2025 in Dubai?",
    options: ["A full set of tools for building apps", "Free dollar transfers for everyone", "The launch of Mysticeti", "A record of 40 million a second"],
    why: "They call it the Sui Stack: Sui, Walrus, Seal, DeepBook and more, made to fit together.",
    source: "https://www.sui.io/blog/basecamp-2025-dubai-stack-btcfi-ai",
    roasts: ["Think bigger than one gadget.","They said it for two whole days. You missed it.","TOOLS! It was the TOOLS!"],
  },
  {
    text: "A new feature gets a big demo on stage. What should you ask first?",
    options: ["Can people use it today?", "How fast was the demo?", "How many people watched?", "Which company is behind it?"],
    why: "It could be a demo, a plan, or something live. They're very different things.",
    source: "https://www.sui.io/blog/sui-basecamp-2024-recap",
    roasts: ["Look past the lights.","And that's how people buy empty boxes.","Is it REAL? Ask if it's REAL!"],
  },
  {
    text: "Somebody from wallet support messages you first. What are they?",
    options: ["A scammer", "Support, if they know your address", "Support, if the account is verified", "A validator checking your stake"],
    why: "Real support never messages first, and never asks for your phrase.",
    source: "https://www.sui.io/blog/security-scam-red-flags",
    roasts: ["They were being a little too nice.", "You'd have told them your shoe size too.", "It's a THIEF! A thief with a smiley face!"],
  },
  {
    text: "Which wallet request can move your coins?",
    options: ["Approving a transaction", "Connecting to a site", "Showing your address", "Opening the app"],
    why: "Connecting only shows your address. Approving is what moves things.",
    source: "https://www.sui.io/blog/security-scam-red-flags",
    roasts: ["One of those has teeth.", "You just tap yes to everything, don't you?", "APPROVE! The one that says APPROVE!"],
  },
  {
    text: "What let somebody rob Cetus in 2025?",
    options: ["A mistake in its code", "A stolen admin key", "A fake website", "A dishonest validator"],
    why: "The app had a hole. Sui itself kept working.",
    source: "https://www.sui.io/blog/sui-mitigates-web3-security-risks",
    roasts: ["Think about where the hole was.", "The road was fine. The shop wasn't.", "The CODE! The code had a HOLE in it!"],
  },
  {
    text: "A coin in your wallet is called SUI, but marked unrecognised. What is it?",
    options: ["Probably a fake", "SUI from another network", "Staked SUI", "SUI that's still being confirmed"],
    why: "Anyone can make a coin and name it SUI.",
    source: "https://www.sui.io/blog/security-scam-red-flags",
    roasts: ["The label was trying to help you.", "I could name a coin Beyoncé. It wouldn't sing.", "Unrecognised! It SAYS unrecognised! In WORDS!"],
  },
  {
    text: "Why use a second wallet for new sites?",
    options: ["There's little in it to lose", "Its address stays private", "It can cancel a bad transaction", "New sites charge it less gas"],
    why: "If the site is bad, it can only reach what that wallet holds.",
    source: "https://www.sui.io/blog/security-scam-red-flags",
    roasts: ["Think about what you'd lose.", "Would you take your life savings to a carnival?", "So they rob the EMPTY one! It's not hard!"],
  },
  {
    text: "On Sui, what is an NFT?",
    options: ["An object that's one of a kind", "A picture stored on Sui", "A coin with a limited supply", "A receipt for a Walrus blob"],
    why: "It's an object with its own ID and an owner.",
    source: "https://www.sui.io/blog/nft-standards-royalties",
    roasts: ["Everything on Sui is one of these.", "It's not a jpeg with an attitude.", "OBJECT! Everything's an OBJECT! Lesson three!"],
  },
  {
    text: "What tells wallets how to show an item?",
    options: ["Its Display", "Its Transfer Policy", "Its Kiosk", "Its abilities"],
    why: "Display holds the name, description and picture link.",
    source: "https://www.sui.io/blog/nft-standards-royalties",
    roasts: ["It's the part that tells a wallet what to draw.", "The answer is basically the question.", "DISPLAY! To display it! It's the same WORD!"],
  },
  {
    text: "What is a Transfer Policy?",
    options: ["The creator's rules for every sale", "The owner's list of allowed buyers", "A limit on transfers per epoch", "The fee a Kiosk owner charges"],
    why: "Every rule must be met, or the sale doesn't happen.",
    source: "https://docs.sui.io/develop/objects/transfers/transfer-policies",
    roasts: ["Whose rules are they?", "It has the word policy in it. Come on.", "RULES! It's the RULES!"],
  },
  {
    text: "Which item should never be sellable?",
    options: ["A certificate you earned", "A sword from a game", "A digital painting", "A spare concert ticket"],
    why: "If anyone can buy it, it proves nothing.",
    source: "https://docs.sui.io/guides/developer/nft/nft-soulbound",
    roasts: ["Think about what it proves.", "So I could buy your degree? How much?", "You'd sell your own DIPLOMA, wouldn't you?"],
  },
  {
    text: "What does buying an NFT usually NOT give you?",
    options: ["The artwork's copyright", "The item itself", "A record of ownership", "A place in your wallet"],
    why: "You own the item. The art still belongs to its maker, unless they say otherwise.",
    source: "https://www.sui.io/blog/nft-standards-royalties",
    roasts: ["You bought the print, not the painter.", "Owning a book doesn't make you the author.", "You didn't buy the ARTIST!"],
  },
  {
    text: "What can an agent do that a chatbot can't?",
    options: ["Take steps by itself", "Answer in full sentences", "Learn from what you type", "Use facts from the web"],
    why: "A chatbot talks. An agent acts.",
    source: "https://www.sui.io/blog/ai-lessons-from-sui-basecamp-2026",
    roasts: ["One of them does things.", "One talks, one does. You mostly talk.", "It DOES things! Unlike some people here!"],
  },
  {
    text: "Where should an agent's budget be enforced?",
    options: ["In code it can't change", "In its instructions", "In a log you check later", "In the app's settings page"],
    why: "If the agent can reach the limit, it isn't a limit.",
    source: "https://www.sui.io/blog/sui-agent-payments-launches-on-sui-in-public-beta",
    roasts: ["Somewhere it can't touch.", "You'd leave the biscuit tin open too.", "In the CODE! Not in its FEELINGS!"],
  },
  {
    text: "Which three limits does Sui Agent Payments let you set?",
    options: ["Total, per payment, end date", "Total, per hour, per country", "Per payment, per agent, per coin", "Gas price, gas budget, end date"],
    why: "They stop three different disasters.",
    source: "https://www.sui.io/blog/sui-agent-payments-launches-on-sui-in-public-beta",
    roasts: ["Think about how money runs out.", "None of those involve a colour.", "Money, money and TIME! How is that hard?"],
  },
  {
    text: "What's the best proof that an agent paid?",
    options: ["A record on Sui", "The agent's own log", "A screenshot of the payment", "A message from the agent"],
    why: "Nobody can quietly edit that record.",
    source: "https://www.sui.io/blog/ai-lessons-from-sui-basecamp-2026",
    roasts: ["Pick the one nobody can edit.", "You'd accept a pinky promise.", "The RECEIPT! You want the RECEIPT!"],
  },
  {
    text: "Which is a good first job for an agent?",
    options: ["Small and easy to check", "Large, so the savings are bigger", "Secret, so nobody interferes", "One you couldn't check yourself"],
    why: "If you can't check the result, don't hand over the job.",
    source: "https://www.sui.io/blog/ai-lessons-from-sui-basecamp-2026",
    roasts: ["Start small.", "You'd give a toddler the car keys.", "SMALL! Something very, very SMALL!"],
  },
];

export type Stage = {
  name: string;
  about: string;
  /** What the outline says this level covers. */
  overview: string;
  questions: number[];
  seconds: number;
};

/** Main course questions. The boss and friend battles use these, so nobody needs to code. */
export const CORE = QUESTIONS.map((_, i) => i).slice(0, 33);

export const STAGES: Stage[] = [
  { name: "How Sui works", about: "Blocks, objects and speed", overview: "What a blockchain is good for, why Sui is built around objects, and how computers run by strangers agree in under a second.", questions: [0, 1, 2, 10, 11, 20, 21], seconds: 10 },
  { name: "Wallets and fees", about: "Keys, gas and transactions", overview: "Keep your keys safe, sign in without a recovery phrase, understand every part of a fee, and pack many steps into one transaction.", questions: [6, 7, 8, 12, 13, 22, 23], seconds: 10 },
  { name: "Walrus storage", about: "Keeping big files safe", overview: "Where big files go, how they survive when computers fail, what storage really costs, and why everything on Walrus is public.", questions: [3, 4, 9, 14, 15, 24, 25], seconds: 10 },
  { name: "Seal and secrets", about: "Who gets to open what", overview: "Lock a file to a rule instead of a person, choose who hands out the keys, and learn what Seal can't protect.", questions: [5, 16, 17, 18, 19, 26, 27], seconds: 10 },
  { name: "Money and apps", about: "Staking, trading and design", overview: "Back a validator, read an order book, and design a whole app with everything you've learned.", questions: [28, 29, 30, 31, 32], seconds: 10 },
  { name: "The final", about: "Everything, against Lofi", overview: "A mix of everything so far, with only seven seconds for each question.", questions: CORE, seconds: 7 },
  { name: "Reading Move", about: "Sui's coding language", overview: "Read real Move, Sui's coding language, and fix small broken pieces. No experience needed.", questions: [33, 34, 35, 36, 37], seconds: 15 },
  { name: "Building safely", about: "Checks, tests and publishing", overview: "Guard your functions, test like a thief, and publish code you won't regret.", questions: [38, 39, 40, 41, 42], seconds: 15 },
  { name: "Sui Basecamp", about: "Three years of big announcements", overview: "Sui's yearly event, from Paris in 2024 to Singapore in 2026: what was worth knowing, and what came true.", questions: [43, 44, 45, 46, 47, 48, 49], seconds: 12 },
  { name: "Staying safe", about: "Scams, signing and robberies", overview: "How people really lose their crypto, what each wallet request means, and what a $223 million robbery teaches.", questions: [50, 51, 52, 53, 54], seconds: 12 },
  { name: "Owning things", about: "NFTs, shops and certificates", overview: "What an NFT is on Sui, how a Kiosk keeps the creator's rules, and why some things should never be for sale.", questions: [55, 56, 57, 58, 59], seconds: 12 },
  { name: "AI with a wallet", about: "Agents, budgets and proof", overview: "What makes an AI an agent, how to give it money it can't misuse, and how to check what it did.", questions: [60, 61, 62, 63, 64], seconds: 12 },
];

/** Lessons whose quizzes also feed battles. Links store the place in this list, so only add to the end. */
const FED = [
  ...CAMP.map((l) => l.id), ...COURSE.flat().filter((l) => l.expertFrom !== undefined).map((l) => l.id),
  "blockchain", "what-is-sui", "objects", "agreement", "wallets", "zklogin", "gas", "networks", "ptbs", "safe-scams", "safe-sign", "safe-hack", "staking", "deepbook", "combining", "nft-what", "nft-kiosk", "nft-soul",
  "walrus-users", "walrus-tusky", "walrus-memory", "seal-committee", "seal-apps", "seal-treasury", "deepbook-app", "safe-volo", "nft-closing", "agents-pay",
];
const lessonAt = (n: number) => COURSE.flat().find((l) => l.id === FED[Math.floor(n / 1000) - 1]);
/** A battle question by number. Below 1000 it's in the list above. From there, 3007 is question 7 of the third lesson in FED. */
export function questionAt(n: number): Question | undefined {
  if (n < 1000) return QUESTIONS[n];
  const l = lessonAt(n);
  const q = l?.quiz[n % 1000];
  if (!l || q?.kind !== "pick" || q.code) return undefined;
  const line = (level: number) => WRONG[level][n % WRONG[level].length];
  return { text: CLEAR[l.id]?.[n % 1000] ?? q.ask, options: q.options as Question["options"], why: q.why, source: l.source, roasts: [line(0), line(1), line(2)] };
}
/** What a level's battle can ask: its own list, and the choose-one questions of its lessons. */
export const questionsFor = (stage: number, know: Know): number[] => {
  const fed = COURSE[stage].flatMap((l) => {
    const at = FED.indexOf(l.id);
    return at < 0 || (l.basic && know !== "new") ? [] : quizPool(l, know).map((i) => (at + 1) * 1000 + i).filter(questionAt);
  });
  return know === "pro" && COURSE[stage].some((l) => l.expertFrom !== undefined) ? fed : [...STAGES[stage].questions, ...fed];
};

export const BOSS = 5;
/** The first level about code. */
export const BUILDER = 6;
/** The levels a mixed battle draws from, each with its questions that make sense away from their lesson. Only experts get the code ones. */
export const mixedPools = (know: Know): number[][] =>
  STAGES.flatMap((s, stage) => {
    if (stage === BOSS || (know !== "pro" && (stage === BUILDER || stage === BUILDER + 1))) return [];
    const fed = COURSE[stage].flatMap((l) => {
      const at = FED.indexOf(l.id);
      return at < 0 ? [] : quizPool(l, "new").filter((i) => !ALONE_NOT[l.id]?.includes(i)).map((i) => (at + 1) * 1000 + i).filter(questionAt);
    });
    return [[...s.questions, ...fed]];
  });
