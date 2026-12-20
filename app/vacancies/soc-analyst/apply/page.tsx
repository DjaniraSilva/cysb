import { Suspense } from "react";
import { submitApplication } from "./actions";
import { SubmitButton } from "./SubmitButton";

// Тексты сообщений об ошибках по коду из адреса страницы
const ERROR_TEXT: Record<string, string> = {
  "1": "Не удалось отправить заявку. Проверьте данные и согласие.",
  type: "Резюме должно быть в формате PDF или DOCX.",
  size: "Файл резюме слишком большой (максимум 4 МБ).",
  upload: "Не удалось загрузить резюме. Попробуйте ещё раз.",
  data: "Проверьте фамилию и имя, электронную почту и возраст (от 18 до 100 лет).",
  duplicate: "С этого адреса электронной почты уже получено максимальное число заявок (3).",
  busy: "Сейчас принимается слишком много заявок. Попробуйте позже.",
};

async function Notice({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const { sent, error } = await searchParams;
  return (
    <>
      {sent && <p className="mt-4 rounded-md bg-green-900 p-3">Заявка отправлена. Спасибо!</p>}
      {error && (
        <p className="mt-4 rounded-md bg-red-900 p-3">
          {ERROR_TEXT[error] ?? ERROR_TEXT["1"]}
        </p>
      )}
    </>
  );
}

export default function Page({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const input =
    "mt-1 w-full rounded-md border border-gray-700 bg-neutral-900 px-4 py-3";
  return (
    <main className="min-h-screen bg-black text-white p-10">
      <form action={submitApplication} className="mx-auto max-w-xl">
        <h1 className="text-3xl font-bold">Заявка на вакансию</h1>
        <p className="mt-1 text-gray-400">
          Аналитик SOC по кибербезопасности · банковский сектор
        </p>
        <Suspense fallback={null}>
          <Notice searchParams={searchParams} />
        </Suspense>
        <label className="mt-5 block">
          Фамилия и имя
          <input name="full_name" required minLength={2} maxLength={100} className={input} />
        </label>
        <div className="mt-4 flex gap-4">
          <label className="flex-1">
            Электронная почта
            <input name="email" type="email" required className={input} />
          </label>
          <label className="w-32">
            Возраст
            <input name="age" type="number" min={18} max={100} required className={input} />
          </label>
        </div>
        <label className="mt-4 block">
          Резюме (PDF, DOCX, до 4 МБ)
          <input name="cv" type="file" accept=".pdf,.docx" className={input} />
        </label>
        <label className="mt-5 flex items-start gap-3 text-sm">
          <input name="consent" type="checkbox" required className="mt-1 h-5 w-5" />
          Я согласен(на) на обработку моих персональных данных. Данные хранятся 30 дней, после чего удаляются автоматически.
        </label>
        {/* Скрытое поле-ловушка: люди его не видят, а роботы заполняют */}
        <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
          <label>
            Не заполняйте это поле
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <SubmitButton />
      </form>
    </main>
  );
}