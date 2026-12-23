import assert from "node:assert/strict";
import { test } from "node:test";
import { CONTEST_SIZE, OPEN_FOR, contestCards, dropsOn, find, liveContest, payContest, placeOf, prizeFor, testDrop, testPlayers, weekStart, weekWinners } from "../lib/contest.ts";
import { load } from "../lib/save.ts";

const days = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10));

test("contests drop at different times each day, one to three of them, inside the day", () => {
  for (const d of days) {
    const all = dropsOn(d);
    assert.ok(all.length >= 1 && all.length <= 3);
    for (const c of all) assert.ok(new Date(c.start).toISOString().startsWith(d) && c.end <= Date.parse(`${d}T00:00:00Z`) + 86400000);
  }
  assert.ok(new Set(days.map((d) => dropsOn(d)[0].start % 86400000)).size > 50);
});

test("a contest is open for an hour, and only then", () => {
  const c = dropsOn(days[0])[0];
  assert.ok(liveContest("", c.start));
  const t = testDrop(1_000_000_000_000);
  assert.equal(liveContest(t.id, t.start)?.id, t.id);
  assert.notEqual(liveContest(t.id, t.start + OPEN_FOR)?.id, t.id);
  assert.deepEqual(find(t.id), t);
  assert.deepEqual(find(c.id), c);
});

test("everyone in a contest gets the same questions", () => {
  const qs = (id: string) => contestCards(id).map((c) => c.q);
  assert.deepEqual(qs("2027-01-01-0"), qs("2027-01-01-0"));
  assert.notDeepEqual(qs("2027-01-01-0"), qs("2027-01-02-0"));
  assert.equal(new Set(qs("2027-01-01-0")).size, CONTEST_SIZE);
});

test("the top three win, and no points wins nothing", () => {
  const { id, end, prizes } = dropsOn(days[0])[0];
  const e = { id, end, points: 9999, right: 10 };
  assert.equal(placeOf(e), 1);
  assert.equal(prizeFor(e), prizes[0]);
  assert.equal(prizeFor({ ...e, points: 0 }), 0);
  const second = testPlayers(id).map((p) => p.points).sort((a, b) => b - a)[1];
  assert.equal(prizeFor({ ...e, points: second - 1 }), prizes[2]);
});

test("a prize is paid once, and only after the contest closes", () => {
  const { id, end, prizes } = dropsOn(days[0])[0];
  const s = { ...load(), contest: { id, end, points: 9999, right: 10 } };
  assert.equal(payContest(s, end - 1).wallet, s.wallet);
  const paid = payContest(s, end);
  assert.equal(paid.wallet, s.wallet + prizes[0]);
  assert.equal(payContest(paid, end + 1).wallet, paid.wallet);
});

test("the week starts on Monday, and only closed contests make winners", () => {
  const now = Date.parse("2027-01-07T12:00:00Z"); // a Thursday
  assert.equal(new Date(weekStart(now)).toISOString(), "2027-01-04T00:00:00.000Z");
  assert.equal(new Date(weekStart(Date.parse("2027-01-10T23:00:00Z"))).toISOString(), "2027-01-04T00:00:00.000Z");
  assert.deepEqual(weekWinners(load(), Date.parse("2027-01-04T00:00:00Z")), []);
  const c = dropsOn("2027-01-04")[0];
  const s = { ...load(), results: [{ id: c.id, end: c.end, points: 9999, right: 10 }] };
  assert.equal(weekWinners(s, now).find((w) => w.me)?.won, c.prizes[0]);
  assert.equal(weekWinners(s, c.end - 1).find((w) => w.me), undefined);
  const paid = dropsOn("2027-01-04").concat(dropsOn("2027-01-05"), dropsOn("2027-01-06"), dropsOn("2027-01-07")).filter((d) => d.end <= now);
  assert.equal(weekWinners(s, now).reduce((n, w) => n + w.won, 0), paid.reduce((n, d) => n + d.prizes[0] + d.prizes[1] + d.prizes[2], 0));
});
