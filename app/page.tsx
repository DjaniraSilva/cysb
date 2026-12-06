import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <h1 className="text-5xl font-bold">Cysb</h1>
      <p className="mt-2 text-xl text-gray-400">
        Кибербезопасность в банковском секторе
      </p>
      <p className="mt-6 max-w-xl">
        Платформа для подбора специалистов по кибербезопасности
        для банковского сектора.
      </p>
      <Link
        href="/vacancies/soc-analyst"
        className="mt-8 rounded bg-white px-6 py-3 text-black font-medium"
      >
        Посмотреть открытую вакансию
      </Link>
    </main>
  );
}