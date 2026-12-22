import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { HandHelping, HeartHandshake, Plus, Search, Trash2, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import CreateHelpModal from '../components/help/CreateHelpModal';

const FILTER_CATEGORIES = ['All', 'General', 'Tools & Repairs', 'Tutoring', 'Transport', 'Medical / Care', 'Tech Support', 'Food & Supplies'];

const URGENCY_TONE = {
  low: 'emerald',
  medium: 'purple',
  high: 'amber',
  critical: 'rose',
};

export default function HelpExchange() {
  const { user, profile } = useAuth();
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'offers'
  const [requests, setRequests] = useState([]);
  const [offers, setOffers] = useState([]);
  const [matchedRequestIds, setMatchedRequestIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const attachProfiles = async (rows) => {
    const authorIds = [...new Set((rows || []).map((r) => r.author_id).filter(Boolean))];
    let profileMap = {};
    if (authorIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', authorIds);
      profileMap = Object.fromEntries((profilesData || []).map((p) => [p.id, p.full_name]));
    }
    return (rows || []).map((r) => ({
      ...r,
      author_name: profileMap[r.author_id] || 'Member',
    }));
  };

  const fetchAll = async () => {
    setLoading(true);
    const [reqRes, offRes] = await Promise.all([
      supabase.from('help_requests').select('*').order('created_at', { ascending: false }),
      supabase.from('help_offers').select('*').order('created_at', { ascending: false }),
    ]);

    if (reqRes.error) console.error('Error loading help requests:', reqRes.error);
    if (offRes.error) console.error('Error loading help offers:', offRes.error);

    const [enrichedReqs, enrichedOffs] = await Promise.all([
      attachProfiles(reqRes.data),
      attachProfiles(offRes.data),
    ]);

    setRequests(enrichedReqs);
    setOffers(enrichedOffs);
    setLoading(false);
  };

  const fetchMyMatches = async () => {
    if (!user) {
      setMatchedRequestIds(new Set());
      return;
    }
    const { data, error } = await supabase
      .from('help_matches')
      .select('request_id')
      .eq('helper_id', user.id);

    if (!error && data) {
      setMatchedRequestIds(new Set(data.map((m) => m.request_id)));
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    fetchMyMatches();
  }, [user]);

  const handleOfferHelp = async (requestId) => {
    if (!user) {
      alert('Please sign in to offer help.');
      return;
    }
    if (matchedRequestIds.has(requestId)) return;

    const { error } = await supabase.from('help_matches').insert({
      request_id: requestId,
      helper_id: user.id,
      message: 'I would like to help with this request!',
    });

    if (error) {
      console.error('Error creating match:', error);
      alert(error.message);
      return;
    }

    setMatchedRequestIds((prev) => new Set(prev).add(requestId));
  };

  const handleDelete = async (table, id) => {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (!error) {
      if (table === 'help_requests') setRequests((prev) => prev.filter((r) => r.id !== id));
      else setOffers((prev) => prev.filter((o) => o.id !== id));
    }
  };

  const items = activeTab === 'requests' ? requests : offers;

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchCat = activeCategory === 'All' || item.category === activeCategory;
      const matchText =
        !q ||
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q) ||
        item.location_name?.toLowerCase().includes(q) ||
        item.author_name?.toLowerCase().includes(q);
      return matchCat && matchText;
    });
  }, [items, activeCategory, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Help Exchange</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Request support from neighbors or offer your skills, tools, and time.
          </p>
        </div>

        {user ? (
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            {activeTab === 'requests' ? 'New Request' : 'New Offer'}
          </Button>
        ) : (
          <Link to="/login">
            <Button variant="secondary">Sign in to participate</Button>
          </Link>
        )}
      </div>

      {/* Mode Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('requests')}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition cursor-pointer ${
            activeTab === 'requests'
              ? 'border-brand-purple bg-brand-purple/20 text-brand-purple dark:text-brand-cyan-bright'
              : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <HandHelping className="h-4 w-4" />
          Requests ({requests.length})
        </button>
        <button
          onClick={() => setActiveTab('offers')}
          className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition cursor-pointer ${
            activeTab === 'offers'
              ? 'border-brand-purple bg-brand-purple/20 text-brand-purple dark:text-brand-cyan-bright'
              : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
          }`}
        >
          <HeartHandshake className="h-4 w-4" />
          Offers ({offers.length})
        </button>
      </div>

      {/* Search & Category Filters */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-3 py-2">
          <Search className="h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${activeTab} by title, area, or member...`}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition cursor-pointer ${
                activeCategory === cat
                  ? 'border-brand-purple bg-brand-purple/20 text-brand-purple dark:text-brand-cyan-bright'
                  : 'border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </Card>

      {/* Cards */}
      {loading ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">Loading {activeTab}...</Card>
      ) : filteredItems.length === 0 ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">
          No {activeTab} match your filter yet. Be the first to post one!
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredItems.map((item) => {
            const isRequest = activeTab === 'requests';
            const canDelete =
              user && (user.id === item.author_id || ['moderator', 'admin'].includes(profile?.role));
            const isMatched = isRequest && matchedRequestIds.has(item.id);
            const isOwner = user?.id === item.author_id;

            return (
              <Card key={item.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="purple">{item.category}</Badge>
                      {isRequest ? (
                        <Badge tone={URGENCY_TONE[item.urgency] || 'purple'}>
                          {item.urgency}
                        </Badge>
                      ) : (
                        <Badge tone="emerald">{item.availability || 'Flexible'}</Badge>
                      )}
                    </div>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(isRequest ? 'help_requests' : 'help_offers', item.id)}
                        aria-label="Delete item"
                        className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <p className="text-sm text-[var(--text-muted)]">{item.description}</p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                  <span>
                    {item.location_name} · by {item.author_name}
                  </span>

                  {isRequest && !isOwner && (
                    <Button
                      size="sm"
                      variant={isMatched ? 'ghost' : 'primary'}
                      disabled={isMatched}
                      onClick={() => handleOfferHelp(item.id)}
                    >
                      {isMatched ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          Offered
                        </>
                      ) : (
                        'Offer Help'
                      )}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <CreateHelpModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={fetchAll}
        mode={activeTab === 'requests' ? 'request' : 'offer'}
      />
    </div>
  );
}