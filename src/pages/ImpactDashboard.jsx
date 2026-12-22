import { useCallback, useEffect, useMemo, useState } from 'react';
import { Activity, ArrowUpRight, HeartHandshake, MessageSquareText, RefreshCw, Users, CheckCircle2 } from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { supabase } from '../lib/supabase';

const TABLES = {
  problems: 'problems',
  requests: 'help_requests',
  offers: 'help_offers',
  matches: 'help_matches',
  posts: 'posts',
};

const emptyData = {
  counts: { problems: 0, requests: 0, offers: 0, matches: 0, posts: 0 },
  problemCategories: [],
  problemStatuses: [],
  helpCategories: [],
  helpStatuses: [],
  matchStatuses: [],
  postCategories: [],
};

function countBy(rows, column) {
  const grouped = rows.reduce((result, row) => {
    const key = row[column] || 'Uncategorised';
    result[key] = (result[key] || 0) + 1;
    return result;
  }, {});
  return Object.entries(grouped).sort((a, b) => b[1] - a[1]);
}

function MetricCard({ icon: Icon, label, value, detail, tone = 'purple' }) {
  const iconTone = tone === 'cyan' ? 'text-brand-cyan bg-brand-cyan/10' : 'text-brand-purple dark:text-brand-purple-bright bg-brand-purple/10';
  return (
    <Card hover className="relative overflow-hidden">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-[var(--text-muted)]">{label}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)]">{value.toLocaleString()}</p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">{detail}</p>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${iconTone}`}><Icon size={20} aria-hidden="true" /></span>
      </div>
    </Card>
  );
}

function Breakdown({ title, subtitle, items, total, emptyText = 'No activity recorded yet.' }) {
  return (
    <Card>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div><h2 className="font-semibold text-[var(--text-primary)]">{title}</h2><p className="mt-1 text-sm text-[var(--text-muted)]">{subtitle}</p></div>
        <Badge tone="neutral">{total.toLocaleString()} total</Badge>
      </div>
      {items.length ? <div className="space-y-4">
        {items.map(([name, count]) => {
          const percent = total ? Math.round((count / total) * 100) : 0;
          return <div key={name}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm"><span className="capitalize text-[var(--text-primary)]">{name.replaceAll('_', ' ')}</span><span className="text-[var(--text-muted)]">{count} <span className="text-xs">({percent}%)</span></span></div>
            <div className="h-2 overflow-hidden rounded-full bg-black/5 dark:bg-white/10" role="progressbar" aria-label={`${name}: ${percent}%`} aria-valuenow={percent} aria-valuemin="0" aria-valuemax="100"><div className="h-full rounded-full bg-gradient-to-r from-brand-purple to-brand-cyan transition-all" style={{ width: `${percent}%` }} /></div>
          </div>;
        })}
      </div> : <p className="rounded-xl border border-dashed border-[var(--border-subtle)] px-4 py-6 text-center text-sm text-[var(--text-muted)]">{emptyText}</p>}
    </Card>
  );
}

export default function ImpactDashboard() {
  const [data, setData] = useState(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadImpact = useCallback(async () => {
    setLoading(true);
    setError('');
    const [problemCount, requestCount, offerCount, matchCount, postCount, problems, requests, offers, matches, posts] = await Promise.all([
      supabase.from(TABLES.problems).select('id', { count: 'exact', head: true }),
      supabase.from(TABLES.requests).select('id', { count: 'exact', head: true }),
      supabase.from(TABLES.offers).select('id', { count: 'exact', head: true }),
      supabase.from(TABLES.matches).select('id', { count: 'exact', head: true }),
      supabase.from(TABLES.posts).select('id', { count: 'exact', head: true }),
      supabase.from(TABLES.problems).select('category,status'),
      supabase.from(TABLES.requests).select('category,status'),
      supabase.from(TABLES.offers).select('category,status'),
      supabase.from(TABLES.matches).select('status'),
      supabase.from(TABLES.posts).select('category'),
    ]);
    const results = [problemCount, requestCount, offerCount, matchCount, postCount, problems, requests, offers, matches, posts];
    const failed = results.find((result) => result.error);
    if (failed) {
      setError(failed.error.message || 'Some impact data could not be loaded.');
      setLoading(false);
      return;
    }
    setData({
      counts: { problems: problemCount.count ?? 0, requests: requestCount.count ?? 0, offers: offerCount.count ?? 0, matches: matchCount.count ?? 0, posts: postCount.count ?? 0 },
      problemCategories: countBy(problems.data || [], 'category'),
      problemStatuses: countBy(problems.data || [], 'status'),
      helpCategories: countBy([...(requests.data || []), ...(offers.data || [])], 'category'),
      helpStatuses: countBy([...(requests.data || []), ...(offers.data || [])], 'status'),
      matchStatuses: countBy(matches.data || [], 'status'),
      postCategories: countBy(posts.data || [], 'category'),
    });
    setLoading(false);
  }, []);

  useEffect(() => { loadImpact(); }, [loadImpact]);

  const totalHelp = data.counts.requests + data.counts.offers;
  const completedMatches = useMemo(() => data.matchStatuses.find(([status]) => status === 'completed')?.[1] || 0, [data.matchStatuses]);
  const totalProblems = data.counts.problems;

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="cyan"><Activity size={13} /> Community outcomes</Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl">Impact Dashboard</h1>
          <p className="mt-2 max-w-2xl text-[var(--text-muted)]">A live snapshot of the problems surfaced, help exchanged, and conversations building stronger communities.</p>
        </div>
        <Button variant="secondary" onClick={loadImpact} disabled={loading} aria-label="Refresh impact data"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh</Button>
      </header>

      {error && <Card className="border-rose-500/30" role="alert"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="font-medium text-rose-700 dark:text-rose-300">Impact data is temporarily unavailable</p><p className="mt-1 text-sm text-[var(--text-muted)]">{error}</p></div><Button variant="secondary" size="sm" onClick={loadImpact}>Try again</Button></div></Card>}

      {loading ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Loading impact metrics" aria-busy="true">{Array.from({ length: 4 }, (_, index) => <Card key={index} className="animate-pulse"><div className="h-4 w-28 rounded bg-black/10 dark:bg-white/10" /><div className="mt-4 h-8 w-16 rounded bg-black/10 dark:bg-white/10" /><div className="mt-3 h-3 w-36 rounded bg-black/10 dark:bg-white/10" /></Card>)}</div> : !error && <>
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Community impact summary">
          <MetricCard icon={CheckCircle2} label="Problems resolved" value={data.problemStatuses.find(([status]) => status === 'resolved')?.[1] || 0} detail={`of ${totalProblems.toLocaleString()} reports`} />
          <MetricCard icon={HeartHandshake} label="Completed matches" value={completedMatches} detail={`${data.counts.matches.toLocaleString()} total connections`} tone="cyan" />
          <MetricCard icon={Users} label="Help opportunities" value={totalHelp} detail={`${data.counts.requests.toLocaleString()} requests · ${data.counts.offers.toLocaleString()} offers`} />
          <MetricCard icon={MessageSquareText} label="Community posts" value={data.counts.posts} detail="Shared stories and updates" tone="cyan" />
        </section>

        {!totalProblems && !totalHelp && !data.counts.matches && !data.counts.posts && <Card className="text-center"><div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-purple/10 text-brand-purple"><ArrowUpRight size={22} /></div><h2 className="mt-4 font-semibold text-[var(--text-primary)]">Your community story starts here</h2><p className="mx-auto mt-2 max-w-lg text-sm text-[var(--text-muted)]">When people share local challenges, offer a hand, and connect, their collective impact will show up here.</p></Card>}

        <section className="grid gap-4 lg:grid-cols-2" aria-label="Impact breakdowns">
          <Breakdown title="Problems by category" subtitle="What communities are raising" items={data.problemCategories} total={totalProblems} />
          <Breakdown title="Problem progress" subtitle="Reports at each stage" items={data.problemStatuses} total={totalProblems} />
          <Breakdown title="Help exchange" subtitle="Requests and offers by category" items={data.helpCategories} total={totalHelp} />
          <Breakdown title="Help activity status" subtitle="Requests and offers across the exchange" items={data.helpStatuses} total={totalHelp} />
          <Breakdown title="Match outcomes" subtitle="Connections from first contact to completion" items={data.matchStatuses} total={data.counts.matches} />
          <Breakdown title="Community conversation" subtitle="Posts by category" items={data.postCategories} total={data.counts.posts} />
        </section>
      </>}
    </div>
  );
}
