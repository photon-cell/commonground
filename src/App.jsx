import ThemeToggle from './components/ui/ThemeToggle';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
      <div className="glass rounded-2xl p-8 max-w-md w-full text-center space-y-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-brand-purple to-brand-cyan bg-clip-text text-transparent">
          CommonGround
        </h1>
        <p className="text-sm opacity-75">
          Don&apos;t just report problems. Help solve them.
        </p>
        <ThemeToggle />
      </div>
    </div>
  );
}