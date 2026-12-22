import { useEffect, useMemo, useState } from 'react';
import { Bell, CheckCheck, HandHeart, HandHelping, Link2, MapPin, MessageSquareText, Newspaper } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const filters = ['All', 'Unread', 'Activity'];
const keyFor = (id) => `cg-read-activity-${id}`;
const activityTypes = {
  post: { label: 'Community', icon: Newspaper },
  comment: { label: 'Community', icon: MessageSquareText },
  problem: { label: 'Problem', icon: MapPin },
  request: { label: 'Help Request', icon: HandHeart },
  offer: { label: 'Help Offer', icon: HandHelping },
  match: { label: 'Match', icon: Link2 },
  notification: { label: 'Notification', icon: Bell },
};

function readStoredIds(id) {
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(id)) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function storeIds(id, ids) {
  try {
    localStorage.setItem(keyFor(id), JSON.stringify(ids));
  } catch {
    // The feed still works for this session when storage is unavailable.
  }
}

async function fetchRows(table, query) {
  try {
    const { data, error } = await query;
    if (error) {
      console.error(`Error loading ${table} activity:`, error);
      return [];
    }
    return data || [];
  } catch (error) {
    console.error(`Error loading ${table} activity:`, error);
    return [];
  }
}

async function loadActivity(userId) {
  const [posts, ownComments, notifications, ownRequests, ownOffers, problems, matchesAsHelper] = await Promise.all([
    fetchRows('posts', supabase.from('posts').select('id, title, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(100)),
    fetchRows('comments', supabase.from('comments').select('id, post_id, content, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(20)),
    fetchRows('notifications', supabase.from('notifications').select('id, type, title, message, is_read, created_at').eq('user_id', userId).order('created_at', { ascending: false }).limit(100)),
    fetchRows('help_requests', supabase.from('help_requests').select('id, title, status, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(100)),
    fetchRows('help_offers', supabase.from('help_offers').select('id, title, status, created_at').eq('author_id', userId).order('created_at', { ascending: false }).limit(100)),
    fetchRows('problems', supabase.from('problems').select('*').eq('reporter_id', userId).order('created_at', { ascending: false }).limit(100)),
    fetchRows('help_matches', supabase.from('help_matches').select('id, request_id, status, created_at').eq('helper_id', userId).order('created_at', { ascending: false }).limit(20)),
  ]);
  const [postComments, matchesOnRequests, matchesOnOffers] = await Promise.all([
    posts.length
      ? fetchRows('comments', supabase.from('comments').select('id, post_id, content, created_at').in('post_id', posts.map((post) => post.id)).order('created_at', { ascending: false }).limit(20))
      : [],
    ownRequests.length
      ? fetchRows('help_matches', supabase.from('help_matches').select('id, request_id, status, created_at').in('request_id', ownRequests.map((request) => request.id)).order('created_at', { ascending: false }).limit(20))
      : [],
    ownOffers.length
      ? fetchRows('help_matches', supabase.from('help_matches').select('id, request_id, status, created_at').in('offer_id', ownOffers.map((offer) => offer.id)).order('created_at', { ascending: false }).limit(20))
      : [],
  ]);
  const comments = [...new Map([...ownComments, ...postComments].map((comment) => [comment.id, comment])).values()];
  const matches = [...new Map([...matchesAsHelper, ...matchesOnRequests, ...matchesOnOffers].map((match) => [match.id, match])).values()];
  const postTitles = new Map(posts.map((post) => [post.id, post.title]));
  const requestTitles = new Map(ownRequests.map((request) => [request.id, request.title]));
  return [
    ...notifications.map((item) => ({
      id: item.id, kind: item.type === 'comment' ? 'comment' : 'notification',
      type: item.type, title: item.title, detail: item.message,
      created_at: item.created_at, is_read: item.is_read, persisted: true,
    })),
    ...posts.map((post) => ({
      id: `post-${post.id}`, kind: 'post', title: 'You shared a community post',
      detail: post.title, created_at: post.created_at,
    })),
    ...comments.map((comment) => ({
      id: `comment-${comment.id}`, kind: 'comment',
      title: postTitles.has(comment.post_id) ? 'Comment on your post' : 'You joined a discussion',
      detail: comment.content, created_at: comment.created_at,
    })),
    ...problems.map((problem) => ({
      id: `problem-${problem.id}`, kind: 'problem', title: 'Your problem report',
      detail: `${problem.title} · ${problem.status || 'reported'}`,
      created_at: problem.updated_at && new Date(problem.updated_at) > new Date(problem.created_at)
        ? problem.updated_at : problem.created_at,
    })),
    ...ownRequests.map((request) => ({
      id: `request-${request.id}`, kind: 'request', title: 'You requested help',
      detail: `${request.title} · ${request.status}`, created_at: request.created_at,
    })),
    ...ownOffers.map((offer) => ({
      id: `offer-${offer.id}`, kind: 'offer', title: 'You offered help',
      detail: `${offer.title} · ${offer.status}`, created_at: offer.created_at,
    })),
    ...matches.map((match) => ({
      id: `match-${match.id}`, kind: 'match', title: 'Help Exchange match',
      detail: `${requestTitles.get(match.request_id) || 'Help request'} · ${match.status}`,
      created_at: match.created_at,
    })),
  ].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export default function Notifications() {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!userId) {
      setItems([]);
      setReadIds([]);
      setLoading(false);
      return;
    }
    let active = true;
    let request = 0;
    setReadIds(readStoredIds(userId));
    setLoading(true);
    setFeedback('');
    const load = async () => {
      const current = ++request;
      try {
        const activity = await loadActivity(userId);
        if (active && current === request) {
          setItems(activity);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error loading activity feed:', error);
        if (active && current === request) {
          setItems([]);
          setLoading(false);
          setFeedback('Activity could not be loaded. Please try again later.');
        }
      }
    };
    load();
    const channel = supabase.channel(`notifications-${userId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}`,
      }, load).subscribe();
    const timer = window.setInterval(load, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const isRead = (item) => item.is_read || readIds.includes(item.id);
  const unreadCount = items.filter((item) => !isRead(item)).length;
  const visibleItems = useMemo(() => items.filter((item) => {
    if (filter === 'Unread') return !item.is_read && !readIds.includes(item.id);
    if (filter === 'Activity') return !['announcement', 'community_announcement'].includes(item.type);
    return true;
  }), [items, filter, readIds]);

  const markRead = async (ids) => {
    if (!userId || !ids.length) return;
    setFeedback('');
    const persistedIds = items.filter((item) => item.persisted && ids.includes(item.id)).map((item) => item.id);
    let localIds = ids;
    if (persistedIds.length) {
      try {
        const { error } = await supabase.from('notifications').update({ is_read: true })
          .eq('user_id', userId).in('id', persistedIds);
        if (!error) {
          setItems((previous) => previous.map((item) => persistedIds.includes(item.id) ? { ...item, is_read: true } : item));
          localIds = ids.filter((id) => !persistedIds.includes(id));
        } else {
          console.error('Error marking notifications as read:', error);
          setFeedback('Read status was saved on this device only.');
        }
      } catch (error) {
        console.error('Error marking notifications as read:', error);
        // Keep a local read marker if the update is unavailable.
        setFeedback('Read status was saved on this device only.');
      }
    }
    if (!localIds.length) return;
    setReadIds((previous) => {
      const next = [...new Set([...previous, ...localIds])];
      storeIds(userId, next);
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-purple">Stay in the loop</p>
          <h1 className="mt-1 text-3xl font-bold">Notifications</h1>
          <p className="mt-2 text-[var(--text-muted)]">A recap of your recent community activity.</p>
        </div>
        <Button variant="secondary" onClick={() => markRead(items.filter((item) => !isRead(item)).map((item) => item.id))} disabled={!unreadCount}>
          <CheckCheck className="h-4 w-4" />Mark all as read
        </Button>
      </header>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
        {filters.map((value) => (
          <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
            className={`rounded-full border px-4 py-2 text-sm transition ${filter === value ? 'border-brand-purple bg-brand-purple/15 text-brand-purple dark:text-brand-purple-bright' : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'}`}>
            {value}{value === 'Unread' && unreadCount > 0 ? ` · ${unreadCount}` : ''}
          </button>
        ))}
      </div>
      {feedback && <p role="status" className="text-sm text-[var(--text-muted)]">{feedback}</p>}
      {loading ? (
        <div className="space-y-3" aria-label="Loading activity" aria-busy="true">
          {[0, 1, 2].map((n) => <Card key={n} className="animate-pulse">
            <div className="h-4 w-1/3 rounded bg-black/10 dark:bg-white/10" />
            <div className="mt-3 h-3 w-2/3 rounded bg-black/10 dark:bg-white/10" />
          </Card>)}
        </div>
      ) : visibleItems.length ? (
        <div className="space-y-3">
          {visibleItems.map((item) => {
            const read = isRead(item);
            const { icon: Icon, label } = activityTypes[item.kind] || activityTypes.notification;
            return <Card key={item.id} className="flex gap-4">
              <div className="mt-0.5 self-start rounded-xl bg-brand-purple/10 p-3 text-brand-purple"><Icon className="h-5 w-5" /></div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{item.title}</h2><Badge tone="purple">{label}</Badge>{!read && <Badge tone="cyan">New</Badge>}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-[var(--text-muted)]">{item.detail}</p>
                <p className="mt-3 text-xs text-[var(--text-muted)]">{new Date(item.created_at).toLocaleString()}</p>
              </div>
              {!read && <button type="button" onClick={() => markRead([item.id])} className="self-start rounded-lg px-2 py-1 text-xs text-brand-purple hover:bg-brand-purple/10">Mark read</button>}
            </Card>;
          })}
        </div>
      ) : (
        <Card className="py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-purple/10 text-brand-purple"><Bell className="h-6 w-6" /></div>
          <h2 className="font-semibold">{filter === 'Unread' ? 'You’re all caught up' : 'No activity yet'}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-muted)]">
            {filter === 'Unread' ? 'There are no unread updates right now.' : 'Your recent community updates will show up here.'}
          </p>
        </Card>
      )}
    </div>
  );
}
