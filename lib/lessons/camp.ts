import type { Lesson } from "../course.ts";

const BLOG = "https://www.sui.io/blog";

// What was shown at Sui Basecamp in Singapore on 7 and 8 October 2026, and what happened next.
// Checked on 23 December 2026. These facts move fast, so check them again before changing anything.
export const CAMP: Lesson[] = [
  {
    id: "camp-dollars",
    title: "Dollars on your phone, free to send",
    goal: "Explain why a Samsung phone can send dollars with no fee",
    picture: "coins",
    source: `${BLOG}/sui-launches-gasless-stablecoin-transfers`,
    ideas: [
      { title: "What Basecamp is", text: "Once a year, the people behind Sui get everyone in one place and show what they've built and what's next. In 2026 it was Singapore, on 7 and 8 October. This course covers the parts worth knowing." },
      { title: "Samsung Wallet picked Sui", text: "Samsung announced that Galaxy phones in the US would hold and send USDC, a coin made to stay worth one dollar. Sui is one of the networks behind it. Solana is another." },
      { title: "No fee, and no SUI needed", text: "Since May 2026, certain dollar coins can be sent on Sui with no network fee. You don't need any SUI to do it. Before that, sending a dollar meant buying a second coin first.", example: "Like sending a text without buying a stamp." },
      { title: "Why that matters", tag: "Why it works this way", text: "Most people will never buy a coin just to pay fees. Take that step away and sending digital dollars feels like sending a message." },
      { title: "82 million isn't 82 million users", tag: "Watch out", text: "You'll see the number 82 million. That's how many US phones could use it, not how many people do. When somebody quotes a huge number, ask what it counts." },
    ],
    quiz: [
      { kind: "pick", ask: "What does the 82 million number count?", options: ["US phones that could use it", "People who have already sent dollars", "Dollars sent on the first day", "Shops that accept the coin"], why: "It's the number of phones that qualify. Real users are a different number." },
      { kind: "true", ask: "You need some SUI before you can send USDC from Samsung Wallet on Sui.", answer: false, why: "These dollar transfers have no network fee, so no SUI is needed." },
      { kind: "match", ask: "Match the coin with its job", pairs: [["USDC", "Stays close to one dollar"], ["SUI", "Pays normal Sui fees"], ["WAL", "Pays for Walrus storage"]], why: "Three coins with three different jobs." },
      { kind: "pick", ask: "Why remove the fee on dollar transfers?", options: ["So people don't need a second coin", "So validators can stop working", "So the dollar can change its price", "So transfers can be cancelled later"], why: "Having to buy SUI first was the step that lost people." },
    ],
  },
  {
    id: "camp-bitcoin",
    title: "Hashi: putting Bitcoin to work",
    goal: "Say what hBTC is, and what could go wrong with it",
    picture: "keys",
    source: `${BLOG}/hashi-mainnet-is-live`,
    ideas: [
      { title: "Bitcoin mostly sits still", text: "Bitcoin is good at being held. It isn't built for lending, borrowing or apps. So most of it does nothing all day." },
      { title: "Hashi builds the bridge", text: "Your Bitcoin stays on the Bitcoin network. Hashi creates a matching coin on Sui called hBTC, one for one. You use hBTC in Sui apps.", example: "Like a coat check. The coat stays put, and the ticket travels with you." },
      { title: "Shown in October, live in November", text: "At Basecamp it was a plan with a launch in stages. On 19 November 2026 Hashi went live with more than 20 partners. One of the first uses is borrowing digital dollars against your Bitcoin." },
      { title: "No single key holder", tag: "Why it works this way", text: "If one company held all the Bitcoin, one theft or one bad boss could lose it. Hashi says validators protect it together, so no single company is in charge." },
      { title: "A ticket is only as good as the coat check", tag: "Watch out", text: "hBTC is worth something because real Bitcoin sits behind it. If that link ever breaks, the ticket is just a ticket. And if you borrow against it and Bitcoin's price falls, your Bitcoin can be sold to cover the loan." },
    ],
    quiz: [
      { kind: "pick", ask: "Where is the real Bitcoin while you use hBTC?", options: ["On the Bitcoin network", "Inside your Sui wallet", "Stored as a file on Walrus", "It gets destroyed"], why: "The Bitcoin stays home. hBTC is the matching coin on Sui." },
      { kind: "true", ask: "One hBTC is meant to be backed by one Bitcoin.", answer: true, why: "It's one for one. That backing is the whole point." },
      { kind: "pick", ask: "You borrowed dollars against your hBTC, and Bitcoin's price drops hard. What can happen?", options: ["Your Bitcoin is sold to cover the loan", "The loan is cancelled as a kindness", "Your hBTC turns into SUI", "Nothing, because prices don't matter"], why: "The Bitcoin is the lender's safety net. If it shrinks too much, they sell it." },
      { kind: "match", ask: "Match the word with the coat check", pairs: [["Bitcoin", "The coat"], ["hBTC", "The ticket"], ["Hashi", "The coat check"]], why: "The coat stays, the ticket moves, and somebody has to guard the room." },
    ],
  },
  {
    id: "camp-agents",
    title: "Giving an AI a wallet",
    goal: "Set limits an AI can't talk its way around",
    picture: "rules",
    source: `${BLOG}/sui-agent-payments-launches-on-sui-in-public-beta`,
    ideas: [
      { title: "The big theme of 2026", text: "Most of Basecamp was about AI agents. An agent is an AI that does things for you, like booking, buying and paying, instead of only chatting." },
      { title: "The obvious problem", text: "Would you give a clever stranger your bank card? An AI can be wrong, or be tricked by somebody else. Asking it nicely to behave isn't a safety plan." },
      { title: "Put the limit outside the AI", text: "The idea from Basecamp: agents need bounds, not trust. The rule lives in code on Sui. If the agent tries to go over it, the payment simply doesn't happen.", example: "Like a gift card. Nobody can spend more than what's on it." },
      { title: "You can use this one now", text: "Sui Agent Payments opened as a public beta in December 2026. You put USDC in a vault, then set a total budget, a limit for each payment and an end date. You can stop the agent or take your money back at any time." },
      { title: "Why code beats a promise", tag: "Why it works this way", text: "In one live test, an agent tried to bid twice in an auction where only one bid was allowed. The second bid was blocked automatically. Nobody had to notice it." },
      { title: "Your limits are still your job", tag: "Watch out", text: "A huge budget with no real end date is just trust with extra steps. This is also a beta, so start tiny. Other tools shown at Basecamp, like Agent Pass, were still being built when they were announced." },
    ],
    quiz: [
      { kind: "pick", ask: "What stops an agent from overspending in Sui Agent Payments?", options: ["A limit in the code on Sui", "A polite message telling it to stop", "A person who checks every payment", "The AI's own good judgement"], why: "The limit sits outside the AI, so the AI can't argue with it." },
      { kind: "match", ask: "Match the limit with what it does", pairs: [["Total budget", "The most it can ever spend"], ["Per-payment limit", "The most in one go"], ["End date", "When its access stops"]], why: "Set all three. Each one catches a different mistake." },
      { kind: "true", ask: "Once you've given an agent a budget, you can't take your money back until it's spent.", answer: false, why: "You can stop the agent or withdraw at any time." },
      { kind: "pick", ask: "Which setup is the safest first try?", options: ["$5 in total, $1 a payment, one week", "$500 in total, with no end date", "Everything you have, but only for today", "No limits, and a very polite AI"], why: "Small, capped and short. If it goes wrong, you've lost a coffee." },
      { kind: "build", ask: "Finish the lesson from Basecamp", words: ["agents", "need", "bounds,", "not", "trust"], extra: ["hugs", "passwords"], why: "Don't hope it behaves. Make misbehaving impossible." },
    ],
  },
  {
    id: "camp-speed",
    title: "40 million a second. Really?",
    goal: "Understand a record without falling for it",
    picture: "network",
    source: `${BLOG}/sui-sets-record-for-highest-verified-throughput-settled-to-a-blockchain`,
    ideas: [
      { title: "The number", text: "Live on stage, Sui's team reported 40,614,180 transactions in one second. The record before that was about 6 million, set in July 2026." },
      { title: "The trick is a tunnel", text: "Two sides open a tunnel on Sui, do thousands of quick things between themselves, then close it. Sui records the opening and the final result, not every step.", example: "Like a bar tab. You order all night and pay once." },
      { title: "What it's good for", text: "Games, chats and AI agents that pay each other tiny amounts all day. A separate transaction for each step would be slow and silly." },
      { title: "Both sides sign the ending", tag: "Why it works this way", text: "The final result is signed by both sides, and anyone can check it on Sui. That's why you can trust the tab without watching every drink." },
      { title: "Read records like a grown-up", tag: "Watch out", text: "Those 40 million happened inside tunnels, in one short test. It doesn't mean Sui itself records 40 million transactions every second. It's impressive, but it isn't the same claim." },
    ],
    quiz: [
      { kind: "pick", ask: "In a tunnel, what does Sui record?", options: ["The opening and the final result", "Every single step along the way", "Nothing at all, ever", "Only the names of both sides"], why: "It's a bar tab: open it, use it, then settle once." },
      { kind: "true", ask: "The record means Sui normally records 40 million transactions every second.", answer: false, why: "They happened inside tunnels, during one short test." },
      { kind: "pick", ask: "Which of these suits a tunnel best?", options: ["A game with thousands of quick moves", "Buying one concert ticket", "Selling your house once", "Publishing a package"], why: "Tunnels help when two sides do many small things together." },
      { kind: "match", ask: "Match the tunnel with the bar tab", pairs: [["Open the tunnel", "Start a tab"], ["Use the tunnel", "Order drinks"], ["Close the tunnel", "Pay the bill"]], why: "Many orders, one bill." },
    ],
  },
];
