import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';

const STEPS = [
  { id: 'seed', name: 'Seed', loop: false, short: 'The situation',
    does: 'A title, a place and a conflict: who is where, what just happened, what is at stake.',
    takes: 'A scenario written by hand or drafted by the AI from a one-line brief.',
    gives: 'The opening scene every character starts from.' },
  { id: 'cast', name: 'Cast', loop: false, short: 'The people',
    does: 'Each character gets a persona, goals, an inventory and a voice. They remember what they have seen and said.',
    takes: 'Character sheets from the scenario.',
    gives: 'Agents that want different things from the same moment.' },
  { id: 'director', name: 'Director', loop: true, short: 'Chooses who speaks',
    does: 'Reads the story so far, narrates the scene, picks the next speaker and stops one voice from dominating. At a set turn it adds a twist, and it decides when the story can end.',
    takes: 'Story state, memories, recent dialogue.',
    gives: 'The next speaker and a line of narration.' },
  { id: 'character', name: 'Character', loop: true, short: 'Thinks, speaks, acts',
    does: 'The chosen character reasons about their goals, then talks, acts, or both. Actions change the world: an object moves, a crowd reacts.',
    takes: 'Persona, goals, memory, the world state.',
    gives: 'A line of dialogue and an optional action.' },
  { id: 'reviewer', name: 'Reviewer', loop: true, short: 'Checks the turn',
    does: 'Checks each line for local realism, logic and repetition. A rejected line is rewritten once with the Reviewer’s note.',
    takes: 'The proposed turn and the story so far.',
    gives: 'Approve, or a fix the character must address.' },
  { id: 'stream', name: 'Live stream', loop: false, short: 'You watch it',
    does: 'Approved turns stream to the player as they are written. Every step is recorded, so any story can be replayed, continued or compared later.',
    takes: 'Reviewed turns.',
    gives: 'A story you can watch, listen to, scrub and save.' },
];

// Wide screens: the section pins and scrolling walks through the steps. Small screens and
// reduced-motion users get a normal section where steps are tapped (and the loop auto-plays).
function useScrolly() {
  const q = '(min-width: 768px) and (prefers-reduced-motion: no-preference)';
  const [on, setOn] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const m = window.matchMedia(q);
    const h = () => setOn(m.matches);
    m.addEventListener('change', h);
    return () => m.removeEventListener('change', h);
  }, []);
  return on;
}

export default function Pipeline() {
  const [active, setActive] = useState(2);
  const [manual, setManual] = useState(false);
  const scrolly = useScrolly();
  const track = useRef(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ['start start', 'end end'] });
  const fill = useTransform(scrollYProgress, [0.05, 0.95], [0, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (!scrolly) return;
    const next = Math.min(STEPS.length - 1, Math.max(0, Math.floor(v * STEPS.length)));
    setActive((a) => (a === next ? a : next));
  });

  // Without scroll-driven mode, the highlight walks the Director → Character → Reviewer loop until someone taps.
  useEffect(() => {
    if (scrolly || manual) return undefined;
    const loop = [2, 3, 4];
    const t = setTimeout(() => setActive((a) => loop[(loop.indexOf(a) + 1) % loop.length] ?? 2), 2600);
    return () => clearTimeout(t);
  }, [active, manual, scrolly]);

  const pick = (idx) => {
    setActive(idx);
    setManual(true);
    if (scrolly && track.current) {
      const top = track.current.offsetTop;
      const span = track.current.offsetHeight - window.innerHeight;
      window.scrollTo({ top: top + ((idx + 0.5) / STEPS.length) * span, behavior: 'smooth' });
    }
  };

  const step = STEPS[active];

  return (
    <section id="how" ref={track} className={`bg-night border-y border-white/8 scroll-mt-16 ${scrolly ? 'h-[420vh]' : 'py-24'}`}>
      <div className={scrolly ? 'sticky top-0 h-svh flex items-center' : ''}>
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display font-extrabold tracking-tight text-4xl md:text-5xl leading-tight">How a scene gets made</h2>
            <p className="mt-4 text-lg text-bone/75 leading-relaxed">
              Three agents take turns in a loop until the story earns its ending. {scrolly ? 'Scroll to follow one turn, or select a step.' : 'Select a step to see what it does.'}
            </p>
          </div>

          <div className="mt-10">
            <ol className="relative grid grid-cols-3 md:grid-cols-6 gap-y-6">
              <div aria-hidden="true" className="hidden md:block absolute top-5 left-[8%] right-[8%] h-px bg-white/15" />
              {scrolly && <motion.div aria-hidden="true" style={{ scaleX: fill }} className="hidden md:block absolute top-5 left-[8%] right-[8%] h-px bg-gulabi origin-left" />}
              {STEPS.map((s, idx) => {
                const on = idx === active;
                const passed = scrolly && idx < active;
                return (
                  <li key={s.id} className="relative flex justify-center">
                    <button onClick={() => pick(idx)} aria-pressed={on} className="group flex flex-col items-center gap-3 text-center">
                      <span className={`relative z-10 grid place-items-center size-10 rounded-full border transition-all duration-300 ${on ? 'bg-gulabi border-gulabi text-white scale-110' : passed ? 'bg-gulabi-deep border-gulabi-deep text-white' : s.loop ? 'bg-dusk border-gulabi/50 text-bone' : 'bg-night border-white/20 text-mute group-hover:text-bone'}`}>
                        <span className="font-display font-bold">{idx + 1}</span>
                      </span>
                      <span className={`font-display font-bold transition-colors ${on ? 'text-white' : 'text-bone/70'}`}>{s.name}</span>
                      <span className="hidden md:block text-xs text-mute max-w-28">{s.short}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 hidden md:block text-xs text-mute text-center">Steps 3 to 5 repeat every turn</p>
          </div>

          <motion.div key={step.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
            className="mt-10 grid md:grid-cols-[1.4fr_1fr] gap-8 rounded-2xl border border-white/10 bg-ink p-6 md:p-10" aria-live="polite">
            <div>
              <h3 className="font-display font-bold text-3xl">{step.name}</h3>
              <p className="mt-4 text-lg leading-relaxed text-bone/85">{step.does}</p>
            </div>
            <dl className="space-y-5 text-sm">
              <div><dt className="text-mute">Takes in</dt><dd className="mt-1 text-bone">{step.takes}</dd></div>
              <div><dt className="text-mute">Hands on</dt><dd className="mt-1 text-bone">{step.gives}</dd></div>
            </dl>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
