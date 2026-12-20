"use server";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { CV_BUCKET, cvStoragePath, validateCv } from "@/lib/cv";

const APPLY_URL = "/vacancies/soc-analyst/apply";
const MIN_AGE = 18; // совершеннолетие
const MAX_AGE = 100;

export async function submitApplication(formData: FormData) {
  // 1. Согласие на обработку персональных данных обязательно
  if (formData.get("consent") !== "on") {
    redirect(`${APPLY_URL}?error=1`);
  }

  // 2. Проверка возраста на сервере (проверка в браузере обойти легко)
  const age = Number(formData.get("age"));
  if (!Number.isInteger(age) || age < MIN_AGE || age > MAX_AGE) {
    redirect(`${APPLY_URL}?error=1`);
  }

  // 3. Проверка файла резюме до создания кандидата
  const entry = formData.get("cv");
  const file = entry instanceof File && entry.size > 0 ? entry : null;
  const check = file ? validateCv(file.name, file.size) : null;
  if (check && !check.ok) {
    redirect(`${APPLY_URL}?error=${check.reason}`);
  }

  const sb = supabaseAdmin();
  const { data: v } = await sb
    .from("vacancies")
    .select("id")
    .eq("slug", "soc-analyst")
    .single();
  const { data: c } = await sb
    .from("candidates")
    .insert({
      full_name: String(formData.get("full_name")),
      email: String(formData.get("email")),
      age,
      consent_given: true,
      consent_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (!v || !c) {
    redirect(`${APPLY_URL}?error=1`);
  }

  // 4. Загрузка резюме в закрытое хранилище Supabase Storage
  let cvPath: string | null = null;
  if (file && check && check.ok) {
    cvPath = cvStoragePath(c.id, check.ext);
    const { error: uploadError } = await sb.storage
      .from(CV_BUCKET)
      .upload(cvPath, file, { contentType: check.contentType, upsert: false });
    if (uploadError) {
      await sb.from("candidates").delete().eq("id", c.id); // откат: не оставляем кандидата без резюме
      redirect(`${APPLY_URL}?error=upload`);
    }
  }

  // 5. Сама заявка
  const { error: appError } = await sb.from("applications").insert({
    candidate_id: c.id,
    vacancy_id: v.id,
    cv_path: cvPath,
  });
  if (appError) {
    if (cvPath) await sb.storage.from(CV_BUCKET).remove([cvPath]);
    await sb.from("candidates").delete().eq("id", c.id);
    redirect(`${APPLY_URL}?error=1`);
  }

  redirect(`${APPLY_URL}?sent=1`);
}
