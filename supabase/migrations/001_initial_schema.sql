create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[A-Za-z0-9._]{3,30}$'),
  full_name text not null default '' check (char_length(full_name) <= 80),
  bio text not null default '' check (char_length(bio) <= 250),
  avatar_url text,
  website text,
  is_private boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.follow_requests (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  image_url text not null,
  caption text not null default '' check (char_length(caption) <= 2200),
  location text check (char_length(location) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.comment_likes (
  comment_id uuid not null references public.comments(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (comment_id, user_id)
);

create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  image_url text not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  check (expires_at <= created_at + interval '24 hours')
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null check (char_length(content) between 1 and 4000),
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('like', 'comment', 'follow', 'follow_request', 'follow_accept', 'message')),
  post_id uuid references public.posts(id) on delete cascade,
  comment_id uuid references public.comments(id) on delete cascade,
  message_id uuid references public.messages(id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  check (recipient_id <> actor_id)
);

create table if not exists public.saved_posts (
  user_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, post_id)
);

create index if not exists profiles_username_prefix_idx on public.profiles (lower(username) text_pattern_ops);
create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_user_created_idx on public.posts (user_id, created_at desc);
create index if not exists posts_caption_search_idx on public.posts using gin (to_tsvector('simple', caption));
create index if not exists comments_post_created_idx on public.comments (post_id, created_at);
create index if not exists likes_user_idx on public.likes (user_id, post_id);
create index if not exists follows_following_idx on public.follows (following_id, follower_id);
create index if not exists follow_requests_recipient_idx on public.follow_requests (following_id, created_at desc);
create index if not exists stories_active_idx on public.stories (expires_at desc);
create index if not exists conversation_participants_user_idx on public.conversation_participants (user_id, conversation_id);
create index if not exists messages_conversation_created_idx on public.messages (conversation_id, created_at desc);
create index if not exists notifications_recipient_created_idx on public.notifications (recipient_id, created_at desc);

create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  base_username text;
  safe_username text;
begin
  base_username := lower(regexp_replace(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1)), '[^a-zA-Z0-9._]', '', 'g'));
  if length(base_username) < 3 then base_username := 'user' || substr(replace(new.id::text, '-', ''), 1, 8); end if;
  safe_username := base_username;
  if exists (select 1 from public.profiles where username = safe_username) then
    safe_username := left(base_username, 24) || '_' || substr(replace(new.id::text, '-', ''), 1, 5);
  end if;
  insert into public.profiles (id, username, full_name)
  values (new.id, safe_username, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

create or replace function public.notify_post_owner()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  owner_id uuid;
begin
  if tg_table_name = 'likes' then
    select user_id into owner_id from public.posts where id = new.post_id;
    if owner_id is distinct from new.user_id then
      insert into public.notifications (recipient_id, actor_id, type, post_id)
      values (owner_id, new.user_id, 'like', new.post_id);
    end if;
  elsif tg_table_name = 'comments' then
    select user_id into owner_id from public.posts where id = new.post_id;
    if owner_id is distinct from new.user_id then
      insert into public.notifications (recipient_id, actor_id, type, post_id, comment_id)
      values (owner_id, new.user_id, 'comment', new.post_id, new.id);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists on_post_liked_notify_owner on public.likes;
create trigger on_post_liked_notify_owner after insert on public.likes
  for each row execute function public.notify_post_owner();
drop trigger if exists on_comment_created_notify_owner on public.comments;
create trigger on_comment_created_notify_owner after insert on public.comments
  for each row execute function public.notify_post_owner();

create or replace function public.notify_new_follower()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  target_is_private boolean;
begin
  select is_private into target_is_private from public.profiles where id = new.following_id;
  if target_is_private then
    insert into public.notifications (recipient_id, actor_id, type)
    values (new.follower_id, new.following_id, 'follow_accept');
  else
    insert into public.notifications (recipient_id, actor_id, type)
    values (new.following_id, new.follower_id, 'follow');
  end if;
  return new;
end;
$$;

drop trigger if exists on_new_follower_notify on public.follows;
create trigger on_new_follower_notify after insert on public.follows
  for each row execute function public.notify_new_follower();

create or replace function public.notify_new_message()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  update public.conversations set updated_at = new.created_at where id = new.conversation_id;
  insert into public.notifications (recipient_id, actor_id, type, message_id)
  select participant.user_id, new.sender_id, 'message', new.id
  from public.conversation_participants participant
  where participant.conversation_id = new.conversation_id and participant.user_id <> new.sender_id;
  return new;
end;
$$;

drop trigger if exists on_message_created_notify on public.messages;
create trigger on_message_created_notify after insert on public.messages
  for each row execute function public.notify_new_message();

create or replace function public.restrict_message_updates()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is not null and (
    new.id is distinct from old.id
    or new.conversation_id is distinct from old.conversation_id
    or new.sender_id is distinct from old.sender_id
    or new.content is distinct from old.content
    or new.created_at is distinct from old.created_at
    or old.sender_id = auth.uid()
    or old.read_at is not null
    or new.read_at is null
  ) then
    raise exception 'Only the recipient can mark an unread message as read.';
  end if;
  return new;
end;
$$;

drop trigger if exists restrict_message_updates on public.messages;
create trigger restrict_message_updates before update on public.messages
  for each row execute function public.restrict_message_updates();

create or replace function public.is_conversation_member(target_conversation uuid)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.conversation_participants
    where conversation_id = target_conversation and user_id = auth.uid()
  );
$$;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.likes enable row level security;
alter table public.comment_likes enable row level security;
alter table public.follows enable row level security;
alter table public.follow_requests enable row level security;
alter table public.stories enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.saved_posts enable row level security;

drop policy if exists "Profiles visible to authenticated users" on public.profiles;
create policy "Profiles visible to authenticated users" on public.profiles for select to authenticated
using (true);
drop policy if exists "Users create their profile" on public.profiles;
create policy "Users create their profile" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "Users update their profile" on public.profiles;
create policy "Users update their profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Posts visible to followers and public profiles" on public.posts;
create policy "Posts visible to followers and public profiles" on public.posts for select to authenticated using (
  user_id = auth.uid()
  or exists (select 1 from public.profiles p where p.id = posts.user_id and (not p.is_private or exists (
    select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = p.id
  )))
);
drop policy if exists "Users create their posts" on public.posts;
create policy "Users create their posts" on public.posts for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "Users update their posts" on public.posts;
create policy "Users update their posts" on public.posts for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Users delete their posts" on public.posts;
create policy "Users delete their posts" on public.posts for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Comments visible with their post" on public.comments;
create policy "Comments visible with their post" on public.comments for select to authenticated using (
  exists (select 1 from public.posts p where p.id = comments.post_id)
);
drop policy if exists "Users create comments" on public.comments;
create policy "Users create comments" on public.comments for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.posts p where p.id = comments.post_id)
);
drop policy if exists "Users delete their comments" on public.comments;
create policy "Users delete their comments" on public.comments for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Likes visible to authenticated users" on public.likes;
create policy "Likes visible with their post" on public.likes for select to authenticated using (
  exists (select 1 from public.posts p where p.id = likes.post_id)
);
drop policy if exists "Users like posts as themselves" on public.likes;
create policy "Users like posts as themselves" on public.likes for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.posts p where p.id = likes.post_id)
);
drop policy if exists "Users remove their likes" on public.likes;
create policy "Users remove their likes" on public.likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Comment likes visible to authenticated users" on public.comment_likes;
create policy "Comment likes visible with their comment" on public.comment_likes for select to authenticated using (
  exists (select 1 from public.comments c where c.id = comment_likes.comment_id)
);
drop policy if exists "Users like comments as themselves" on public.comment_likes;
create policy "Users like comments as themselves" on public.comment_likes for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.comments c where c.id = comment_likes.comment_id)
);
drop policy if exists "Users remove their comment likes" on public.comment_likes;
create policy "Users remove their comment likes" on public.comment_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Follows visible to authenticated users" on public.follows;
create policy "Follows visible to authenticated users" on public.follows for select to authenticated using (true);
drop policy if exists "Users follow as themselves" on public.follows;
create policy "Users follow as themselves" on public.follows for insert to authenticated with check (
  follower_id = auth.uid() and exists (
    select 1 from public.profiles target where target.id = follows.following_id and not target.is_private
  )
);
drop policy if exists "Users unfollow as themselves" on public.follows;
create policy "Users unfollow as themselves" on public.follows for delete to authenticated using (follower_id = auth.uid());

drop policy if exists "Users read related follow requests" on public.follow_requests;
create policy "Users read related follow requests" on public.follow_requests for select to authenticated
using (follower_id = auth.uid() or following_id = auth.uid());
drop policy if exists "Users cancel their follow requests" on public.follow_requests;
create policy "Users cancel their follow requests" on public.follow_requests for delete to authenticated
using (follower_id = auth.uid());

create or replace function public.toggle_follow(target_user_id uuid)
returns text
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  target_is_private boolean;
begin
  if current_user_id is null or target_user_id is null or current_user_id = target_user_id then
    raise exception 'Choose another valid account to follow.';
  end if;
  select is_private into target_is_private from public.profiles where id = target_user_id for share;
  if not found then raise exception 'That account could not be found.'; end if;

  if exists (select 1 from public.follows where follower_id = current_user_id and following_id = target_user_id) then
    delete from public.follows where follower_id = current_user_id and following_id = target_user_id;
    return 'not_following';
  end if;
  if exists (select 1 from public.follow_requests where follower_id = current_user_id and following_id = target_user_id) then
    delete from public.follow_requests where follower_id = current_user_id and following_id = target_user_id;
    return 'not_following';
  end if;
  if target_is_private then
    insert into public.follow_requests (follower_id, following_id)
    values (current_user_id, target_user_id)
    on conflict do nothing;
    insert into public.notifications (recipient_id, actor_id, type)
    values (target_user_id, current_user_id, 'follow_request');
    return 'requested';
  end if;
  insert into public.follows (follower_id, following_id)
  values (current_user_id, target_user_id)
  on conflict do nothing;
  return 'following';
end;
$$;
revoke all on function public.toggle_follow(uuid) from public;
grant execute on function public.toggle_follow(uuid) to authenticated;

create or replace function public.respond_to_follow_request(requester_id uuid, accept_request boolean)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null or requester_id is null or requester_id = auth.uid() then
    raise exception 'This follow request is not valid.';
  end if;
  if not exists (
    select 1 from public.follow_requests
    where follower_id = requester_id and following_id = auth.uid()
  ) then
    raise exception 'This follow request is no longer available.';
  end if;
  delete from public.follow_requests where follower_id = requester_id and following_id = auth.uid();
  if accept_request then
    insert into public.follows (follower_id, following_id) values (requester_id, auth.uid())
    on conflict do nothing;
  end if;
end;
$$;
revoke all on function public.respond_to_follow_request(uuid, boolean) from public;
grant execute on function public.respond_to_follow_request(uuid, boolean) to authenticated;

drop policy if exists "Active stories visible to authenticated users" on public.stories;
create policy "Active stories visible to authenticated users" on public.stories for select to authenticated using (
  expires_at > now() and (user_id = auth.uid() or exists (
    select 1 from public.profiles p where p.id = stories.user_id and (not p.is_private or exists (
      select 1 from public.follows f where f.follower_id = auth.uid() and f.following_id = p.id
    ))
  ))
);
drop policy if exists "Users create their stories" on public.stories;
create policy "Users create their stories" on public.stories for insert to authenticated with check (user_id = auth.uid() and expires_at <= now() + interval '24 hours');
drop policy if exists "Users delete their stories" on public.stories;
create policy "Users delete their stories" on public.stories for delete to authenticated using (user_id = auth.uid());

drop policy if exists "Conversation members can read conversations" on public.conversations;
create policy "Conversation members can read conversations" on public.conversations for select to authenticated using (public.is_conversation_member(id));
drop policy if exists "Authenticated users create conversations" on public.conversations;
drop policy if exists "Users create direct conversations" on public.conversations;
drop policy if exists "Conversation members read participants" on public.conversation_participants;
create policy "Conversation members read participants" on public.conversation_participants for select to authenticated using (public.is_conversation_member(conversation_id));
drop policy if exists "Users join conversations as themselves" on public.conversation_participants;
drop policy if exists "Users create conversation participants" on public.conversation_participants;
drop policy if exists "Messages visible to conversation members" on public.messages;
create policy "Messages visible to conversation members" on public.messages for select to authenticated using (public.is_conversation_member(conversation_id));
drop policy if exists "Members send messages as themselves" on public.messages;
create policy "Members send messages as themselves" on public.messages for insert to authenticated with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id));
drop policy if exists "Members mark received messages as read" on public.messages;
create policy "Members mark received messages as read" on public.messages for update to authenticated using (
  sender_id <> auth.uid() and public.is_conversation_member(conversation_id)
) with check (sender_id <> auth.uid() and public.is_conversation_member(conversation_id));

create or replace function public.create_direct_conversation(other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  current_user_id uuid := auth.uid();
  found_conversation uuid;
begin
  if current_user_id is null or other_user_id is null or current_user_id = other_user_id then
    raise exception 'Choose another valid account to start a conversation.';
  end if;
  if not exists (select 1 from public.profiles where id = other_user_id) then
    raise exception 'That account could not be found.';
  end if;
  select own.conversation_id into found_conversation
  from public.conversation_participants own
  join public.conversation_participants other_member
    on other_member.conversation_id = own.conversation_id
  where own.user_id = current_user_id and other_member.user_id = other_user_id
    and (select count(*) from public.conversation_participants members where members.conversation_id = own.conversation_id) = 2
  limit 1;
  if found_conversation is not null then return found_conversation; end if;
  insert into public.conversations default values returning id into found_conversation;
  insert into public.conversation_participants (conversation_id, user_id)
  values (found_conversation, current_user_id), (found_conversation, other_user_id);
  return found_conversation;
end;
$$;
revoke all on function public.create_direct_conversation(uuid) from public;
grant execute on function public.create_direct_conversation(uuid) to authenticated;

drop policy if exists "Users read their notifications" on public.notifications;
create policy "Users read their notifications" on public.notifications for select to authenticated using (recipient_id = auth.uid());
drop policy if exists "Users mark their notifications read" on public.notifications;
create policy "Users mark their notifications read" on public.notifications for update to authenticated using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());

drop policy if exists "Users read their saved posts" on public.saved_posts;
create policy "Users read their saved posts" on public.saved_posts for select to authenticated using (user_id = auth.uid());
drop policy if exists "Users save posts as themselves" on public.saved_posts;
create policy "Users save posts as themselves" on public.saved_posts for insert to authenticated with check (
  user_id = auth.uid() and exists (select 1 from public.posts p where p.id = saved_posts.post_id)
);
drop policy if exists "Users remove their saved posts" on public.saved_posts;
create policy "Users remove their saved posts" on public.saved_posts for delete to authenticated using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public media is readable" on storage.objects;
drop policy if exists "Users read authorized media" on storage.objects;
create policy "Users read authorized media" on storage.objects for select to authenticated using (
  bucket_id = 'media'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from public.posts post
      join public.profiles owner on owner.id = post.user_id
      where post.image_url = name and (
        post.user_id = auth.uid()
        or not owner.is_private
        or exists (select 1 from public.follows follow where follow.follower_id = auth.uid() and follow.following_id = owner.id)
      )
    )
    or exists (
      select 1 from public.stories story
      join public.profiles owner on owner.id = story.user_id
      where story.image_url = name and story.expires_at > now() and (
        story.user_id = auth.uid()
        or not owner.is_private
        or exists (select 1 from public.follows follow where follow.follower_id = auth.uid() and follow.following_id = owner.id)
      )
    )
    or exists (select 1 from public.profiles profile where profile.avatar_url = name)
  )
);
drop policy if exists "Users upload media to their folder" on storage.objects;
create policy "Users upload media to their folder" on storage.objects for insert to authenticated
with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users update media in their folder" on storage.objects;
create policy "Users update media in their folder" on storage.objects for update to authenticated
using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text)
with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "Users delete media in their folder" on storage.objects;
create policy "Users delete media in their folder" on storage.objects for delete to authenticated
using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'posts') then alter publication supabase_realtime add table public.posts; end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'likes') then alter publication supabase_realtime add table public.likes; end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'comments') then alter publication supabase_realtime add table public.comments; end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then alter publication supabase_realtime add table public.messages; end if;
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'notifications') then alter publication supabase_realtime add table public.notifications; end if;
  end if;
end $$;
