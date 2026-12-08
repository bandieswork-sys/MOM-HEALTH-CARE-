import Link from "next/link";
import { DB, query, rd } from "@/lib/notion";
import { fmt } from "@/lib/time";
import { Badge } from "../ui";

export const dynamic = "force-dynamic";
const NP = "Not Provided";

export default async function Meds({ searchParams }: { searchParams: { tab?: string } }) {
  const tab = searchParams.tab === "discontinued" ? "discontinued" : "active";
  const [meds, skipped, medical] = await Promise.all([
    query(DB.meds, { property: "Status", status: tab === "active" ? { does_not_equal: "Discontinued" } : { equals: "Discontinued" } }),
    query(DB.doses, { or: ["Refused", "Missed", "Uncertain", "Held by Clinician"].map((s) => ({ property: "Dose Status", status: { equals: s } })) }, [{ timestamp: "created_time", direction: "descending" }]),
    query(DB.medical, undefined, [{ property: "Date", direction: "descending" }]),
  ]);
  const appts = medical.filter((m: any) => rd.sel(m, "Record Type") === "Appointment" && rd.status(m, "Status") === "Planned");
  const refs = medical.filter((m: any) => rd.sel(m, "Record Type") !== "Appointment");

  return (
    <>
      <section className="card">
        <h2>Prescriptions</h2>
        <div className="mb-3 flex gap-2">
          <Link href="/meds?tab=active" className={`chip flex items-center ${tab === "active" ? "chip-on" : ""}`}>Active</Link>
          <Link href="/meds?tab=discontinued" className={`chip flex items-center ${tab === "discontinued" ? "chip-on" : ""}`}>Discontinued</Link>
        </div>
        {meds.length === 0 && <p className="muted">None listed.</p>}
        {meds.map((m: any) => (
          <div key={m.id} className="row">
            <p className="font-medium">{rd.title(m, "Medication Name")} <Badge ok={rd.chk(m, "Verified?")} yes="Verified" no="Unverified" /></p>
            <p className="muted">Dose: {rd.text(m, "Prescribed Dose") || NP} · Times: {rd.text(m, "Frequency & Times") || NP}</p>
            <p className="muted">Food: {rd.sel(m, "Food Rule") || "Unknown"} · Doctor: {rd.text(m, "Prescribing Doctor") || NP}</p>
            {rd.files(m, "Prescription File").map((f) => <a key={f.url} href={f.url} className="block text-teal-800 underline">{f.name}</a>)}
          </div>
        ))}
        <p className="muted mt-3">Edit prescriptions in Notion so every change is checked against the official prescription.</p>
      </section>

      <section className="card">
        <h2>Refused, missed, uncertain or held doses</h2>
        {skipped.length === 0 && <p className="muted">None logged.</p>}
        {skipped.map((d: any) => (
          <div key={d.id} className="row">
            <p className="font-medium">{rd.title(d, "Dose Entry")}</p>
            <p className="muted">{rd.status(d, "Dose Status")} · Reason: {rd.sel(d, "Reason (If Not Given)") || "Unknown"}</p>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Upcoming appointments</h2>
        {appts.length === 0 && <p className="muted">None planned.</p>}
        {appts.map((a: any) => (
          <div key={a.id} className="row">
            <p className="font-medium">{rd.title(a, "Title")} <span className="muted">· {fmt(rd.date(a, "Date")) || "No date"}</span></p>
            <p className="muted">With: {rd.text(a, "Clinician / Source") || NP}</p>
            {rd.text(a, "Questions / Prep") && <p>Questions: {rd.text(a, "Questions / Prep")}</p>}
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Instructions and reports</h2>
        {refs.length === 0 && <p className="muted">None recorded.</p>}
        {refs.map((r: any) => (
          <div key={r.id} className="row">
            <p className="font-medium">{rd.title(r, "Title")} <Badge ok={rd.chk(r, "Verified by Clinician?")} yes="Clinician verified" no="Unverified" /></p>
            <p className="muted">{rd.sel(r, "Record Type")} · {rd.status(r, "Status")} · {rd.text(r, "Clinician / Source") || NP}</p>
            {rd.text(r, "Verified Instructions") && <p>{rd.text(r, "Verified Instructions")}</p>}
            {rd.files(r, "Files").map((f) => <a key={f.url} href={f.url} className="block text-teal-800 underline">{f.name}</a>)}
          </div>
        ))}
      </section>
    </>
  );
}
