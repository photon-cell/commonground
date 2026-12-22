import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  ArrowRight,
  HandHelping,
  HeartHandshake,
  MapPin,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';

const URGENCY_TONE = {
  low: 'emerald',
  medium: 'purple',
  high: 'amber',
  critical: 'rose',
};

const SEVERITY_TONE = {
  low: 'emerald',
  medium: 'amber',
  high: 'rose',
  critical: 'rose',
};

export default function Home() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    posts: 0,
    problems: 0,
    requests: 0,
    offers: 0,
    matches: 0,
  });
  const [recentProblems, setRecentProblems] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);

      const [
        postsCountRes,
        problemsCountRes,
        requestsCountRes,
        offersCountRes,
        matchesCountRes,
        problemsRes,
        requestsRes,
        postsRes,
      ] = await Promise.all([
        supabase.from('posts').select('id', { count: 'exact', head: true }),
        supabase.from('problems').select('id', { count: 'exact', head: true }),
        supabase.from('help_requests').select('id', { count: 'exact', head: true }),
        supabase.from('help_offers').select('id', { count: 'exact', head: true }),
        supabase.from('help_matches').select('id', { count: 'exact', head: true }),
        supabase
          .from('problems')
          .select('id, title, category, severity, location_name, votes_count, created_at')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('help_requests')
          .select('id, title, category, urgency, location_name, author_id, created_at')
          .order('created_at', { ascending: false })
          .limit(3),
        supabase
          .from('posts')
          .select('id, title, created_at')
          .order('created_at', { ascending: false })
          .limit(3),
      ]);

      setStats({
        posts: postsCountRes.count ?? 0,
        problems: problemsCountRes.count ?? 0,
        requests: requestsCountRes.count ?? 0,
        offers: offersCountRes.count ?? 0,
        matches: matchesCountRes.count ?? 0,
      });

      setRecentProblems(problemsRes.data || []);
      setRecentPosts(postsRes.data || []);

      // Two-step profile lookup for recent help requests
      const reqRows = requestsRes.data || [];
      const authorIds = [...new Set(reqRows.map((r) => r.author_id).filter(Boolean))];
      let profileMap = {};
      if (authorIds.length > 0) {
        const { data: profilesData } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', authorIds);
        profileMap = Object.fromEntries((profilesData || []).map((p) => [p.id, p.full_name]));
      }
      setRecentRequests(
        reqRows.map((r) => ({
          ...r,
          author_name: profileMap[r.author_id] || 'Member',
        }))
      );

      setLoading(false);
    };

    fetchDashboard();
  }, []);

  const statCards = [
    {
      label: 'Reported Problems',
      value: stats.problems,
      icon: AlertTriangle,
      to: '/problems',
      accent: 'text-rose-500',
    },
    {
      label: 'Help Requests',
      value: stats.requests,
      icon: HandHelping,
      to: '/help',
      accent: 'text-brand-purple',
    },
    {
      label: 'Help Offers',
      value: stats.offers,
      icon: HeartHandshake,
      to: '/help',
      accent: 'text-emerald-500',
    },
    {
      label: 'Community Posts',
      value: stats.posts,
      icon: MessageSquare,
      to: '/community',
      accent: 'text-cyan-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero / Welcome */}
      <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight">
            {user
              ? `Welcome back${profile?.full_name ? `, ${profile.full_name}` : ''}`
              : 'Welcome to CommonGround Nepal'}
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Track local issues, connect with neighbors, and exchange help across your community.
            {stats.matches > 0 ? ` ${stats.matches} help match${stats.matches === 1 ? '' : 'es'} made so far.` : ''}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link to="/problems">
            <Button>
              <MapPin className="h-4 w-4" />
              Report Problem
            </Button>
          </Link>
          <Link to="/help">
            <Button variant="secondary">
              <Plus className="h-4 w-4" />
              Help Exchange
            </Button>
          </Link>
        </div>
      </Card>

      {/* Live Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map(({ label, value, icon: Icon, to, accent }) => (
          <Link key={label} to={to} className="group block">
            <Card className="flex items-center justify-between transition group-hover:border-brand-purple/60">
              <div className="space-y-1">
                <p className="text-xs font-medium text-[var(--text-muted)]">{label}</p>
                <p className="text-2xl font-bold tracking-tight">
                  {loading ? '—' : value}
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-subtle)] p-2.5">
                <Icon className={`h-5 w-5 ${accent}`} />
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Recent Problems */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Latest Problem Reports</h3>
            <Link
              to="/problems"
              className="flex items-center gap-1 text-xs font-medium text-brand-purple hover:underline dark:text-brand-cyan-bright"
            >
              View map <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-[var(--text-muted)]">Loading...</p>
          ) : recentProblems.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No problems reported yet.</p>
          ) : (
            <div className="space-y-3">
              {recentProblems.map((problem) => (
                <div
                  key={problem.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium">{problem.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {problem.location_name || 'Nepal'} · {problem.votes_count ?? 0} votes
                    </p>
                  </div>
                  <Badge tone={SEVERITY_TONE[problem.severity] || 'purple'}>
                    {problem.severity || 'medium'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Recent Help Requests */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold">Latest Help Requests</h3>
            <Link
              to="/help"
              className="flex items-center gap-1 text-xs font-medium text-brand-purple hover:underline dark:text-brand-cyan-bright"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-[var(--text-muted)]">Loading...</p>
          ) : recentRequests.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No help requests posted yet.</p>
          ) : (
            <div className="space-y-3">
              {recentRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="truncate text-sm font-medium">{req.title}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {req.location_name || 'Nepal'} · by {req.author_name}
                    </p>
                  </div>
                  <Badge tone={URGENCY_TONE[req.urgency] || 'purple'}>
                    {req.urgency || 'medium'}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Community Posts */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold">Recent Community Posts</h3>
          <Link
            to="/community"
            className="flex items-center gap-1 text-xs font-medium text-brand-purple hover:underline dark:text-brand-cyan-bright"
          >
            Open hub <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-[var(--text-muted)]">Loading...</p>
        ) : recentPosts.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">No community posts yet.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {recentPosts.map((post) => (
              <Link
                key={post.id}
                to="/community"
                className="rounded-xl border border-[var(--border-subtle)] p-3 transition hover:border-brand-purple/60"
              >
                <p className="truncate text-sm font-medium">{post.title || 'Community update'}</p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {post.created_at ? new Date(post.created_at).toLocaleDateString() : ''}
                </p>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}