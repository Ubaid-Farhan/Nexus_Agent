import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const KEY = 'narrative-intro-seen';

// A short "setting the scene" curtain on the first visit of a session. Lifts when worlds are ready.
export default function Intro({ ready }) {
  const [eligible] = useState(() => {
    try { return !sessionStorage.getItem(KEY) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
  });
  const [minDone, setMinDone] = useState(false);
  const [capped, setCapped] = useState(false);
  const show = eligible && !capped && !(ready && minDone);

  useEffect(() => {
    if (!eligible) return undefined;
    const t = setTimeout(() => setMinDone(true), 1500);
    const cap = setTimeout(() => setCapped(true), 4500);
    return () => { clearTimeout(t); clearTimeout(cap); };
  }, [eligible]);

  useEffect(() => {
    if (!show) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [show]);

  useEffect(() => {
    if (eligible && !show) { try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ } }
  }, [eligible, show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" className="fixed inset-0 z-[60] bg-ink grid place-items-center" aria-hidden="true"
          exit={{ y: '-100%' }} transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}>
          <div className="text-center">
            <svg width="56" height="56" viewBox="0 0 32 32" className="mx-auto">
              <rect width="32" height="32" rx="8" fill="#e8336d" />
              <motion.path d="M8 22V10l8 7 8-7v12" fill="none" stroke="#0d0c13" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1, ease: 'easeInOut' }} />
            </svg>
            <motion.p className="mt-6 font-voice italic text-xl text-bone/80" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.6 }}>
              The Director is setting the scene
            </motion.p>
            <div className="mt-5 mx-auto h-px w-40 bg-white/15 overflow-hidden">
              <motion.div className="h-full bg-gulabi" initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 1.5, ease: 'easeInOut' }} />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
