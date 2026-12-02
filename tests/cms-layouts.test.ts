import assert from "node:assert/strict";
import test from "node:test";

import { layoutLabels, layoutsFor, toneLabels } from "../src/lib/cms/layouts.ts";
import { blockLayoutValues, blockSchemas, blockTones } from "../src/lib/cms/schemas.ts";

const base = { title: "T", subtitle: "", showTitle: true, description: "" };

test("every layout offered in the editor has a Spanish label and every tone too", () => {
  for (const [type, values] of Object.entries(blockLayoutValues)) {
    for (const value of values) assert.ok(layoutLabels[type]?.[value], `${type}/${value}`);
    assert.equal(layoutsFor(type).length, values.length);
  }
  for (const tone of blockTones) assert.ok(toneLabels[tone]);
});

test("blocks accept a background and a layout, and still accept content saved before they existed", () => {
  assert.ok(blockSchemas.rich_text.safeParse({ ...base, html: "<p>x</p>" }).success);
  assert.ok(blockSchemas.rich_text.safeParse({ ...base, html: "<p>x</p>", layout: "intro", tone: "sky", cta: { label: "Ver", target: "custom", href: "/instituto" } }).success);
  assert.ok(blockSchemas.feature_cards.safeParse({ ...base, layout: "programs", tone: "soft", items: [{ title: "A", description: "b", tone: "orange", caption: "Online", image: { src: "/images/hero-sala-luminosa.webp", alt: "Sala" } }] }).success);
});

test("unknown layouts and backgrounds are rejected", () => {
  assert.equal(blockSchemas.faq.safeParse({ ...base, layout: "grid", items: [{ question: "Q", answer: "A" }] }).success, false);
  assert.equal(blockSchemas.cta.safeParse({ ...base, tone: "pink", primaryCta: { label: "Ir", target: "whatsapp" } }).success, false);
});

test("layouts are only defined for blocks that render them", () => {
  assert.deepEqual(layoutsFor("hero"), []);
  assert.deepEqual(layoutsFor("steps"), []);
});
