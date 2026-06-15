"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Mail, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { setSession } from "@/lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  async function submit() {
    if (mode === "forgot") return toast.success("Password reset instructions sent if the email exists.");
    const response = await fetch(`${API_URL}/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password })
    });
    if (!response.ok) {
      const errorText = await response.text();
      return toast.error(errorText || "Authentication failed.");
    }
    const session = await response.json();
    setSession(session);
    toast.success("Signed in successfully.");
    router.push("/dashboard");
  }

  return (
    <main className="mx-auto grid min-h-[calc(100vh-70px)] max-w-md place-items-center px-4 py-10">
      <section className="w-full rounded-lg border border-emerald-900/10 bg-white p-6 shadow-soft dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-2xl font-black">{mode === "login" ? "Login" : mode === "register" ? "Register" : "Forgot Password"}</h1>
        {mode === "register" && <Field icon={UserPlus} label="Name" value={name} onChange={setName} />}
        <Field icon={Mail} label="Email" value={email} onChange={setEmail} />
        {mode !== "forgot" && <Field icon={Lock} label="Password" type="password" value={password} onChange={setPassword} maxLength={128} />}
        {mode === "register" && <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">Password must be 8 to 128 characters.</p>}
        <button onClick={submit} className="mt-5 min-h-14 w-full rounded-lg bg-leaf px-4 font-bold text-white">
          Continue
        </button>
        <div className="mt-4 flex flex-wrap gap-3 text-sm font-semibold">
          <button onClick={() => setMode("login")}>Login</button>
          <button onClick={() => setMode("register")}>Register</button>
          <button onClick={() => setMode("forgot")}>Forgot Password</button>
        </div>
      </section>
    </main>
  );
}

function Field({ icon: Icon, label, value, onChange, type = "text", maxLength }: { icon: typeof Mail; label: string; value: string; onChange: (value: string) => void; type?: string; maxLength?: number }) {
  return (
    <label className="mt-4 block">
      <span className="text-sm font-bold">{label}</span>
      <span className="mt-2 flex min-h-12 items-center gap-2 rounded-lg border border-zinc-300 px-3 dark:border-zinc-700">
        <Icon size={18} />
        <input type={type} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} className="flex-1 bg-transparent outline-none" />
      </span>
    </label>
  );
}
