// Lofi's lines. Each list has three groups: Mild, Rude, Full Madness.
// The rule: roast the answer, never the person.

export const LEVELS = ["Mild","Rude","Full Madness"];

export const TOO_SLOW: string[][] = [
  ["Time ran out. It does that.", "I grew a winter coat waiting for you."],
  ["Glaciers have made decisions faster than that.", "Were you asking someone? They don't know either."],
  ["I was FROZEN for thousands of years and it felt SHORTER!", "You gave me NOTHING! Not even a WRONG answer!"],
];

export const RIGHT: string[][] = [
  ["Correct. I'm as surprised as you are.", "Yes. Fine. Well done.", "Right. Let's not make a fuss.", "Correct. I'll pretend I didn't see it."],
  ["Correct. Don't get used to it.", "Lucky guess. I'm watching you.", "Ugh. Right. I had a good insult ready.", "Right. I hate how that felt.", "Yes. Now I've got nothing to complain about. Thanks for that."],
  ["CORRECT! And I had a GREAT insult ready!", "It can READ! Somebody ring the village!", "RIGHT! Who helped you? WHO?", "YES! I'm FURIOUS! I'm so PROUD! I'm FURIOUS!"],
];

// Weak run, decent run, perfect run.
export const RUN_OVER: string[][] = [
  [
    "We'll call that a warm-up.",
    "Respectable. I didn't enjoy saying that.",
    "All of them. I have nothing to say. It's awful.",
  ],
  [
    "I've met snowballs with more knowledge.",
    "Average. Frame it, if you must.",
    "Perfect score. Disgusting. Go away.",
  ],
  [
    "That was a DISASTER and I loved every second!",
    "Not terrible! Not good either! Just sort of... THERE!",
    "FIVE out of FIVE! I respect you now and I HATE it!",
  ],
];

// For wrong answers in a lesson quiz, where any line must fit any question.
export const WRONG: string[][] = [
  ["Not quite. It'll come back later. So will I.", "Hmm. We covered this about a minute ago.", "Colder. And I live in a cave.", "No. But thank you for taking part.", "I've been buried under better answers."],
  ["I just taught you that. Just now. To your face.", "That answer had confidence. Only confidence.", "Wrong. I'm putting it back so you can enjoy it again.", "I slept through thousands of years of history and missed less than you just did.", "You woke me up for that?", "No. My horns heard that, and they don't even have ears."],
  ["We JUST did this! JUST NOW!", "What was THAT? I drew you a PICTURE!", "You WOKE me for THAT? For THAT?", "I've explained this to a snowman! The SNOWMAN got it!", "NO! Put me BACK in the ICE!"],
];

// For a question they also got wrong some other day.
export const AGAIN = ["You got this one wrong last time too. I remember everything.", "This one again. I'd just finished forgetting it.", "The SAME question beat you TWICE? It's one sentence!"];

// When the next question is harder, because they got two right in a row, or easier, because they slipped.
export const HARDER = ["Two in a row. Let's try a harder one.", "Getting comfortable? Here's a harder one.", "TWO in a row? HARDER ONE! NOW!"];
export const EASIER = ["You slipped. Here's an easier one.", "Too much for you? Have an easier one.", "Down we GO! An EASIER one, for my nerves!"];
/** How he sums up a lesson: with mistakes, and without. It's what they can post. */
export const VERDICT: string[][][] = [
  [["You got there. The glacier behind my cave moves faster, but you got there.", "I've seen snow settle with more urgency. Still, you finished.", "You finished. I'll allow it."], ["Not one mistake. I checked twice.", "Perfect. I'm going outside to stare at the snow."]],
  [["You learned that the way I hibernate: slowly, and with a lot of noise.", "I've had icicles pick this up quicker. They were better listeners too.", "You finished. My cave is still colder than your answers. Barely."], ["Not one mistake. I feel sick.", "Perfect lesson. Get out of my cave."]],
  [["I started an AVALANCHE with how loudly I sighed!", "The YAK got it in one go! And he was ASLEEP!", "You FINISHED! I aged a whole ICE AGE!"], ["NOT ONE MISTAKE! WHO SENT YOU?", "PERFECT! I'm so angry the snow is MELTING!"]],
];

// Lines for live classes. YELL is shouted out loud, so keep it short and punchy.
export const CLASS_HELLO: string[][] = [
  ["Oh. It's you. Sit down, class has started.", "I was asleep. For thousands of years. Then you clicked something."],
  ["Who let the warm in? You. Of course. Sit.", "I'd just got comfortable, and then you turned up wanting to learn. Fine. Pen out."],
  ["WHO woke me up? YOU? Fine! Sit DOWN!", "I was having a lovely ICE AGE! And now there's CLASS! SIT!"],
];
export const YELL: string[][] = [
  ["No! No, no, no! That is wrong!", "Wrong! Were you even listening to me?", "Oh, come on! I just told you this!"],
  ["Wrong! I said it! Out loud! With my mouth!", "No! That answer hurt my actual horns!", "You woke me up for that? Wrong!", "No! Absolutely not! Not on my mountain!"],
  ["What was THAT? Wrong! So VERY wrong!", "No! NONSENSE! Put me back in the ICE!", "No! NO! I was talking about this ONE minute ago!", "WRONG! They heard that in the VILLAGE!"],
];
export const NOT_CLEAR: string[][] = [
  ["I didn't catch that. Say A, B, C or D, or tap one."],
  ["Mumble mumble. Was that an answer? Say the letter."],
  ["WHAT did you just say? Give me a LETTER!"],
];
export const STILL_THERE: string[][] = [
  ["Hello? Are you still there?", "I can hear you thinking. It's very quiet."],
  ["Hello? Did you hide? I can wait. I have no plans."],
  ["Hello? HELLO? Pick an ANSWER!"],
];
export const QUIZ_TIME: string[][] = [
  ["That's the lesson. Now I ask the questions. Answer out loud, or tap."],
  ["Right, pens down. Quiz time. Answer out loud, if you dare."],
  ["Lesson's OVER! Now prove you weren't scrolling! Answer out LOUD!"],
];
/** At the end of a page, when he's teaching from his notes and can't judge an answer. */
export const YOUR_TURN = ["Tell me when you're ready for the next bit.", "Got it? Say next. And don't lie to me.", "Did ANY of that go in? Say NEXT!"];
/** Shown while he's teaching without his live AI. */
export const FROM_NOTES: Record<string, string> = {
  off: "His live brain isn't switched on, so he's teaching from his notes.",
  enough: "He's out of live answers for today, so he's teaching from his notes.",
  busy: "His live brain is busy, so he's using his notes for this part.",
  login: "He's teaching from his notes. Sign up and he answers you live.",
};
/** Going back to the lesson after a question. */
export const BACK_TO_IT = ["Right. Where was I.", "Anyway. Back to me.", "WHERE was I? Right!"];
/** When his live AI can't answer. */
export const NO_ANSWER: Record<string, string> = {
  off: "I can't answer questions yet, because my live brain isn't switched on. The class still works.",
  enough: "That's all the talking I do in one day. Ask me again tomorrow.",
  busy: "Too many people are shouting at me right now. Try again in a minute, or tomorrow if I'm still busy.",
  login: "I only answer people with an account. Sign up or log in, then ask me.",
  bad: "That one's too long. Make it shorter.",
  down: "I couldn't hear that properly. Check your internet and ask again.",
};
