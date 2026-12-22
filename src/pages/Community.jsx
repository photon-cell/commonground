import { useEffect, useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router';
import { Plus, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import PostCard from '../components/community/PostCard';
import CreatePostModal from '../components/community/CreatePostModal';

const FILTER_CATEGORIES = ['All', 'Discussion', 'Initiative', 'Update', 'Question', 'Event'];

export default function Community() {
  const { user } = useAuth();
  const userId = user?.id;
  const [posts, setPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState({ userId: null, ids: new Set() });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchPosts = async () => {
  setLoading(true);

  const { data: postsData, error: postsError } = await supabase
    .from('posts')
    .select('id, author_id, title, content, category, likes_count, created_at')
    .order('created_at', { ascending: false });

  if (postsError) {
    console.error('Error fetching posts:', postsError);
    setLoading(false);
    return;
  }

  const authorIds = [...new Set((postsData || []).map((p) => p.author_id).filter(Boolean))];
  let profileMap = {};

  if (authorIds.length > 0) {
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', authorIds);

    profileMap = Object.fromEntries(
      (profilesData || []).map((prof) => [prof.id, prof.full_name])
    );
  }

  const enrichedPosts = (postsData || []).map((post) => ({
    ...post,
    profiles: { full_name: profileMap[post.author_id] || 'Member' },
  }));

  setPosts(enrichedPosts);
  setLoading(false);
};

  const fetchMyLikes = useCallback(async () => {
    if (!userId) {
      return;
    }
    const { data, error } = await supabase
      .from('post_likes')
      .select('post_id')
      .eq('user_id', userId);

    return error ? null : data;
  }, [userId]);

  useEffect(() => {
    let isCurrent = true;
    const loadPosts = async () => {
      const data = await fetchPosts();
      if (isCurrent) {
        if (data) setPosts(data);
        setLoading(false);
      }
    };

    loadPosts();
    return () => {
      isCurrent = false;
    };
  }, []);

  useEffect(() => {
    let isCurrent = true;
    const loadMyLikes = async () => {
      const data = await fetchMyLikes();
      if (isCurrent && data) {
        setLikedPosts({ userId, ids: new Set(data.map((row) => row.post_id)) });
      }
    };

    loadMyLikes();
    return () => {
      isCurrent = false;
    };
  }, [fetchMyLikes, userId]);

  const refreshPosts = useCallback(async () => {
    setLoading(true);
    const data = await fetchPosts();
    if (data) setPosts(data);
    setLoading(false);
  }, [fetchPosts]);

  const handleToggleLike = async (postId) => {
    if (!user) {
      alert('Please sign in to like posts.');
      return;
    }

    const alreadyLiked =
      likedPosts.userId === user.id && likedPosts.ids.has(postId);

    // Optimistic UI update
    setLikedPosts((prev) => {
      const next = new Set(prev.userId === user.id ? prev.ids : []);
      alreadyLiked ? next.delete(postId) : next.add(postId);
      return { userId: user.id, ids: next };
    });
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likes_count: Math.max(0, (p.likes_count || 0) + (alreadyLiked ? -1 : 1)) }
          : p
      )
    );

    if (alreadyLiked) {
      await supabase.from('post_likes').delete().match({ post_id: postId, user_id: user.id });
    } else {
      await supabase.from('post_likes').insert({ post_id: postId, user_id: user.id });
    }
  };

  const handleDeletePost = async (postId) => {
    const { error } = await supabase.from('posts').delete().eq('id', postId);
    if (!error) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  };

  const filteredPosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesCategory = activeCategory === 'All' || post.category === activeCategory;
      const matchesSearch =
        !query ||
        post.title.toLowerCase().includes(query) ||
        post.content.toLowerCase().includes(query) ||
        (post.profiles?.full_name || '').toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [posts, activeCategory, search]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Community Hub</h2>
          <p className="text-sm text-[var(--text-muted)]">
            Share updates, start discussions, and organize local initiatives.
          </p>
        </div>

        {user ? (
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            New Post
          </Button>
        ) : (
          <Link to="/login">
            <Button variant="secondary">Sign in to post</Button>
          </Link>
        )}
      </div>

      {/* Search & Category Filters */}
      <Card className="space-y-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts by title, content, or author..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-transparent py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-purple"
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

      {/* Feed */}
      {loading ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">Loading community posts...</Card>
      ) : filteredPosts.length === 0 ? (
        <Card className="text-center text-sm text-[var(--text-muted)]">
          No posts match your filter yet. Try creating the first one!
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              isLiked={likedPosts.userId === user?.id && likedPosts.ids.has(post.id)}
              onToggleLike={handleToggleLike}
              onDelete={handleDeletePost}
            />
          ))}
        </div>
      )}

      <CreatePostModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={refreshPosts}
      />
    </div>
  );
}