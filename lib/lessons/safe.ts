import type { Lesson } from "../course.ts";

export const SAFE: Lesson[] = [
  {
    id: "safe-scams",
    title: "Spot the scam",
    goal: "Recognise a trap before you connect anything",
    picture: "window",
    source: "https://www.sui.io/blog/security-scam-red-flags",
    ideas: [
      { title: "Nobody hacks you. They ask.", text: "Most people who lose their crypto weren't hacked. They were talked into tapping Approve. So the best protection is knowing what a trap looks like." },
      { title: "The free money page", text: "The classic trap is a fake giveaway. The page looks just like Sui's, promises free SUI, and lets you do only one thing: connect your wallet. Then it asks you to approve something.", example: "Like a stranger offering free cash, if you'd just hold out your purse." },
      { title: "Check the address, slowly", text: "Scam sites copy the logo, the colours and the words. What they can't copy is the real address. One extra word or a strange ending means it's somebody else's site." },
      { title: "Support doesn't message first", tag: "Watch out", text: "Slush says its staff will never message you first, or ask for your recovery phrase. Anyone who does is a thief with good manners." },
      { title: "Hurry is the biggest clue", tag: "Why it works this way", text: "\"Only 10 minutes left.\" \"Your wallet is at risk.\" Scammers rush you because a calm person would check. If something can't wait an hour, let it go." },
    ],
    quiz: [
      { kind: "pick", ask: "A page offers 5,000 free SUI. The only button says Connect wallet. What is it?", options: ["Almost certainly a trap", "A welcome gift from Sui", "A normal way to get started", "A refund for old fees"], why: "Free money and one button is the oldest trick there is." },
      { kind: "true", ask: "A real wallet company might message you first to ask for your recovery phrase.", answer: false, why: "Never. Whoever has the phrase has the wallet." },
      { kind: "match", ask: "Match the warning sign with what it's for", pairs: [["\"10 minutes left!\"", "Stops you checking"], ["A copied logo", "Makes you trust it"], ["One big button", "Gets your approval"]], why: "Rush you, calm you, rob you. In that order." },
      { kind: "pick", ask: "A site looks perfect. What should you check before anything else?", options: ["Its exact web address", "How nice the design is", "How many people liked the post", "Whether the logo is sharp"], why: "Anyone can copy a design. Nobody can copy the real address." },
      { kind: "build", ask: "Finish the rule", words: ["real", "support", "never", "asks", "for", "your", "phrase"], extra: ["always", "birthday"], why: "Not once, not ever, not even politely." },
    ],
  },
  {
    id: "safe-sign",
    title: "Read before you sign",
    goal: "Tell connecting, signing and approving apart",
    picture: "rules",
    source: "https://www.sui.io/blog/security-scam-red-flags",
    ideas: [
      { title: "Three different things", text: "Your wallet asks you three kinds of question: may this site see your address, will you sign this message, and will you approve this transaction. They look alike. They aren't." },
      { title: "Connecting is showing your name", text: "When you connect, the site learns your address and can see what's in it, because that's public on Sui anyway. It can't move anything yet.", example: "Like giving somebody your house address. They know where it is, but they haven't got the key." },
      { title: "A message proves it's you", text: "Signing a message is how sites like Kivora log you in. It moves no money. Still read it: it should name the site you're on and say what it's for." },
      { title: "A transaction can move things", tag: "Watch out", text: "This is the one that counts. Before you approve, your wallet shows what will leave and what will arrive. If you see your coins going out and you didn't mean to pay, reject it." },
      { title: "The fake coin trick", text: "In one scam, the wallet showed real SUI going out and a coin called SUI coming in. A small word gave it away: unrecognised. Anyone can make a coin and name it SUI." },
      { title: "Use a small wallet for trying things", text: "Keep what matters in one wallet, and use another with almost nothing in it for new sites. If it goes wrong, you lose lunch money and not everything." },
    ],
    quiz: [
      { kind: "match", ask: "Match the request with what it does", pairs: [["Connect", "Shows your address"], ["Sign a message", "Proves it's you"], ["Approve a transaction", "Can move your things"]], why: "Only the last one can empty your pockets." },
      { kind: "pick", ask: "Your wallet shows 40 SUI leaving. You only wanted to see a picture. What do you do?", options: ["Reject it", "Approve it and ask later", "Approve half of it", "Turn off the preview"], why: "The preview told you the truth. Believe it." },
      { kind: "true", ask: "A coin called SUI must be real SUI.", answer: false, why: "Anyone can pick that name. Look for your wallet calling it unrecognised." },
      { kind: "pick", ask: "Why keep a second, nearly empty wallet?", options: ["To try new sites with little to lose", "To pay lower fees on every transaction", "To hide your address from everyone", "To earn double staking rewards"], why: "If a site turns out to be bad, there's nothing there to take." },
    ],
  },
  {
    id: "safe-hack",
    title: "When an app gets robbed",
    goal: "Understand the Cetus hack, and what it teaches",
    picture: "market",
    source: "https://www.sui.io/blog/sui-mitigates-web3-security-risks",
    ideas: [
      { title: "22 May 2025", text: "Cetus was the biggest trading app on Sui. That day an attacker used a mistake in its code to take about $223 million. Nobody stole anyone's keys. The app itself had a hole." },
      { title: "The network wasn't broken", text: "Sui kept working. The mistake was in one app's own code. It's an important difference: a good road doesn't stop somebody from building a bad shop on it.", example: "A bank robbery doesn't mean money is broken. It means that bank needs a better door." },
      { title: "What happened next", text: "Sui's validators refused to process anything from the attacker's addresses, which froze about $162 million. On 29 May they voted on returning it. About 91% said yes." },
      { title: "Not everyone cheered", tag: "Why it works this way", text: "Users got help, but some people asked a fair question: if validators can freeze a thief, who else could they freeze? Both sides have a point, and grown-ups can hold both thoughts at once." },
      { title: "What you can do", tag: "Watch out", text: "Even honest, popular apps can have a hole. So don't keep everything in one app, don't put in what you can't afford to lose, and be suspicious of any profit that sounds too good." },
    ],
    quiz: [
      { kind: "pick", ask: "What went wrong at Cetus?", options: ["A mistake in the app's code", "Users shared their phrases", "Sui's network stopped", "A validator ran off with it"], why: "The app had a hole. Sui itself carried on." },
      { kind: "true", ask: "Validators froze about $162 million of what was taken.", answer: true, why: "They refused to process anything from the attacker's addresses." },
      { kind: "pick", ask: "Why did some people dislike the freeze, even though it helped?", options: ["It shows validators can block someone", "It made every transaction cost more", "It deleted other people's wallets", "It gave the money to Sui's founders"], why: "Power used well is still power. It's a fair thing to argue about." },
      { kind: "pick", ask: "Which habit protects you most when an app gets robbed?", options: ["Not keeping it all in one app", "Checking the price every hour", "Using the app with most users", "Changing your username often"], why: "A hole in one app can only take what you left in that app." },
    ],
  },
];
