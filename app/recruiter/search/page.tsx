import { Suspense } from "react";
import { supabaseAdmin } from "../../../lib/supabase";
import { requireRecruiter } from "../../../lib/auth";
import { parseQualificationCode } from "../../../lib/qualification";
import { CV_BUCKET, CV_LINK_SECONDS } from "../../../lib/cv";
import { logout } from "../login/actions";

// Строка представления candidate_codes (результат вычисления кодов квалификации)
type CandidateRow = {
  candidate_id: string;
  full_name: string;
  age: number | null;
  f1: boolean;
  f2: boolean;
  f3: boolean;
  e_years: number;
  b1: boolean;
  c_level: number;
};

// Краткое описание кода кандидата, например «F2 · E5 · B1 · C3»
function describeCodes(c: CandidateRow): string {
  const parts: string[] = [];
  if (c.f1) parts.push("F1");
  if (c.f2) parts.push("F2");
  if (c.f3) parts.push("F3");
  if (c.e_years > 0) parts.push(`E${c.e_years}`);
  if (c.b1) parts.push("B1");
  if (c.c_level > 0) parts.push(`C${c.c_level}`);
  return parts.join(" · ") || "—";
}

// Временные ссылки на резюме: файлы лежат в закрытом хранилище,
// поэтому рекрутеру выдаётся подписанная ссылка на несколько минут
async function getCvLinks(candidateIds: string[]): Promise<Map<string, string>> {
  const links = new Map<string, string>();
  if (candidateIds.length === 0) return links;
  const sb = supabaseAdmin();
  const { data } = await sb
    .from("applications")
    .select("candidate_id, cv_path")
    .in("candidate_id", candidateIds)
    .like("cv_path", "%/%"); // в хранилище лежат только пути вида «id/resume.pdf»
  const apps = (data ?? []) as { candidate_id: string; cv_path: string }[];
  if (apps.length === 0) return links;
  const { data: signed } = await sb.storage
    .from(CV_BUCKET)
    .createSignedUrls(apps.map((a) => a.cv_path), CV_LINK_SECONDS);
  for (const s of signed ?? []) {
    const app = apps.find((a) => a.cv_path === s.path);
    if (app && s.signedUrl) links.set(app.candidate_id, s.signedUrl);
  }
  return links;
}

async function Results({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  await requireRecruiter(); // доступ только для авторизованного рекрутера
  const { code = "" } = await searchParams;
  const { filters, invalid } = parseQualificationCode(code);

  if (invalid.length > 0) {
    return (
      <p className="rounded bg-yellow-50 p-3 text-sm text-yellow-800">
        Не удалось распознать: {invalid.join(", ")}. Допустимые части кода: F1–F3,
        E1–E50, B1, C1–C3.
      </p>
    );
  }

  let query = supabaseAdmin().from("candidate_codes").select("*");
  for (const f of filters) {
    query = f.op === "eq" ? query.eq(f.column, f.value) : query.gte(f.column, f.value);
  }
  const { data, error } = await query.order("full_name");
  if (error) {
    return <p className="text-red-600">Ошибка запроса: {error.message}</p>;
  }
  const rows = (data ?? []) as CandidateRow[];
  const cvLinks = await getCvLinks(rows.map((r) => r.candidate_id));

  return (
    <div>
      <p className="mb-3 font-medium">Найдено кандидатов: {rows.length}</p>
      <ul className="space-y-2">
        {rows.map((c) => (
          <li key={c.candidate_id} className="rounded border p-3">
            <div className="font-semibold">{c.full_name}</div>
            <div className="text-sm text-gray-600">
              Возраст: {c.age ?? "не указан"} · Коды: {describeCodes(c)}
            </div>
            {cvLinks.has(c.candidate_id) && (
              <a
                href={cvLinks.get(c.candidate_id)}
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block text-sm text-blue-500 underline"
              >
                Открыть резюме
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page(props: {
  searchParams: Promise<{ code?: string }>;
}) {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Отбор кандидатов</h1>
        <form action={logout}>
          <button className="text-sm text-gray-600 underline">Выйти</button>
        </form>
      </div>
      <form method="get" className="mb-6 flex gap-2">
        <input
          name="code"
          placeholder="Например: F2+E3+B1"
          className="flex-1 rounded border p-2"
        />
        <button
          type="submit"
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        >
          Найти
        </button>
      </form>
      <Suspense fallback={<p>Загрузка…</p>}>
        <Results searchParams={props.searchParams} />
      </Suspense>
    </main>
  );
}
