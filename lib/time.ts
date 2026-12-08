const TZ = process.env.APP_TIMEZONE || "Africa/Casablanca";
const ymd = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ });
export const todayStr = () => ymd(new Date());
export const daysAgoStr = (n: number) => ymd(new Date(Date.now() - n * 86400000));
export const nowISO = () => new Date().toISOString();
export const nowLabel = () => new Date().toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
export const fmt = (d: string) =>
  !d ? "" : d.includes("T")
    ? new Date(d).toLocaleString("en-GB", { timeZone: TZ, day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
    : d;
