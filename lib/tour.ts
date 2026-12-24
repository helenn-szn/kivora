// A shortcut for hackathon judges: one battle from the end of a course, on their own copy, without an account.
import { COURSES, commit, dealFor, lessonsIn } from "./courses.ts";
import type { Save } from "./save.ts";

export const TOUR_COURSE = COURSES[0];
/** Everything done except the course's last battle, with the money down. What they've already earned stays. */
export function tourFrom(s: Save): Save {
  const last = TOUR_COURSE.stages.at(-1)!;
  const paid = dealFor(s, TOUR_COURSE) === "none" ? commit(s, TOUR_COURSE) : s;
  return {
    ...paid,
    tour: true,
    course: TOUR_COURSE.id,
    lessons: [...new Set([...s.lessons, ...lessonsIn(TOUR_COURSE, "new").map((l) => l.id)])],
    stars: s.stars.map((n, i) => (i !== last && TOUR_COURSE.stages.includes(i) ? Math.max(n, 3) : n)),
  };
}
