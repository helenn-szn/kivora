import type { Lesson } from "../course.ts";

export const APPS: Lesson[] = [
  {
    id: "staking",
    title: "Staking: backing a validator",
    goal: "Know what you earn, what you risk and who you're backing",
    picture: "stake",
    source: "https://docs.sui.io/learn/tokenomics/proof-of-stake",
    ideas: [
      { title: "Your coins give someone a voice", text: "When you stake SUI, you put it behind a validator. More stake means more say in the votes. So people who hold SUI help choose who runs the network." },
      { title: "You keep hold of it", text: "Your SUI is wrapped inside a stake object that you own. The validator never gets your coins and can't spend them." },
      { title: "How the rewards work", text: "Rewards are added at the end of each epoch, and then they earn rewards too. The validator keeps a percentage, called commission. You only earn for epochs where your stake was in place from start to finish.", example: "A pool of 1,000 SUI earns 10 SUI in an epoch. At 10% commission, the validator takes 1 and stakers get 9. The next epoch's rewards are worked out on 1,009." },
      { title: "Why would anyone behave?", tag: "Why it works this way", text: "A validator that performs badly can lose its rewards for that epoch, and the people who staked with it miss out too. So everyone has a reason to choose carefully." },
      { title: "Before you stake", tag: "Watch out", text: "Commission can change when a new epoch starts, without warning. And rewards are paid in SUI. If its price falls, you can hold more coins and still have less money." },
      { title: "Compare them yourself", tag: "See it for real", text: "Open the list of validators and compare the stake and commission of two of them. Then ask yourself what happens if everyone picks the biggest.", link: { text: "See the validators", url: "https://suiscan.xyz/mainnet/validators" } },
    ],
    quiz: [
      { kind: "pick", ask: "Your validator performs badly and is punished for an epoch. What happens to you?", options: ["You miss that epoch's rewards", "The validator takes your SUI", "You're banned from staking again", "Nothing changes for you"], why: "You share the consequences, so choosing carefully matters." },
      { kind: "true", ask: "When you stake, you send your SUI to the validator to look after.", answer: false, why: "It's wrapped in an object that you own. The validator can't spend it." },
      { kind: "pick", ask: "You stake in the middle of an epoch. When do you start earning?", options: ["From the next full epoch", "From that very second", "After one full year", "When the validator says so"], why: "Your stake becomes active when a new epoch begins." },
      { kind: "pick", ask: "You earned 3% more SUI this year, but SUI's price fell by 20%. In money terms, you're…", options: ["Down by about 18%", "Down by exactly 20%", "Up by 3%", "Down by 23%"], why: "1.03 times 0.80 is 0.824, so you have about 82% of what you started with." },
      { kind: "match", ask: "Match the words", pairs: [["Commission", "The validator's cut"], ["Stake", "Weight in the vote"], ["Epoch end", "When rewards are added"]], why: "Stake gives weight, epochs set the rhythm, and commission is the fee." },
    ],
  },
  {
    id: "deepbook",
    title: "DeepBook: one market for all",
    goal: "Read an order book, and see why apps share one",
    picture: "market",
    source: "https://docs.sui.io/onchain-finance/deepbook/deepbookv3/deepbook",
    ideas: [
      { title: "A list of offers", text: "DeepBook is an order book: a public list of who wants to buy, who wants to sell, and at what price. When a buyer and a seller meet at a price, the trade happens." },
      { title: "Two kinds of order", text: "A limit order says \"only at this price\" and waits. A market order says \"right now, at the best price going\". One gives you control and the other gives you speed.", example: "The cheapest seller wants $2.05. A limit order to buy at $2.00 waits, and may never fill. A market order buys at $2.05 straight away." },
      { title: "Many apps, one book", text: "DeepBook is shared code that other apps plug into. More than 15 do, and since September 2026 it has an app of its own too. Two different trading apps can use the same book, so their users can trade with each other." },
      { title: "Why sharing helps everyone", tag: "Why it works this way", text: "Ten small markets with a few traders each give bad prices. One busy market gives better ones. A new app doesn't have to start with an empty room. The market is a shared object, so any app can use it." },
      { title: "The price can slip", tag: "Watch out", text: "A large market order eats through the best offers and carries on into worse ones. That's called slippage, and it's nastiest in a quiet market. A limit order protects you, but it may never be filled.", example: "Sellers offer 50 coins at $1.00 and 50 at $1.10. Buy 100 at market and you pay $105. The price on the screen said $1.00." },
    ],
    quiz: [
      { kind: "pick", ask: "You want to buy, but only if the price drops to $2.00. Which order?", options: ["A limit order", "A market order", "A sponsored transaction", "A flash loan"], why: "A limit order waits for your price." },
      { kind: "pick", ask: "Sellers offer 10 coins at $1.00 and 10 at $1.20. You place a market order for 20. What's your average price?", options: ["$1.10", "$1.00", "$1.20", "$2.20"], why: "Ten at $1.00 and ten at $1.20 comes to $22 for 20 coins. That climb is slippage." },
      { kind: "true", ask: "Two different apps that use DeepBook can match their users with each other.", answer: true, why: "They share the same book, so an order from one can meet an order from the other." },
      { kind: "match", ask: "Match the word with its meaning", pairs: [["Limit order", "My price, and I'll wait"], ["Market order", "Now, at the best price"], ["Slippage", "It got worse as I bought"]], why: "Control, speed, and the cost of being in a hurry." },
      { kind: "pick", ask: "Why is a DeepBook market a shared object and not an owned one?", options: ["Any address must be able to trade in it", "Owned objects can't hold coins", "Shared objects never charge fees", "Shared objects don't need consensus"], why: "Only one address can use an owned object. Buyers and sellers all have to write to the same book, so it's shared." },
    ],
  },
  {
    id: "combining",
    title: "Putting it all together",
    goal: "Design a real app using the whole Sui Stack",
    picture: "stack",
    source: "https://docs.sui.io/sui-stack/",
    ideas: [
      { title: "Let's build a paid course app", text: "Teachers upload videos. Students pay to watch. Nobody in the middle can run off with the money or quietly change who gets in. You already know every piece you need." },
      { title: "Getting people in", text: "zkLogin lets a student sign in with Google. Sponsored transactions pay their first fees. They're learning in a minute, and never see a recovery phrase." },
      { title: "Keeping the videos", text: "Seal locks each video on the teacher's device. Walrus stores the locked version. Sui holds an object that says which blob belongs to which course." },
      { title: "Taking the money", text: "One transaction does it all: split the payment, send the teacher their share, and give the student a pass. If any part fails, nobody pays. The pass is an owned object, and Seal's rule checks for it." },
      { title: "Not everything belongs on Sui", tag: "Why it works this way", text: "Search, comments and pretty pages can stay on a normal website. Use Sui for the parts where people would otherwise have to trust you: ownership, money and access." },
      { title: "What still needs a human", tag: "Watch out", text: "Nothing here checks whether the course is any good, or whether the teacher made the videos. The stack removes some kinds of trust, not all of them." },
    ],
    quiz: [
      { kind: "match", ask: "Which tool does which job?", pairs: [["Sign in with Google", "zkLogin"], ["Lock the video", "Seal"], ["Store the video", "Walrus"], ["Pay and get a pass at once", "One transaction"]], why: "Each tool does one job well, and Sui ties them together." },
      { kind: "pick", ask: "The payment works, but creating the student's pass fails. It's all one transaction. What happens?", options: ["The payment is cancelled too", "The teacher keeps the money", "The student watches half the video", "Seal opens the video anyway"], why: "All or nothing. That's exactly why you'd put both in one transaction." },
      { kind: "pick", ask: "Which part should stay on a normal website?", options: ["The search page", "The record of who owns a pass", "The way the payment is split", "The rule for who can watch"], why: "Nobody needs to trust you for a search page. Ownership, money and access are different." },
      { kind: "true", ask: "Because it's on Sui, students can be sure that the teacher made the videos.", answer: false, why: "Sui records what people claim. It can't check whether the claim is true." },
      { kind: "pick", ask: "A student's pass should last 30 days. Which Seal rule fits?", options: ["Subscription", "Time-lock", "Private", "No rule at all"], why: "A subscription lets them in until it expires. A time-lock does the opposite: it keeps people out until a set moment." },
    ],
  },
];
