import type { Lesson } from "../course.ts";

const BOOK = "https://move-book.com";

export const SHIP: Lesson[] = [
  {
    id: "move-checks",
    title: "Stop bad things with checks",
    goal: "Write the line that saves your users' money",
    picture: "rules",
    source: `${BOOK}/move-basics/assert-and-abort`,
    ideas: [
      { title: "assert! stops the transaction", text: "It checks that something is true. If it isn't, the whole transaction aborts, and every change it made is undone. You still pay for the work done up to that point.", code: "const EWrongPrice: u64 = 0;\n\nassert!(payment.value() == 100, EWrongPrice);" },
      { title: "Check first, act second", text: "Put your checks at the top, before anything changes. It's easier to read, and you won't pay for work you're about to throw away." },
      { title: "Name your errors", text: "The number after the comma tells people which check failed. Give it a name starting with a capital E. \"EWrongPrice\" helps. \"Error 0\" helps nobody." },
      { title: "Move is strict for you", tag: "Why it works this way", text: "If a sum would go below zero or grow too big for its type, Move stops the transaction instead of giving a silly answer. In some languages, 5 minus 6 can wrap around into an enormous number." },
      { title: "The check you forgot", tag: "Watch out", text: "Move protects you from copying and losing things. It can't guess your rules. If anyone at all may call withdraw, Move assumes that's what you wanted.", code: "public fun withdraw(shop: &mut Shop, ctx: &mut TxContext): Coin<SUI> {\n    let all = shop.earnings.value();\n    coin::take(&mut shop.earnings, all, ctx)\n}" },
    ],
    quiz: [
      { kind: "pick", ask: "What happens when an assert! fails halfway through?", options: ["Every change so far is undone", "Only the last change is undone", "It carries on with a warning", "The object is deleted"], why: "The whole transaction stops, as if it had never run." },
      { kind: "bug", ask: "Tickets cost exactly 100. Tap the line that lets people pay less.", lines: ["public fun buy(payment: Coin<SUI>, ctx: &mut TxContext): Ticket {", "    assert!(payment.value() <= 100, EWrongPrice);", "    transfer::public_transfer(payment, SHOP);", "    Ticket { id: object::new(ctx) }", "}"], bug: 1, fix: "    assert!(payment.value() == 100, EWrongPrice);", why: "\"Less than or equal to\" lets someone pay zero." },
      { kind: "true", ask: "In Move, 5 minus 6 with u64 numbers quietly gives a huge number.", answer: false, why: "Move stops the transaction instead." },
      { kind: "pick", ask: "Anyone can call this shop's withdraw function. Whose job was it to prevent that?", options: ["The person who wrote the shop", "The Move compiler", "The validators", "The first person who calls it"], why: "Move can't guess who's allowed. You have to write that rule." },
      { kind: "build", ask: "The safe order inside a function", words: ["check", "first,", "then", "change", "things"], extra: ["share", "last"], why: "Checks at the top, changes after." },
    ],
  },
  {
    id: "move-caps",
    title: "Admin keys you can hold",
    goal: "Lock a powerful function the Sui way",
    picture: "keys",
    source: `${BOOK}/programmability/capability`,
    ideas: [
      { title: "The problem", text: "Your shop needs one function that only you can use: taking out the earnings. How does the code know it's you?" },
      { title: "Make the power an object", text: "Create a special object called AdminCap, and send it to yourself in init. Cap is short for capability. Whoever owns it has the power.", code: "public struct AdminCap has key { id: UID }\n\nfun init(ctx: &mut TxContext) {\n    transfer::transfer(\n        AdminCap { id: object::new(ctx) },\n        ctx.sender(),\n    );\n}" },
      { title: "Ask to see the key", text: "Now make the function ask for it. Look at the first line: without an AdminCap to show, nobody can even call it. The underscore means we only need to see it.", code: "public fun withdraw(\n    _: &AdminCap,\n    shop: &mut Shop,\n    ctx: &mut TxContext,\n): Coin<SUI> {\n    let all = shop.earnings.value();\n    coin::take(&mut shop.earnings, all, ctx)\n}" },
      { title: "Why not just check the address?", tag: "Why it works this way", text: "You could write your own address into the code. But then you can't change it without an upgrade. A cap can be moved to a safer wallet, and anyone reading the function can see at once what it needs." },
      { title: "Sui does this too", text: "A TreasuryCap lets you mint a coin. An UpgradeCap lets you upgrade a package. When you look into a project, ask who holds these. That's who's really in charge." },
      { title: "Guard the cap", tag: "Watch out", text: "Lose it and the power is gone. Leak the wallet that holds it and the thief is the admin. And never write a public function that hands out caps to anyone who asks." },
    ],
    quiz: [
      { kind: "pick", ask: "How does withdraw know the caller is allowed?", options: ["They have to show an AdminCap", "Their address is saved in the shop", "They signed the transaction", "They published the package"], why: "Only the owner of the AdminCap can pass it in, and the network enforces that." },
      { kind: "bug", ask: "Tap the line that lets anyone become the admin.", lines: ["public struct AdminCap has key, store { id: UID }", "", "public fun new_admin(ctx: &mut TxContext): AdminCap {", "    AdminCap { id: object::new(ctx) }", "}"], bug: 2, fix: "fun new_admin(ctx: &mut TxContext): AdminCap {", why: "It's public, so anyone can call it and be handed a cap." },
      { kind: "match", ask: "Match the cap with its power", pairs: [["TreasuryCap", "Mint a coin"], ["UpgradeCap", "Upgrade the code"], ["AdminCap", "Whatever the app decides"]], why: "The first two come from Sui. The last is a pattern you write yourself." },
      { kind: "true", ask: "If one wallet still holds a coin's TreasuryCap, that wallet can create more of the coin.", answer: true, why: "The cap is the power to mint. That's why it's worth checking who has it." },
      { kind: "pick", ask: "Why is a cap better than writing your address in the code?", options: ["You can move it without an upgrade", "It makes the function cheaper to call", "It hides who the admin is", "It can be copied for the whole team"], why: "The power moves with the object, so you can hand it over safely." },
    ],
  },
  {
    id: "move-testing",
    title: "Test it before it hurts",
    goal: "Read a test, and know what to test first",
    picture: "practice",
    source: `${BOOK}/testing/`,
    ideas: [
      { title: "Tests run on your computer", text: "You write small functions that use your code and check the results. They cost nothing, touch no network, and run with one command: sui move test." },
      { title: "A test in full", text: "It hatches a fish, feeds it and checks the size. The last line gets rid of the fish properly, because Move won't let you just forget it.", code: "#[test]\nfun feeding_makes_it_grow() {\n    let mut ctx = tx_context::dummy();\n    let mut fish = hatch(1, &mut ctx);\n    fish.feed();\n    assert!(fish.size == 2);\n    fish.release();\n}" },
      { title: "Test the failures too", text: "The most useful tests try to break things. This one passes only if the code stops a cheat.", code: "#[test, expected_failure(abort_code = EWrongPrice)]\nfun cannot_underpay() {\n    check_price(99);\n}" },
      { title: "What to test first", tag: "Why it works this way", text: "Start where the money moves. Can someone pay nothing? Withdraw without the cap? Claim twice? Then try the edges: zero, one, and the largest number allowed." },
      { title: "What tests can't tell you", tag: "Watch out", text: "A test only checks what you thought of. For code that will hold real value, get other people to read it, and have it audited by professionals. A green tick isn't a promise." },
    ],
    quiz: [
      { kind: "pick", ask: "What does expected_failure mean?", options: ["The test passes if the code stops", "The test is broken, so skip it", "The code is allowed to be slow", "The test runs on Mainnet"], why: "You're proving that the bad action really is refused." },
      { kind: "pick", ask: "You have time for one test today. Which one?", options: ["Withdrawing without the AdminCap fails", "The fish's name shows correctly", "The shop opens with zero visitors", "Two fish can have the same size"], why: "Start where the money moves." },
      { kind: "true", ask: "If all your tests pass, your code has no bugs.", answer: false, why: "Tests only check what you thought of. Someone else will think of more." },
      { kind: "bug", ask: "A fish hatched at size 1 is fed once. Tap the wrong line.", lines: ["let mut fish = hatch(1, &mut ctx);", "fish.feed();", "assert!(fish.size == 1);", "fish.release();"], bug: 2, fix: "assert!(fish.size == 2);", why: "It started at 1 and grew by 1, so it should be 2." },
      { kind: "match", ask: "Match the check with what it catches", pairs: [["Try paying zero", "Free tickets"], ["Try claiming twice", "Double rewards"], ["Try without the cap", "Strangers as admins"]], why: "Think like a thief, then write it down as a test." },
    ],
  },
  {
    id: "move-publish",
    title: "Publishing and changing your mind",
    goal: "Know what you can still fix after launch",
    picture: "stack",
    source: `${BOOK}/programmability/package-upgrades`,
    ideas: [
      { title: "Published means public", text: "Publishing puts your package on Sui at its own address. From then on, anyone can use its public functions, from their own apps, without asking you." },
      { title: "You can't edit it", text: "Published code can never be changed. If you find a bug, you publish an upgrade: a new version, at a new address, linked to the old one." },
      { title: "The old version stays open", tag: "Watch out", text: "An upgrade doesn't switch off the old code. People can still call it, bug and all. Careful builders keep a version number in their shared objects and refuse calls from old code." },
      { title: "Some doors are locked", tag: "Why it works this way", text: "An upgrade can change what happens inside a function, and add new ones. It can't remove a public function or change what it takes and returns, because other people's apps depend on it. So think before you write public." },
      { title: "Who can upgrade?", text: "Whoever holds the UpgradeCap. You can limit what it allows, or give it up for good so the code never changes. That builds trust, but it also means you can never fix anything." },
      { title: "Your turn", tag: "See it for real", text: "The Move Book walks you through writing and publishing a small app. You now know every word in it. Use Testnet, where mistakes are free.", link: { text: "Build your first app", url: "https://move-book.com/your-first-move/hello-sui" } },
    ],
    quiz: [
      { kind: "pick", ask: "You publish a fix for a bug. What about the old version?", options: ["It can still be called", "It's deleted straight away", "It fixes itself overnight", "Only you can call it"], why: "Every version stays on Sui. You have to block old code yourself." },
      { kind: "match", ask: "Can an upgrade do it?", pairs: [["Fix the inside of a function", "Yes, that's fine"], ["Remove a public function", "No, others rely on it"], ["Edit the published code itself", "Never, it's frozen"]], why: "You can improve and add, but you can't break other people's apps." },
      { kind: "true", ask: "If a team gives up its UpgradeCap, it can still fix a serious bug in that package later.", answer: false, why: "Without the cap, that package can never be upgraded." },
      { kind: "pick", ask: "Before you write public in front of a function, what should you ask?", options: ["Am I happy to keep this forever?", "Will it cost more gas than a private one?", "Has the package been upgraded before?", "Does the function return anything?"], why: "You can't take a public function away later." },
      { kind: "build", ask: "The careful builder's path", words: ["test", "it,", "Testnet,", "get", "a", "review,", "Mainnet"], extra: ["Devnet", "skip"], why: "Test, rehearse, get other eyes on it, and only then go live." },
    ],
  },
];
