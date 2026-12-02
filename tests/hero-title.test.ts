import assert from "node:assert/strict";
import test from "node:test";
import { heroTitleLines } from "../src/lib/cms/presentation.ts";

test("a title written as two sentences becomes two lines", () => {
  assert.deepEqual(heroTitleLines("Volver a conectar. Empezar de nuevo."), ["Volver a conectar.", "Empezar de nuevo."]);
});
test("explicit line breaks win", () => {
  assert.deepEqual(heroTitleLines("Un primer paso\nUn equipo contigo"), ["Un primer paso", "Un equipo contigo"]);
});
test("a single sentence stays on one line", () => {
  assert.deepEqual(heroTitleLines("Recuperar tu vida es posible"), ["Recuperar tu vida es posible"]);
  assert.deepEqual(heroTitleLines("Quiénes somos"), ["Quiénes somos"]);
});
test("long runs of sentences are not split into many lines", () => {
  assert.deepEqual(heroTitleLines("Uno. Dos. Tres. Cuatro."), ["Uno. Dos. Tres. Cuatro."]);
});
