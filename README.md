# 🛍️ Store Rating Platform  
**Role-based store ratings with React (Vite) + Express + Supabase (Postgres & RLS)**  

A lightweight application where:  
- ⭐ **Users** can browse stores, submit/update 1–5 ratings, and view average scores  
- 🏪 **Store owners** can view ratings for their own stores  
- 👨‍💻 **Admins** can manage users & stores via an admin dashboard  

---

## 🚀 Quick Start (PowerShell)

1. Copy the example environment file and edit values:
```powershell
cp .env.example .env
# then open .env and set your Supabase keys + JWT_SECRET
```

2. Install dependencies:
```powershell
npm install
```

3. Start backend + frontend together:
```powershell
npm run dev
```

👉 Run backend only:
```powershell
npm run server
```

---

## 🔑 Environment Variables (Minimum Required)

- `VITE_SUPABASE_URL`  
- `VITE_SUPABASE_ANON_KEY`  
- `SUPABASE_SERVICE_ROLE_KEY` (server only — keep secret)  
- `JWT_SECRET`  

Optional:  
- `PORT` → custom server port  

---

## 🗂️ Project Structure

```
📦 store-rating-platform
├── server/               # Express backend, routes & helper scripts
├── src/                  # Frontend (React + Vite + TypeScript)
├── supabase/migrations/  # SQL migrations & policy files
├── .env.example          # Template for environment variables
└── package.json
```

---

## 🧰 Useful Scripts (from package.json)

- `npm run dev` → Run backend + frontend concurrently  
- `npm run server` → Start backend only (`node server/app.js`)  
- `npm run reset:admin` → Reset admin password helper (dev only)  

---

## 🗄️ Database Schema (Summary)

### **users**
- `id`  
- `name`  
- `email`  
- `password_hash`  
- `address`  
- `role`  
- `created_at`  

### **stores**
- `id`  
- `name`  
- `address`  
- `owner_id`  
- `created_at`  

### **ratings**
- `id`  
- `user_id`  
- `store_id`  
- `rating` (1–5)  
- `created_at`  

🔒 **Unique constraint:** `(user_id, store_id)` → one rating per store per user  

---

## ✅ Validations (Server-side)

- **Name:** 20–60 chars  
- **Address:** max 400 chars  
- **Password:** 8–16 chars, must include 1 uppercase & 1 special char  
- **Email:** must be valid format  

---

## 🩺 Quick Troubleshooting

- ❌ *"supabaseUrl is required"* → Set `VITE_SUPABASE_URL` in `.env` and restart the server.  

---
