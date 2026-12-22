import { useState } from 'react';
import { Bell, Check, LockKeyhole, LogOut, Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { supabase } from '../lib/supabase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const preferenceKey = 'cg-notification-preferences';
const readPreferences = () => {
  try { return { activity: true, community: true, ...(JSON.parse(localStorage.getItem(preferenceKey) || '{}')) }; }
  catch { return { activity: true, community: true }; }
};

export default function Settings() {
  const { user, profile, signOut } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [accountFeedback, setAccountFeedback] = useState('');
  const [signingOut, setSigningOut] = useState(false);
  const [preferences, setPreferences] = useState(readPreferences);

  const handleSignOut = async () => {
    setSigningOut(true);
    setAccountFeedback('');
    try {
      const { error } = await signOut();
      if (error) throw error;
    } catch (error) {
      setAccountFeedback(error.message || 'Could not sign out. Please try again.');
    } finally {
      setSigningOut(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault(); setFeedback(null);
    if (password.length < 8) { setFeedback({ type: 'error', text: 'Use at least 8 characters for your password.' }); return; }
    if (password !== confirmPassword) { setFeedback({ type: 'error', text: 'The passwords do not match.' }); return; }
    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) setFeedback({ type: 'error', text: error.message || 'Could not update your password.' });
    else { setPassword(''); setConfirmPassword(''); setFeedback({ type: 'success', text: 'Your password has been updated.' }); }
  };
  const setPreference = (name, value) => {
    const next = { ...preferences, [name]: value }; setPreferences(next); localStorage.setItem(preferenceKey, JSON.stringify(next));
  };

  return <div className="mx-auto max-w-4xl space-y-6">
    <header><p className="text-sm font-medium text-brand-purple">Make it yours</p><h1 className="mt-1 text-3xl font-bold">Settings</h1><p className="mt-2 text-[var(--text-muted)]">Manage your account and preferences.</p></header>
    <Card><div className="flex flex-col gap-4 sm:flex-row sm:items-center"><div className="flex-1"><h2 className="text-lg font-semibold">Account</h2><p className="mt-2 text-sm text-[var(--text-muted)]">{user?.email || 'No email available'}</p><Badge tone="purple" className="mt-3">{profile?.role || 'member'}</Badge></div><Button variant="secondary" onClick={handleSignOut} disabled={signingOut}><LogOut className="h-4 w-4" />{signingOut ? 'Signing out…' : 'Sign out'}</Button></div>{accountFeedback && <p role="status" className="mt-3 text-sm text-rose-500">{accountFeedback}</p>}</Card>
    <Card><div className="flex items-center gap-3"><div className="rounded-xl bg-brand-purple/10 p-3 text-brand-purple"><LockKeyhole className="h-5 w-5" /></div><div><h2 className="text-lg font-semibold">Change password</h2><p className="text-sm text-[var(--text-muted)]">Choose a strong password you haven’t used before.</p></div></div><form onSubmit={changePassword} className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">New password<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-4 py-3 outline-none focus:border-brand-purple" /></label><label className="text-sm font-medium">Confirm password<input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} autoComplete="new-password" minLength={8} className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-4 py-3 outline-none focus:border-brand-purple" /></label><div className="sm:col-span-2">{feedback && <p role="status" className={`mb-3 text-sm ${feedback.type === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>{feedback.text}</p>}<Button type="submit" disabled={saving}>{saving ? 'Updating…' : 'Update password'}</Button></div></form></Card>
    <Card><div className="flex items-center gap-3"><div className="rounded-xl bg-brand-cyan/10 p-3 text-brand-cyan"><Bell className="h-5 w-5" /></div><div><h2 className="text-lg font-semibold">Preferences</h2><p className="text-sm text-[var(--text-muted)]">Saved on this device.</p></div></div><div className="mt-5 divide-y divide-[var(--border-subtle)]"><div className="flex items-center justify-between gap-4 py-4"><div className="flex items-center gap-3">{theme === 'dark' ? <Moon className="h-4 w-4 text-brand-purple" /> : <Sun className="h-4 w-4 text-amber-500" />}<div><p className="text-sm font-medium">Appearance</p><p className="text-xs text-[var(--text-muted)]">Currently {theme} mode</p></div></div><Button variant="secondary" size="sm" onClick={toggleTheme}>Switch to {theme === 'dark' ? 'light' : 'dark'}</Button></div>{[['activity', 'Activity updates', 'Updates about your community activity.'], ['community', 'Community notifications', 'General community announcements and highlights.']].map(([id, title, description]) => <div key={id} className="flex items-center justify-between gap-4 py-4"><div><p className="text-sm font-medium">{title}</p><p className="text-xs text-[var(--text-muted)]">{description}</p></div><button type="button" role="switch" aria-checked={preferences[id]} aria-label={title} onClick={() => setPreference(id, !preferences[id])} className={`relative h-6 w-11 rounded-full transition ${preferences[id] ? 'bg-brand-purple' : 'bg-black/20 dark:bg-white/20'}`}><span className={`absolute top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white transition ${preferences[id] ? 'left-6' : 'left-1'}`}>{preferences[id] && <Check className="h-3 w-3 text-brand-purple" />}</span></button></div>)}</div></Card>
  </div>;
}
