// Авторизация рекрутера: пароль из переменной окружения + подписанная cookie.
// Данные кандидатов доступны только после входа (требование из ЛР3).
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";

export const SESSION_COOKIE = "cysb_recruiter";
export const SESSION_HOURS = 8; // срок жизни сессии

function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s) throw new Error("Не задана переменная окружения AUTH_SECRET");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

// Безопасное сравнение двух строк (без утечки по времени)
function safeEqual(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

export function checkPassword(input: string): boolean {
  const expected = process.env.RECRUITER_PASSWORD;
  if (!expected) return false; // пароль не настроен — вход закрыт
  return safeEqual(input, expected);
}

// Токен имеет вид «время_окончания.подпись»
export function createSessionToken(): string {
  const expires = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  return `${expires}.${sign(expires)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const [expires, signature] = token.split(".");
  if (!expires || !signature) return false;
  if (!safeEqual(signature, sign(expires))) return false;
  return Number(expires) > Date.now();
}

// Вызывается в начале каждой защищённой страницы
export async function requireRecruiter(): Promise<void> {
  await connection(); // проверка срока сессии выполняется при каждом запросе
  const store = await cookies();
  if (!verifySessionToken(store.get(SESSION_COOKIE)?.value)) {
    redirect("/recruiter/login");
  }
}
