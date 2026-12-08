"use server";
import { revalidatePath } from "next/cache";
import { DB, P, create, query, update } from "@/lib/notion";
import { nowISO, nowLabel, todayStr } from "@/lib/time";
import { DOSE } from "@/lib/options";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const refresh = () => revalidatePath("/");

const FIELDS = new Set([
  "Sleep Quality", "Sleep Hours", "Mobility & Transfers", "Toileting", "Hygiene & Dressing",
  "Eating & Drinking", "Meals Summary", "Fluids (ml)", "Safety Alert?", "Daily Notes",
]);

export async function startToday() {
  const t = todayStr();
  const existing = await query(DB.days, { property: "Date", date: { equals: t } });
  if (!existing.length) await create(DB.days, { Day: P.title(t), Date: P.date(t) });
  refresh();
}

export async function setField(fd: FormData) {
  const id = s(fd, "id"), field = s(fd, "field"), kind = s(fd, "kind"), v = s(fd, "value");
  if (!FIELDS.has(field)) throw new Error("Field not allowed");
  const prop =
    kind === "num" ? P.num(v === "" ? null : Number(v)) :
    kind === "chk" ? P.chk(v === "true") :
    kind === "text" ? P.text(v) : P.sel(v || null);
  await update(id, { [field]: prop });
  refresh();
}

export async function addFluids(fd: FormData) {
  const cur = Number(s(fd, "current")) || 0;
  await update(s(fd, "id"), { "Fluids (ml)": P.num(cur + (Number(s(fd, "add")) || 0)) });
  refresh();
}

function doseProps(status: string, reason: string) {
  if (!DOSE.includes(status)) throw new Error("Invalid dose status");
  return {
    "Dose Status": P.status(status),
    "Actual Time Given": P.date(status === "Given" ? nowISO() : null),
    "Reason (If Not Given)": P.sel(status === "Given" ? "N/A" : reason || "Unknown"),
  };
}

export async function logDose(fd: FormData) {
  const [medId, medName] = s(fd, "med").split("::");
  const status = s(fd, "status");
  await create(DB.doses, {
    "Dose Entry": P.title(`${medName} — ${todayStr()} ${nowLabel()}`),
    "Scheduled Time": P.date(todayStr()),
    ...doseProps(status, s(fd, "reason")),
    Day: P.rel(s(fd, "dayId")),
    Medication: P.rel(medId),
  });
  refresh();
}

export async function setDoseStatus(fd: FormData) {
  await update(s(fd, "id"), doseProps(s(fd, "status"), s(fd, "reason")));
  refresh();
}

export async function addTask(fd: FormData) {
  const title = s(fd, "title");
  if (!title) return;
  await create(DB.tasks, {
    Task: P.title(title), Status: P.status("To Do"), "Scheduled Date": P.date(todayStr()),
    "Time of Day": P.sel(s(fd, "tod") || "Flexible"), Day: P.rel(s(fd, "dayId")),
  });
  refresh();
}

export async function setTaskStatus(fd: FormData) {
  const status = s(fd, "status");
  if (!["Done", "Skipped / Not Completed", "To Do"].includes(status)) throw new Error("Invalid status");
  await update(s(fd, "id"), { Status: P.status(status) });
  refresh();
}

export async function setAssistance(fd: FormData) {
  await update(s(fd, "id"), { "Assistance Used": P.sel(s(fd, "value")) });
  refresh();
}

export async function logHealth(fd: FormData) {
  const title = s(fd, "title");
  if (!title) return;
  await create(DB.health, {
    Observation: P.title(title), "Date & Time": P.date(nowISO()),
    Category: P.sel(s(fd, "category")), Severity: P.sel(s(fd, "severity")),
    "Source of Info": P.sel(s(fd, "source")), "Relation to Meds": P.sel(s(fd, "rel") || "Unknown"),
    "Action Taken & Result": P.text(s(fd, "action")), "Follow-up Needed?": P.chk(fd.get("follow") === "on"),
    Day: P.rel(s(fd, "dayId")),
  });
  refresh();
}
