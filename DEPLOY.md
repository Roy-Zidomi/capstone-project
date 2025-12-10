# SkillRad Deployment Guide

Deploy frontend ke **Vercel** dan backend ke **Railway**.

## 📦 Step 1: Deploy Backend ke Railway

### 1.1 Buat Project di Railway
1. Buka [railway.app](https://railway.app) → Login dengan GitHub
2. Klik **"New Project"** → **"Provision PostgreSQL"** (buat database dulu)
3. Klik **"New"** → **"GitHub Repo"** → Pilih repository ini

### 1.2 Konfigurasi Railway
- **Root Directory**: `back-end`
- **Build Command**: *(kosongkan, Railway otomatis detect)*
- **Start Command**: `npm start`

### 1.3 Set Environment Variables
Di tab **Variables**, tambahkan:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | *(copy dari PostgreSQL service - klik PostgreSQL → Variables → DATABASE_URL)* |
| `JWT_SECRET` | *(generate random string 32+ karakter)* |
| `NODE_ENV` | `production` |
| `PORT` | `3000` |
| `ALLOWED_ORIGINS` | `https://YOUR-APP.vercel.app` |

### 1.4 Import Database
1. Buka Railway PostgreSQL → **Data** tab
2. Import file `skillradDB/SkillRadarDB.sql`

### 1.5 Catat URL Backend
Setelah deploy, catat URL seperti: `https://skillrad-production.up.railway.app`

---

## 🌐 Step 2: Update Frontend Config

Edit file `front-end/src/config.js`:

```javascript
API_BASE: isProduction 
    ? 'https://YOUR-RAILWAY-URL.up.railway.app/api'  // Ganti ini!
    : 'http://localhost:3000/api',
```

---

## ☁️ Step 3: Deploy Frontend ke Vercel

### 3.1 Install Vercel CLI
```bash
npm install -g vercel
```

### 3.2 Login & Deploy
```bash
cd front-end
vercel login
vercel
```

### 3.3 Jawab pertanyaan:
- **Set up and deploy?** → `Y`
- **Link to existing project?** → `N`
- **Project name** → `skillrad`
- **Directory?** → `./`
- **Override settings?** → `N`

---

## ✅ Step 4: Update CORS di Railway

Setelah dapat URL Vercel, update variable `ALLOWED_ORIGINS` di Railway:
```
ALLOWED_ORIGINS=https://skillrad.vercel.app
```

Kemudian **redeploy** backend.

---

## 🔍 Checklist Final

| ✅ | Task |
|----|------|
| ☐ | PostgreSQL database di Railway aktif |
| ☐ | Database sudah di-import |
| ☐ | Environment variables di Railway lengkap |
| ☐ | Backend berjalan di Railway |
| ☐ | `config.js` sudah diupdate dengan URL Railway |
| ☐ | Frontend deployed ke Vercel |
| ☐ | `ALLOWED_ORIGINS` di Railway sudah include URL Vercel |
| ☐ | Test login/register di production |
