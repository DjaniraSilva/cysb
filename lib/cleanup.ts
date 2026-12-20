// Вспомогательные функции для ежедневной очистки хранилища резюме.
// Модуль не зависит от Next.js и базы данных, поэтому тестируется отдельно.
import { timingSafeEqual } from "node:crypto";

// Vercel Cron передаёт заголовок «Authorization: Bearer <CRON_SECRET>».
// Если секрет не задан, доступ закрыт всегда.
export function isAuthorized(header: string | null, secret: string | undefined): boolean {
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const given = Buffer.from(header);
  if (given.length !== expected.length) return false;
  return timingSafeEqual(given, expected);
}

// Папки хранилища (имя = id кандидата), для которых нет действующего кандидата
export function orphanFolders(folders: string[], aliveIds: Iterable<string>): string[] {
  const alive = new Set(aliveIds);
  return folders.filter((name) => !alive.has(name));
}
