// What Lofi says out loud in a class when his live AI isn't teaching it: the same facts as the lesson, in his own words.
// The words in square brackets are stage directions for the recording. They're taken out before anyone sees the caption.
export const SPOKEN: Record<string, string[]> = {
  "what-is-sui": [
    "[tired] Right. Most blockchains keep one big table. Accounts on one side, balances on the other. [sarcastic] Thrilling. [deep voice] Sui doesn't do that. Sui keeps objects. Every object has its own ID, its own version, and its own owner. A coin is an object too. So your balance isn't really a number. It's all your coins, added up. [sighs] You've been carrying a purse this whole time, and nobody told you.",
    "[tired] Somebody has to check all those transactions. Not me. I'm busy. That's the validators. They're computers that check the work and agree on the record. How much say does each one get? That depends on how much SUI is staked with it. There are 10,000 units of voting power, and they share them out. The group stays the same for one epoch. That's about 24 hours. [sarcastic] Or, as I call it, a nap.",
    "[tired] Now, the coin. It's called SUI as well. [sarcastic] They had one name and they used it twice. [deep voice] Written normally, it's the network. In capitals, it's the coin. It has three jobs. It pays the fees. You can stake it, to choose which validators get a say. And apps use it as money. There will never be more than 10 billion of them. [sarcastic] No, you can't have one of mine.",
    "[deep voice] This is the clever bit, so sit up. Every transaction has to list the objects it will use before it runs. So Sui can look at two lists and see if they share anything. Nothing in common? It runs both at the same time. Ada spends her coin, Ben spends his, and nobody waits. But if they both buy from the same shared shop, one of them has to go first. [sarcastic] Blockchains that can't tell in advance make everybody stand in one line. [sighs] I've seen glaciers move faster.",
    "[tired] Last bit. You don't have to believe a word I've said. [sarcastic] Hurtful, but fair. [deep voice] Suiscan is a public window onto Sui, and anyone can look through it. Open it and find the current epoch. Then find the TPS. That means transactions per second. [tired] Go on. I'll wait. I'm very good at waiting.",
  ],
};
/** The words without the stage directions. */
export const clean = (t: string) => t.replace(/\[[^\]]+\]\s*/g, "");
