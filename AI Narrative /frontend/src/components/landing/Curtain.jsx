import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const KEY = 'narrative-curtain-seen';
const EASE = [0.65, 0, 0.35, 1];

// Velvet: vertical pleats (light ridges, dark valleys) with shade falling off top and bottom.
const VELVET = [
  'linear-gradient(to bottom, rgb(0 0 0 / 0.55), transparent 22%, transparent 68%, rgb(0 0 0 / 0.6))',
  'repeating-linear-gradient(90deg, #3d0818 0px, #6e1230 18px, #9c1c42 30px, #b72550 35px, #8a1838 44px, #3d0818 62px)',
].join(',');

function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  useEffect(() => {
    const m = window.matchMedia('(max-width: 767px)');
    const h = () => setNarrow(m.matches);
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, []);
  return narrow;
}

// Theatre curtain over the hero. First visit of a session: closed, with a title card, and it parts
// once the worlds are loaded. Afterwards the panels stay gathered at the sides as the stage frame.
export default function Curtain({ ready, onOpen }) {
  const [closedAtStart] = useState(() => {
    try { return !sessionStorage.getItem(KEY) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
  });
  const [minDone, setMinDone] = useState(false);
  const [capped, setCapped] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const narrow = useNarrow();
  const open = !closedAtStart || skipped || capped || (ready && minDone);

  useEffect(() => {
    if (!closedAtStart) return undefined;
    const t = setTimeout(() => setMinDone(true), 2800);
    const cap = setTimeout(() => setCapped(true), 6000);
    return () => { clearTimeout(t); clearTimeout(cap); };
  }, [closedAtStart]);

  useEffect(() => {
    if (open) {
      try { sessionStorage.setItem(KEY, '1'); } catch { /* ignore */ }
      onOpen?.();
      return undefined;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [open, onOpen]);

  const gathered = narrow ? 0 : 0.1;
  const panel = (side) => (
    <motion.div
      key={side}
      className={`absolute top-0 bottom-0 w-[51%] ${side === 'left' ? 'left-0' : 'right-0'}`}
      style={{ background: VELVET, transformOrigin: side, boxShadow: side === 'left' ? 'inset -18px 0 30px -10px rgb(0 0 0 / 0.7)' : 'inset 18px 0 30px -10px rgb(0 0 0 / 0.7)' }}
      initial={false}
      animate={{ scaleX: open ? gathered : 1 }}
      transition={{ duration: closedAtStart ? 1.7 : 0, ease: EASE, delay: closedAtStart ? 0.25 : 0 }}
    >
      {/* gold-free trim: one thin accent line on the meeting edge */}
      <span className={`absolute top-0 bottom-0 w-px bg-gulabi/60 ${side === 'left' ? 'right-0' : 'left-0'}`} />
    </motion.div>
  );

  return (
    <div aria-hidden="true" onClick={() => setSkipped(true)}
      className={`absolute inset-0 pointer-events-none ${open ? 'z-30' : 'z-50 pointer-events-auto cursor-pointer'}`}>
      {panel('left')}
      {panel('right')}

      {/* Valance: a scalloped pelmet across the top of the stage */}
      <motion.div className="absolute inset-x-0 top-0 h-[7vh] min-h-12"
        initial={false} animate={{ y: open && narrow ? '-100%' : 0 }} transition={{ duration: 1.2, ease: EASE }}
        style={{
          background: VELVET,
          WebkitMaskImage: 'radial-gradient(circle at 50% 0, #000 70%, transparent 71%)',
          WebkitMaskSize: '64px 100%',
          maskImage: 'radial-gradient(circle at 50% 0, #000 70%, transparent 71%)',
          maskSize: '64px 100%',
          filter: 'drop-shadow(0 8px 10px rgb(0 0 0 / 0.6))',
        }} />

      <AnimatePresence>
        {!open && (
          <motion.div key="card" className="absolute inset-0 grid place-items-center text-center px-6"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.35 } }} transition={{ duration: 0.4 }}>
            <div>
              <p className="text-sm text-bone/70">AI Narrative Engine presents</p>
              <p className="mt-4 font-display font-extrabold tracking-tight leading-[0.95] text-[clamp(2.2rem,6vw,4.75rem)] text-bone drop-shadow-[0_4px_20px_rgb(0_0_0_/_0.6)]">
                A story nobody<br />has written yet
              </p>
              <div className="mt-8 mx-auto h-px w-40 bg-white/20 overflow-hidden">
                <motion.div className="h-full bg-bone" initial={{ x: '-100%' }} animate={{ x: '0%' }} transition={{ duration: 2.6, ease: 'easeInOut' }} />
              </div>
              <p className="mt-4 text-xs text-bone/55">Click to raise the curtain</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
