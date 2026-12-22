import { useState } from 'react';
import { Send } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['General', 'Tools & Repairs', 'Tutoring', 'Transport', 'Medical / Care', 'Tech Support', 'Food & Supplies'];

export default function CreateHelpModal({ isOpen, onClose, onCreated, mode = 'request' }) {
  const { user } = useAuth();
  const isRequest = mode === 'request';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('General');
  const [locationName, setLocationName] = useState('Kathmandu');
  const [urgency, setUrgency] = useState('medium');
  const [availability, setAvailability] = useState('Weekends');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSubmitting(true);

    const table = isRequest ? 'help_requests' : 'help_offers';
    const payload = isRequest
      ? {
          author_id: user.id,
          title: title.trim(),
          description: description.trim(),
          category,
          location_name: locationName.trim() || 'Nepal',
          urgency,
        }
      : {
          author_id: user.id,
          title: title.trim(),
          description: description.trim(),
          category,
          location_name: locationName.trim() || 'Nepal',
          availability: availability.trim() || 'Flexible',
        };

    const { error: insertError } = await supabase.from(table).insert(payload);
    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setTitle('');
    setDescription('');
    setCategory('General');
    setLocationName('Kathmandu');
    setUrgency('medium');
    setAvailability('Weekends');
    onCreated();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isRequest ? 'Post a Help Request' : 'Offer Your Help'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-600 dark:text-rose-300">
            {error}
          </div>
        )}

        <div className="space-y-1">
          <label className="text-sm font-medium">Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              isRequest
                ? 'e.g., Need help moving books in Patan'
                : 'e.g., Free basic laptop troubleshooting'
            }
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

          {isRequest ? (
            <div className="space-y-1">
              <label className="text-sm font-medium">Urgency</label>
              <select
                value={urgency}
                onChange={(e) => setUrgency(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm outline-none focus:border-brand-purple"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-sm font-medium">Availability</label>
              <input
                type="text"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                placeholder="e.g., Evenings, Weekends"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
              />
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Location / Area</label>
          <input
            type="text"
            value={locationName}
            onChange={(e) => setLocationName(e.target.value)}
            placeholder="e.g., Lalitpur, Baneshwor, Pokhara"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Details</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={
              isRequest
                ? 'Share what you need and when...'
                : 'Share what skills, tools, or support you can offer...'
            }
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={submitting}>
            <Send className="h-4 w-4" />
            {submitting ? 'Posting...' : isRequest ? 'Post Request' : 'Post Offer'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}