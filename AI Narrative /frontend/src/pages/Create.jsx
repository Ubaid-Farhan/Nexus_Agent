import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { API_BASE } from '../lib/api';
import { href, navigate } from '../lib/router';
import { btnClass } from '../lib/ui';
import Link from '../components/Link';
import Logo from '../components/Logo';

// Write-your-own-story: a seed goes in, the engine writes a full world (setting, cast, personas),
// then the user lands straight in the player with it. Uses the studio endpoints, so it needs the
// studio key once per browser (same token the studio itself stores).
const TOKEN_KEY = 'narrative-admin-token';

const SEEDS = [
  'Lahore ki shaadi mein khana waqt se pehle khatam ho gaya. Dulhe ka baap, caterer, dulhan ki phuppo aur photographer aamne saamne.',
  'Karachi ki ek building mein lift phans gayi: landlord, naya kirayedar, chowkidar aur ek aunty jo sab jaanti hai.',
  'A night bus to Murree breaks down in the snow. The driver, a honeymoon couple and a retired schoolteacher have one blanket.',
  'Exam hall mein light chali gayi. Invigilator, topper, ek nervous student aur principal ka beta.',
];

function readToken() {
  try {
    const t = localStorage.getItem(TOKEN_KEY) ?? '';
    const expiry = Number(t.split('.')[0]);
    return expiry * 1000 > Date.now() ? t : '';
  } catch { return ''; }
}

async function* sse(res) {
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split('\n\n');
    buffer = parts.pop();
    for (const part of parts) if (part.startsWith('data: ')) yield JSON.parse(part.slice(6));
  }
}

export default function Create({ params }) {
  const [brief, setBrief] = useState(params.seed ?? '');
  const [count, setCount] = useState(4);
  const [token, setToken] = useState(readToken);
  const [key, setKey] = useState('');
  const [phase, setPhase] = useState('form'); // form | writing | done
  const [log, setLog] = useState([]);
  const [error, setError] = useState('');
  const [made, setMade] = useState(null);
  const abortRef = useRef(null);

  useEffect(() => { document.title = 'Write a story · AI Narrative Engine'; }, []);
  useEffect(() => () => abortRef.current?.abort(), []);

  const tooShort = brief.trim().length < 10;

  const login = async () => {
    const res = await fetch(`${API_BASE}/api/admin/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: key }),
    });
    if (!res.ok) throw new Error(res.status === 401 ? 'That studio key is not right.' : 'The studio is not available right now.');
    const { token: t } = await res.json();
    try { localStorage.setItem(TOKEN_KEY, t); } catch { /* private mode */ }
    setToken(t);
    return t;
  };

  const create = async (e) => {
    e.preventDefault();
    setError('');
    let t = token;
    try {
      if (!t) t = await login();
    } catch (err) { setError(err.message); return; }

    setPhase('writing');
    setLog([]);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const res = await fetch(`${API_BASE}/api/admin/scenarios/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${t}` },
        body: JSON.stringify({ brief, num_characters: count }),
        signal: controller.signal,
      });
      if (res.status === 401) {
        try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
        setToken('');
        throw new Error('Your studio key has expired. Enter it again.');
      }
      if (!res.ok || !res.body) throw new Error('The engine could not start writing. Try again in a moment.');
      for await (const ev of sse(res)) {
        if (ev.type === 'progress') setLog((l) => [...l, ev.message]);
        else if (ev.type === 'error') throw new Error(ev.message);
        else if (ev.type === 'done') { setMade(ev); setPhase('done'); return; }
      }
      throw new Error('The connection closed before the story was finished.');
    } catch (err) {
      if (err.name === 'AbortError') return;
      setError(err.message);
      setPhase('form');
    }
  };

  return (
    <div className="min-h-svh bg-ink text-bone flex flex-col">
      <header className="h-16 px-5 sm:px-8 flex items-center gap-4 border-b border-white/5">
        <Logo />
        <span className="flex-1" />
        <Link to="/#worlds" className="text-sm text-bone/70 hover:text-white">Browse worlds</Link>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="px-5 sm:px-10 lg:px-16 py-12 lg:py-20 max-w-3xl">
          <AnimatePresence mode="wait">
            {phase === 'form' && (
              <motion.form key="form" onSubmit={create} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <h1 className="font-display font-extrabold tracking-tight text-[clamp(2.4rem,5vw,4rem)] leading-[0.95]">
                  What happens in your story?
                </h1>
                <p className="mt-4 text-bone/70 max-w-xl text-lg">
                  One or two lines is enough: a place, a problem, who is there. The engine writes the world and the cast, then they play it out.
                </p>

                <label htmlFor="seed" className="sr-only">Your story seed</label>
                <textarea
                  id="seed" value={brief} onChange={(e) => setBrief(e.target.value)} rows={5} maxLength={1200}
                  placeholder="Karachi ki ek building mein lift phans gayi..."
                  className="mt-8 w-full rounded-2xl bg-night border border-white/10 focus:border-gulabi/60 outline-none p-5 font-voice text-xl leading-relaxed placeholder:text-bone/30 resize-y"
                />
                <div className="mt-2 flex justify-between text-xs text-mute">
                  <span>{tooShort ? 'A few more words' : 'Good seed'}</span>
                  <span>{brief.length}/1200</span>
                </div>

                <p className="mt-6 text-sm text-mute">Or start from one of these</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {SEEDS.map((s) => (
                    <li key={s}>
                      <button type="button" onClick={() => setBrief(s)}
                        className="text-left text-sm rounded-full border border-white/10 hover:border-gulabi/50 hover:bg-white/5 px-3.5 py-1.5 max-w-[22rem] truncate">
                        {s}
                      </button>
                    </li>
                  ))}
                </ul>

                <fieldset className="mt-8 flex items-center gap-4">
                  <legend className="sr-only">Cast size</legend>
                  <span className="text-sm text-bone/80">Characters</span>
                  <div className="flex rounded-full border border-white/10 overflow-hidden">
                    {[2, 3, 4, 5, 6].map((n) => (
                      <button key={n} type="button" onClick={() => setCount(n)} aria-pressed={count === n}
                        className={`w-10 h-10 text-sm ${count === n ? 'bg-bone text-ink font-semibold' : 'hover:bg-white/5'}`}>{n}</button>
                    ))}
                  </div>
                </fieldset>

                {!token && (
                  <div className="mt-8 max-w-sm">
                    <label htmlFor="key" className="text-sm text-bone/80">Studio key</label>
                    <input id="key" type="password" value={key} onChange={(e) => setKey(e.target.value)} autoComplete="current-password"
                      className="mt-2 w-full rounded-xl bg-night border border-white/10 focus:border-gulabi/60 outline-none px-4 h-11" />
                    <p className="mt-1.5 text-xs text-mute">Asked once on this device. Get it from whoever runs this studio.</p>
                  </div>
                )}

                {error && <p role="alert" className="mt-6 text-sm text-gulabi">{error}</p>}

                <button type="submit" disabled={tooShort || (!token && !key)} className={`mt-8 ${btnClass('primary', 'lg')} disabled:opacity-40`}>
                  Write my story
                </button>
              </motion.form>
            )}

            {phase === 'writing' && (
              <motion.div key="writing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} aria-live="polite">
                <p className="text-sm text-mute">Writing your world, about a minute</p>
                <blockquote className="mt-4 font-voice italic text-2xl leading-snug text-bone/90 max-w-xl">“{brief.trim()}”</blockquote>
                <ol className="mt-10 space-y-3 border-l border-white/10 pl-6">
                  {(log.length ? log : ['Reading your seed']).map((m, i, all) => (
                    <motion.li key={i} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}
                      className={`relative ${i === all.length - 1 ? 'text-bone' : 'text-bone/45'}`}>
                      <span className={`absolute -left-[1.85rem] top-2 size-2.5 rounded-full ${i === all.length - 1 ? 'bg-gulabi animate-pulse' : 'bg-white/25'}`} />
                      {m}
                    </motion.li>
                  ))}
                </ol>
                <button type="button" onClick={() => { abortRef.current?.abort(); setPhase('form'); }} className={`mt-10 ${btnClass('ghost', 'sm')}`}>
                  Stop
                </button>
              </motion.div>
            )}

            {phase === 'done' && made && (
              <motion.div key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                <p className="text-sm text-mute">Your world is ready</p>
                <h1 className="mt-3 font-display font-extrabold tracking-tight text-[clamp(2.4rem,5vw,4rem)] leading-[0.95]">{made.title}</h1>
                <p className="mt-4 text-bone/70 max-w-lg">{count} characters are waiting. Press play and watch them live it, or open the studio to add art and voices first.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button onClick={() => navigate(href('/play', { scenario: made.id }))} className={btnClass('primary', 'lg')}>Play it now</button>
                  <a href="/admin" className={btnClass('quiet', 'lg')}>Add art and voices</a>
                  <button onClick={() => { setMade(null); setBrief(''); setPhase('form'); }} className={btnClass('ghost', 'lg')}>Write another</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        <aside aria-hidden="true" className="hidden lg:block relative overflow-hidden border-l border-white/5 bg-linear-to-br from-gulabi-deep/25 via-night to-ink">
          <img src="/art/create-desk.jpg" alt="" onError={(e) => { e.currentTarget.style.display = 'none'; }}
            className="absolute inset-0 w-full h-full object-cover opacity-70" />
          <div className="absolute inset-0 bg-linear-to-r from-ink via-ink/40 to-transparent" />
          <div className="sticky top-24 p-10">
            <ol className="space-y-4 font-display text-2xl font-bold text-bone/90">
              <li><span className="text-gulabi">Seed.</span> You write two lines.</li>
              <li><span className="text-gulabi">World.</span> The engine builds the place and the cast.</li>
              <li><span className="text-gulabi">Play.</span> A Director runs the scene, live.</li>
            </ol>
          </div>
        </aside>
      </main>
    </div>
  );
}
