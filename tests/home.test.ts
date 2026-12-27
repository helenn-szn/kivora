import assert from "node:assert/strict";
import { test } from "node:test";
import { backTo, insideApp } from "../lib/home.ts";

test("Google's button is hidden only inside apps that can't open it", () => {
  const phone = "Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko)";
  assert.ok(insideApp(`${phone} Version/4.0 Chrome/143.0.0.0 Mobile Safari/537.36 TwitterAndroid`));
  assert.ok(insideApp("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Twitter for iPhone/11.0"));
  assert.ok(insideApp("Mozilla/5.0 (Linux; Android 14; SM-A1; wv) AppleWebKit/537.36 Version/4.0 Chrome/143.0 Mobile Safari/537.36"));
  assert.ok(!insideApp(`${phone} Chrome/143.0.0.0 Mobile Safari/537.36`));
  assert.ok(!insideApp("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1"));
});
test("A stuck window only leads back to our own pages", () => {
  assert.equal(backTo("/j/A3Y4EY"), "/j/A3Y4EY");
  for (const bad of [null, "", "//evil.com", "https://evil.com", "/j/../x"]) assert.equal(backTo(bad), "/");
});
