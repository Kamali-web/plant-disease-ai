"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Moon, Sun, Contrast, Sprout, LogIn } from "lucide-react";
import { labels, type Language } from "@/lib/i18n";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const t = labels[language];

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    document.documentElement.classList.toggle("high-contrast", contrast);
    document.documentElement.lang = language;
  }, [dark, contrast, language]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-emerald-900/10 bg-stone-50/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold" aria-label="AgriVision home">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-leaf text-white">
              <Sprout aria-hidden />
            </span>
            <span>{t.title}</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link className="hidden rounded-md px-3 py-2 font-medium hover:bg-mint dark:hover:bg-zinc-800 sm:inline-flex" href="/dashboard">
              {t.dashboard}
            </Link>
            <Link className="hidden rounded-md px-3 py-2 font-medium hover:bg-mint dark:hover:bg-zinc-800 sm:inline-flex" href="/admin">
              {t.admin}
            </Link>
            <Link className="inline-flex min-h-10 items-center justify-center gap-2 rounded-md bg-leaf px-3 font-bold text-white" href="/auth">
              <LogIn size={18} /> {t.login}
            </Link>
            <select
              aria-label="Language"
              className="h-10 rounded-md border border-zinc-300 bg-white px-2 dark:border-zinc-700 dark:bg-zinc-900"
              value={language}
              onChange={(event) => setLanguage(event.target.value as Language)}
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="es">ES</option>
            </select>
            <button className="grid h-10 w-10 place-items-center rounded-md hover:bg-mint dark:hover:bg-zinc-800" onClick={() => setContrast((value) => !value)} aria-label="Toggle high contrast">
              <Contrast size={20} />
            </button>
            <button className="grid h-10 w-10 place-items-center rounded-md hover:bg-mint dark:hover:bg-zinc-800" onClick={() => setDark((value) => !value)} aria-label="Toggle dark mode">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </nav>
      </header>
      {children}
    </div>
  );
}
