// Модульные тесты вспомогательных функций очистки.
// Запуск из каталога проекта:  node --test tests/cleanup.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { isAuthorized, orphanFolders } from "../lib/cleanup.ts";

test("D01: верный секрет допускается", () => {
  assert.equal(isAuthorized("Bearer abc123", "abc123"), true);
});

test("D02: неверный секрет отклоняется", () => {
  assert.equal(isAuthorized("Bearer zzz999", "abc123"), false);
  assert.equal(isAuthorized("Bearer abc12", "abc123"), false);
});

test("D03: нет заголовка — доступ закрыт", () => {
  assert.equal(isAuthorized(null, "abc123"), false);
  assert.equal(isAuthorized("", "abc123"), false);
});

test("D04: секрет не задан — доступ закрыт, даже при пустом заголовке «Bearer undefined»", () => {
  assert.equal(isAuthorized("Bearer undefined", undefined), false);
  assert.equal(isAuthorized("Bearer ", ""), false);
});

test("D05: заголовок без слова Bearer отклоняется", () => {
  assert.equal(isAuthorized("abc123", "abc123"), false);
});

test("D06: осиротевшие папки — те, кого нет среди действующих", () => {
  assert.deepEqual(orphanFolders(["a", "b", "c"], ["b"]), ["a", "c"]);
});

test("D07: все кандидаты действуют — удалять нечего", () => {
  assert.deepEqual(orphanFolders(["a", "b"], ["a", "b", "x"]), []);
});

test("D08: пустое хранилище и пустая база", () => {
  assert.deepEqual(orphanFolders([], []), []);
  assert.deepEqual(orphanFolders(["a"], []), ["a"]);
});
