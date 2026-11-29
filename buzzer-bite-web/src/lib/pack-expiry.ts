// The API never moves packs to EXPIRED on its own, so the web decides from the pickup day and closing time.
// A pack is expired once its pickup_end has passed on its pickup_date, in Bogotá time.

type PackTiming = {
  status?: unknown;
  pickup_date?: unknown;
  pickup_end?: unknown;
};

function bogotaNow(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return {
    date: `${part("year")}-${part("month")}-${part("day")}`,
    time: `${part("hour")}:${part("minute")}`,
  };
}

export function isPackExpired(pack: PackTiming, now = new Date()) {
  if (pack.status === "EXPIRED") return true;

  const date = typeof pack.pickup_date === "string" ? pack.pickup_date.slice(0, 10) : "";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;

  const today = bogotaNow(now);
  if (date < today.date) return true;
  if (date > today.date) return false;

  const end = typeof pack.pickup_end === "string" ? pack.pickup_end.slice(0, 5) : "";
  return /^\d{2}:\d{2}$/.test(end) && end <= today.time;
}

// A pack the customer can reserve right now.
export function isPackOnSale(pack: PackTiming & { stock?: unknown }, now = new Date()) {
  return pack.status === "AVAILABLE" && Number(pack.stock) > 0 && !isPackExpired(pack, now);
}
