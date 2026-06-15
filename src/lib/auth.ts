export type AuthSession = {
  access_token: string;
  token_type: "bearer";
  user: { id: string; name: string; email: string; role: "farmer" | "admin" };
};

const key = "agrivision_session";

export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as AuthSession) : null;
}

export function setSession(session: AuthSession) {
  window.localStorage.setItem(key, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(key);
}
