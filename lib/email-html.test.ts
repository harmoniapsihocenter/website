import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeHtml, layout } from "./email-html.ts";

test("escapes html", () => {
  assert.equal(escapeHtml(`<script>"&'`), "&lt;script&gt;&quot;&amp;&#39;");
});

test("layout escapes every value", () => {
  const html = layout("Titlu <b>", "Intro & co", [["Nume", "<script>alert(1)</script>"]], { href: "https://x.ro/a?b=1&c=2", label: "Deschide" });
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(html, /<script>/);
  assert.match(html, /Titlu &lt;b&gt;/);
  assert.match(html, /href="https:\/\/x\.ro\/a\?b=1&amp;c=2"/);
});
