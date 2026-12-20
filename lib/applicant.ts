// Проверка данных кандидата и ограничения на количество заявок.
// Модуль не зависит от Next.js и базы данных, поэтому тестируется отдельно.

export const MIN_AGE = 18; // совершеннолетие
export const MAX_AGE = 100;
export const MIN_NAME_LENGTH = 2;
export const MAX_NAME_LENGTH = 100;
export const MAX_EMAIL_LENGTH = 254; // предел длины адреса электронной почты
export const MAX_APPLICATIONS_PER_HOUR = 30; // общий предел заявок в час (защита от роботов)
export const MAX_PER_EMAIL = 3; // не более 3 заявок с одного адреса электронной почты

export type ApplicantCheck =
  | { ok: true; name: string; email: string; age: number }
  | { ok: false; reason: "name" | "email" | "age" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Адрес приводится к единому виду, чтобы «Ivan@Mail.ru» и «ivan@mail.ru» считались одним адресом
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function validateApplicant(
  rawName: string,
  rawEmail: string,
  rawAge: number,
): ApplicantCheck {
  const name = rawName.trim().replace(/\s+/g, " ");
  if (name.length < MIN_NAME_LENGTH || name.length > MAX_NAME_LENGTH) {
    return { ok: false, reason: "name" };
  }
  const email = normalizeEmail(rawEmail);
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL.test(email)) {
    return { ok: false, reason: "email" };
  }
  if (!Number.isInteger(rawAge) || rawAge < MIN_AGE || rawAge > MAX_AGE) {
    return { ok: false, reason: "age" };
  }
  return { ok: true, name, email, age: rawAge };
}

// Слишком ли много заявок за последний час (count — число уже принятых)
export function tooManyApplications(countLastHour: number): boolean {
  return countLastHour >= MAX_APPLICATIONS_PER_HOUR;
}

// Исчерпан ли предел заявок для одного адреса (count — сколько уже принято с этого адреса)
export function tooManyForEmail(countForEmail: number): boolean {
  return countForEmail >= MAX_PER_EMAIL;
}
