"use client";
import { useFormStatus } from "react-dom";

// Кнопка отправки: пока заявка отправляется, она отключена — повторные нажатия невозможны
export function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-6 rounded-md bg-white px-6 py-3 font-semibold text-black disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? "Отправка…" : "Отправить заявку"}
    </button>
  );
}
