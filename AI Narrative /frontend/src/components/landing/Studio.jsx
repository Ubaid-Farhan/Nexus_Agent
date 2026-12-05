import Link from '../../components/Link';
import { btnClass } from '../../lib/ui';

const CAST_EXAMPLE = [
  { name: 'Biryani caterer', color: '#f4b63a', goal: 'Get paid before the guests notice' },
  { name: 'Bride’s uncle', goal: 'Save face in front of the in-laws' },
  { name: 'Groom’s mother', goal: 'Find a reason to be offended' },
];

export default function Studio() {
  return (
    <section id="studio" className="mx-auto max-w-6xl px-5 md:px-8 py-24 scroll-mt-16 grid lg:grid-cols-2 gap-12 items-center">
      <div>
        <h2 className="font-display font-extrabold tracking-tight text-4xl md:text-5xl leading-tight">Write the next world in minutes</h2>
        <p className="mt-4 text-lg text-bone/75 leading-relaxed max-w-lg">
          Describe a situation in a sentence. The studio drafts the setting, the cast, their goals and voices. Edit anything, keep every version, export it, and it shows up here as a new world.
        </p>
        <ul className="mt-6 space-y-2 text-bone/85">
          {['Draft a full scenario from a one-line brief', 'Edit characters, prompts, voices and portraits', 'Version history with one-click restore', 'Import and export scenarios as JSON'].map((t) => (
            <li key={t} className="flex gap-3"><span aria-hidden="true" className="mt-2.5 size-1.5 rounded-full bg-gulabi shrink-0" />{t}</li>
          ))}
        </ul>
        <div className="mt-8"><Link to="/admin" className={btnClass('primary', 'lg')}>Open the studio</Link></div>
        <p className="mt-3 text-sm text-mute">The studio is password protected.</p>
      </div>

      {/* Illustration of the authoring flow, with an example brief (not live data) */}
      <div className="rounded-2xl border border-white/10 bg-night p-5 md:p-6 shadow-2xl" role="img" aria-label="Example of the studio: a brief turns into a drafted cast">
        <p className="text-xs text-mute">Example brief</p>
        <div className="mt-2 rounded-xl bg-ink border border-white/10 p-4 font-voice italic text-lg leading-snug">
          The biryani runs out at a wedding in Faisalabad, halfway through the baraat.
        </div>
        <div className="my-4 flex items-center gap-3 text-xs text-mute" aria-hidden="true">
          <span className="h-px flex-1 bg-white/10" /> drafted in about a minute <span className="h-px flex-1 bg-white/10" />
        </div>
        <ul className="space-y-2">
          {CAST_EXAMPLE.map((c) => (
            <li key={c.name} className="flex items-center gap-3 rounded-xl bg-dusk/70 p-3">
              <span className="grid place-items-center size-9 rounded-full font-display font-bold text-ink" style={{ background: c.color }}>{c.name[0]}</span>
              <div className="min-w-0"><p className="font-semibold leading-tight">{c.name}</p><p className="text-sm text-mute truncate">{c.goal}</p></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
