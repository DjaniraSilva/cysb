// Модульные тесты проверки данных кандидата и ограничений.
// Запуск из каталога проекта:  node --test tests/applicant.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import {
  validateApplicant,
  normalizeEmail,
  tooManyApplications,
  tooManyForEmail,
  MAX_PER_EMAIL,
  MAX_APPLICATIONS_PER_HOUR,
  MAX_NAME_LENGTH,
  MAX_EMAIL_LENGTH,
} from "../lib/applicant.ts";

// --- Базисное тестирование ---

test("A01: корректные данные принимаются", () => {
  assert.deepEqual(validateApplicant("Иван Петров", "ivan@mail.ru", 30), {
    ok: true,
    name: "Иван Петров",
    email: "ivan@mail.ru",
    age: 30,
  });
});

test("A02: адрес приводится к нижнему регистру и без пробелов по краям", () => {
  assert.equal(normalizeEmail("  Ivan@Mail.RU "), "ivan@mail.ru");
  assert.equal(validateApplicant("Иван", " IVAN@Mail.ru ", 30).email, "ivan@mail.ru");
});

test("A03: лишние пробелы в имени убираются", () => {
  assert.equal(validateApplicant("  Иван    Петров ", "a@b.co", 30).name, "Иван Петров");
});

// --- Классы эквивалентности и граничные значения ---

test("A04: граница возраста — 18 и 100 допустимы, 17 и 101 нет", () => {
  assert.equal(validateApplicant("Иван", "a@b.co", 18).ok, true);
  assert.equal(validateApplicant("Иван", "a@b.co", 100).ok, true);
  assert.deepEqual(validateApplicant("Иван", "a@b.co", 17), { ok: false, reason: "age" });
  assert.deepEqual(validateApplicant("Иван", "a@b.co", 101), { ok: false, reason: "age" });
});

test("A05: возраст — не целое число (NaN, 25.5) отклоняется", () => {
  assert.equal(validateApplicant("Иван", "a@b.co", NaN).ok, false);
  assert.equal(validateApplicant("Иван", "a@b.co", 25.5).ok, false);
});

test("A06: граница длины имени — 2 символа допустимо, 1 и 101 нет", () => {
  assert.equal(validateApplicant("Ян", "a@b.co", 30).ok, true);
  assert.deepEqual(validateApplicant("Я", "a@b.co", 30), { ok: false, reason: "name" });
  assert.deepEqual(validateApplicant("я".repeat(MAX_NAME_LENGTH + 1), "a@b.co", 30), {
    ok: false,
    reason: "name",
  });
  assert.equal(validateApplicant("я".repeat(MAX_NAME_LENGTH), "a@b.co", 30).ok, true);
});

// --- Угадывание ошибок ---

test("A07: имя из одних пробелов отклоняется", () => {
  assert.deepEqual(validateApplicant("     ", "a@b.co", 30), { ok: false, reason: "name" });
});

test("A08: неверные адреса почты отклоняются", () => {
  for (const bad of ["", "ivan", "ivan@", "@mail.ru", "iv an@mail.ru", "ivan@mail", "a@@b.co"]) {
    assert.deepEqual(validateApplicant("Иван", bad, 30), { ok: false, reason: "email" }, bad);
  }
});

test("A09: слишком длинный адрес отклоняется", () => {
  const long = "a".repeat(MAX_EMAIL_LENGTH) + "@b.co";
  assert.deepEqual(validateApplicant("Иван", long, 30), { ok: false, reason: "email" });
});

test("A10: предел заявок в час — на границе", () => {
  assert.equal(tooManyApplications(0), false);
  assert.equal(tooManyApplications(MAX_APPLICATIONS_PER_HOUR - 1), false);
  assert.equal(tooManyApplications(MAX_APPLICATIONS_PER_HOUR), true);
  assert.equal(tooManyApplications(MAX_APPLICATIONS_PER_HOUR + 100), true);
});

test("A11: с одного адреса — не более 3 заявок", () => {
  assert.equal(MAX_PER_EMAIL, 3);
  assert.equal(tooManyForEmail(0), false);
  assert.equal(tooManyForEmail(2), false);
  assert.equal(tooManyForEmail(3), true);
  assert.equal(tooManyForEmail(10), true);
});
