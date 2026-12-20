// Удаляет из хранилища «cvs» файлы резюме, у которых в базе уже нет кандидата
// (например, после удаления дубликатов или по истечении 30 дней).
//
// Проверка без удаления:   node --env-file=.env.local scripts/clean-orphan-cvs.mjs
// Реальное удаление:       node --env-file=.env.local scripts/clean-orphan-cvs.mjs --delete
import { createClient } from "@supabase/supabase-js";

const BUCKET = "cvs";
const doDelete = process.argv.includes("--delete");

const sb = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);

// 1. Идентификаторы кандидатов, которые есть в базе
const { data: rows, error: dbError } = await sb.from("candidates").select("id");
if (dbError) throw new Error("Ошибка чтения candidates: " + dbError.message);
const alive = new Set(rows.map((r) => r.id));

// 2. Папки верхнего уровня в хранилище (имя папки = id кандидата)
const folders = [];
for (let offset = 0; ; offset += 100) {
  const { data, error } = await sb.storage.from(BUCKET).list("", { limit: 100, offset });
  if (error) throw new Error("Ошибка чтения хранилища: " + error.message);
  folders.push(...data.filter((e) => e.id === null).map((e) => e.name));
  if (data.length < 100) break;
}

// 3. Папки без кандидата — «осиротевшие»
const orphans = folders.filter((name) => !alive.has(name));
console.log(`Кандидатов в базе: ${alive.size}; папок в хранилище: ${folders.length}; без кандидата: ${orphans.length}`);

let removed = 0;
for (const folder of orphans) {
  const { data: files, error } = await sb.storage.from(BUCKET).list(folder);
  if (error) { console.log("Пропуск", folder, error.message); continue; }
  const paths = files.map((f) => `${folder}/${f.name}`);
  if (!doDelete) { console.log("Будет удалено:", paths.join(", ")); continue; }
  const { error: rmError } = await sb.storage.from(BUCKET).remove(paths);
  if (rmError) console.log("Ошибка удаления", folder, rmError.message);
  else removed += paths.length;
}
console.log(doDelete ? `Удалено файлов: ${removed}` : "Это проверка. Для удаления добавьте --delete");
