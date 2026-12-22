import { useState } from 'react';
import { Send } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = ['Discussion', 'Initiative', 'Update', 'Question', 'Event'];

export default function CreatePostModal({ isOpen, onClose, onCreated }) {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Discussion');
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setError('');
    setSubmitting(true);

    const { error: insertError } = await supabase.from('posts').insert({
      author_id: user.id,
      title: title.trim(),
      category,
      content: content.trim(),
    });

    setSubmitting(false);

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setTitle('');
    setCategory('Discussion');
    setContent('');
    onCreated();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Community Post">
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
            placeholder="e.g., Weekend clean-up drive in Patan"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Category</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-app)] px-3 py-2 text-sm outline-none focus:border-brand-purple"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium">Content</label>
          <textarea
            rows={4}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share details, ideas, or questions with your community..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={submitting}>
            <Send className="h-4 w-4" />
            {submitting ? 'Posting...' : 'Publish Post'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}