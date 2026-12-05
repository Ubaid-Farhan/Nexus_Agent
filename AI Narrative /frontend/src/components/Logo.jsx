import Link from '../components/Link';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-display font-extrabold tracking-tight text-bone">
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#e8336d" />
        <path d="M8 22V10l8 7 8-7v12" fill="none" stroke="#0d0c13" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="whitespace-nowrap text-[0.95rem] sm:text-base">AI Narrative Engine</span>
    </Link>
  );
}
