-- Track per-user likes so each user can toggle one like per post
create table public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

alter table public.post_likes enable row level security;

create policy "Post likes readable by all"
  on public.post_likes for select using (true);

create policy "Auth users like posts"
  on public.post_likes for insert with check (auth.uid() = user_id);

create policy "Users unlike own likes"
  on public.post_likes for delete using (auth.uid() = user_id);

-- Automatically keep posts.likes_count in sync
create or replace function public.sync_post_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.posts set likes_count = greatest(0, likes_count - 1) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

create trigger on_post_like_changed
  after insert or delete on public.post_likes
  for each row execute procedure public.sync_post_likes_count();
  