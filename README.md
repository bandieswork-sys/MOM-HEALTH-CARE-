# Mother Care app

A password-protected Next.js app (App Router, TypeScript, Tailwind) that reads and writes your Notion "MOTHER CARE SYSTEM" databases. The Notion token stays on the server.

## 1. Notion setup
1. Create an integration at notion.so/my-integrations and copy its secret.
2. Open **99 — DATABASES (DO NOT DELETE)** in Notion, click ••• then Connections, and connect the integration. The six databases inside inherit access.
3. The database IDs in `.env.example` are the ones created for you. Check them against each database URL.

## 2. Run locally
```bash
cp .env.example .env.local   # then fill NOTION_TOKEN, APP_PASSWORD, AUTH_SECRET
npm install && npm run dev
```
Generate `AUTH_SECRET` with `openssl rand -hex 32`.

## 3. Deploy to Vercel
1. Push this folder to a private GitHub repo.
2. In Vercel choose Add New, Project, import the repo.
3. Add these Environment Variables, then Deploy:
   `NOTION_TOKEN`, `APP_PASSWORD`, `AUTH_SECRET`, `APP_TIMEZONE` (optional), `NOTION_DB_DAYS`, `NOTION_DB_TASKS`, `NOTION_DB_MEDS`, `NOTION_DB_DOSES`, `NOTION_DB_HEALTH`, `NOTION_DB_MEDICAL`.

## 4. Home screen
- iPhone: open the site in Safari, Share, Add to Home Screen.
- Android: Chrome menu, Add to Home screen.

## Safety behaviour
- Doses are never marked Given automatically; each status is tapped. Actual Time Given is stored only for Given.
- Today's doses, tasks and health events link to today's Day record.
- Unverified medications show an Unverified badge; empty fields show Not Provided.
- Medications are read-only here by design; edit them in Notion.
