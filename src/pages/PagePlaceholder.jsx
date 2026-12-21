export default function PagePlaceholder({ title, description }) {
  return (
    <section className="glass rounded-2xl p-6 sm:p-8 space-y-2">
      <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
      <p className="text-sm text-[var(--text-muted)] max-w-2xl">{description}</p>
    </section>
  );
}