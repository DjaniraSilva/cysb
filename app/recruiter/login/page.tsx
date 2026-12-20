import { Suspense } from "react";
import { login } from "./actions";

// Сообщение об ошибке читает searchParams, поэтому вынесено в Suspense
async function ErrorNotice({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  if (!error) return null;
  return (
    <p className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
      Неверный пароль. Попробуйте ещё раз.
    </p>
  );
}

export default function LoginPage(props: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="mb-2 text-2xl font-bold">Вход для рекрутера</h1>
      <p className="mb-6 text-sm text-gray-600">
        Cysb — подбор специалистов по кибербезопасности для банков
      </p>
      <Suspense fallback={null}>
        <ErrorNotice searchParams={props.searchParams} />
      </Suspense>
      <form action={login} className="space-y-4">
        <label className="block text-sm font-medium">
          Пароль
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            className="mt-1 w-full rounded border p-2"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded bg-blue-700 p-2 font-medium text-white hover:bg-blue-800"
        >
          Войти
        </button>
      </form>
    </main>
  );
}
