import type { Lesson } from "../course.ts";

const BOOK = "https://move-book.com";

export const MOVE: Lesson[] = [
  {
    id: "move-first",
    title: "Your first look at Move",
    goal: "Read a small Move program and say what it does",
    picture: "move",
    source: `${BOOK}/your-first-move/hello-sui`,
    ideas: [
      { title: "Code that holds valuables", text: "Move is the language for apps on Sui. It was designed for things you can own. In most languages a coin is just a number that a bug can copy. In Move, a coin is a thing, and the language itself stops you from copying or losing it." },
      { title: "Packages and modules", text: "Code lives in modules. A package is a folder of modules that you publish to Sui together. Once it's published, it has an address, and anyone can call its public functions.", example: "kivora::reef::hatch reads as: package kivora, module reef, function hatch." },
      { title: "Read this out loud", text: "The first line names the package and the module. Then comes a struct, which describes a thing: here, a Fish with an ID and a size.", code: "module kivora::reef;\n\npublic struct Fish has key, store {\n    id: UID,\n    size: u64,\n}" },
      { title: "A function does something", text: "This one makes a Fish and hands it back. The names before the colons are what goes in. The word after the last colon is what comes out.", code: "public fun hatch(size: u64, ctx: &mut TxContext): Fish {\n    Fish {\n        id: object::new(ctx),\n        size,\n    }\n}" },
      { title: "The small words", tag: "Why it works this way", text: "u64 is a whole number that can't be negative. UID is an object's unique ID. TxContext holds facts about the current transaction, like who sent it. You need it to make a new ID, so every ID is fresh." },
    ],
    quiz: [
      { kind: "match", ask: "Match the word with its meaning", pairs: [["module", "One file of code"], ["struct", "Describes a thing"], ["fun", "Does something"], ["u64", "A whole number"]], why: "Modules hold structs and functions, and u64 is a number type." },
      { kind: "pick", ask: "What does this function give back?", code: "public fun size(fish: &Fish): u64 {\n    fish.size\n}", options: ["The fish's size, a number", "A brand-new fish", "The fish's owner", "Nothing at all"], why: "The word after the last colon is u64, and the last line reads the size." },
      { kind: "true", ask: "In Move, a coin is only a number, so a bug can easily duplicate it.", answer: false, why: "A coin is a thing with its own type, and Move refuses to copy it." },
      { kind: "bug", ask: "This function should return a Fish. Tap the line that's wrong.", lines: ["public fun hatch(size: u64, ctx: &mut TxContext): u64 {", "    Fish {", "        id: object::new(ctx),", "        size,", "    }", "}"], bug: 0, fix: "public fun hatch(size: u64, ctx: &mut TxContext): Fish {", why: "It promises a number (u64) but builds a Fish, so the promise is wrong." },
      { kind: "pick", ask: "Why does making an object need the TxContext?", options: ["To create a fresh, unique ID", "To pay the gas for storing it", "To choose which wallet will own it", "To check the sender's signature"], why: "object::new uses it to produce an ID that has never existed before." },
    ],
  },
  {
    id: "move-abilities",
    title: "Four powers: key, store, copy, drop",
    goal: "Give a type exactly the powers it should have",
    picture: "move",
    source: `${BOOK}/move-basics/abilities-introduction`,
    ideas: [
      { title: "Everything starts forbidden", text: "In Move, a new type can't be copied, thrown away or stored unless you say so. You grant powers, called abilities, after the word \"has\"." },
      { title: "copy and drop are for facts", text: "copy lets a value be duplicated. drop lets it be thrown away. That's fine for a score or a setting. It would be a disaster for a coin.", code: "public struct Score has copy, drop {\n    points: u64,\n}" },
      { title: "key and store are for things", text: "key makes a type an object that can live on Sui. Its first field must be id: UID. store lets it be put inside other objects and moved around freely.", code: "public struct Sword has key, store {\n    id: UID,\n    power: u64,\n}" },
      { title: "Objects can never be copied", tag: "Why it works this way", text: "Every object holds a UID, and a UID has neither copy nor drop. A type can't have a power that its parts don't have. So no object on Sui can be duplicated or quietly lost. The language guarantees it." },
      { title: "The hot potato", text: "A type with no powers at all can't be stored, copied or thrown away. Whoever gets one must hand it back before the transaction ends. Lending apps use this trick: borrow, and you're forced to repay.", code: "public struct Loan {\n    amount: u64,\n}" },
      { title: "One word can cost you", tag: "Watch out", text: "Add drop to a loan like that one and borrowers can simply throw the debt away. The code would still run. It would just be ruined." },
    ],
    quiz: [
      { kind: "match", ask: "Match the power with what it allows", pairs: [["key", "Live on Sui as an object"], ["store", "Go inside other objects"], ["copy", "Be duplicated"], ["drop", "Be thrown away"]], why: "Two for things on Sui, and two for simple facts." },
      { kind: "pick", ask: "You're writing a concert ticket. Which powers should it have?", options: ["key and store", "copy and drop", "key and copy", "All four of them"], why: "It must live on Sui and move around, but never be copied or thrown away by accident." },
      { kind: "true", ask: "You can give an object the copy ability if you really want to.", answer: false, why: "Its UID can't be copied, so the object can't either. The compiler refuses." },
      { kind: "bug", ask: "A borrower must repay this loan. Tap the line that lets them escape.", lines: ["module kivora::lender;", "public struct Loan has drop {", "    amount: u64,", "}"], bug: 1, fix: "public struct Loan {", why: "With drop, the borrower can throw the loan away and never repay it." },
      { kind: "pick", ask: "What does the hot potato force people to do?", options: ["Hand it back in the same transaction", "Pay twice the normal gas fee", "Wait until the next epoch", "Keep it in their wallet forever"], why: "It can't be stored or dropped, so the only way out is to give it back." },
    ],
  },
  {
    id: "move-functions",
    title: "Look, change or take",
    goal: "Know what a function can do to your things",
    picture: "move",
    source: `${BOOK}/move-basics/references`,
    ideas: [
      { title: "Three ways to hand something over", text: "When you pass an object to a function, a tiny symbol decides how much power you're giving it. This is the most useful thing to check in someone else's code." },
      { title: "& means look, don't touch", text: "The function can read the fish and nothing more. You still have it afterwards.", code: "public fun is_big(fish: &Fish): bool {\n    fish.size > 100\n}", example: "It borrows the fish. When the function ends, the fish is still yours and hasn't changed." },
      { title: "&mut means you may change it", text: "The function can change what's inside, but it has to give it back.", code: "public fun feed(fish: &mut Fish) {\n    fish.size = fish.size + 1;\n}", example: "It's still a loan. The caller owns the fish afterwards, with its new size." },
      { title: "No symbol means it's gone", text: "The function takes the whole thing. It might store it, send it away or destroy it. Here, the fish is taken apart and its ID is deleted.", code: "public fun release(fish: Fish) {\n    let Fish { id, size: _ } = fish;\n    id.delete();\n}" },
      { title: "Who may call it?", tag: "Why it works this way", text: "public means anyone can call the function, including strangers' code. public(package) means only your own package can. With no word in front, only the same module can. Start closed, and open only what people need." },
      { title: "Private doesn't mean secret", tag: "Watch out", text: "Even if no function reveals a value, anyone can read an object's contents from outside. Never keep a password or a secret answer in an object. That's what Seal is for." },
    ],
    quiz: [
      { kind: "match", ask: "What can the function do with your fish?", pairs: [["fish: &Fish", "Only look"], ["fish: &mut Fish", "Change it, then return it"], ["fish: Fish", "Take it completely"]], why: "One small symbol decides how much power you hand over." },
      { kind: "bug", ask: "This function should make the fish bigger. Tap the line that stops it from working.", lines: ["public fun feed(fish: &Fish) {", "    fish.size = fish.size + 1;", "}"], bug: 0, fix: "public fun feed(fish: &mut Fish) {", why: "& only lets it look. To change the fish, it needs &mut." },
      { kind: "pick", ask: "An app asks you to call this. What should worry you?", code: "public fun check_rarity(sword: Sword): u64", options: ["It takes the sword instead of looking at it", "It returns a number and not true or false", "It doesn't ask for a TxContext", "It's public, so others can call it too"], why: "To check something, & is enough. With no &, your sword leaves you." },
      { kind: "true", ask: "If no function reveals a quiz answer stored in an object, players can't see it.", answer: false, why: "Everything in an object can be read from outside. The answer isn't hidden." },
      { kind: "pick", ask: "A function that mints coins should be callable only from your own package. What do you write?", options: ["public(package) fun mint", "public fun mint", "entry fun mint", "public(all) fun mint"], why: "public(package) keeps it inside your package. Plain public would let anyone mint." },
    ],
  },
  {
    id: "move-moving",
    title: "Send, share or freeze",
    goal: "Put an object into the hands you meant",
    picture: "object",
    source: `${BOOK}/storage/storage-functions`,
    ideas: [
      { title: "A new object needs a home", text: "Making an object isn't enough. Your code has to say where it goes: to one person, to everyone, or frozen for good. You know these three from the first level. Now you'll write them." },
      { title: "Send it to one address", text: "ctx.sender() is whoever signed the transaction. Now only they can use the fish.", code: "public fun hatch_for_me(ctx: &mut TxContext) {\n    let fish = hatch(1, ctx);\n    transfer::public_transfer(fish, ctx.sender());\n}" },
      { title: "Share it with everyone", text: "A tank that everyone uses should be shared. This is a one-way door: a shared object can't become owned later.", code: "public struct Tank has key {\n    id: UID,\n    visitors: u64,\n}\n\nfun init(ctx: &mut TxContext) {\n    transfer::share_object(Tank {\n        id: object::new(ctx),\n        visitors: 0,\n    });\n}" },
      { title: "init runs once", tag: "Why it works this way", text: "A function named init runs a single time, when you publish the package. Nobody can call it again. That makes it the right place to create the one and only Tank." },
      { title: "public_ needs store", text: "transfer::transfer only works inside the module that made the type. transfer::public_transfer works anywhere, but the object must have store. Leave store off and only your module decides how the object moves." },
      { title: "Sharing hands over the keys", tag: "Watch out", text: "Once an object is shared, anyone can pass it to your public functions. If one of those functions lets people take money out, they will. Check who's asking. That's the next level." },
    ],
    quiz: [
      { kind: "match", ask: "Match the job with the call", pairs: [["Give a prize to one winner", "transfer"], ["Open a public market", "share_object"], ["Publish fixed rules forever", "freeze_object"]], why: "One person, everyone, or never changes." },
      { kind: "pick", ask: "When does a function called init run?", options: ["Once, when the package is published", "Every time somebody calls the package", "At the start of every epoch", "Whenever the owner asks for it"], why: "It runs a single time, so it's perfect for first-time setup." },
      { kind: "true", ask: "You can share an object today and make it owned by one person tomorrow.", answer: false, why: "Sharing is a one-way door. Decide before you do it." },
      { kind: "bug", ask: "Everyone should be able to use this tank. Tap the line that's wrong.", lines: ["fun init(ctx: &mut TxContext) {", "    let tank = Tank { id: object::new(ctx), visitors: 0 };", "    transfer::transfer(tank, ctx.sender());", "}"], bug: 2, fix: "    transfer::share_object(tank);", why: "transfer gives it to the publisher alone. share_object opens it to everyone." },
      { kind: "pick", ask: "You want a badge that its owner can never send on to someone else. What do you do?", options: ["Give it key, but not store", "Give it key and store", "Give it copy and drop", "Share it with everyone"], why: "Without store, only your module can move it. If your module offers no way to send it, it stays put." },
    ],
  },
];
