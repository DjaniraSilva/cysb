// Модульные тесты разбора кода квалификации.
// Запуск из каталога проекта:  node --test tests/qualification.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { parseQualificationCode } from "../lib/qualification.ts";

// Вспомогательная функция: оставляет только условия отбора
const filters = (code) => parseQualificationCode(code).filters;
const invalid = (code) => parseQualificationCode(code).invalid;

// --- Базисное тестирование: каждая ветвь функции хотя бы один раз ---

test("T01: пустая строка — нет условий и нет ошибок", () => {
  assert.deepEqual(parseQualificationCode(""), { filters: [], invalid: [] });
});

test("T02: F2 — образование в области кибербезопасности", () => {
  assert.deepEqual(filters("F2"), [{ column: "f2", op: "eq", value: true }]);
});

test("T03: E3 — стаж не менее 3 лет", () => {
  assert.deepEqual(filters("E3"), [{ column: "e_years", op: "gte", value: 3 }]);
});

test("T04: B1 — есть опыт работы в банке", () => {
  assert.deepEqual(filters("B1"), [{ column: "b1", op: "eq", value: true }]);
});

test("T05: C2 — сертификат не ниже 2 уровня", () => {
  assert.deepEqual(filters("C2"), [{ column: "c_level", op: "gte", value: 2 }]);
});

test("T06: составной код F2+E3+B1 даёт три условия в порядке записи", () => {
  assert.deepEqual(filters("F2+E3+B1"), [
    { column: "f2", op: "eq", value: true },
    { column: "e_years", op: "gte", value: 3 },
    { column: "b1", op: "eq", value: true },
  ]);
  assert.deepEqual(invalid("F2+E3+B1"), []);
});

// --- Классы эквивалентности и граничные значения ---

test("T07: границы F — допустимы 1 и 3, недопустимы 0 и 4", () => {
  assert.equal(filters("F1").length, 1);
  assert.equal(filters("F3").length, 1);
  assert.deepEqual(invalid("F0"), ["F0"]);
  assert.deepEqual(invalid("F4"), ["F4"]);
});

test("T08: границы E — допустимы 1 и 50, недопустимы 0 и 51", () => {
  assert.equal(filters("E1").length, 1);
  assert.equal(filters("E50").length, 1);
  assert.deepEqual(invalid("E0"), ["E0"]);
  assert.deepEqual(invalid("E51"), ["E51"]);
});

test("T09: B допустим только как B1", () => {
  assert.equal(filters("B1").length, 1);
  assert.deepEqual(invalid("B0"), ["B0"]);
  assert.deepEqual(invalid("B2"), ["B2"]);
});

test("T10: границы C — допустимы 1 и 3, недопустимы 0 и 4", () => {
  assert.equal(filters("C1").length, 1);
  assert.equal(filters("C3").length, 1);
  assert.deepEqual(invalid("C0"), ["C0"]);
  assert.deepEqual(invalid("C4"), ["C4"]);
});

// --- Угадывание ошибок: плохие данные ---

test("T11: строчные буквы и пробелы вместо плюсов распознаются", () => {
  assert.deepEqual(filters("f2 e3  b1"), filters("F2+E3+B1"));
});

test("T12: лишние плюсы по краям и подряд игнорируются", () => {
  assert.deepEqual(filters("+F2++E3+"), filters("F2+E3"));
});

test("T13: неизвестная буква, буква без цифры, цифра без буквы", () => {
  assert.deepEqual(invalid("X1"), ["X1"]);
  assert.deepEqual(invalid("F"), ["F"]);
  assert.deepEqual(invalid("2"), ["2"]);
  assert.deepEqual(invalid("F2A"), ["F2A"]);
});

test("T14: ошибочная часть не отменяет правильные", () => {
  const r = parseQualificationCode("F2+Z9+B1");
  assert.equal(r.filters.length, 2);
  assert.deepEqual(r.invalid, ["Z9"]);
});

test("T15: очень большое число не приводит к сбою", () => {
  assert.deepEqual(invalid("E99999999999999999999"), ["E99999999999999999999"]);
});

test("T16: порядок частей кода не влияет на набор условий", () => {
  const a = filters("B1+E3+F2").map((f) => f.column).sort();
  const b = filters("F2+E3+B1").map((f) => f.column).sort();
  assert.deepEqual(a, b);
});
