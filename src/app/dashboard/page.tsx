"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, Camera, Bookmark, Activity } from "lucide-react";
import { getHistory, type HistoryRow } from "@/lib/api";
import { getSession } from "@/lib/auth";

export default function DashboardPage() {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "signed-out" | "error">("loading");
  const rows = useMemo(
    () => history.filter((row) => `${row.plant_type} ${row.disease_name ?? "Healthy"}`.toLowerCase().includes(query.toLowerCase())),
    [history, query]
  );

  useEffect(() => {
    const session = getSession();
    if (!session) {
      setStatus("signed-out");
      return;
    }
    getHistory(session.access_token)
      .then((data) => {
        setHistory(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-black">Farmer Dashboard</h1>
          <p className="text-zinc-600 dark:text-zinc-300">Scan history, saved plants, and disease tracking.</p>
        </div>
        <Link href="/scan" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-leaf px-5 font-bold text-white"><Camera /> New scan</Link>
      </div>
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <Metric icon={Activity} label="Total scans" value={String(history.length)} />
        <Metric icon={Bookmark} label="Saved plants" value={String(new Set(history.map((row) => row.plant_type)).size)} />
        <Metric icon={Activity} label="Disease alerts" value={String(history.filter((row) => !row.healthy).length)} />
      </section>
      {status === "signed-out" && (
        <section className="mt-6 rounded-lg border border-amber-300 bg-amber-50 p-5 text-amber-950">
          <h2 className="text-xl font-bold">Login required</h2>
          <p className="mt-2">Create an account or login before scanning. Then your scan results will be saved to this dashboard.</p>
          <Link href="/auth" className="mt-4 inline-flex min-h-12 items-center rounded-lg bg-leaf px-5 font-bold text-white">Login or sign up</Link>
        </section>
      )}
      {status === "error" && (
        <section className="mt-6 rounded-lg border border-red-300 bg-red-50 p-5 text-red-950">
          Could not load scan history. Please login again.
        </section>
      )}
      <section className="mt-6 rounded-lg border border-emerald-900/10 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-3 border-b border-emerald-900/10 p-4 dark:border-zinc-800">
          <Search className="text-zinc-500" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search plants or diseases" className="min-h-12 flex-1 bg-transparent outline-none" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left">
            <thead className="bg-mint text-sm uppercase tracking-wide dark:bg-zinc-800">
              <tr><th className="p-4">Plant</th><th>Disease</th><th>Date</th><th>Confidence</th><th>Status</th></tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id} className="border-t border-emerald-900/10 dark:border-zinc-800">
                  <td className="p-4 font-bold">{row.plant_type}</td>
                  <td>{row.disease_name ?? "Healthy"}</td>
                  <td>{new Date(row.created_at).toLocaleString()}</td>
                  <td>{Math.round(row.confidence * 100)}%</td>
                  <td>{row.healthy ? "Healthy" : "Needs Care"}</td>
                </tr>
              ))}
              {status === "ready" && rows.length === 0 && (
                <tr className="border-t border-emerald-900/10 dark:border-zinc-800">
                  <td className="p-4 text-zinc-600 dark:text-zinc-300" colSpan={5}>No scans saved yet. Run a new scan while logged in.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

function Metric({ icon: Icon, label, value }: { icon: typeof Activity; label: string; value: string }) {
  return (
    <article className="rounded-lg border border-emerald-900/10 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <Icon className="text-leaf" />
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">{label}</p>
      <p className="text-3xl font-black">{value}</p>
    </article>
  );
}
