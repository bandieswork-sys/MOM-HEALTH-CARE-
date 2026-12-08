import { DB, query, rd } from "@/lib/notion";
import { daysAgoStr, fmt, todayStr } from "@/lib/time";
import { ASSIST, CATS, DOSE, LEVELS, MEALS, REASONS, REL, SEV, SLEEPQ, SRC, TOD } from "@/lib/options";
import { addFluids, addTask, logDose, logHealth, setDoseStatus, setAssistance, setField, setTaskStatus, startToday } from "./actions";
import { Badge, Choice, Select } from "./ui";

export const dynamic = "force-dynamic";

export default async function Home() {
  const today = todayStr();
  const day = (await query(DB.days, { property: "Date", date: { equals: today } }))[0];

  if (!day) {
    return (
      <div className="card text-center">
        <h1>{today}</h1>
        <p className="muted my-3">No record for today yet.</p>
        <form action={startToday}><button className="btn btn-primary w-full text-lg">Start today</button></form>
      </div>
    );
  }

  const rel = { property: "Day", relation: { contains: day.id } };
  const [meds, doses, tasks, health] = await Promise.all([
    query(DB.meds, { property: "Status", status: { does_not_equal: "Discontinued" } }),
    query(DB.doses, rel, [{ timestamp: "created_time", direction: "ascending" }]),
    query(DB.tasks, rel),
    query(DB.health, { or: [
      { property: "Follow-up Needed?", checkbox: { equals: true } },
      { property: "Date & Time", date: { on_or_after: daysAgoStr(7) } },
    ] }, [{ property: "Date & Time", direction: "descending" }]),
  ]);

  const hidden = <input type="hidden" name="dayId" value={day.id} />;
  const fluids = rd.num(day, "Fluids (ml)") ?? 0;
  const alertOn = rd.chk(day, "Safety Alert?");

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h1>{today}</h1>
        <span className="badge badge-ok">Day started</span>
      </div>

      <section className="card">
        <h2>Today</h2>
        <h3>Sleep quality</h3>
        <Choice id={day.id} field="Sleep Quality" options={SLEEPQ} current={rd.sel(day, "Sleep Quality")} />
        <h3>Sleep hours</h3>
        <form action={setField} className="flex gap-2">
          <input type="hidden" name="id" value={day.id} /><input type="hidden" name="field" value="Sleep Hours" /><input type="hidden" name="kind" value="num" />
          <input name="value" type="number" step="0.5" min="0" max="24" defaultValue={rd.num(day, "Sleep Hours") ?? ""} className="field w-28" aria-label="Sleep hours" />
          <button className="btn">Save</button>
        </form>
        {(["Mobility & Transfers", "Toileting", "Hygiene & Dressing", "Eating & Drinking"] as const).map((f) => (
          <div key={f}><h3>{f}</h3><Choice id={day.id} field={f} options={LEVELS} current={rd.sel(day, f)} /></div>
        ))}
        <h3>Meals</h3>
        <Choice id={day.id} field="Meals Summary" options={MEALS} current={rd.sel(day, "Meals Summary")} />
        <h3>Fluids: {fluids} ml</h3>
        <div className="flex flex-wrap gap-2">
          <form action={addFluids}>
            <input type="hidden" name="id" value={day.id} /><input type="hidden" name="current" value={fluids} />
            <button name="add" value="250" className="btn">+250 ml</button>
          </form>
          <form action={setField} className="flex gap-2">
            <input type="hidden" name="id" value={day.id} /><input type="hidden" name="field" value="Fluids (ml)" /><input type="hidden" name="kind" value="num" />
            <input name="value" type="number" min="0" step="50" placeholder="Set total" className="field w-32" aria-label="Fluids total in ml" />
            <button className="btn">Set</button>
          </form>
        </div>
        <h3>Safety alert</h3>
        <form action={setField}>
          <input type="hidden" name="id" value={day.id} /><input type="hidden" name="field" value="Safety Alert?" /><input type="hidden" name="kind" value="chk" />
          <button name="value" value={String(!alertOn)} className={`chip ${alertOn ? "!border-red-700 !bg-red-700 text-white" : ""}`}>{alertOn ? "Alert on (tap to clear)" : "Alert off (tap to raise)"}</button>
        </form>
        <h3>Daily notes</h3>
        <form action={setField} className="flex flex-col gap-2">
          <input type="hidden" name="id" value={day.id} /><input type="hidden" name="field" value="Daily Notes" /><input type="hidden" name="kind" value="text" />
          <textarea name="value" rows={3} defaultValue={rd.text(day, "Daily Notes")} className="field w-full py-2" aria-label="Daily notes" />
          <button className="btn self-start">Save notes</button>
        </form>
      </section>

      <section className="card">
        <h2>Medications today</h2>
        <p className="muted mb-2">Nothing is marked Given unless you tap it.</p>
        {doses.length === 0 && <p className="muted">No doses logged today.</p>}
        {doses.map((d: any) => (
          <form key={d.id} action={setDoseStatus} className="row">
            <input type="hidden" name="id" value={d.id} />
            <p className="font-medium">{rd.title(d, "Dose Entry")}</p>
            <p className="muted mb-2">
              {rd.status(d, "Dose Status")}{rd.date(d, "Actual Time Given") && ` · given ${fmt(rd.date(d, "Actual Time Given"))}`}
            </p>
            <Select name="reason" options={REASONS} />
            <div className="mt-2 flex flex-wrap gap-2">
              {DOSE.map((st) => <button key={st} name="status" value={st} className={`chip ${rd.status(d, "Dose Status") === st ? "chip-on" : ""}`}>{st === "Given" ? "Given (now)" : st}</button>)}
            </div>
          </form>
        ))}
        <form action={logDose} className="row">
          {hidden}
          <h3 className="!mt-0">Log a dose</h3>
          <select name="med" required defaultValue="" className="field mb-2 w-full">
            <option value="" disabled>Choose medication</option>
            {meds.map((m: any) => (
              <option key={m.id} value={`${m.id}::${rd.title(m, "Medication Name")}`}>
                {rd.title(m, "Medication Name")}{rd.chk(m, "Verified?") ? "" : " (unverified)"}
              </option>
            ))}
          </select>
          <Select name="reason" options={REASONS} />
          <div className="mt-2 flex flex-wrap gap-2">
            {DOSE.map((st) => <button key={st} name="status" value={st} className="chip">{st === "Given" ? "Given (now)" : st}</button>)}
          </div>
          {meds.length === 0 && <p className="muted mt-2">No medications entered yet. Add verified prescriptions in Notion.</p>}
        </form>
      </section>

      <section className="card">
        <h2>Care tasks</h2>
        {tasks.length === 0 && <p className="muted">No tasks for today.</p>}
        {TOD.map((slot) => {
          const list = tasks.filter((t: any) => rd.sel(t, "Time of Day") === slot);
          if (!list.length) return null;
          return (
            <div key={slot}>
              <h3>{slot}</h3>
              {list.map((t: any) => (
                <div key={t.id} className="row">
                  <p className="font-medium">{rd.title(t, "Task")} <span className="muted">· {rd.status(t, "Status")}</span></p>
                  <form action={setTaskStatus} className="my-2 flex gap-2">
                    <input type="hidden" name="id" value={t.id} />
                    <button name="status" value="Done" className={`chip ${rd.status(t, "Status") === "Done" ? "chip-on" : ""}`}>Done</button>
                    <button name="status" value="Skipped / Not Completed" className={`chip ${rd.status(t, "Status") === "Skipped / Not Completed" ? "chip-on" : ""}`}>Skipped</button>
                  </form>
                  <form action={setAssistance} className="flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={t.id} />
                    {ASSIST.map((a) => <button key={a} name="value" value={a} className={`chip ${rd.sel(t, "Assistance Used") === a ? "chip-on" : ""}`}>{a}</button>)}
                  </form>
                </div>
              ))}
            </div>
          );
        })}
        <form action={addTask} className="row flex flex-col gap-2">
          {hidden}
          <h3 className="!mt-0">Add task</h3>
          <input name="title" required placeholder="What needs doing?" className="field w-full" aria-label="Task" />
          <select name="tod" defaultValue="Flexible" className="field w-full">{TOD.map((o) => <option key={o}>{o}</option>)}</select>
          <button className="btn self-start">Add task</button>
        </form>
      </section>

      <section className="card">
        <h2>Health alerts (last 7 days and follow-ups)</h2>
        {health.length === 0 && <p className="muted">Nothing logged.</p>}
        {health.map((h: any) => (
          <div key={h.id} className="row">
            <p className="font-medium">{rd.title(h, "Observation")}</p>
            <p className="muted">{fmt(rd.date(h, "Date & Time"))} · {rd.sel(h, "Category")} · {rd.sel(h, "Severity")} · {rd.sel(h, "Source of Info")}</p>
            {rd.chk(h, "Follow-up Needed?") && <Badge ok={false} yes="" no="Follow-up needed" />}
            {rd.text(h, "Action Taken & Result") && <p className="mt-1">{rd.text(h, "Action Taken & Result")}</p>}
          </div>
        ))}
        <form action={logHealth} className="row flex flex-col gap-2">
          {hidden}
          <h3 className="!mt-0">Log health or safety event</h3>
          <input name="title" required placeholder="What happened?" className="field w-full" aria-label="Observation" />
          <Select name="category" options={CATS} required />
          <Select name="severity" options={SEV} required />
          <Select name="source" options={SRC} required />
          <Select name="rel" options={REL} />
          <textarea name="action" rows={2} placeholder="Action taken and result" className="field w-full py-2" aria-label="Action taken" />
          <label className="flex min-h-[44px] items-center gap-3"><input type="checkbox" name="follow" className="h-6 w-6" /> Follow-up needed</label>
          <button className="btn btn-primary self-start">Save event</button>
        </form>
      </section>
    </>
  );
}
