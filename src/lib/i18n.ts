export type Language = "en" | "hi" | "es";

export const labels = {
  en: {
    title: "AgriVision AI",
    hero: "Detect plant disease from a photo",
    sub: "Capture, analyze, and get farmer-friendly treatment guidance in seconds.",
    scan: "Scan Plant",
    dashboard: "Dashboard",
    admin: "Admin",
    login: "Login",
    healthy: "Healthy",
    unhealthy: "Needs Care"
  },
  hi: {
    title: "एग्रीविजन एआई",
    hero: "फोटो से पौधे की बीमारी पहचानें",
    sub: "तस्वीर लें, विश्लेषण करें और तुरंत उपचार सलाह पाएं।",
    scan: "पौधा स्कैन करें",
    dashboard: "डैशबोर्ड",
    admin: "एडमिन",
    login: "लॉगिन",
    healthy: "स्वस्थ",
    unhealthy: "देखभाल चाहिए"
  },
  es: {
    title: "AgriVision AI",
    hero: "Detecta enfermedades desde una foto",
    sub: "Captura, analiza y recibe tratamientos claros para agricultores.",
    scan: "Escanear",
    dashboard: "Panel",
    admin: "Admin",
    login: "Entrar",
    healthy: "Saludable",
    unhealthy: "Requiere cuidado"
  }
} satisfies Record<Language, Record<string, string>>;
