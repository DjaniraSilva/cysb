import Link from "next/link";

export default function VacancyPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold">Вакансия: аналитик SOC по кибербезопасности</h1>
      <p className="mt-6">
        Мы ищем специалиста по кибербезопасности для работы в банковском секторе.
      </p>
      <ul className="mt-6 list-disc space-y-2 pl-6">
        <li>Образование в области программирования или кибербезопасности</li>
        <li>Опыт работы в кибербезопасности, желательно в банках</li>
        <li>Сертификаты (например, Security+, CEH, CISSP) будут плюсом</li>
      </ul>

      <Link
        href="/vacancies/soc-analyst/apply"
        className="mt-10 inline-block rounded-md bg-white px-6 py-3 font-semibold text-black"
      >
        Подать заявку
      </Link>

      <p className="mt-10">
        <Link href="/" className="underline">
          На главную
        </Link>
      </p>
    </main>
  );
}
