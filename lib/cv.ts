// Проверка файла резюме перед загрузкой в хранилище Supabase Storage.
// Модуль не зависит от Next.js и базы данных, поэтому тестируется отдельно.

export const CV_BUCKET = "cvs"; // закрытое хранилище резюме
export const MAX_CV_BYTES = 4 * 1024 * 1024; // 4 МБ (лимит запроса на Vercel — 4,5 МБ)
export const CV_LINK_SECONDS = 300; // срок действия ссылки на резюме для рекрутера

// Допустимые расширения и соответствующие MIME-типы
export const CV_MIME: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export type CvCheck =
  | { ok: true; ext: string; contentType: string }
  | { ok: false; reason: "type" | "size" };

// Расширение файла в нижнем регистре («Resume.PDF» -> «pdf»); пустая строка, если его нет
export function fileExtension(name: string): string {
  const i = name.lastIndexOf(".");
  return i < 0 ? "" : name.slice(i + 1).toLowerCase();
}

export function validateCv(name: string, size: number): CvCheck {
  const ext = fileExtension(name);
  const contentType = CV_MIME[ext];
  if (!contentType) return { ok: false, reason: "type" };
  if (size > MAX_CV_BYTES) return { ok: false, reason: "size" };
  return { ok: true, ext, contentType };
}

// Путь файла в хранилище: «<id кандидата>/resume.<расширение>».
// Имя файла от пользователя в путь не попадает — это исключает подмену пути.
export function cvStoragePath(candidateId: string, ext: string): string {
  return `${candidateId}/resume.${ext}`;
}
