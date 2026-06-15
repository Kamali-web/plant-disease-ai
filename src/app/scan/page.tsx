"use client";

import { useRef, useState } from "react";
import { Camera, ImageUp, Send, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { scanPlant, type ScanResult } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { VoiceAssistant } from "@/components/voice-assistant";

export default function ScanPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [loading, setLoading] = useState(false);

  async function startCamera() {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false });
    if (videoRef.current) videoRef.current.srcObject = stream;
  }

  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const capturedFile = new File([blob], "plant-capture.jpg", { type: "image/jpeg" });
      setFile(capturedFile);
      setPreview(URL.createObjectURL(blob));
    }, "image/jpeg", 0.92);
  }

  async function submit() {
    if (!file) return toast.error("Please capture or upload a plant image first.");
    setLoading(true);
    try {
      const session = getSession();
      setResult(await scanPlant(file, session?.access_token));
    } catch {
      toast.error("Analysis failed. Check the API server and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[1.1fr_.9fr]">
      <section className="rounded-lg border border-emerald-900/10 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h1 className="text-2xl font-black">Plant Image Capture</h1>
        <video ref={videoRef} autoPlay playsInline muted className="mt-4 aspect-video w-full rounded-lg bg-zinc-950 object-cover" aria-label="Camera preview" />
        <canvas ref={canvasRef} className="hidden" />
        <div className="mt-4 grid gap-3 sm:grid-cols-4">
          <button onClick={startCamera} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-leaf px-4 font-bold text-white"><Camera /> Camera</button>
          <button onClick={capture} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg border px-4 font-bold dark:border-zinc-700"><RefreshCw /> Capture</button>
          <label className="inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 font-bold dark:border-zinc-700">
            <ImageUp /> Upload
            <input
              className="sr-only"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => {
                const selected = event.target.files?.[0] ?? null;
                setFile(selected);
                setPreview(selected ? URL.createObjectURL(selected) : null);
              }}
            />
          </label>
          <button onClick={submit} disabled={loading} className="inline-flex min-h-14 items-center justify-center gap-2 rounded-lg bg-ink px-4 font-bold text-white disabled:opacity-60 dark:bg-white dark:text-ink">
            <Send /> {loading ? "Analyzing" : "Analyze"}
          </button>
        </div>
        {preview && <img src={preview} alt="Selected plant preview" className="mt-5 max-h-[440px] w-full rounded-lg object-contain" />}
      </section>
      <aside className="space-y-6">
        <AnalysisResult result={result} />
        <VoiceAssistant scanId={result?.id} />
      </aside>
    </main>
  );
}

function AnalysisResult({ result }: { result: ScanResult | null }) {
  if (!result) {
    return <section className="rounded-lg border border-dashed border-emerald-900/20 p-5 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">Your AI analysis will appear here.</section>;
  }
  return (
    <section className="rounded-lg border border-emerald-900/10 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Detected plant</p>
          <h2 className="text-2xl font-black">{result.plant_type}</h2>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-bold ${result.healthy ? "bg-mint text-leaf" : "bg-amber-100 text-amber-900"}`}>
          {result.healthy ? "Healthy" : "Needs Care"}
        </span>
      </div>
      <p className="mt-4 text-lg font-bold">Confidence: {Math.round(result.confidence * 100)}%</p>
      <h3 className="mt-5 text-xl font-bold">{result.disease_name ?? "No disease detected"}</h3>
      <InfoList title="Symptoms" items={result.symptoms} />
      <InfoList title="Causes" items={result.causes} />
      <InfoList title="Prevention" items={result.prevention} />
      <InfoList title="Recommended treatments" items={result.treatments} />
    </section>
  );
}

function InfoList({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mt-4">
      <h4 className="font-bold">{title}</h4>
      <ul className="mt-2 list-inside list-disc space-y-1 text-zinc-700 dark:text-zinc-300">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}
