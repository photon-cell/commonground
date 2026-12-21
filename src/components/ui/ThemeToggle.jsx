import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark and light theme"
      className="glass inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition hover:border-brand-purple/50 cursor-pointer"
    >
      {theme === 'dark' ? (
        <>
          <Sun className="h-4 w-4 text-brand-cyan-bright" />
          <span>Light</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-brand-purple" />
          <span>Dark</span>
        </>
      )}
    </button>
  );
}