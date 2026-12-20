"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  SESSION_COOKIE,
  SESSION_HOURS,
  checkPassword,
  createSessionToken,
} from "../../../lib/auth";

// Вход рекрутера: проверка пароля и установка cookie сессии
export async function login(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    redirect("/recruiter/login?error=1");
  }
  const store = await cookies();
  store.set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true, // недоступна из JavaScript в браузере
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  redirect("/recruiter/search");
}

// Выход: удаляем cookie
export async function logout() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  redirect("/recruiter/login");
}
