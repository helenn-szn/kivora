// Kivo's lines. Each list has three groups: Mild, Rude, Full Madness.
// The rule: roast the answer, never the person.

export const LEVELS = ["Mild","Rude","Full Madness"];

export const TOO_SLOW: string[][] = [
  [
    "Time ran out. It does that.",
    "I grew a new spike waiting for you.",
  ],
  [
    "Ten seconds. Even goldfish decide faster.",
    "Were you asking someone? They don't know either.",
  ],
  [
    "Ten whole seconds and you gave me sweet damn nothing.",
    "Coral grows faster than that, damn it.",
  ],
];

export const RIGHT: string[][] = [
  [
    "Correct. I'm as surprised as you are.",
    "Yes. Fine. Well done.",
    "Right. Let's not make a fuss.",
  ],
  [
    "Correct. Don't get used to it.",
    "Lucky guess. I'm watching you.",
    "Ugh. Right. I had a good insult ready.",
  ],
  [
    "Correct, damn it. I had a great insult ready.",
    "Holy shit, it can read.",
    "Right. Who the hell helped you?",
  ],
];

// Weak run, decent run, perfect run.
export const RUN_OVER: string[][] = [
  [
    "We'll call that a warm-up.",
    "Respectable. I didn't enjoy saying that.",
    "All five. I have nothing to say. It's awful.",
  ],
  [
    "I've met plankton with more knowledge.",
    "Average. Frame it, if you must.",
    "Perfect score. Disgusting. Go away.",
  ],
  [
    "That was a damn disaster and I loved every second.",
    "Not terrible. Not good either. Just sort of... there, damn it.",
    "Five out of five. Well, shit. I respect you now and I hate it.",
  ],
];

// For wrong answers in a lesson quiz, where any line must fit any question.
export const WRONG: string[][] = [
  ["Not quite. It'll come back later. So will I.", "Hmm. We covered this about a minute ago.", "Close. In the way the moon is close.", "No. But thank you for taking part."],
  ["I just taught you that. Just now. To your face.", "That answer had confidence. Only confidence.", "Wrong. I'm putting it back so you can enjoy it again.", "I explained it with pictures. PICTURES."],
  ["We literally just did this, damn it.", "What the hell was that? I drew you a picture!", "Bullshit answer. It's coming back later, and so am I.", "I've explained this to actual seaweed. The damn seaweed got it."],
];
