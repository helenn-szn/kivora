import type { Lesson } from "../course.ts";

export const NFT: Lesson[] = [
  {
    id: "nft-what",
    title: "What an NFT really is",
    goal: "Say what you own when you own one",
    picture: "object",
    source: "https://www.sui.io/blog/nft-standards-royalties",
    ideas: [
      { title: "One of a kind, on record", text: "Any 1 SUI is worth the same as any other 1 SUI, so it doesn't matter which one you hold. The word for that is fungible. An NFT is non-fungible: one particular item, with its own ID, and Sui records who owns it." },
      { title: "On Sui, it's just an object", text: "You've met objects already. On Sui an NFT is an object like any other, with its own ID and an owner. That's why it can do more than sit there: a sword in a game can gain levels and still be the same sword." },
      { title: "How apps know what to show", text: "The people who make an NFT also write a Display for it: its name, its description and where its picture is. Wallets and shops read that, so it looks the same everywhere.", example: "A Display is a template, such as name: \"{name}\" and image_url: \"https://…/{id}.png\". The wallet fills in the gaps from the object." },
      { title: "The picture often lives somewhere else", tag: "Watch out", text: "The object is on Sui, but the picture may be only a link to another place. If that place shuts down, you own an object with no picture. Keeping it on Walrus is one answer." },
      { title: "Owning it isn't owning the art", tag: "Watch out", text: "Buying an NFT gives you that item. It doesn't make you the owner of the artwork's copyright, unless the creator says so. Read what they actually promise." },
    ],
    quiz: [
      { kind: "pick", ask: "Which of these is most like an NFT?", options: ["A ticket for row C, seat 14", "1 SUI fresh from an exchange", "1 USDC in a new wallet", "Ten SUI staked with a validator"], why: "The ticket names one particular seat. One SUI or one USDC is as good as any other." },
      { kind: "true", ask: "On Sui, an NFT is an object with an owner, like other objects.", answer: true, why: "There's nothing magic about it. It's an object that happens to be one of a kind." },
      { kind: "pick", ask: "What does an object's Display do?", options: ["Tells apps how to show it", "Stores the picture on Sui", "Sets the price for buyers", "Decides who may transfer it"], why: "It's a template for the name, description and picture link. It holds no picture and sets no rules." },
      { kind: "true", ask: "Buying an NFT always gives you the copyright to the artwork.", answer: false, why: "Only if the creator says so. Usually you own the item and not the art." },
      { kind: "match", ask: "Match the part with where it is", pairs: [["The object", "On Sui"], ["The picture", "Often somewhere else"], ["The label", "In its Display"]], why: "Knowing which part lives where tells you what could go missing." },
    ],
  },
  {
    id: "nft-kiosk",
    title: "Kiosk: a shop with rules",
    goal: "Explain how a creator can be paid every time",
    picture: "market",
    source: "https://docs.sui.io/develop/objects/transfers/transfer-policies",
    ideas: [
      { title: "A shop object you own", text: "A Kiosk is a shop on Sui that belongs to you. You put items in, set a price, and anyone can buy. Only the owner can put things in, take them out or list them." },
      { title: "No middleman needed", text: "In many markets you hand your item to a company, and it takes a cut. With a Kiosk the item stays in your own shop until the moment it's sold.", example: "You list a sword for 40 SUI. One transaction pays you, meets the creator's rules and moves the sword. No company ever holds it." },
      { title: "The creator writes the rules", text: "The maker of an item can attach a Transfer Policy. It's a list of rules for every sale, such as paying the maker 5%. All the rules must be met in the same transaction, or the sale doesn't happen.", example: "At 5%, a 40 SUI sale owes the maker 2 SUI. If the buyer's transaction doesn't pay it, the whole sale is cancelled." },
      { title: "Why royalties stick", tag: "Why it works this way", text: "Elsewhere, paying the artist often depends on the shop being nice. Here the rule is checked by the code during the sale. No royalty, no sale." },
      { title: "Locked items", tag: "Watch out", text: "Some items are locked in a Kiosk, so you can sell them but not simply take them out. It keeps people from dodging the rules. Check before you buy, if you wanted to give it away." },
    ],
    quiz: [
      { kind: "pick", ask: "Who can list an item in your Kiosk?", options: ["Only you, its owner", "Anyone with a wallet", "The first person to visit", "Any validator on Sui"], why: "It's your shop. You've got the only key." },
      { kind: "true", ask: "If a sale breaks one of the creator's rules, it goes through anyway.", answer: false, why: "Every rule must be met in the same transaction, or nothing happens." },
      { kind: "match", ask: "Match the word with the shop", pairs: [["Kiosk", "The shop itself"], ["Transfer Policy", "The rules for sales"], ["Royalty", "The maker's share"]], why: "The shop is yours. The rules belong to whoever made the item." },
      { kind: "pick", ask: "Why do royalties hold up better this way?", options: ["The code checks them in every sale", "Wallets add them unless you opt out", "Validators collect them each epoch", "The Kiosk's owner agrees to pay them"], why: "The sale can't complete unless the payment is made in the same transaction." },
    ],
  },
  {
    id: "nft-soul",
    title: "Things you can't sell",
    goal: "Know when an item should stay with one person",
    picture: "lock",
    source: "https://docs.sui.io/guides/developer/nft/nft-soulbound",
    ideas: [
      { title: "Some things shouldn't be for sale", text: "A degree means nothing if you can buy someone else's. The same goes for a medal, or a certificate for finishing a course. These should belong to one person and stay there." },
      { title: "Soulbound", text: "An NFT that can't be passed on is called soulbound. After it's given to you, nobody can transfer it. That includes you.", example: "In code, the certificate has key but not store. Sui's general transfer function only accepts objects with store, so wallets can't send it." },
      { title: "How Sui does it", text: "In Sui's code, an object needs the store ability to be moved around freely. Leave store out, and only the code that made the object could ever move it. If that code has no way to move it, it stays put." },
      { title: "Good uses", text: "Certificates, medals, proof that you attended, membership that shouldn't be shared. The question to ask is simple: would this be worthless if people could buy it?" },
      { title: "Think before you bind", tag: "Watch out", text: "If you lose that wallet, the item is lost with it, because it can't move to your new one. Good apps plan for that, for example by letting you claim it again." },
    ],
    quiz: [
      { kind: "pick", ask: "Which of these should be soulbound?", options: ["A certificate for finishing a course", "A sword that can gain levels", "A concert ticket with a seat number", "A digital painting, one of ten"], why: "If you could buy the certificate, it would prove nothing." },
      { kind: "true", ask: "The owner of a soulbound NFT can still send it to a friend.", answer: false, why: "It stays with the account it was given to. That's the whole idea." },
      { kind: "pick", ask: "Which ability do builders leave out to keep an item in place?", options: ["store", "key", "copy", "drop"], why: "Without store, only the code that made it could ever move it." },
      { kind: "pick", ask: "What's the danger of a soulbound item?", options: ["Losing the wallet means losing it", "It can be copied by other wallets", "It stops working when code is upgraded", "Its creator can never see it again"], why: "It can't move to a new wallet, so plan for lost ones." },
    ],
  },
];
