import { Database, Users, Activity, Shield } from "lucide-react";

const diseases = ["Early Blight", "Late Blight", "Powdery Mildew", "Leaf Spot"];

export default function AdminPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-black">Admin Panel</h1>
      <p className="text-zinc-600 dark:text-zinc-300">Manage users, scan statistics, and the disease knowledge base.</p>
      <section className="mt-6 grid gap-4 sm:grid-cols-4">
        <Card icon={Users} label="Users" value="1,284" />
        <Card icon={Activity} label="Scans" value="8,920" />
        <Card icon={Database} label="Diseases" value="42" />
        <Card icon={Shield} label="Flagged uploads" value="3" />
      </section>
      <section className="mt-6 rounded-lg border border-emerald-900/10 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-xl font-bold">Disease Database</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {diseases.map((disease) => (
            <button key={disease} className="min-h-14 rounded-lg border border-emerald-900/10 px-4 text-left font-bold hover:bg-mint dark:border-zinc-700 dark:hover:bg-zinc-800">
              {disease}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function Card({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: string }) {
  return (
    <article className="rounded-lg border border-emerald-900/10 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <Icon className="text-leaf" />
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">{label}</p>
      <p className="text-3xl font-black">{value}</p>
    </article>
  );
}
