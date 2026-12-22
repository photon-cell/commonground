import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AlertCircle, LoaderCircle, MapPin, Save, Trash2, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const ACTIVITY_TABS = [
  { key: 'problems', label: 'Problem Reports' },
  { key: 'requests', label: 'Help Requests' },
  { key: 'offers', label: 'Help Offers' },
  { key: 'matches', label: 'My Matches' },
  { key: 'posts', label: 'Posts' },
];

const EMPTY_ACTIVITY = { problems: [], requests: [], offers: [], matches: [], posts: [] };
const fieldClass = 'w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)]/60 px-3 py-2.5 text-sm text-[var(--text-primary)] outline-none transition focus:border-brand-purple';

function getActivityDetails(tab, item) {
  const location = item.location_name || item.location_label || item.location;
  const meta = [item.category, item.status, location, item.created_at && new Date(item.created_at).toLocaleDateString()].filter(Boolean);
  if (tab === 'matches') {
    return {
      title: item.request_title || 'Help request match',
      meta: [item.status, item.request_location, item.created_at && new Date(item.created_at).toLocaleDateString()].filter(Boolean),
    };
  }
  return { title: item.title || 'Untitled activity', meta };
}

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState({ full_name: '', location_name: '', bio: '' });
  const [activity, setActivity] = useState(EMPTY_ACTIVITY);
  const [activeTab, setActiveTab] = useState('problems');
  const [loadingActivity, setLoadingActivity] = useState(false);
  const [activityError, setActivityError] = useState('');
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    setForm({
      full_name: profile?.full_name || '',
      location_name: profile?.location_name || profile?.location || '',
      bio: profile?.bio || '',
    });
  }, [profile]);

  const loadActivity = useCallback(async () => {
    if (!user) return;
    setLoadingActivity(true);
    setActivityError('');
    const results = await Promise.all([
      supabase.from('problems').select('id, title, category, status, location_name, created_at').eq('reporter_id', user.id).order('created_at', { ascending: false }),
      supabase.from('help_requests').select('id, title, category, status, location_name, created_at').eq('author_id', user.id).order('created_at', { ascending: false }),
      supabase.from('help_offers').select('id, title, category, status, location_name, created_at').eq('author_id', user.id).order('created_at', { ascending: false }),
      supabase.from('help_matches').select('id, request_id, status, created_at').eq('helper_id', user.id).order('created_at', { ascending: false }),
      supabase.from('posts').select('id, title, category, created_at').eq('author_id', user.id).order('created_at', { ascending: false }),
    ]);
    const [problems, requests, offers, matches, posts] = results;
    const failed = results.find((result) => result.error);
    if (failed) {
      setActivityError(failed.error.message);
      setLoadingActivity(false);
      return;
    }

    let enrichedMatches = matches.data || [];
    const requestIds = [...new Set(enrichedMatches.map((match) => match.request_id).filter(Boolean))];
    if (requestIds.length) {
      const { data: requestRows, error } = await supabase
        .from('help_requests')
        .select('id, title, location_name')
        .in('id', requestIds);
      if (error) setActivityError(error.message);
      const requestById = new Map((requestRows || []).map((request) => [request.id, request]));
      enrichedMatches = enrichedMatches.map((match) => ({
        ...match,
        request_title: requestById.get(match.request_id)?.title,
        request_location: requestById.get(match.request_id)?.location_name,
      }));
    }
    setActivity({ problems: problems.data || [], requests: requests.data || [], offers: offers.data || [], matches: enrichedMatches, posts: posts.data || [] });
    setLoadingActivity(false);
  }, [user]);

  useEffect(() => {
    loadActivity();
  }, [loadActivity]);

  const handleSave = async (event) => {
    event.preventDefault();
    if (!user) return;
    setSaving(true);
    setFeedback(null);
    const { error } = await supabase.from('profiles').update({
      full_name: form.full_name.trim(),
      location_name: form.location_name.trim(),
      bio: form.bio.trim(),
      updated_at: new Date().toISOString(),
    }).eq('id', user.id);
    setSaving(false);
    if (error) {
      setFeedback({ type: 'error', message: error.message });
      return;
    }
    await refreshProfile();
    setFeedback({ type: 'success', message: 'Profile saved.' });
  };

  const handleDelete = async (tab, id) => {
    const tableByTab = { problems: 'problems', requests: 'help_requests', offers: 'help_offers', matches: 'help_matches', posts: 'posts' };
    setDeletingId(id);
    setActivityError('');
    const { error } = await supabase.from(tableByTab[tab]).delete().eq('id', id);
    setDeletingId(null);
    if (error) {
      setActivityError(error.message);
      return;
    }
    setActivity((current) => ({ ...current, [tab]: current[tab].filter((item) => item.id !== id) }));
  };

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[55vh] max-w-lg items-center">
        <Card className="w-full text-center">
          <UserRound className="mx-auto mb-3 h-10 w-10 text-brand-purple" />
          <h2 className="text-xl font-semibold">Sign in to view your profile</h2>
          <p className="mt-2 text-sm text-[var(--text-muted)]">Your profile details and community activity will appear here.</p>
          <Link to="/login" className="mt-5 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand-purple to-brand-purple-bright px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:opacity-90">Sign In</Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-purple">Your CommonGround</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Profile & activity</h2>
        <p className="mt-1 text-sm text-[var(--text-muted)]">Manage your details and see what you’ve contributed to the community.</p>
      </div>

      <Card>
        <div className="mb-5 flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-purple/20 to-brand-cyan/20 text-brand-purple dark:text-brand-cyan-bright">
            <UserRound className="h-7 w-7" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-semibold">{form.full_name || 'Community Member'}</h3>
            <p className="truncate text-sm text-[var(--text-muted)]">{user.email}</p>
          </div>
          {profile?.role && <Badge tone="purple" className="capitalize">{profile.role}</Badge>}
          {form.location_name && <Badge tone="cyan"><MapPin className="h-3 w-3" />{form.location_name}</Badge>}
        </div>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium">Full name
              <input className={fieldClass} value={form.full_name} onChange={(event) => setForm({ ...form, full_name: event.target.value })} maxLength={120} autoComplete="name" />
            </label>
            <label className="space-y-1.5 text-sm font-medium">Location
              <input className={fieldClass} value={form.location_name} onChange={(event) => setForm({ ...form, location_name: event.target.value })} maxLength={160} placeholder="City or community" autoComplete="address-level2" />
            </label>
          </div>
          <label className="block space-y-1.5 text-sm font-medium">About you
            <textarea className={`${fieldClass} min-h-24 resize-y`} value={form.bio} onChange={(event) => setForm({ ...form, bio: event.target.value })} maxLength={1000} placeholder="A little about you and how you’d like to contribute…" />
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={saving}><Save className="h-4 w-4" />{saving ? 'Saving…' : 'Save Profile'}</Button>
            {feedback && <p role="status" className={`text-sm ${feedback.type === 'error' ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-300'}`}>{feedback.message}</p>}
          </div>
        </form>
      </Card>

      <section aria-labelledby="activity-heading" className="space-y-4">
        <div>
          <h3 id="activity-heading" className="text-xl font-semibold">Your activity</h3>
          <p className="mt-1 text-sm text-[var(--text-muted)]">Manage your reports, requests, offers, matches, and posts.</p>
        </div>
        <div className="flex gap-2 overflow-x-auto border-b border-[var(--border-subtle)] pb-2" role="tablist" aria-label="Profile activity">
          {ACTIVITY_TABS.map((tab) => (
            <button key={tab.key} type="button" role="tab" aria-selected={activeTab === tab.key} onClick={() => setActiveTab(tab.key)} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${activeTab === tab.key ? 'bg-brand-purple/15 text-brand-purple dark:text-brand-cyan-bright' : 'text-[var(--text-muted)] hover:bg-black/5 dark:hover:bg-white/5'}`}>
              {tab.label}<Badge>{activity[tab.key].length}</Badge>
            </button>
          ))}
        </div>
        <div role="tabpanel" aria-label={ACTIVITY_TABS.find((tab) => tab.key === activeTab)?.label}>
          {activityError && <div role="alert" className="mb-3 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{activityError}</div>}
          {loadingActivity ? (
            <Card className="flex items-center justify-center gap-2 py-8 text-sm text-[var(--text-muted)]"><LoaderCircle className="h-4 w-4 animate-spin" />Loading activity…</Card>
          ) : activity[activeTab].length ? (
            <div className="space-y-3">
              {activity[activeTab].map((item) => {
                const details = getActivityDetails(activeTab, item);
                return (
                  <Card key={item.id} className="flex items-start gap-3 !p-4 sm:!p-5">
                    <div className="min-w-0 flex-1">
                      <h4 className="font-medium">{details.title}</h4>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">{details.meta.join(' · ') || 'Community activity'}</p>
                    </div>
                    <Button type="button" variant="ghost" size="sm" className="text-rose-500 hover:bg-rose-500/10" aria-label={`Delete ${details.title}`} title="Delete activity" disabled={deletingId === item.id} onClick={() => handleDelete(activeTab, item.id)}>
                      {deletingId === item.id ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </Button>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="py-8 text-center text-sm text-[var(--text-muted)]">No {ACTIVITY_TABS.find((tab) => tab.key === activeTab)?.label.toLowerCase()} yet.</Card>
          )}
        </div>
      </section>
    </div>
  );
}
