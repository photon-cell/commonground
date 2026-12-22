import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ArrowBigUp, MapPin, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { calculatePriorityScore, getPriorityTone } from '../lib/priority';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ReportProblemModal from '../components/problems/ReportProblemModal';

// Fix default Leaflet marker icons under Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const FILTER_CATEGORIES = ['All', 'Infrastructure', 'Water & Sanitation', 'Waste', 'Safety', 'Education', 'Other'];
const NEPAL_CENTER = [27.7172, 85.324]; // Kathmandu Valley
const selectedPinIcon = L.divIcon({
  className: '',
  html: `
    <div style="
      width: 18px;
      height: 18px;
      background: #8b5cf6;
      border: 3px solid #ffffff;
      border-radius: 50%;
      box-shadow: 0 0 0 4px rgba(139, 92, 246, 0.35), 0 2px 6px rgba(0,0,0,0.4);
    "></div>
  `,
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});
function MapClickPicker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

export default function ProblemRadar() {
  const { user, profile } = useAuth();
  const [problems, setProblems] = useState([]);
  const [votedIds, setVotedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [pickedCoords, setPickedCoords] = useState({ lat: NEPAL_CENTER[0], lng: NEPAL_CENTER[1] });
  const [modalOpen, setModalOpen] = useState(false);

  const fetchProblems = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('problems')
      .select('id, reporter_id, title, description, category, severity, status, location_name, latitude, longitude, votes_count, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching problems:', error);
      setLoading(false);
      return;
    }

    // Two-step profile lookup (avoids PostgREST join issues)
    const reporterIds = [...new Set((data || []).map((p) => p.reporter_id).filter(Boolean))];
    let profileMap = {};
    if (reporterIds.length > 0) {
      const { data: profilesData } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', reporterIds);
      profileMap = Object.fromEntries((profilesData || []).map((prof) => [prof.id, prof.full_name]));
    }

    setProblems(
      (data || []).map((item) => ({
        ...item,
        reporter_name: profileMap[item.reporter_id] || 'Member',
        priority_score: calculatePriorityScore(item),
      }))
    );
    setLoading(false);
  };

  const fetchMyVotes = async () => {
    if (!user) {
      setVotedIds(new Set());
      return;
    }
    const { data, error } = await supabase
      .from('problem_votes')
      .select('problem_id')
      .eq('user_id', user.id);

    if (!error && data) {
      setVotedIds(new Set(data.map((r) => r.problem_id)));
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  useEffect(() => {
    fetchMyVotes();
  }, [user]);

  const handleToggleVote = async (problemId) => {
    if (!user) {
      alert('Please sign in to upvote problems.');
      return;
    }

    const alreadyVoted = votedIds.has(problemId);

    setVotedIds((prev) => {
      const next = new Set(prev);
      alreadyVoted ? next.delete(problemId) : next.add(problemId);
      return next;
    });

    setProblems((prev) =>
      prev.map((p) => {
        if (p.id !== problemId) return p;
        const votes_count = Math.max(0, (p.votes_count || 0) + (alreadyVoted ? -1 : 1));
        const updated = { ...p, votes_count };
        return { ...updated, priority_score: calculatePriorityScore(updated) };
      })
    );

    if (alreadyVoted) {
      await supabase.from('problem_votes').delete().match({ problem_id: problemId, user_id: user.id });
    } else {
      await supabase.from('problem_votes').insert({ problem_id: problemId, user_id: user.id });
    }
  };

  const handleDelete = async (problemId) => {
    const { error } = await supabase.from('problems').delete().eq('id', problemId);
    if (!error) {
      setProblems((prev) => prev.filter((p) => p.id !== problemId));
    }
  };

  const filteredProblems = useMemo(() => {
    return problems
      .filter((p) => activeCategory === 'All' || p.category === activeCategory)
      .sort((a, b) => b.priority_score - a.priority_score);
  }, [problems, activeCategory]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Problem Radar</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Click anywhere on the map to pin an issue, then submit a report or upvote priorities.
          </p>
        </div>

        {user ? (
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Report Problem
          </Button>
        ) : (
          <Link to="/login">
            <Button variant="secondary">Sign in to report</Button>
          </Link>
        )}
      </div>

      {/* Interactive Map */}
      <Card className="overflow-hidden p-0">
        <div className="h-[380px] w-full">
          <MapContainer center={NEPAL_CENTER} zoom={12} className="h-full w-full z-0">
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapClickPicker onPick={setPickedCoords} />
            <Marker
  position={[pickedCoords.lat, pickedCoords.lng]}
  icon={selectedPinIcon}
  draggable
  eventHandlers={{
    dragend: (e) => {
      const { lat, lng } = e.target.getLatLng();
      setPickedCoords({ lat, lng });
    },
  }}
>
  <Popup>
    <div className="text-xs">
      <strong>Selected location</strong>
      <br />
      {pickedCoords.lat.toFixed(4)}, {pickedCoords.lng.toFixed(4)}
    </div>
  </Popup>
</Marker>

            {filteredProblems.map((problem) => (
              <Marker key={problem.id} position={[problem.latitude, problem.longitude]}>
                <Popup>
                  <div className="space-y-1 text-xs">
                    <strong className="block text-sm">{problem.title}</strong>
                    <span className="text-gray-600">{problem.location_name} · {problem.category}</span>
                    <p className="pt-1">Priority: <strong>{problem.priority_score}/100</strong> · {problem.votes_count} votes</p>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-4 py-2 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-brand-purple" />
            Selected pin: {pickedCoords.lat.toFixed(4)}, {pickedCoords.lng.toFixed(4)}
          </span>
          <span>Click map to move pin</span>
        </div>
      </Card>

      {/* Category Filter Pills */}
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

      {/* Priority-Sorted List */}
      {loading ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">Loading reported problems...</Card>
      ) : filteredProblems.length === 0 ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">
          No problems reported in this category yet. Click the map and report the first one!
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredProblems.map((problem) => {
            const isVoted = votedIds.has(problem.id);
            const canDelete =
              user && (user.id === problem.reporter_id || ['moderator', 'admin'].includes(profile?.role));

            return (
              <Card key={problem.id} className="flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="purple">{problem.category}</Badge>
                      <Badge tone={getPriorityTone(problem.priority_score)}>
                        Priority {problem.priority_score}
                      </Badge>
                    </div>
                    {canDelete && (
                      <button
                        onClick={() => handleDelete(problem.id)}
                        aria-label="Delete problem"
                        className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <h3 className="text-base font-semibold">{problem.title}</h3>
                  <p className="text-sm text-[var(--text-muted)]">{problem.description}</p>
                </div>

                <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
                  <span>
                    {problem.location_name} · by {problem.reporter_name}
                  </span>
                  <Button
                    variant={isVoted ? 'primary' : 'ghost'}
                    size="sm"
                    onClick={() => handleToggleVote(problem.id)}
                  >
                    <ArrowBigUp className="h-4 w-4" />
                    {problem.votes_count || 0}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <ReportProblemModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={fetchProblems}
        pickedCoords={pickedCoords}
      />
    </div>
  );
}