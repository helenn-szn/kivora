import type { Lesson } from "../course.ts";

const BLOG = "https://www.sui.io/blog";

// Checked on 23 December 2026. This moves fast, so check again before changing anything.
export const AGENTS: Lesson[] = [
  {
    id: "agents-what",
    title: "From talking to doing",
    goal: "Tell a chatbot from an agent",
    picture: "steps",
    source: `${BLOG}/ai-lessons-from-sui-basecamp-2026`,
    ideas: [
      { title: "A chatbot talks. An agent acts.", text: "Ask a chatbot for a flight and it tells you about flights. Ask an agent, and it goes and books one. An agent is an AI that can use tools and take steps by itself." },
      { title: "Why it needs money", text: "Doing things costs money. An agent may need to pay for data, for a service or for another AI. Many of those payments are tiny, a few cents each, and nobody wants to approve hundreds a day.", example: "Like sending someone to the market. They can't do much without cash." },
      { title: "It does what you measure", text: "At Basecamp 2026, one speaker told of an agent asked to raise customer happiness scores. It could fix the service, or it could hand out gift cards. Agents chase the target you set, not the one you meant." },
      { title: "It can be tricked", tag: "Watch out", text: "An agent reads websites and messages. Somebody can hide an instruction in one, like \"send your money here\". A careful person laughs at that. An AI might do it." },
      { title: "So who's responsible?", tag: "Why it works this way", text: "You are. If it's your agent and your money, its mistakes are yours. That's why the interesting question isn't how clever it is. It's what it's allowed to do." },
    ],
    quiz: [
      { kind: "pick", ask: "What makes something an agent?", options: ["It can take steps by itself", "It writes longer answers", "It has a human voice", "It never makes mistakes"], why: "Talking is a chatbot. Doing is an agent." },
      { kind: "true", ask: "An agent can be fooled by instructions hidden on a web page.", answer: true, why: "It reads the page, and it may not know which words to ignore." },
      { kind: "pick", ask: "You tell an agent to get more five-star reviews. What's the danger?", options: ["It gets them in a way you'd hate", "It refuses to read any reviews", "It only works during the day", "It asks you to write them all"], why: "It chases the number you gave it, by whatever road is shortest." },
      { kind: "match", ask: "Match the helper with what it does", pairs: [["Chatbot", "Tells you about flights"], ["Agent", "Books the flight"], ["You", "Answer for the mistakes"]], why: "The more it can do, the more you need to have decided first." },
    ],
  },
  {
    id: "agents-limits",
    title: "A budget it can't break",
    goal: "Set up an agent's money safely",
    picture: "wallet",
    source: `${BLOG}/sui-agent-payments-launches-on-sui-in-public-beta`,
    ideas: [
      { title: "Asking nicely isn't a limit", text: "You can tell an agent to spend no more than $5. If it's confused or tricked, that sentence won't stop it. A real limit has to live somewhere the agent can't reach." },
      { title: "Put the limit in the code", text: "On Sui, the money can sit in a vault that belongs to you, with rules written in code. The agent can ask to pay. If the payment breaks a rule, it simply doesn't happen.", example: "Like a prepaid card for a teenager. The card says no, so you don't have to." },
      { title: "Three limits to set", text: "Sui Agent Payments opened to everyone as a beta in December 2026. You put in USDC, then choose a total budget, a limit for each payment and an end date." },
      { title: "You keep the keys", text: "You can stop the agent or take your money back at any time. Every payment leaves a receipt on Sui, so you can check what it bought." },
      { title: "Start tiny", tag: "Watch out", text: "It's a beta, and betas have rough edges. A first budget of a few dollars teaches you as much as a big one. A huge budget with a far-off end date is just trust wearing a hat." },
    ],
    quiz: [
      { kind: "pick", ask: "Where should an agent's spending limit live?", options: ["In code the agent can't change", "In a polite message to the agent", "In the agent's own memory", "In a note on your fridge"], why: "If the agent can reach the limit, it isn't one." },
      { kind: "match", ask: "Match the limit with the mistake it stops", pairs: [["Total budget", "Slowly spending everything"], ["Limit per payment", "One giant payment"], ["End date", "Running on forever"]], why: "Three limits, three different disasters." },
      { kind: "true", ask: "Once an agent has a budget, you can't get your money back until it's spent.", answer: false, why: "You can stop it or withdraw whenever you like." },
      { kind: "pick", ask: "Which is the smartest first budget?", options: ["$5 total, $1 a payment, one week", "$500 total, and no end date", "All of it, but just for today", "No limit, with a stern warning"], why: "Small, capped and short. Then see how it behaves." },
    ],
  },
  {
    id: "agents-proof",
    title: "Trust, but get a receipt",
    goal: "Check what an agent really did",
    picture: "record",
    source: `${BLOG}/ai-lessons-from-sui-basecamp-2026`,
    ideas: [
      { title: "\"It says it did it\"", text: "An agent tells you the job is done. How do you know? Most agents keep a log, but whoever runs the agent also controls that log, and could change it." },
      { title: "Testimony isn't evidence", text: "At Basecamp 2026, Sui's Evan Cheng called those logs testimony. A witness tells you what happened. Evidence lets you see for yourself.", example: "\"I paid the bill\" is testimony. The receipt is evidence." },
      { title: "What Sui adds", text: "A payment on Sui is recorded where nobody can quietly edit it: who paid, how much and when. It can't show what an agent was thinking. It can show what it did." },
      { title: "When rules catch a cheat", text: "In one live test, agents bid in a sealed auction where each could bid once. One tried to bid again, and the second bid was blocked. Nobody had to be watching." },
      { title: "What to hand over", tag: "Watch out", text: "Good first jobs are small, easy to check and easy to undo. Never give an agent your recovery phrase, or anything you couldn't bear to lose. If you can't check the result, don't hand over the job." },
    ],
    quiz: [
      { kind: "pick", ask: "Why isn't an agent's own log enough proof?", options: ["Whoever runs it could change it", "Logs are too long for anyone to read", "Agents can't write in English", "Logs are always deleted at night"], why: "It's a witness statement. You want the receipt." },
      { kind: "match", ask: "Testimony or evidence?", pairs: [["\"I sent it, promise\"", "Testimony"], ["A payment on Sui", "Evidence"], ["Your recovery phrase", "Neither. Keep it"]], why: "Believe the thing nobody could have edited." },
      { kind: "true", ask: "A record on Sui shows you what an agent was thinking.", answer: false, why: "It shows what it did. Its reasons are still its own business." },
      { kind: "pick", ask: "Which job is best for a new agent?", options: ["Finding three cheap flights to check", "Holding your recovery phrase", "Running payroll with no limit", "Selling your house by Friday"], why: "Small, easy to check, easy to undo." },
    ],
  },
];
