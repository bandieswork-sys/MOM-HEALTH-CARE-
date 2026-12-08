import Link from "next/link";
import { DB, query, rd } from "@/lib/notion";
import { daysAgoStr, fmt } from "@/lib/time";
import { CATS, DOSE } from "@/lib/options";

export const dynamic = "force-dynamic";

export default async function Trends({ searchParams }: { searchParams: { d?: string; cat?: string } }) {
  const range = searchParams.d === "30" ? 30 : 7;
  const cat = CATS.includes(searchParams.cat ?? "") ? (searchParams.cat as string) : "";
  const since = daysAgoStr(range);
  const [days, health, doses] = await Promise.all([
    query(DB.days, { property: "Date", date: { on_or_after: since } }, [{ property: "Date", direction: "descending" }]),
    query(DB.health, cat
      ? { and: [{ property: "Date & Time", date: { on_or_after: since } }, { property: "Category", select: { equals: cat } }] }
      : { property: "Date & Time", date: { on_or_after: since } }, [{ property: "Date & Time", direction: "descending" }]),
    query(DB.doses, { property: "Scheduled Time", date: { on_or_after: since } }),
  ]);
  const counts = DOSE.map((s) => [s, doses.filter((d: any) => rd.status(d, "Dose Status") === s).length] as const);
  const scheduled = doses.filter((d: any) => rd.status(d, "Dose Status") === "Scheduled").length;
  const q = (d: number, c: string) => `/trends?d=${d}${c ? `&cat=${encodeURIComponent(c)}` : ""}`;

  return (
    <>
      <div className="mb-4 flex gap-2">
        {[7, 30].map((n) => <Link key={n} href={q(n, cat)} className={`chip flex items-center ${range === n ? "chip-on" : ""}`}>Last {n} days</Link>)}
      </div>

      <section className="card">
        <h2>Days</h2>
        {days.length === 0 ? <p className="muted">No day records in this range.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead><tr className="border-b border-line">{["Date", "Sleep", "Mobility", "Toileting", "Hygiene", "Eating", "Meals", "Fluids", "Alert"].map((h) => <th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead>
              <tbody>
                {days.map((d: any) => (
                  <tr key={d.id} className="border-b border-line align-top">
                    <td className="py-2 pr-3">{rd.title(d, "Day")}</td>
                    <td className="pr-3">{rd.num(d, "Sleep Hours") ?? "—"} h {rd.sel(d, "Sleep Quality")}</td>
                    <td className="pr-3">{rd.sel(d, "Mobility & Transfers") || "—"}</td>
                    <td className="pr-3">{rd.sel(d, "Toileting") || "—"}</td>
                    <td className="pr-3">{rd.sel(d, "Hygiene & Dressing") || "—"}</td>
                    <td className="pr-3">{rd.sel(d, "Eating & Drinking") || "—"}</td>
                    <td className="pr-3">{rd.sel(d, "Meals Summary") || "—"}</td>
                    <td className="pr-3">{rd.num(d, "Fluids (ml)") ?? "—"}</td>
                    <td>{rd.chk(d, "Safety Alert?") ? "Yes" : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Symptoms and medication timing</h2>
        <div className="mb-3 flex flex-wrap gap-2">
          <Link href={q(range, "")} className={`chip flex items-center ${!cat ? "chip-on" : ""}`}>All</Link>
          {CATS.map((c) => <Link key={c} href={q(range, c)} className={`chip flex items-center ${cat === c ? "chip-on" : ""}`}>{c.split(" (")[0]}</Link>)}
        </div>
        {health.length === 0 && <p className="muted">Nothing logged.</p>}
        {health.map((h: any) => (
          <div key={h.id} className="row">
            <p className="font-medium">{rd.title(h, "Observation")}</p>
            <p className="muted">{fmt(rd.date(h, "Date & Time"))} · {rd.sel(h, "Category")} · {rd.sel(h, "Severity")} · {rd.sel(h, "Source of Info")}</p>
            <p>Related to medication: {rd.sel(h, "Relation to Meds") || "Unknown"}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Dose log counts</h2>
        <p className="muted mb-2">Counts of what was logged, not a score. Entries still marked Scheduled: {scheduled}.</p>
        <dl className="grid grid-cols-2 gap-2">
          {counts.map(([s, n]) => <div key={s} className="rounded-lg border border-line p-3"><dt className="muted">{s}</dt><dd className="text-2xl font-semibold">{n}</dd></div>)}
        </dl>
      </section>
    </>
  );
}
