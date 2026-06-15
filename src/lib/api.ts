const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export type ScanResult = {
  id: string;
  plant_type: string;
  disease_name: string | null;
  confidence: number;
  healthy: boolean;
  symptoms: string[];
  causes: string[];
  prevention: string[];
  treatments: string[];
  created_at: string;
};

export async function scanPlant(file: File, token?: string): Promise<ScanResult> {
  const form = new FormData();
  form.append("image", file);
  const response = await fetch(`${API_URL}/scan`, {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}

export async function voiceQuery(question: string, scanId?: string, language = "en") {
  const response = await fetch(`${API_URL}/voice-query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, scan_id: scanId, language })
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json() as Promise<{ answer: string }>;
}

export type HistoryRow = {
  id: string;
  plant_type: string;
  disease_name: string | null;
  confidence: number;
  healthy: boolean;
  image_url: string | null;
  created_at: string;
};

export async function getHistory(token: string): Promise<HistoryRow[]> {
  const response = await fetch(`${API_URL}/history`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  if (!response.ok) throw new Error(await response.text());
  return response.json();
}
