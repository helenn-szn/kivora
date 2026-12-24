/** The addresses Google knows. Anywhere else it would refuse, so the button isn't shown. The same list is in Google Cloud. */
const HOMES = ["https://kivora-weld.vercel.app", "https://kivora-git-doing-tunmises-projects-c0039212.vercel.app"];
export const googleWorksOn = (origin: string) => HOMES.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin);
