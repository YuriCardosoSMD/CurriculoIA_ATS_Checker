const SAO_PAULO_TZ = "America/Sao_Paulo";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  timeZone: SAO_PAULO_TZ,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const ymdFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: SAO_PAULO_TZ,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function toSaoPauloDayMs(date: Date): number {
  const [y, m, d] = ymdFormatter.format(date).split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function formatDateBR(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return dateFormatter.format(date);
}

export function formatRelativeDateBR(input: Date | string, now: Date = new Date()): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const diffDays = Math.round((toSaoPauloDayMs(now) - toSaoPauloDayMs(date)) / 86_400_000);

  if (diffDays <= 0) return "hoje";
  if (diffDays === 1) return "ontem";
  if (diffDays < 30) return `há ${diffDays} dias`;

  const months = Math.floor(diffDays / 30);
  if (months === 1) return "há 1 mês";
  if (months < 12) return `há ${months} meses`;

  return formatDateBR(date);
}
