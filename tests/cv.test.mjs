// Модульные тесты проверки файла резюме.
// Запуск из каталога проекта:  node --test tests/cv.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { validateCv, fileExtension, cvStoragePath, MAX_CV_BYTES } from "../lib/cv.ts";

test("C01: PDF допустим", () => {
  const r = validateCv("resume.pdf", 1000);
  assert.equal(r.ok, true);
  assert.equal(r.contentType, "application/pdf");
});

test("C02: DOCX допустим", () => {
  const r = validateCv("резюме.docx", 1000);
  assert.equal(r.ok, true);
  assert.equal(r.ext, "docx");
});

test("C03: расширение в верхнем регистре распознаётся", () => {
  assert.equal(validateCv("CV.PDF", 10).ok, true);
});

test("C04: недопустимый тип (exe, txt, jpg) отклоняется", () => {
  for (const n of ["virus.exe", "notes.txt", "photo.jpg"]) {
    assert.deepEqual(validateCv(n, 10), { ok: false, reason: "type" });
  }
});

test("C05: файл без расширения отклоняется", () => {
  assert.deepEqual(validateCv("resume", 10), { ok: false, reason: "type" });
});

test("C06: двойное расширение «.pdf.exe» отклоняется", () => {
  assert.deepEqual(validateCv("cv.pdf.exe", 10), { ok: false, reason: "type" });
});

test("C07: граница размера — ровно 4 МБ допустимо, на байт больше нет", () => {
  assert.equal(validateCv("a.pdf", MAX_CV_BYTES).ok, true);
  assert.deepEqual(validateCv("a.pdf", MAX_CV_BYTES + 1), { ok: false, reason: "size" });
});

test("C08: неверный тип проверяется раньше размера", () => {
  assert.deepEqual(validateCv("a.exe", MAX_CV_BYTES * 10), { ok: false, reason: "type" });
});

test("C09: fileExtension берёт последнюю часть имени", () => {
  assert.equal(fileExtension("a.b.PDF"), "pdf");
  assert.equal(fileExtension("noext"), "");
});

test("C10: путь в хранилище не содержит имени файла пользователя", () => {
  assert.equal(cvStoragePath("abc-123", "pdf"), "abc-123/resume.pdf");
});
