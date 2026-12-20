// Разбор кода квалификации кандидата (F — образование, E — стаж в кибербезопасности,
// B — опыт работы в банке, C — сертификаты). Пример кода: F2+E3+B1.
// Модуль не зависит от Next.js и базы данных, поэтому его можно тестировать отдельно.

// Допустимые границы значений (раньше были «магическими числами» внутри страницы)
export const MAX_EDUCATION_LEVEL = 3; // F1 — программирование, F2 — кибербезопасность, F3 — магистратура
export const MAX_EXPERIENCE_YEARS = 50; // E1..E50
export const MAX_CERT_LEVEL = 3; // C1..C3
export const BANK_EXPERIENCE_CODE = 1; // B1 — есть опыт работы в банке

export type Column = "f1" | "f2" | "f3" | "b1" | "e_years" | "c_level";

export type Filter = {
  column: Column;
  op: "eq" | "gte"; // eq — признак равен значению, gte — не меньше значения
  value: boolean | number;
};

export type ParseResult = {
  filters: Filter[]; // условия отбора, готовые для запроса к представлению candidate_codes
  invalid: string[]; // части кода, которые не удалось распознать
};

const TOKEN = /^([FEBC])(\d+)$/;

// Преобразует одну часть кода (например, «E3») в условие отбора.
// Возвращает null, если часть кода некорректна.
function tokenToFilter(letter: string, n: number): Filter | null {
  if (letter === "F") {
    if (n < 1 || n > MAX_EDUCATION_LEVEL) return null;
    return { column: `f${n}` as Column, op: "eq", value: true };
  }
  if (letter === "E") {
    if (n < 1 || n > MAX_EXPERIENCE_YEARS) return null;
    return { column: "e_years", op: "gte", value: n };
  }
  if (letter === "B") {
    if (n !== BANK_EXPERIENCE_CODE) return null;
    return { column: "b1", op: "eq", value: true };
  }
  // letter === "C"
  if (n < 1 || n > MAX_CERT_LEVEL) return null;
  return { column: "c_level", op: "gte", value: n };
}

export function parseQualificationCode(code: string): ParseResult {
  const filters: Filter[] = [];
  const invalid: string[] = [];

  const tokens = code
    .toUpperCase()
    .split(/[+\s]+/)
    .filter((t) => t.length > 0);

  for (const token of tokens) {
    const m = TOKEN.exec(token);
    const filter = m ? tokenToFilter(m[1], Number(m[2])) : null;
    if (filter) filters.push(filter);
    else invalid.push(token);
  }
  return { filters, invalid };
}
