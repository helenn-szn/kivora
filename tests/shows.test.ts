import assert from "node:assert/strict";
import { test } from "node:test";
import { LESSONS } from "../lib/course.ts";
import { ART } from "../lib/art.ts";
import { SHOWS } from "../lib/shows.ts";
import { PIC_NAMES } from "../lib/pics.ts";

const all = Object.entries(SHOWS).flatMap(([id, pages]) => Object.entries(pages).map(([page, show]) => ({ at: `${id}/${page}`, id, page: Number(page), show })));

test("every visual sits on a real page, and never hides code", () => {
  for (const { at, id, page, show } of all) {
    const idea = LESSONS.find((l) => l.id === id)?.ideas[page];
    assert.ok(idea, at);
    assert.ok(!idea.code, at);
    assert.equal(idea.show, show, at);
  }
});

test("every real event names its source", () => {
  for (const { at, show } of all) if (show.k === "case") assert.ok(show.src && show.when && /^https:\/\//.test(show.url), at);
});

test("outside Basecamp, every page has code or a visual", () => {
  for (const l of LESSONS.filter((x) => !x.id.startsWith("camp-"))) l.ideas.forEach((i, n) => assert.ok(i.code || i.show || i.link, `${l.id}/${n}`));
});

test("every step, side and bar has a drawing that exists", () => {
  for (const { at, id, page, show: s } of all) {
    const art = (ART[id]?.[page] ?? "").split(" ").filter(Boolean);
    for (const a of art) assert.ok(PIC_NAMES.includes(a as never), `${at} ${a}`);
    const want = s.k === "flow" ? s.steps.length : s.k === "split" ? s.cols.length : s.k === "bars" ? s.rows.length : ["scan", "phone", "case"].includes(s.k) ? 1 : 0;
    assert.equal(art.length, want, at);
  }
});

test("every page says its point in one short line", () => {
  for (const l of LESSONS) l.ideas.forEach((d, i) => {
    assert.equal(!!d.brief, !d.code, `${l.id}/${i}`);
    if (d.brief) assert.ok(d.brief.split(" ").length <= 18, d.brief);
  });
});
