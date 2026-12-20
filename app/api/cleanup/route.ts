import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { CV_BUCKET } from "@/lib/cv";
import { isAuthorized, orphanFolders } from "@/lib/cleanup";

// Ежедневная очистка (Vercel Cron, см. vercel.json):
// 1) удаляет файлы резюме кандидатов, у которых истёк срок хранения (30 дней)
//    или которых уже нет в базе;
// 2) удаляет из базы записи кандидатов с истёкшим сроком.
export async function GET(request: Request) {
  await connection();
  if (!isAuthorized(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const sb = supabaseAdmin();

  // 1. Папки в хранилище. Список берём ДО чтения базы: так заявка,
  //    пришедшая во время очистки, не будет принята за «осиротевшую».
  const folders: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await sb.storage.from(CV_BUCKET).list("", { limit: 100, offset });
    if (error) return Response.json({ error: error.message }, { status: 500 });
    folders.push(...data.filter((e) => e.id === null).map((e) => e.name));
    if (data.length < 100) break;
  }

  // 2. Действующие кандидаты (срок хранения не истёк)
  const now = new Date().toISOString();
  const { data: alive, error: aliveError } = await sb
    .from("candidates")
    .select("id")
    .gte("expires_at", now);
  if (aliveError) return Response.json({ error: aliveError.message }, { status: 500 });

  // 3. Удаляем файлы тех, кого нет среди действующих
  let removedFiles = 0;
  for (const folder of orphanFolders(folders, (alive ?? []).map((r) => r.id))) {
    const { data: files } = await sb.storage.from(CV_BUCKET).list(folder);
    const paths = (files ?? []).map((f) => `${folder}/${f.name}`);
    if (paths.length === 0) continue;
    const { error } = await sb.storage.from(CV_BUCKET).remove(paths);
    if (!error) removedFiles += paths.length;
  }

  // 4. Удаляем из базы кандидатов с истёкшим сроком (связанные записи удалятся каскадно)
  const { data: expired } = await sb
    .from("candidates")
    .delete()
    .lt("expires_at", now)
    .select("id");

  return Response.json({ removedFiles, removedCandidates: expired?.length ?? 0 });
}
