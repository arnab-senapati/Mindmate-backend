# MindMate AI — Mental Health Companion

## Project Structure

```
mindmate/
├── backend/
│   ├── server.js        ← Express server (Gemini API proxy)
│   ├── .env             ← 🔑 YOUR API KEY GOES HERE
│   ├── .gitignore       ← Protects your key from GitHub
│   └── package.json
└── frontend/
    ├── vercel.json      ← Vercel deployment config
    └── public/
        ├── index.html   ← Landing page
        ├── style.css    ← Styles
        └── app.js       ← Frontend logic
```

---

## Local Development

### Backend

```bash
cd backend
npm install
npm start
```

You should see:
```
✅ MindMate backend running at http://localhost:3001
🔑 Gemini API key loaded: YES ✓
```

### Frontend

```bash
cd frontend
npx serve public -p 3000
```

Open: http://localhost:3000

---

## Deployment

### Backend → Render (Free)

1. Go to [render.com](https://render.com) → New → **Web Service**
2. Connect your GitHub repo: `aashishkishore/mindmate`
3. Configure:
   - **Name**: `mindmate-backend`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables:
   - `GEMINI_API_KEY` = your Gemini API key
   - `FRONTEND_URL` = `https://your-vercel-app.vercel.app,http://localhost:3000`
   - `PORT` = `3001` (Render sets this automatically, but just in case)
5. Click **Create Web Service**
6. Your URL will be: `https://mindmate-backend.onrender.com`

### Frontend → Vercel (Free)

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo: `aashishkishore/mindmate`
3. Configure:
   - **Root Directory**: `frontend`
   - **Framework Preset**: Other
   - **Output Directory**: `public`
4. Click **Deploy**
5. After deployment, update `BACKEND_URL` in `app.js` to your Render URL

> ⚠️ **Important**: After getting your Render URL, update line 5 in `frontend/public/app.js`:
> ```js
> const BACKEND_URL = window.BACKEND_URL || "https://YOUR-RENDER-URL.onrender.com/api/chat";
> ```
> Then also go to Render → Environment Variables and set:
> ```
> FRONTEND_URL=https://your-vercel-app.vercel.app,http://localhost:3000
> ```

---

## Architecture

```
Browser (Vercel)
      │
      │  POST /api/chat  { messages, persona }
      ▼
Backend Server (Render) ← 🔑 API key lives here, safe
      │
      │  POST https://generativelanguage.googleapis.com/v1beta/...
      ▼
Google Gemini API
      │
      │  { reply: "..." }
      ▼
Backend Server
      │
      │  { reply: "..." }
      ▼
Browser → displays AI response
```

The API key NEVER touches the browser. This is why the backend exists.

---

## Environment Variables

### Backend (.env)
```
GEMINI_API_KEY=your-gemini-api-key
PORT=3001
FRONTEND_URL=https://your-app.vercel.app,http://localhost:3000
```

---

## Common Issues

| Problem | Fix |
|---|---|
| `API key loaded: NO` | Check your .env file has no spaces around = |
| CORS error in browser | Make sure `FRONTEND_URL` env var includes your Vercel domain |
| `npm: command not found` | Install Node.js from nodejs.org |
| Empty AI response | Check your API key is valid at ai.google.dev |
| Render sleeping | Free tier sleeps after 15 min inactivity — first request takes ~30s |
