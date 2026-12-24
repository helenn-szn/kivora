// Draws the logo and every player's pufferfish as SVG text.
export type Fish = { c: number; w: number; e: number; x: number };
export type Mood = "flat" | "smug" | "shout" | /** Eyes closed, for passwords. */ "shut";

// Each skin: body, belly, fins.
const SKIN=[['#ffd33d','#fff3c4','#eda400'],['#ff8a5c','#ffe0d1','#e0592a'],['#8fe0b0','#eafbf0','#4fb57c'],['#ff9ecb','#ffe6f2','#e667a3'],['#b9a4ff','#ece6ff','#8468e0'],['#f3f4fa','#fff','#aeb4c8'],['#6fd3e8','#dcf6fb','#2da3bd']];
// Water colours behind a player's fish.
export const SEA=['#2457ff','#12131a','#0f6b5c','#b3261e','#7a2bbf','#d9dbe3'];
// Accessories.
const EXTRA=['',
'<path d="M44 92a56 56 0 0 1 112 0" fill="none" stroke="#12131a" stroke-width="9"/><rect x="32" y="84" width="20" height="36" rx="9" fill="#cf2a1c"/><rect x="148" y="84" width="20" height="36" rx="9" fill="#cf2a1c"/>',
'<path d="M72 50l-6-30 18 12 16-20 16 20 18-12-6 30Z" fill="#ffb703" stroke="#12131a" stroke-width="4" stroke-linejoin="round"/>',
'<path d="M58 54q42-46 84 0Z" fill="#cf2a1c"/><path d="M128 54h38q-4 10-38 8Z" fill="#8e1a10"/>',
'SHADES',
'<circle cx="100" cy="137" r="17" fill="#ff7ab8"/><circle cx="94" cy="131" r="4" fill="#fff"/>'];
/** The teacher's picture for a mood. He has two faces: calm, and shouting. */
export const faceOf = (mood?: Mood) => `/teacher/${mood === "shout" ? "loud" : "calm"}.webp`;
export const KIVO: Fish = { c: 0, w: 0, e: 0, x: 0 };

/** The belly: where a wide ellipse overlaps the body. Drawn as one shape, because clip ids clash when many fish share a page. */
function belly(R: number): string {
  let y = 137;
  while (R * R - (y - 106) ** 2 > 66 * 66 * (1 - ((y - 182) / 46) ** 2)) y += 0.25;
  const x = Math.sqrt(R * R - (y - 106) ** 2);
  return `M${(100 - x).toFixed(1)} ${y}A66 46 0 0 1 ${(100 + x).toFixed(1)} ${y}A${R} ${R} 0 0 1 ${(100 - x).toFixed(1)} ${y}Z`;
}

export function drawFish(v: Fish, mood: Mood = "flat"): string {
 const big=mood==='shout',R=big?74:64,k=big?1:.62,[c,b,d]=SKIN[v.c],e=EXTRA[v.x];
 let sp='';for(let i=0;i<20;i++){const a=Math.PI*2*i/20+.157,g=(r: number,o: number)=>(100+r*Math.cos(a+o)).toFixed(1)+' '+(106+r*Math.sin(a+o)).toFixed(1);sp+=`M${g(R-3,-.07)}L${g(R+20*k,0)}L${g(R-3,.07)}Z`}
 const fin=`<path d="M${100+R-10} 104q18-26 ${big?22:28}-24-3 9 0 15-4 6 0 13-4 7 0 15-14 4-${big?22:28}-9Z" fill="${d}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/>`;
 const shut=[70,130].map((x,i)=>`<circle cx="${x}" cy="94" r="19" fill="${c}" stroke="${d}" stroke-width="2.5"/><path d="M${x-12} 96q12 10 24 0" fill="none" stroke="#12131a" stroke-width="5" stroke-linecap="round"/><path d="M${x-19} ${i?84:74}L${x+19} ${i?74:84}" stroke="#12131a" stroke-width="6.5" stroke-linecap="round"/>`).join('');
 const eyes=mood==='shut'?shut:e==='SHADES'?'<path d="M56 82h88v10q0 18-20 18-16 0-20-16h-8q-4 16-20 16-20 0-20-18Z" fill="#12131a"/><path d="M66 88l12 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/>':
 [70,130].map((x,i)=>`<circle cx="${x}" cy="94" r="19" fill="#fff" stroke="${d}" stroke-width="2.5"/><circle cx="${x+(i?-4:4)}" cy="97" r="8.5" fill="#12131a"/><circle cx="${x+(i?-1:7)}" cy="93.5" r="2.6" fill="#fff"/>`+(v.e===2?'':v.e===1?`<path d="M${x-20.5} 92a20.5 20.5 0 0 1 41 0Z" fill="${d}"/>`:`<path d="M${x-22} ${i?93:77}L${x+22} ${i?77:93}V68H${x-22}Z" fill="${c}"/><path d="M${x-19} ${i?92:78}L${x+19} ${i?78:92}" stroke="#12131a" stroke-width="6.5" stroke-linecap="round"/>`)).join('');
 const mouth=big?`<ellipse cx="100" cy="138" rx="24" ry="18" fill="#12131a" stroke="${d}" stroke-width="7"/><path d="M89 124h10.5v11H89ZM100.5 124H111v11h-10.5Z" fill="#fff"/>`:mood==='smug'?`<path d="M82 129q20 15 36-7" fill="none" stroke="${d}" stroke-width="15" stroke-linecap="round"/><path d="M82 129q20 15 36-7" fill="none" stroke="#12131a" stroke-width="4.5" stroke-linecap="round"/>`:`<ellipse cx="100" cy="134" rx="17" ry="11" fill="${d}"/><path d="M89 136q11-6 22 0" fill="none" stroke="#12131a" stroke-width="4.5" stroke-linecap="round"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="Pufferfish"><path d="M84 ${108-R}q4-20 26-22-4 10 8 20Z" fill="${d}"/>${fin}<g transform="matrix(-1 0 0 1 200 0)">${fin}</g><path d="${sp}" fill="${d}"/><circle cx="100" cy="106" r="${R}" fill="${c}"/><g><path d="${belly(R)}" fill="${b}"/><g fill="${d}"><circle cx="86" cy="58" r="5"/><circle cx="104" cy="51" r="6.5"/><circle cx="120" cy="61" r="4"/><circle cx="46" cy="124" r="4"/><circle cx="154" cy="124" r="4"/></g></g>${eyes}${mouth}${e==='SHADES'?'':e}</svg>`;
}

const pick = (n: number) => Math.floor(Math.random() * n);

export function randomFish(): Fish {
  const c = pick(SKIN.length);
  let w = pick(SEA.length);
  if (c === 5 && w === 5) w = 0; // a white fish on pale water disappears
  return { c, w, e: pick(3), x: pick(EXTRA.length) };
}

/** Makes a fish from untrusted numbers, or null when they don't describe one. */
export function readFish(v: unknown): Fish | null {
  const f = v as Fish;
  const ok = (n: unknown, max: number) => Number.isInteger(n) && (n as number) >= 0 && (n as number) < max;
  if (!f || !ok(f.c, SKIN.length) || !ok(f.w, SEA.length) || !ok(f.e, 3) || !ok(f.x, EXTRA.length)) return null;
  return { c: f.c, w: f.w, e: f.e, x: f.x };
}
