# IndoFriendly Deployment Guide (Vercel + Supabase & VPS + Tailscale)

This guide covers both deployment targets for **PWS Final Project (Slide 16)** and **UCP 2 OBE Rubric (CPMK 5)**.

---

## Option 1 (Primary): Vercel + Supabase PostgreSQL

### 1. Provision Supabase PostgreSQL & Storage
1. Create a new project at [supabase.com](https://supabase.com).
2. Copy the **Transaction/Session Pooler connection string** from **Project Settings → Database → Connection string (`URI`)**.
3. Create a public storage bucket named `indofriendly-media` (**Storage → New bucket**).
4. Copy `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from **Project Settings → API** (used by `src/services/storage.service.js` for persistent Multer uploads on Vercel).

### 2. Run Migrations & Seeders Against Supabase
From your local machine (with `.env` configured with Supabase `DATABASE_URL` and `DB_SSL=true`):

```bash
npm run db:migrate
npm run db:seed
```

### 3. Deploy to Vercel
1. Push your repository to GitHub (recommended name: `Last4StudentID_IndoFriendly_PWS`).
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Set the following **Environment Variables** in Vercel Project Settings (never commit them!):
   - `NODE_ENV=production`
   - `DATABASE_URL=<supabase-uri>`
   - `DB_SSL=true`
   - `DB_SSL_REJECT_UNAUTHORIZED=false`
   - `JWT_SECRET=<random-64-char-secret>`
   - `JWT_ACCESS_TTL=15m`
   - `JWT_REFRESH_TTL_SECONDS=604800`
   - `AI_PROVIDER=openrouter` *(or `gemini`)*
   - `OPENROUTER_API_KEY=<key>` / `GEMINI_API_KEY=<key>`
   - `SUPABASE_URL=<url>`
   - `SUPABASE_SERVICE_ROLE_KEY=<service-role-key>`
   - `SUPABASE_STORAGE_BUCKET=indofriendly-media`
   - `PUBLIC_API_BASE_URL=https://<your-project>.vercel.app`
4. Deploy! Vercel automatically builds:
   - `api/index.js` as the serverless Express API (`vercel.json`)
   - `middleware.js` as the Edge Gateway (`X-Request-Id`, security headers, CORS preflight, Authorization pre-check)
5. Verify online:
   - `GET https://<your-project>.vercel.app/api/v1/health` → `200` with `database: "connected"`
   - Open `https://<your-project>.vercel.app/api-docs` → Swagger UI renders interactively

---

## Option 2 (Bonus / UCP 2 CPMK 5): VPS + Tailscale + PM2 + Nginx

1. **Install Tailscale** on VPS and dev/demo laptop:
   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   tailscale ip -4
   ```
2. **Install Node.js 22 & PM2**, clone repo, create `.env`, run `npm ci --omit=dev && npm run db:migrate && npm run db:seed`.
3. **Start with PM2:**
   ```bash
   pm2 start deploy/ecosystem.config.js
   pm2 save
   pm2 startup
   ```
4. **Configure Nginx reverse proxy:** copy `deploy/nginx.indofriendly.conf` to `/etc/nginx/sites-available/indofriendly`, enable symlink, run `sudo nginx -t && sudo systemctl reload nginx`.

---

## Pertemuan 15 & 16 Demo Checklist

- [ ] `GET /api/v1/health` returns `database: "connected"`
- [ ] Swagger UI (`/api-docs`) & Postman collection (`docs/postman/`) ready
- [ ] Register → Login → `/me` → Refresh Rotation → Logout verified live
- [ ] RBAC verified (`STUDENT` gets `403` on Admin routes; `ADMIN` gets `403` on Student AI/Chat/Bookmark routes)
- [ ] M:N `place_tags` filtering verified (`GET /api/v1/places?tag=halal`)
- [ ] Multi-turn AI Translator Chat verified (`/api/v1/chat/sessions/:id/messages`)
- [ ] Multer upload verified (`POST /api/v1/media`)
- [ ] Jest + Supertest passing with coverage (`npm run test:coverage`)
- [ ] No `.env`, secrets, or API keys present in Git history
