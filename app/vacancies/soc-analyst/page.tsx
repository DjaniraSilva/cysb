import Link from "next/link";

export default function Vacancy() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-3xl font-bold">
        Вакансия: аналитик SOC по кибербезопасности
      </h1>
      <p className="mt-4">
        Мы ищем специалиста по кибербезопасности для работы в банковском секторе.
      </p>
      <ul className="mt-6 list-disc pl-6 space-y-1">
        <li>Образование в области программирования или кибербезопасности</li>
        <li>Опыт работы в кибербезопасности, желательно в банках</li>
        <li>Сертификаты (например, Security+, CEH, CISSP) будут плюсом</li>
      </ul>
      <p className="mt-8 text-gray-400">
        (Форма заявки и согласие на обработку данных будут добавлены на третьем этапе.)
      </p>
      <Link href="/" className="mt-6 inline-block underline">
        На главную
      </Link>
    </main>
  );
}