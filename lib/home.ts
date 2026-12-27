/** The addresses Google knows. Anywhere else it would refuse, so the button isn't shown. The same list is in Google Cloud. */
const HOMES = ["https://kivora-weld.vercel.app", "https://kivora-git-doing-tunmises-projects-c0039212.vercel.app"];
export const googleWorksOn = (origin: string) => HOMES.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);

/** Apps like X open links in a small browser of their own, where Google's window gets stuck and never answers. */
export const insideApp = (browser: string) => /Twitter|FBAN|FBAV|Instagram|; wv\)/i.test(browser);
/** Where someone was when they tapped Google, so a stuck window can take them back. Only our own pages count. */
export const FROM = "kivora-from";
export const backTo = (from: string | null) => (from && /^\/j\/[A-Z0-9]+$/i.test(from) ? from : "/");
