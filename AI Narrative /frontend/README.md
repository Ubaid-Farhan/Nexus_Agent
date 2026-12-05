# AI Narrative Engine: frontend

React 19 + Vite + Tailwind 4. Landing page, story player, run comparison and the admin studio.

- Run: `npm install`, then `npm run dev` (http://localhost:5173). Start the API too (`npm run dev:api` from the repo root, or `npm run dev` there to start both).
- API: in dev, `/api` is proxied to `http://localhost:8080` (change with `VITE_PROXY_TARGET`). For a build served separately, set `VITE_API_URL` to the API origin.
- Build: `npm run build` (output in `dist/`).
- Routes: `/` landing, `/play?scenario=<id>` player (`&run=<id>` opens a saved story, `&turn=<n>` jumps to a turn), `/compare?scenario=<id>&a=<run>&b=<run>`, `/admin` studio (needs `ADMIN_PASSWORD` on the API).
