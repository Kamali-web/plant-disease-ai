"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { voiceQuery } from "@/lib/api";

type SpeechRecognitionCtor = new () => SpeechRecognition;

type Props = {
  scanId?: string;
  language?: string;
};

export function VoiceAssistant({ scanId, language = "en-US" }: Props) {
  const [listening, setListening] = useState(false);
  const [continuous, setContinuous] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [typedQuestion, setTypedQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  async function askAssistant(question: string) {
    const cleanQuestion = question.trim();
    if (!cleanQuestion) return;
    setTranscript(cleanQuestion);
    try {
      const response = await voiceQuery(cleanQuestion, scanId, language);
      setAnswer(response.answer);
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(response.answer));
    } catch {
      toast.error("Assistant request failed. Please check the backend server.");
    }
  }

  useEffect(() => {
    const SpeechRecognitionImpl = (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ??
      (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor; webkitSpeechRecognition?: SpeechRecognitionCtor }).webkitSpeechRecognition;
    if (!SpeechRecognitionImpl) return;
    const recognition = new SpeechRecognitionImpl();
    recognition.lang = language;
    recognition.interimResults = false;
    recognition.onresult = async (event) => {
      const text = event.results[0]?.[0]?.transcript ?? "";
      await askAssistant(text);
    };
    recognition.onerror = () => toast.error("Voice recognition failed. You can type your question below.");
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
  }, [language, scanId]);

  function toggleListening() {
    const recognition = recognitionRef.current;
    if (!recognition) {
      toast.error("Speech recognition is not supported in this browser.");
      return;
    }
    recognition.continuous = continuous;
    if (listening) {
      recognition.stop();
      setListening(false);
    } else {
      recognition.start();
      setListening(true);
    }
  }

  return (
    <section className="rounded-lg border border-emerald-900/10 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900" aria-labelledby="voice-title">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 id="voice-title" className="text-xl font-bold">Voice Assistant</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">Ask about disease, treatment, or watering.</p>
        </div>
        <button onClick={toggleListening} className="grid h-14 w-14 place-items-center rounded-lg bg-leaf text-white" aria-label={listening ? "Stop listening" : "Start listening"}>
          {listening ? <MicOff /> : <Mic />}
        </button>
      </div>
      <label className="mt-4 flex items-center gap-3 text-sm font-medium">
        <input type="checkbox" checked={continuous} onChange={(event) => setContinuous(event.target.checked)} className="h-5 w-5" />
        Continuous listening
      </label>
      <form
        className="mt-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          askAssistant(typedQuestion);
          setTypedQuestion("");
        }}
      >
        <input
          value={typedQuestion}
          onChange={(event) => setTypedQuestion(event.target.value)}
          placeholder="Type a question about this plant"
          className="min-h-12 flex-1 rounded-lg border border-zinc-300 bg-transparent px-3 outline-none dark:border-zinc-700"
        />
        <button type="submit" className="grid h-12 w-12 place-items-center rounded-lg bg-ink text-white dark:bg-white dark:text-ink" aria-label="Ask assistant">
          <Send size={20} />
        </button>
      </form>
      {transcript && <p className="mt-4 rounded-md bg-mint p-3 dark:bg-zinc-800">You said: {transcript}</p>}
      {answer && (
        <div className="mt-3 rounded-md border border-emerald-900/10 p-3 dark:border-zinc-700">
          <div className="mb-2 flex items-center gap-2 font-bold"><Volume2 size={18} /> Answer</div>
          <p>{answer}</p>
        </div>
      )}
    </section>
  );
}
