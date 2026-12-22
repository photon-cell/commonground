import { useState } from 'react';
import { MapPin, Send } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['Infrastructure', 'Water & Sanitation', 'Waste', 'Safety', 'Education', 'Other'];
const SEVERITIES = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export default function ReportProblemModal({ isOpen, onClose, onCreated, pickedCoords }) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Infrastructure');
  const [severity, setSeverity] = useState('medium');
  const [locationName, setLocationName] = useState('Kathmandu');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const lat = pickedCoords?.lat ?? 27.7172;
  const lng = pickedCoords?.lng ?? 85.324;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSubmitting(true);

    const { error: insertError } = await supabase.from('problems').insert({
      reporter_id: user.id,
      title: title.trim(),
      description: description.trim(),
      category,
      severity,
      location_name: locationName.trim() || 'Nepal',
      latitude: Number(lat.toFixed(6)),
      longitude: Number(lng.toFixed(6)),
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setTitle('');
    setDescription('');
    setCategory('Infrastructure');
    setSeverity('medium');
    setLocationName('Kathmandu');
    onCreated();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Report a Local Problem">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-black/5 dark:bg-white/5 px-3 py-2 text-xs text-[var(--text-muted)]">
          <MapPin className="h-3.5 w-3.5 text-brand-purple" />
          <span>
            Pinned at <strong>{lat.toFixed(4)}, {lng.toFixed(4)}</strong> (click anywhere on the map before reporting to change)
          </span>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Broken streetlight near Patan Durbar Square"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <label className="text-sm font-medium">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm outline-none focus:border-brand-purple"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-sm font-medium">Severity</label>
            <select
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm outline-none focus:border-brand-purple"
            >
              {SEVERITIES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Area / Landmark</label>
          <input
            type="text"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="e.g., Lalitpur, Jawalakhel, Pokhara Lakeside"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Description</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue and how it affects the community..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={submitting}>
            <Send className="h-4 w-4" />
            {submitting ? 'Submitting...' : 'Submit Report'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}