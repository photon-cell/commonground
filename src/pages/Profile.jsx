import { useEffect, useState } from 'react';
import { CalendarDays, Heart, MessageSquare, Save, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [name, setName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [counts, setCounts] = useState({ posts: null, comments: null });

  useEffect(() => setName(profile?.full_name || ''), [profile?.full_name]);
  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    Promise.all([
      supabase.from('posts').select('id', { count: 'exact', head: true }).eq('author_id', user.id),
      supabase.from('comments').select('id', { count: 'exact', head: true }).eq('author_id', user.id),
    ]).then(([posts, comments]) => {
      if (active) setCounts({ posts: posts.error ? null : posts.count, comments: comments.error ? null : comments.count });
    }).catch(() => { if (active) setCounts({ posts: null, comments: null }); });
    return () => { active = false; };
  }, [user?.id]);

  const saveProfile = async (event) => {
    event.preventDefault();
    if (!user?.id) {
      setFeedback({ type: 'error', text: 'Sign in to update your profile.' });
      return;
    }
    const fullName = name.trim();
    if (!fullName) { setFeedback({ type: 'error', text: 'Please enter your full name.' }); return; }
    setSaving(true); setFeedback(null);
    try {
      const { error } = await supabase.from('profiles').update({ full_name: fullName }).eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      setFeedback({ type: 'success', text: 'Your profile has been updated.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message || 'Could not save your profile.' });
    } finally {
      setSaving(false);
    }
  };

  const joined = profile?.created_at ? new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : '—';
  const email = user?.email || 'No email available';
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header><p className="text-sm font-medium text-brand-purple">Your account</p><h1 className="mt-1 text-3xl font-bold">Profile</h1><p className="mt-2 text-[var(--text-muted)]">Your details and community contributions.</p></header>
      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-purple to-brand-cyan text-3xl font-bold text-white">{(profile?.full_name || email).trim().charAt(0).toUpperCase() || <UserRound />}</div>
        <div className="min-w-0 flex-1"><h2 className="truncate text-2xl font-semibold">{profile?.full_name || 'Community member'}</h2><p className="mt-1 truncate text-sm text-[var(--text-muted)]">{email}</p><div className="mt-3 flex flex-wrap items-center gap-2"><Badge tone="purple">{profile?.role || 'member'}</Badge><span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]"><CalendarDays className="h-3.5 w-3.5" /> Member since {joined}</span></div></div>
      </Card>
      <Card><h2 className="text-lg font-semibold">Edit profile</h2><p className="mt-1 text-sm text-[var(--text-muted)]">Keep your name up to date for the community.</p><form onSubmit={saveProfile} className="mt-5 space-y-4"><label className="block text-sm font-medium">Full name<input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-4 py-3 outline-none focus:border-brand-purple" /></label>{feedback && <p role="status" className={`text-sm ${feedback.type === 'error' ? 'text-rose-500' : 'text-emerald-500'}`}>{feedback.text}</p>}<Button type="submit" disabled={saving}><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save changes'}</Button></form></Card>
      <div className="grid gap-4 sm:grid-cols-2"><Card className="flex items-center gap-3"><div className="rounded-xl bg-brand-purple/10 p-3 text-brand-purple"><MessageSquare className="h-5 w-5" /></div><div><p className="text-sm text-[var(--text-muted)]">Posts shared</p><p className="text-xl font-semibold">{counts.posts ?? '—'}</p></div></Card><Card className="flex items-center gap-3"><div className="rounded-xl bg-brand-cyan/10 p-3 text-brand-cyan"><Heart className="h-5 w-5" /></div><div><p className="text-sm text-[var(--text-muted)]">Comments added</p><p className="text-xl font-semibold">{counts.comments ?? '—'}</p></div></Card></div>
    </div>
  );
}
