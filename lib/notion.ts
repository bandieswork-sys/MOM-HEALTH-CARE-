/* Server-only Notion REST client. The token never reaches the browser. */
const env = (k: string): string => {
  const v = process.env[k];
  if (!v) throw new Error(`${k} is not set`);
  return v;
};
export const DB = {
  get days() { return env("NOTION_DB_DAYS"); },
  get tasks() { return env("NOTION_DB_TASKS"); },
  get meds() { return env("NOTION_DB_MEDS"); },
  get doses() { return env("NOTION_DB_DOSES"); },
  get health() { return env("NOTION_DB_HEALTH"); },
  get medical() { return env("NOTION_DB_MEDICAL"); },
};

async function call(path: string, method: string, body?: unknown): Promise<any> {
  const res = await fetch(`https://api.notion.com/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${env("NOTION_TOKEN")}`, "Notion-Version": "2022-06-28", "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Notion ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return res.json();
}

export async function query(db: string, filter?: any, sorts?: any[]): Promise<any[]> {
  const out: any[] = [];
  let cursor: string | undefined;
  do {
    const r = await call(`/databases/${db}/query`, "POST", { filter, sorts, start_cursor: cursor, page_size: 100 });
    out.push(...r.results);
    cursor = r.has_more ? r.next_cursor : undefined;
  } while (cursor);
  return out;
}
export const create = (db: string, properties: any) => call("/pages", "POST", { parent: { database_id: db }, properties });
export const update = (id: string, properties: any) => call(`/pages/${id}`, "PATCH", { properties });

const rt = (s: string) => (s ? [{ text: { content: s.slice(0, 2000) } }] : []);
export const P = {
  title: (s: string) => ({ title: rt(s) }),
  text: (s: string) => ({ rich_text: rt(s) }),
  sel: (s: string | null) => ({ select: s ? { name: s } : null }),
  status: (s: string) => ({ status: { name: s } }),
  num: (n: number | null) => ({ number: n }),
  chk: (b: boolean) => ({ checkbox: b }),
  date: (s: string | null) => ({ date: s ? { start: s } : null }),
  rel: (id: string) => ({ relation: [{ id }] }),
};
const arr = (p: any, k: string, f: string) => (p.properties[k]?.[f] ?? []).map((t: any) => t.plain_text).join("");
export const rd = {
  title: (p: any, k: string): string => arr(p, k, "title"),
  text: (p: any, k: string): string => arr(p, k, "rich_text"),
  sel: (p: any, k: string): string => p.properties[k]?.select?.name ?? "",
  status: (p: any, k: string): string => p.properties[k]?.status?.name ?? "",
  num: (p: any, k: string): number | null => p.properties[k]?.number ?? null,
  chk: (p: any, k: string): boolean => !!p.properties[k]?.checkbox,
  date: (p: any, k: string): string => p.properties[k]?.date?.start ?? "",
  files: (p: any, k: string): { name: string; url: string }[] =>
    (p.properties[k]?.files ?? []).map((f: any) => ({ name: f.name, url: f.file?.url ?? f.external?.url ?? "" })),
};
