# মাদরাসাতুল হুফফাজ রায়পুরা (Madrasatul Huffaz Raipura)

## 1. Project Overview

Complete full-stack Islamic educational institution website and Madrasa Management ERP built with **React 19 + TypeScript + Tailwind CSS v4 + Vite + Node.js + Express + PostgreSQL + Prisma ORM**.

Integrated modules sharing a unified relational database schema:
- **Public Website**: Home, About, Departments & Curriculum, Teachers, Admission Info & Official Fee Schedule, Weekly Food Menu, Notices & News, Photo/Video Gallery, Contact & Location Map, and Public Certificate Verification (`/verify`).
- **Online Admission System**: Bengali application form with photo/document uploads, open/closed admin control, and non-PII tracking lookup.
- **Complete Admin Panel (`/admin`)**: Role-based access control (RBAC), Student & Teacher CRUD, Department/Class/Subject management, Attendance, Exams & Grading Rules, General & Hifz Results, Fee Collection, Student Billing, Concessions, Three-meal Khoraki Ledger, CMS, Class Routines, 11 Exportable Reports, Printable QR Student ID Cards, Official Certificates, and Website Settings.
- **Student & Guardian Portals (`/portal`)**: Dedicated activation, login, attendance, results, exam/class routines, fee history, due statements, online fee payment, weekly meal schedule, notices, and downloads.

---

## 2. Installation

```bash
# 1. Clone the repository
git clone <YOUR_REPO_URL>
cd madrasatul-huffaz-raipura

# 2. Install all frontend and backend dependencies
npm install
```

---

## 3. Required Software

- **Node.js**: `v20.x` or `v22.x` LTS (`v22+` supports native TypeScript execution for `node server.ts`)
- **Package Manager**: `npm` (v10+) or `bun`
- **Database**: PostgreSQL `15+` (local PostgreSQL, Supabase, Neon, AWS RDS, or Cloud SQL)
- **CLI Tools (for backups)**: PostgreSQL client tools (`pg_dump`, `psql`, `gzip`)

---

## 4. Environment Configuration

Copy `.env.example` to `.env` and configure values for your environment (`.env` is gitignored and never served publicly):

```bash
cp .env.example .env
```

| Variable | Required | Scope | Description |
|---|---|---|---|
| `DATABASE_URL` | Yes (Production) | Server | PostgreSQL connection string (`postgresql://USER:PASSWORD@HOST:5432/DB?sslmode=require`) |
| `JWT_SECRET` | Yes (Production) | Server | Minimum 32-character random HMAC secret (`openssl rand -hex 32`) |
| `ADMIN_PASSCODE` | Optional | Server | Master super-admin passcode / recovery key. Leave blank on first boot to claim Super Admin via `/admin` setup UI. |
| `PORT` | Optional | Server | Express HTTP port (defaults to `3000`) |
| `NODE_ENV` | Production | Server | Set to `production` to serve compiled `dist/` bundle alongside `/api/*` |
| `APP_URL` | Optional | Server | Canonical public domain URL (e.g. `https://madrasatulhuffaz.edu.bd`) |
| `GEMINI_API_KEY` | Optional | Server | Only required if AI features are enabled later |

> **Security Rule**: Never prefix `DATABASE_URL`, `JWT_SECRET`, or `ADMIN_PASSCODE` with `VITE_`. Only server code reads `process.env`.

---

## 5. Database Setup

Create a PostgreSQL database (local or managed Supabase/Neon/PostgreSQL):

```bash
# Example local PostgreSQL database creation
createdb madrasatul_huffaz
```

Set `DATABASE_URL` in `.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/madrasatul_huffaz?schema=public"
```

---

## 6. Migration Commands

Generate Prisma Client and apply all versioned SQL migrations (30 relational tables including `users`, `roles`, `permissions`, `students`, `guardians`, `teachers`, `departments`, `classes`, `sections`, `subjects`, `admissions`, `attendance`, `exams`, `exam_routines`, `grading_rules`, `results`, `fees`, `student_bills`, `fee_concessions`, `payments`, `khoraki`, `notices`, `news`, `events`, `gallery`, `gallery_images`, `video_gallery`, `downloads`, `messages`, `food_menus`, `class_routines`, `portal_notifications`, `certificates`, `settings`, `activity_logs`):

```bash
# Generate Prisma Client
npm run db:generate

# Apply all migrations (Steps 1–9)
npm run db:migrate

# Alternative schema push during fresh development
npx prisma db push
```

---

## 7. Seed Commands

Seed official departments, fee structure (`হিজুল কুরআন ৫,০০০/২,০০০`, `শিশু, নূরানী ও নাজেরা ৪,৮০০/১,৮০০`, `কিতাব বিভাগ ৪,৮০০/১,৮০০`), separate admission fee items, 7-day weekly meal schedule, grading rules, sample notices, gallery items, students/guardians, sample certificate, and RBAC roles/permissions:

```bash
npm run db:seed
```

---

## 8. Development Commands

Run Express API + Vite SPA dev server on port `3000`:

```bash
npm run dev
```

Run TypeScript static type validation:

```bash
npm run lint
```

---

## 9. Production Build

```bash
# 1. Generate Prisma Client
npm run db:generate

# 2. Verify TypeScript & compile optimized Vite production bundle (./dist)
npm run lint
npm run build

# 3. Start production Express server (serves ./dist + /api/* on same origin)
NODE_ENV=production npm start
```

---

## 10. Deployment & Custom Domain Setup

### Option A: Single Full-Stack Node.js Host (Recommended — Zero CORS, Custom Domain Ready)
Platforms: Railway, Render Web Service, Fly.io, DigitalOcean App Platform, or Ubuntu VPS + Nginx/Caddy.
1. Provision a **PostgreSQL** database (e.g., Supabase, Neon, or managed PostgreSQL) and copy the connection URI.
2. Deploy this repository with:
   - **Build Command**: `npm install && npm run db:generate && npm run build`
   - **Start Command**: `NODE_ENV=production npm start`
3. Set environment variables: `NODE_ENV=production`, `PORT=3000`, `DATABASE_URL=...`, `JWT_SECRET=$(openssl rand -hex 32)`, `APP_URL=https://yourdomain.com`.
4. Run migrations & seed once via platform shell/CLI:
   ```bash
   npm run db:migrate && npm run db:seed
   ```
5. **Attach Your Custom Domain**:
   - Point your domain's `A` / `CNAME` DNS record (e.g., `madrasatulhuffaz.edu.bd` and `www.madrasatulhuffaz.edu.bd`) to your hosting provider or VPS IP and enable HTTPS/TLS (automatic on Render/Railway/Caddy or Certbot on Nginx).
   - Update `APP_URL` to your domain and set your institutional title/SEO fields inside **Admin Panel -> Website Settings**.

### Option B: Split Hosting (Vercel or Netlify Frontend + Hosted Node.js Backend + Supabase/PostgreSQL)
1. Deploy the Express backend (`server.ts`) and run `npm run db:migrate && npm run db:seed` against your PostgreSQL/Supabase instance (e.g. backend hosted at `https://api.yourdomain.com`).
2. Update the `/api/*` destination in `vercel.json` (for Vercel) or `netlify.toml` (for Netlify) to point to `https://api.yourdomain.com/api/...` so frontend and API share the same origin without CORS issues.
3. Deploy the frontend:
   - **Vercel**: `npx vercel --prod`
   - **Netlify**: `npx netlify deploy --prod --dir=dist`
4. Add your custom domain in the Vercel or Netlify dashboard (*Project Settings -> Domains*) and verify DNS (`CNAME` / `A` record) + SSL certificate.

---

## 11. Admin Account Creation

1. **First-Run Interactive Setup (Recommended)**:
   - Open `https://yourdomain.com/admin` when `ADMIN_PASSCODE` is unset and no Super Admin account exists yet.
   - Complete the one-time Super Admin Setup form (Full Name, Username, Email, Password). Once claimed, `/api/auth/setup` permanently locks.
2. **Environment Passcode Sign-In (Optional)**:
   - Set `ADMIN_PASSCODE` in server `.env`, then sign in at `/admin` using username `admin` and your `ADMIN_PASSCODE`.
3. **Additional Staff & Role Accounts**:
   - Inside **Admin Panel -> ব্যবহারকারী ও রোল**, Super Admins can create accounts for `মুহতামিম`, `Admin`, `শিক্ষক`, `হিসাবরক্ষক`, and `ভর্তি দায়িত্বপ্রাপ্ত` with granular module permissions.

---

## 12. Backup and Restore

Express explicitly blocks HTTP requests to `/data`, `/backups`, `/prisma`, `/server`, `/scripts`, `.env*`, `.sql`, `.dump`, and `.gz` files so backups are **never exposed publicly**. Store all backups in a restricted off-root directory (`chmod 700`).

### Create a Compressed PostgreSQL Backup
```bash
DATABASE_URL="postgresql://..." BACKUP_DIR="/var/backups/madrasatul-huffaz" bash scripts/backup.sh
```
For automated daily backups at 2:00 AM via cron:
```cron
0 2 * * * /bin/bash -lc 'source /path/to/app/.env && /path/to/app/scripts/backup.sh'
```

### Restore from Backup
```bash
DATABASE_URL="postgresql://..." bash scripts/restore.sh /var/backups/madrasatul-huffaz/madrasa_pg_YYYYMMDD_HHMMSS.sql.gz
```

*(Note: If running in local file-store mode without external PostgreSQL, back up `./data/madrasa-db.json` with `chmod 600` to an encrypted off-server volume outside `public/` and `dist/`.)*

---

## 13. Troubleshooting

- **`@prisma/client` not initialized**: Run `npm run db:generate`.
- **PostgreSQL SSL / connection error**: Append `?sslmode=require` to `DATABASE_URL` for Supabase/Neon/RDS.
- **Direct visits to `/about` or `/verify?cert=...` return 404**: Ensure SPA fallback rules (`vercel.json` / `netlify.toml` or Express `app.get('*')` with `NODE_ENV=production`) are active.
- **Rate limit (`429 Too Many Requests`)**: Wait for the `Retry-After` cooldown (15 minutes for auth/portal attempts; 5 minutes for public tracking/certificate checks).
- **File upload rejected**: Student photos/logos accept `PNG`, `JPG`, `WEBP`; birth/previous certificates & notices also accept `PDF` (max 1.5–2MB).

---

## Additional Documentation

- **API Reference**: See [`docs/API_DOCUMENTATION.md`](docs/API_DOCUMENTATION.md)
