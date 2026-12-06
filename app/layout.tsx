import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cysb — Кибербезопасность в банковском секторе",
  description:
    "Платформа для подбора специалистов по кибербезопасности для банковского сектора",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}