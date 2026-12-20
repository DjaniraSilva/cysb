"use server";
import { redirect } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase";
import { CV_BUCKET, cvStoragePath, validateCv } from "@/lib/cv";
import { tooManyApplications, tooManyForEmail, validateApplicant } from "@/lib/applicant";

const APPLY_URL = "/vacancies/soc-analyst/apply";

export async function submitApplication(formData: FormData) {
  // 0. Поле-ловушка для роботов: человек его не видит и не заполняет.
  //    Роботу показываем «успех», но ничего не сохраняем.
  if (String(formData.get("website") ?? "").trim() !== "") {
    redirect(`${APPLY_URL}?sent=1`);
  }

  // 1. Согласие на обработку персональных данных обязательно
  if (formData.get("consent") !== "on") {
    redirect(`${APPLY_URL}?error=1`);
  }

  // 2. Проверка имени, e-mail и возраста на сервере (проверку в браузере обойти легко)
  const applicant = validateApplicant(
    String(formData.get("full_name") ?? ""),
    String(formData.get("email") ?? ""),
    Number(formData.get("age")),
  );
  if (!applicant.ok) {
    redirect(`${APPLY_URL}?error=data`);
  }

  // 3. Проверка файла резюме до создания кандидата
  const entry = formData.get("cv");
  const file = entry instanceof File && entry.size > 0 ? entry : null;
  const check = file ? validateCv(file.name, file.size) : null;
  if (check && !check.ok) {
    redirect(`${APPLY_URL}?error=${check.reason}`);
  }

  const sb = supabaseAdmin();

  // 4. Общий предел числа заявок в час: защита от массовой отправки роботами
  const since = new Date(Date.now() - 3600 * 1000).toISOString();
  const { count } = await sb
    .from("candidates")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since);
  if (tooManyApplications(count ?? 0)) {
    redirect(`${APPLY_URL}?error=busy`);
  }

  // 5. Не более 3 заявок с одного адреса электронной почты
  const { count: sameEmail } = await sb
    .from("candidates")
    .select("id", { count: "exact", head: true })
    .eq("email", applicant.email);
  if (tooManyForEmail(sameEmail ?? 0)) {
    redirect(`${APPLY_URL}?error=duplicate`);
  }

  const { data: v } = await sb
    .from("vacancies")
    .select("id")
    .eq("slug", "soc-analyst")
    .single();
  const { data: c } = await sb
    .from("candidates")
    .insert({
      full_name: applicant.name,
      email: applicant.email,
      age: applicant.age,
      consent_given: true,
      consent_at: new Date().toISOString(),
    })
    .select("id")
    .single();
  if (!v || !c) {
    redirect(`${APPLY_URL}?error=1`);
  }

  // 6. Загрузка резюме в закрытое хранилище Supabase Storage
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

  // 7. Сама заявка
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
