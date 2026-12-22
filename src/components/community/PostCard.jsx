import { useState } from 'react';
import { Heart, MessageSquare, Trash2, Send } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';

export default function PostCard({ post, isLiked, onToggleLike, onDelete }) {
  const { user, profile } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canDelete =
    user && (user.id === post.author_id || ['moderator', 'admin'].includes(profile?.role));

  const fetchComments = async () => {
    setLoadingComments(true);
    const { data, error } = await supabase
      .from('comments')
      .select('id, content, created_at, author_id, profiles(full_name)')
      .eq('post_id', post.id)
      .order('created_at', { ascending: true });

    if (!error && data) setComments(data);
    setLoadingComments(false);
  };

  const handleToggleComments = () => {
    const next = !commentsOpen;
    setCommentsOpen(next);
    if (next) fetchComments();
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setSubmitting(true);
    const { error } = await supabase.from('comments').insert({
      post_id: post.id,
      author_id: user.id,
      content: newComment.trim(),
    });
    setSubmitting(false);

    if (!error) {
      setNewComment('');
      fetchComments();
    }
  };

  const handleDeleteComment = async (commentId) => {
    const { error } = await supabase.from('comments').delete().eq('id', commentId);
    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    }
  };

  const formattedDate = new Date(post.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Card className="space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="purple">{post.category}</Badge>
            <span className="text-xs text-[var(--text-muted)]">
              by <strong className="text-[var(--text-primary)]">{post.profiles?.full_name || 'Member'}</strong> · {formattedDate}
            </span>
          </div>
          <h3 className="text-lg font-semibold">{post.title}</h3>
        </div>

        {canDelete && (
          <button
            onClick={() => onDelete(post.id)}
            aria-label="Delete post"
            className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-500 cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>

      <p className="whitespace-pre-line text-sm text-[var(--text-muted)] leading-relaxed">
        {post.content}
      </p>

      <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onToggleLike(post.id)}
          className={isLiked ? 'text-rose-500' : ''}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-rose-500' : ''}`} />
          <span>{post.likes_count || 0}</span>
        </Button>

        <Button variant="ghost" size="sm" onClick={handleToggleComments}>
          <MessageSquare className="h-4 w-4" />
          <span>{commentsOpen ? 'Hide Comments' : 'Comments'}</span>
        </Button>
      </div>

      {commentsOpen && (
        <div className="space-y-3 pt-2">
          {loadingComments ? (
            <p className="text-xs text-[var(--text-muted)]">Loading comments...</p>
          ) : comments.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No comments yet. Be the first to reply.</p>
          ) : (
            <div className="space-y-2">
              {comments.map((c) => {
                const canDeleteComment =
                  user && (user.id === c.author_id || ['moderator', 'admin'].includes(profile?.role));
                return (
                  <div
                    key={c.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-black/5 dark:bg-white/5 p-3 text-sm"
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-medium">{c.profiles?.full_name || 'Member'}</span>
                      <p className="text-[var(--text-muted)]">{c.content}</p>
                    </div>
                    {canDeleteComment && (
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        aria-label="Delete comment"
                        className="text-[var(--text-muted)] hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {user ? (
            <form onSubmit={handleAddComment} className="flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-transparent px-3 py-2 text-sm outline-none focus:border-brand-purple"
              />
              <Button type="submit" size="sm" disabled={submitting || !newComment.trim()}>
                <Send className="h-3.5 w-3.5" />
                Reply
              </Button>
            </form>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">Sign in to join the discussion.</p>
          )}
        </div>
      )}
    </Card>
  );
}