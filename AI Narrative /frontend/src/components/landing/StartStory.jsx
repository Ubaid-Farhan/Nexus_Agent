import { useState } from 'react';
import { assetUrl } from '../../lib/api';
import { href, navigate } from '../../lib/router';
import { btnClass } from '../../lib/ui';
import { CastStack } from '../ui';
import Art from '../Art';

// Popup content for "Start a story": pick a world and a language, then the player opens and the
// cast starts writing at once. A saved run can be watched instead, with no wait.
export default function StartStory({ scenarios, initialId, onWrite }) {
  const [id, setId] = useState(initialId ?? scenarios[0]?.id);
  const [lang, setLang] = useState('urdu');
  const world = scenarios.find((w) => w.id === id);
  const saved = world?.completedRuns?.[0];

  return (
    <div>
      <h2 id="start-title" className="font-display font-extrabold tracking-tight text-[clamp(2rem,4vw,3rem)] leading-[0.95] pr-10">
        Choose tonight’s story
      </h2>
      <p className="mt-3 text-bone/70 max-w-lg">Pick a world. Its cast writes a new story the moment you press start, and no two runs end the same way.</p>

      <div role="radiogroup" aria-label="World" className="mt-8 grid grid-cols-2 lg:grid-cols-3 gap-3">
        {scenarios.map((w) => {
          const on = w.id === id;
          return (
            <button key={w.id} type="button" role="radio" aria-checked={on} onClick={() => setId(w.id)}
              className={`group relative aspect-4/5 overflow-hidden rounded-2xl border text-left transition-[translate,border-color] duration-300 hover:-translate-y-0.5 ${on ? 'border-gulabi' : 'border-white/10 hover:border-white/25'}`}>
              <Art src={w.background_image ? assetUrl(w.background_image) : null} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/40 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4">
                <CastStack characters={w.characters} size={28} max={4} />
                <p className="mt-2 font-display font-bold leading-tight">{w.title}</p>
              </div>
              {on && <span className="absolute top-3 left-3 rounded-full bg-gulabi px-2.5 py-0.5 text-xs font-semibold text-white">Selected</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
        <fieldset className="flex items-center gap-3">
          <legend className="sr-only">Story language</legend>
          <span className="text-sm text-bone/80">Language</span>
          <div className="inline-flex rounded-full bg-white/8 p-1">
            {[['urdu', 'Roman Urdu'], ['english', 'English']].map(([key, label]) => (
              <label key={key} className={`cursor-pointer rounded-full px-4 h-9 inline-flex items-center text-sm font-medium transition-colors has-focus-visible:outline-2 has-focus-visible:outline-bone ${lang === key ? 'bg-bone text-ink' : 'text-bone/80 hover:text-white'}`}>
                <input type="radio" name="start-lang" className="sr-only" checked={lang === key} onChange={() => setLang(key)} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
        <button type="button" disabled={!world} onClick={() => navigate(href('/play', { scenario: id, lang, start: 1 }))} className={btnClass('primary', 'lg')}>
          Start the story
        </button>
        {saved && (
          <button type="button" onClick={() => navigate(href('/play', { scenario: id, run: saved.id }))} className={btnClass('quiet', 'lg')}>
            Watch a finished one
          </button>
        )}
        <button type="button" onClick={onWrite} className={btnClass('ghost', 'lg')}>Write your own instead</button>
      </div>
      <p className="mt-3 text-xs text-mute">A new story takes up to a minute to open its first scene.</p>
    </div>
  );
}
