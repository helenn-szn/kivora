import type { Lesson } from "../course.ts";

const BLOG = "https://www.sui.io/blog";

// Every Sui Basecamp so far: Paris 2024, Dubai 2025 and Singapore 2026, and what happened next.
// Checked on 23 December 2026. These facts move fast, so check them again before changing anything.
export const CAMP: Lesson[] = [
  {
    id: "camp-paris",
    title: "Paris 2024",
    goal: "The first one, and which promises came true",
    picture: "paris",
    source: `${BLOG}/sui-basecamp-2024-recap`,
    ideas: [
      { title: "What Basecamp is", text: "Once a year, the people behind Sui get everyone in one place and show what they've built and what's next. The first was in Paris on 10 and 11 April 2024. Over 1,100 people came, from 65 countries." },
      { title: "A promise that came true", text: "Sui's team said a new way for its computers to agree took about 390 milliseconds in tests. It's called Mysticeti. Four months later it was running on the real network.", example: "That's the time for validators to agree on the order. The time until your app shows a result is longer." },
      { title: "A promise that fell short", text: "First Digital said its dollar coin, FDUSD, was coming to Sui. It did come. The company also hoped for $1 billion of it on Sui by the end of 2024. By the end of March 2025 there was $63 million." },
      { title: "The famous gadget", text: "The crowd's favourite was SuiPlay0X1, a handheld game console that plays normal PC games and Sui games. It was shown in April 2024, went on pre-order that September for $599, and was still being demoed a year later." },
      { title: "Shown, planned, live", tag: "Watch out", text: "Stage announcements come in three kinds: a demo, a plan and something you can use today. They all get the same applause. Before you believe one, ask which kind it is." },
    ],
    quiz: [
      { kind: "pick", ask: "Where was the first Sui Basecamp?", options: ["Paris, in 2024", "Dubai, in 2025", "Singapore, in 2026", "New York, in 2023"], why: "Paris came first, then Dubai, then Singapore." },
      { kind: "match", ask: "Match the promise with what happened", pairs: [["Agreeing in 390 milliseconds", "Live four months later"], ["$1 billion of FDUSD on Sui", "Fell far short"], ["A Sui game console", "Pre-orders first, then a long wait"]], why: "Same stage, same applause, three very different endings." },
      { kind: "true", ask: "If something is announced on stage, you can already use it.", answer: false, why: "It might be live, or it might be a demo or a plan. Always check which." },
      { kind: "pick", ask: "A company hopes to reach $1 billion by December. What is that?", options: ["A target, so check it later", "A fact you can rely on", "A promise the law protects", "Proof that they already did it"], why: "A target tells you what they want. Only the date tells you what they got." },
    ],
  },
  {
    id: "camp-dubai",
    title: "Dubai 2025",
    goal: "All the tools for building an app, side by side",
    picture: "dubai",
    source: `${BLOG}/basecamp-2025-dubai-stack-btcfi-ai`,
    ideas: [
      { title: "Bigger, and more serious", text: "The second Basecamp was in Dubai on 1 and 2 May 2025. More than 2,000 people came, from over 90 countries. It was also Sui's second birthday." },
      { title: "The big idea: a full set of tools", text: "A year earlier, Sui was mostly a fast blockchain. In Dubai the message was that you can build a whole app from parts that fit together. They call it the Sui Stack." },
      { title: "Who does what", text: "Sui keeps the records. Walrus stores the big files. Seal locks them. DeepBook is a shared market for trading.", example: "In a video app, Walrus holds the film, Seal encrypts it, and Sui records who bought a pass." },
      { title: "Not everything was finished", tag: "Watch out", text: "Walrus had opened for real use five weeks earlier, on 27 March 2025. Seal was still on the test network. Both were on the same stage, but only one was ready for real secrets." },
      { title: "Bitcoin was the other headline", tag: "Why it works this way", text: "By then, more than 10% of the money inside Sui apps was Bitcoin in some form. People wanted to do more with it than hold it. A year later, Basecamp's answer was Hashi. That's in the next lesson." },
    ],
    quiz: [
      { kind: "match", ask: "Match the tool with its job", pairs: [["Walrus", "Stores big files"], ["Seal", "Locks files"], ["DeepBook", "A shared market"], ["Sui", "Keeps the records"]], why: "Four parts, four jobs. Together they make a whole app." },
      { kind: "true", ask: "At Basecamp 2025, Seal was already running on Sui's real network.", answer: false, why: "It was still on the test network. Walrus was the one that had just opened." },
      { kind: "pick", ask: "You're building an app for private photos. Which two tools do you need most?", options: ["Walrus and Seal", "DeepBook and Seal", "DeepBook and Walrus", "Only DeepBook"], why: "Walrus holds the photos. Seal decides who can open them." },
      { kind: "pick", ask: "More than 10% of the money in Sui apps was Bitcoin. What does that tell you?", options: ["People want to use it, not only hold it", "Bitcoin had moved over to Sui for good", "Sui had stopped using its own coin", "Bitcoin was about to become free"], why: "It's a sign of demand. It doesn't tell you what the price will do." },
    ],
  },
  {
    id: "camp-singapore",
    title: "Singapore 2026",
    goal: "Free dollars, working Bitcoin, careful AI and a wild record",
    picture: "singapore",
    source: `${BLOG}/ai-lessons-from-sui-basecamp-2026`,
    ideas: [
      { title: "The third one", text: "Basecamp came to Singapore on 7 and 8 October 2026. Four things were worth knowing: dollars, Bitcoin, AI and speed." },
      { title: "Dollars that are free to send", text: "Samsung said Galaxy phones in the US would hold and send USDC, a coin made to stay worth one dollar. Sui is one of the networks behind it. On Sui, sending it costs nothing, and you don't need any SUI.", example: "Before, you needed SUI for the fee, so someone holding only dollars couldn't send them." },
      { title: "Bitcoin that does something", text: "Hashi lets your Bitcoin stay on its own network while a matching coin, hBTC, works in Sui apps. It was a plan at Basecamp, and went live on 19 November 2026.", example: "Lock 0.1 BTC and you get 0.1 hBTC to use on Sui. Return the hBTC to get the Bitcoin back." },
      { title: "AI with a spending limit", text: "An AI agent is an AI that does things for you, like paying. The idea from Basecamp: agents need bounds, not trust. You set a budget in code on Sui, and a payment over it simply doesn't happen.", example: "The budget is $50, and $48 is spent. A $3 payment would make $51, so the code refuses it." },
      { title: "40 million in one second", tag: "Why it works this way", text: "Live on stage, the team reported 40,614,180 transactions in a second. They used tunnels: two sides exchange signed updates directly with each other, and Sui records only the opening and the final result.", example: "10,000 small payments between two sides can reach Sui as just two transactions." },
      { title: "Ask what a number counts", tag: "Watch out", text: "82 million is how many US phones could use those dollars, not how many people do. And the 40 million happened inside tunnels, in one short test. Both are real. Neither means what a headline might say." },
    ],
    quiz: [
      { kind: "match", ask: "Match the idea with how it works", pairs: [["Hashi", "Bitcoin stays, hBTC moves"], ["A tunnel", "Sui sees the start and end"], ["An agent's budget", "Code refuses the excess"]], why: "Hashi links two networks, a tunnel records only its two ends, and a budget is enforced by code." },
      { kind: "pick", ask: "What does the 82 million number count?", options: ["US phones that could use it", "People who have already sent dollars", "Dollars sent on the first day", "Shops that accept the coin"], why: "It's the number of phones that qualify. Real users are a different number." },
      { kind: "true", ask: "You need some SUI before you can send USDC on Sui.", answer: false, why: "These dollar transfers have no network fee, so no SUI is needed." },
      { kind: "pick", ask: "What stops an AI agent from spending more than you allowed?", options: ["A limit in the code on Sui", "An instruction in its prompt", "A person who checks every payment", "A validator that reviews each one"], why: "The limit sits outside the AI, so the AI can't argue with it." },
      { kind: "true", ask: "Sui normally records 40 million transactions every second.", answer: false, why: "They happened inside tunnels, during one short test." },
    ],
  },
];
