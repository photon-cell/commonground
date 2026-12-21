export default function Card({ className = '', hover = false, children, ...props }) {
  return (
    <div
      className={`glass rounded-2xl p-5 sm:p-6 ${
        hover ? 'transition hover:border-brand-purple/40 hover:-translate-y-0.5' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}