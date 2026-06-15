"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Camera, Mic, ShieldCheck, BarChart3, Leaf, Globe2 } from "lucide-react";

const features = [
  { icon: Camera, title: "Camera diagnosis", text: "Capture or upload leaves with preview before analysis." },
  { icon: Leaf, title: "Disease guidance", text: "Symptoms, causes, prevention, and treatment steps." },
  { icon: Mic, title: "Voice assistant", text: "Ask treatment questions and hear answers aloud." },
  { icon: BarChart3, title: "Farmer dashboard", text: "Track scan history, saved plants, and disease trends." },
  { icon: ShieldCheck, title: "Secure by design", text: "JWT auth, rate limits, validation, and upload checks." },
  { icon: Globe2, title: "Multi-language", text: "English, Hindi, and Spanish UI and voice-ready flows." }
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-[linear-gradient(110deg,#f7fee7_0%,#dcfce7_45%,#fff7ed_100%)] dark:bg-[linear-gradient(110deg,#052e1a_0%,#123524_55%,#1c1917_100%)]">
        <div className="mx-auto grid min-h-[calc(100vh-70px)] max-w-7xl items-center gap-10 px-4 py-12 md:grid-cols-[1.05fr_.95fr]">
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="mb-4 inline-flex rounded-full bg-white/70 px-4 py-2 text-sm font-semibold text-leaf dark:bg-zinc-900/70 dark:text-emerald-300">
              AI crop care for every field
            </p>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-ink dark:text-white sm:text-5xl lg:text-6xl">
              Detect plant disease from a photo
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-zinc-700 dark:text-zinc-200">
              Capture a plant image, get AI diagnosis, and follow clear treatment guidance designed for farmers and field teams.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/scan" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-leaf px-6 text-lg font-bold text-white shadow-soft hover:bg-emerald-700">
                <Camera size={22} /> Scan Plant
              </Link>
              <Link href="/dashboard" className="inline-flex min-h-14 items-center justify-center rounded-lg border border-emerald-900/20 bg-white px-6 text-lg font-bold hover:bg-mint dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800">
                Open Dashboard
              </Link>
            </div>
          </motion.div>
          <div className="relative min-h-[430px]">
            <div className="absolute inset-x-6 top-8 h-80 rounded-[2rem] bg-leaf/20 blur-3xl" />
            <div className="relative overflow-hidden rounded-2xl border border-white/60 bg-white shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
              <div className="h-72 bg-[url('https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1200&q=80')] bg-cover bg-center" />
              <div className="grid gap-4 p-5 sm:grid-cols-3">
                <Status label="Plant" value="Tomato" />
                <Status label="Status" value="Needs Care" />
                <Status label="Confidence" value="94%" />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-lg border border-emerald-900/10 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
              <feature.icon className="mb-4 text-leaf" size={28} />
              <h2 className="text-xl font-bold">{feature.title}</h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-300">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

function Status({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-mint p-4 dark:bg-zinc-800">
      <p className="text-sm text-zinc-600 dark:text-zinc-300">{label}</p>
      <p className="text-lg font-black">{value}</p>
    </div>
  );
}
