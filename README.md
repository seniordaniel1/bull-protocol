# Bull Protocol

Your evidence-based training app: program execution, double-progression engine,
4-week intensity waves, exercise substitutions, rest timer, bodyweight + calorie
trend calibration, a dated 12-month roadmap with drift detection, and an AI coach
that reads your live logs.

Built with Vite + React. Installs to your phone home screen as a PWA (offline-capable).
Your data lives in the browser's localStorage on the device — nothing is uploaded.

---

## 1. Run locally (optional, to test)

```bash
npm install
npm run dev
```

Open the printed URL. The AI Coach won't work locally unless you also run
`netlify dev` with the env var set (see below) — everything else works.

## 2. Deploy to Netlify

You already use Netlify, so the easiest path:

**Option A — drag & drop (no coach):**
1. `npm install && npm run build`
2. Drag the `dist/` folder onto the Netlify dashboard.
   Everything works except the AI Coach (it needs the serverless function, which
   drag-and-drop of `dist/` alone doesn't deploy).

**Option B — full deploy with working coach (recommended):**
1. Push this whole folder to a GitHub repo.
2. In Netlify: "Add new site" → "Import an existing project" → pick the repo.
   `netlify.toml` already sets the build command, publish dir, and functions dir,
   so just confirm and deploy.
3. Add your API key so the coach works:
   Netlify site → **Site configuration → Environment variables → Add a variable**
   - Key: `ANTHROPIC_API_KEY`
   - Value: your key from console.anthropic.com
   Redeploy (Deploys → Trigger deploy) so the function picks it up.

The key lives only on Netlify's servers — it is never in the app bundle and never
exposed to the browser.

## 3. Install on your phone

1. Open your Netlify site URL in mobile Safari (iPhone) or Chrome (Android).
2. iPhone: Share → **Add to Home Screen**. Android: menu → **Install app**.
3. Launches full-screen with its own icon, works offline (coach needs a connection).

---

## Notes

- **Data location:** localStorage, per-device. Clearing browser data wipes your logs.
  If you want cross-device sync later, that's a Supabase swap — ask and I'll wire it.
- **Coach model:** the serverless function calls `claude-sonnet-4-20250514`. Change
  it in `netlify/functions/coach.js` if you want a different model.
- **Editing the program:** the default split is in `DEFAULT_PROGRAM` near the top of
  `src/App.jsx`. Substitutes are in the `SUBS` map below it.
