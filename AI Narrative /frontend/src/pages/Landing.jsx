import { useEffect, useState } from 'react';
import { useScenarios } from '../hooks/useScenarios';
import Link from '../components/Link';
import Logo from '../components/Logo';
import { btnClass } from '../lib/ui';
import Hero from '../components/landing/Hero';
import Worlds from '../components/landing/Worlds';
import Pipeline from '../components/landing/Pipeline';
import Studio from '../components/landing/Studio';
import Features from '../components/landing/Features';
import Intro from '../components/landing/Intro';

function Nav() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 24);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <header className={`fixed top-0 inset-x-0 z-40 transition-colors ${solid ? 'bg-ink/90 backdrop-blur border-b border-white/8' : ''}`}>
      <nav className="mx-auto max-w-6xl h-16 px-5 md:px-8 flex items-center justify-between" aria-label="Main">
        <Logo />
        <div className="flex items-center gap-1 md:gap-2 text-sm">
          <a href="#worlds" className="px-3 py-2 text-bone/80 hover:text-white">Worlds</a>
          <a href="#how" className="hidden sm:block px-3 py-2 text-bone/80 hover:text-white">How it works</a>
          <a href="#studio" className="hidden sm:block px-3 py-2 text-bone/80 hover:text-white">Studio</a>
          <Link to="/create" className={btnClass('primary', 'sm')}>Write a story</Link>
        </div>
      </nav>
    </header>
  );
}

export default function Landing() {
  const { status, scenarios, retry } = useScenarios();
  useEffect(() => { document.title = 'AI Narrative Engine'; }, []);
  return (
    <div className="bg-ink text-bone">
      <a href="#worlds" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-ink focus:p-2">Skip to worlds</a>
      <Intro ready={status !== 'loading'} />
      <Nav />
      <main>
        <Hero status={status} scenarios={scenarios} onRetry={retry} />
        <Worlds status={status} scenarios={scenarios} onRetry={retry} />
        <Pipeline scenarios={scenarios} />
        <Studio />
        <Features />
      </main>
      <footer className="border-t border-white/8 py-10">
        <div className="mx-auto max-w-6xl px-5 md:px-8 flex flex-wrap items-center justify-between gap-4 text-sm text-mute">
          <Logo />
          <p>Seeds, casts and a Director. Any story.</p>
          <Link to="/admin" className="hover:text-bone">Studio</Link>
        </div>
      </footer>
    </div>
  );
}
