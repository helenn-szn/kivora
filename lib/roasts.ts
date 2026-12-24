// Lofi's lines. Each list has three groups: Mild, Rude, Full Madness.
// The rule: roast the answer, never the person.

export const LEVELS = ["Mild","Rude","Full Madness"];

export const TOO_SLOW: string[][] = [
  [
    "Time ran out. It does that.",
    "I grew a winter coat waiting for you.",
  ],
  [
    "Ten seconds. Elevators decide faster.",
    "Were you asking someone? They don't know either.",
  ],
  [
    "Ten WHOLE seconds and you gave me NOTHING!",
    "PAINT dries faster than that!",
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
    "CORRECT! And I had a GREAT insult ready!",
    "It can READ! Somebody ring the papers!",
    "RIGHT! Who helped you? WHO?",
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
  ["Not quite. It'll come back later. So will I.", "Hmm. We covered this about a minute ago.", "Close. In the way the moon is close.", "Colder. And I live in a cave.", "No. But thank you for taking part."],
  ["I just taught you that. Just now. To your face.", "That answer had confidence. Only confidence.", "Wrong. I'm putting it back so you can enjoy it again.", "That answer left footprints in the snow. In a circle.", "I explained it with pictures. PICTURES."],
  ["We JUST did this! JUST NOW!", "What was THAT? I drew you a PICTURE!", "I came down a MOUNTAIN for this? For THAT?", "TERRIBLE answer! It's coming back later, and so am I!", "I've explained this to a snowman! The SNOWMAN got it!"],
];

// For a question they also got wrong some other day.
export const AGAIN = ["You got this one wrong last time too. I remember everything.", "This one AGAIN? I had it framed the first time.", "The SAME question beat you TWICE? It's one sentence!"];

// When the next question is harder, because they got two right in a row, or easier, because they slipped.
export const HARDER = ["Two in a row. Let's try a harder one.", "Getting comfortable? Here's a harder one.", "TWO in a row? HARDER ONE! NOW!"];
export const EASIER = ["You slipped. Here's an easier one.", "Too much for you? Have an easier one.", "Down we GO! An EASIER one, for my nerves!"];
/** How he sums up a lesson: with mistakes, and without. It's what they can post. */
export const VERDICT: string[][][] = [
  [["You got there. The glacier behind my cave moves faster, but you got there.", "I've seen snow settle with more urgency. Still, you finished.", "You finished. I'll allow it."], ["Not one mistake. I checked twice.", "Perfect. I'm going outside to stare at the snow."]],
  [["You learned that the way I hibernate: slowly, and with a lot of noise.", "I've had icicles pick this up quicker. They were better listeners too.", "You finished. My cave is still colder than your answers. Barely."], ["Not one mistake. I feel sick.", "Perfect lesson. Get out of my cave."]],
  [["I started an AVALANCHE with how loudly I sighed!", "The YAK got it in one go! And he was ASLEEP!", "You FINISHED! I aged a whole ICE AGE!"], ["NOT ONE MISTAKE! WHO SENT YOU?", "PERFECT! I'm so angry the snow is MELTING!"]],
];
/** After going back over old mistakes: some still open, and all of them settled. */
export const SETTLED = [
  ["Better. The rest stay on my list.", "All settled. I'll have to find something else to be cross about."],
  ["Some of these still haunt me. They should haunt you.", "The list is empty. I feel nothing. It's cold in here."],
  ["Still on my LIST! I've carved it into the ICE!", "ALL of them? What do I shout about NOW?"],
];

// Lines for live classes. YELL is shouted out loud, so keep it short and punchy.
export const CLASS_HELLO: string[][] = [
  ["Oh. It's you. Sit down, class has started.", "Right. I'm your teacher. Try to keep up."],
  ["What. I was napping. Fine, get a pen.", "You again. Good. I have opinions about your last answers."],
  ["WHAT do you want? Oh. It's class. Fine. Sit DOWN!", "This better be good. I left a perfectly good nap for this."],
];
export const YELL: string[][] = [
  ["No! No, no, no! That is wrong!", "Wrong! Were you even listening to me?", "Oh, come on! I just told you this!", "Stop! Stop talking! That's not it!"],
  ["Wrong! I said it! Out loud! With my mouth!", "No! That answer hurt my actual horns!", "Are you kidding me? Wrong!", "What was that? No! Absolutely not!"],
  ["What was THAT? Wrong! So VERY wrong!", "No! NONSENSE! Try using the answer I GAVE you!", "No! NO! I was talking about this ONE minute ago!", "Wrong! WRONG! My blood pressure has its own weather now!"],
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
