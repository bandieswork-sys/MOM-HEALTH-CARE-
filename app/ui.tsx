import { setField } from "./actions";

export function Choice({ id, field, options, current, kind = "sel" }: {
  id: string; field: string; options: string[]; current: string; kind?: string;
}) {
  return (
    <form action={setField} className="flex flex-wrap gap-2">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="field" value={field} />
      <input type="hidden" name="kind" value={kind} />
      {options.map((o) => (
        <button key={o} name="value" value={o} className={`chip ${o === current ? "chip-on" : ""}`}>{o}</button>
      ))}
    </form>
  );
}

export function Select({ name, options, required }: { name: string; options: string[]; required?: boolean }) {
  return (
    <select name={name} required={required} defaultValue="" className="field w-full">
      <option value="" disabled={required}>{required ? "Choose" : "Not set"}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

export const Badge = ({ ok, yes, no }: { ok: boolean; yes: string; no: string }) => (
  <span className={`badge ${ok ? "badge-ok" : "badge-warn"}`}>{ok ? yes : no}</span>
);
