const TONES = {
  purple: 'bg-brand-purple/15 text-brand-purple dark:text-brand-purple-bright border-brand-purple/30',
  cyan: 'bg-brand-cyan/15 text-brand-cyan dark:text-brand-cyan-bright border-brand-cyan/30',
  green: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  amber: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  red: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
  neutral: 'bg-black/5 dark:bg-white/10 text-[var(--text-muted)] border-[var(--border-subtle)]',
};

export default function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}