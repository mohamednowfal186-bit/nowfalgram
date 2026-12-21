import { supabase } from '../lib/supabase'

const requireClient = () => {
  if (!supabase) throw new Error('Supabase is not configured. Add your project URL and anon key to .env.')
  return supabase
}

async function signMedia(paths) {
  const uniquePaths = [...new Set(paths.filter((path) => typeof path === 'string' && path && !path.startsWith('http')))]
  if (!uniquePaths.length) return new Map()
  const { data, error } = await requireClient().storage.from('media').createSignedUrls(uniquePaths, 3600)
  if (error) throw error
  const failed = data.find((item) => item.error)
  if (failed) throw new Error(failed.error)
  return new Map(data.map((item) => [item.path, item.signedUrl]))
}

function signProfile(profile, media) {
  if (!profile) return profile
  return { ...profile, avatar_url: media.get(profile.avatar_url) || profile.avatar_url }
}

async function signPosts(posts) {
  const media = await signMedia(posts.flatMap((post) => [post.image_url, post.profiles?.avatar_url]))
  return posts.map((post) => ({
    ...post,
    image_url: media.get(post.image_url) || post.image_url,
    profiles: signProfile(post.profiles, media),
  }))
}

export async function uploadImage(file, folder) {
  const client = requireClient()
  if (!file?.type?.startsWith('image/')) throw new Error('Choose an image file.')
  if (file.size > 10 * 1024 * 1024) throw new Error('Images must be smaller than 10 MB.')
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `${folder}/${crypto.randomUUID()}.${extension}`
  const { error } = await client.storage.from('media').upload(path, file, { cacheControl: '3600', upsert: false })
  if (error) throw error
  return path
}

export async function getFeed(userId, offset = 0, pageSize = 30) {
  const { data, error } = await requireClient().from('posts')
    .select('*, profiles!posts_user_id_fkey(id, username, full_name, avatar_url), likes(user_id), comments(id), saved_posts(user_id)')
    .order('created_at', { ascending: false }).order('id', { ascending: true })
    .range(offset, offset + pageSize - 1)
  if (error) throw error
  const signed = await signPosts(data)
  return signed.map((post) => ({ ...post, is_saved: post.saved_posts?.some((saved) => saved.user_id === userId) }))
}

export async function getActiveStories() {
  const { data, error } = await requireClient().from('stories')
    .select('*, profiles!stories_user_id_fkey(id, username, avatar_url)')
    .gt('expires_at', new Date().toISOString()).order('created_at', { ascending: true })
  if (error) throw error
  const media = await signMedia(data.flatMap((story) => [story.image_url, story.profiles?.avatar_url]))
  return data.map((story) => ({
    ...story,
    image_url: media.get(story.image_url) || story.image_url,
    profiles: signProfile(story.profiles, media),
  }))
}

export async function getSuggestedProfiles(userId) {
  const { data, error } = await requireClient().from('profiles').select('id, username, full_name, avatar_url')
    .neq('id', userId).limit(5)
  if (error) throw error
  const media = await signMedia(data.map((person) => person.avatar_url))
  return data.map((person) => signProfile(person, media))
}

export async function toggleLike(postId, userId, alreadyLiked) {
  const query = requireClient().from('likes')
  const result = alreadyLiked
    ? await query.delete().eq('post_id', postId).eq('user_id', userId)
    : await query.insert({ post_id: postId, user_id: userId })
  if (result.error) throw result.error
}

export async function toggleFollow(followingId) {
  const { data, error } = await requireClient().rpc('toggle_follow', { target_user_id: followingId })
  if (error) throw error
  return data
}

export async function toggleSaved(postId, userId, isSaved) {
  const query = requireClient().from('saved_posts')
  const result = isSaved
    ? await query.delete().eq('post_id', postId).eq('user_id', userId)
    : await query.insert({ post_id: postId, user_id: userId })
  if (result.error) throw result.error
}

export async function addComment(postId, userId, content) {
  const { error } = await requireClient().from('comments').insert({ post_id: postId, user_id: userId, content })
  if (error) throw error
}

export async function deleteComment(commentId, userId) {
  const { error } = await requireClient().from('comments').delete().eq('id', commentId).eq('user_id', userId)
  if (error) throw error
}

export async function toggleCommentLike(commentId, userId, liked) {
  const query = requireClient().from('comment_likes')
  const result = liked
    ? await query.delete().eq('comment_id', commentId).eq('user_id', userId)
    : await query.insert({ comment_id: commentId, user_id: userId })
  if (result.error) throw result.error
}

export async function createPost({ userId, image, caption, location }) {
  const client = requireClient()
  const { error } = await client.from('posts').insert({
    user_id: userId, image_url: image, caption: caption.trim(), location: location.trim() || null,
  })
  if (error) {
    const { error: cleanupError } = await client.storage.from('media').remove([image])
    if (cleanupError) throw new Error(`${error.message} The uploaded image could not be cleaned up: ${cleanupError.message}`)
    throw error
  }
}

export async function deletePost(postId, userId) {
  const client = requireClient()
  const { data: post, error: lookupError } = await client.from('posts').select('image_url')
    .eq('id', postId).eq('user_id', userId).maybeSingle()
  if (lookupError) throw lookupError
  if (!post) throw new Error('This post is no longer available.')
  const { error } = await client.from('posts').delete().eq('id', postId).eq('user_id', userId)
  if (error) throw error
  if (!post.image_url.startsWith('http')) {
    const { error: storageError } = await client.storage.from('media').remove([post.image_url])
    if (storageError) return { cleanupError: storageError }
  }
  return { cleanupError: null }
}

export async function updatePostCaption(postId, userId, caption) {
  const { error } = await requireClient().from('posts').update({ caption: caption.trim() })
    .eq('id', postId).eq('user_id', userId)
  if (error) throw error
}

export async function getProfile(username, viewerId) {
  const client = requireClient()
  const { data: profile, error } = await client.from('profiles').select('*').eq('username', username).single()
  if (error) throw error
  const [postsResult, followersResult, followingResult, relationshipResult, requestResult, savedResult] = await Promise.all([
    client.from('posts').select('*, profiles!posts_user_id_fkey(id, username, avatar_url), likes(user_id), comments(id)').eq('user_id', profile.id).order('created_at', { ascending: false }),
    client.from('follows').select('follower_id', { count: 'exact', head: true }).eq('following_id', profile.id),
    client.from('follows').select('following_id', { count: 'exact', head: true }).eq('follower_id', profile.id),
    viewerId && viewerId !== profile.id
      ? client.from('follows').select('follower_id').eq('follower_id', viewerId).eq('following_id', profile.id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    viewerId && viewerId !== profile.id
      ? client.from('follow_requests').select('follower_id').eq('follower_id', viewerId).eq('following_id', profile.id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    viewerId === profile.id
      ? client.from('saved_posts').select('post_id, posts(*, profiles!posts_user_id_fkey(id, username, avatar_url), likes(user_id), comments(id))').eq('user_id', viewerId).order('created_at', { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ])
  for (const result of [postsResult, followersResult, followingResult, relationshipResult, requestResult, savedResult]) {
    if (result.error) throw result.error
  }
  const ownPosts = await signPosts(postsResult.data ?? [])
  const savedPosts = (savedResult.data ?? []).map((item) => item.posts).filter(Boolean)
  const signedSaved = await signPosts(savedPosts)
  const media = await signMedia([profile.avatar_url])
  return {
    profile: signProfile(profile, media),
    posts: ownPosts,
    followers: followersResult.count ?? 0,
    following: followingResult.count ?? 0,
    isFollowing: Boolean(relationshipResult.data),
    followRequested: Boolean(requestResult.data),
    saved: signedSaved.map((post) => ({ ...post, is_saved: true })),
  }
}

export async function getOwnProfile(userId) {
  const { data, error } = await requireClient().from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  const media = await signMedia([data.avatar_url])
  return signProfile(data, media)
}

export async function searchProfiles(term) {
  if (!term.trim()) return []
  const { data, error } = await requireClient().from('profiles').select('id, username, full_name, avatar_url')
    .ilike('username', `${term.trim()}%`).limit(10)
  if (error) throw error
  const media = await signMedia(data.map((person) => person.avatar_url))
  return data.map((person) => signProfile(person, media))
}

export async function searchPosts(term) {
  const { data, error } = await requireClient().from('posts').select('*, profiles!posts_user_id_fkey(username, avatar_url), likes(user_id)')
    .ilike('caption', `%${term.replace(/^#/, '')}%`).order('created_at', { ascending: false }).limit(40)
  if (error) throw error
  const signed = await signPosts(data)
  return term.trim() ? signed : signed.sort((first, second) => (second.likes?.length || 0) - (first.likes?.length || 0))
}

export async function createStory(userId, image) {
  const client = requireClient()
  const { error } = await client.from('stories').insert({ user_id: userId, image_url: image })
  if (error) {
    const { error: cleanupError } = await client.storage.from('media').remove([image])
    if (cleanupError) throw new Error(`${error.message} The uploaded story could not be cleaned up: ${cleanupError.message}`)
    throw error
  }
}

export async function getNotifications(userId) {
  const { data, error } = await requireClient().from('notifications')
    .select('*, actor:profiles!notifications_actor_id_fkey(id, username, avatar_url), posts(image_url)')
    .eq('recipient_id', userId).order('created_at', { ascending: false }).limit(50)
  if (error) throw error
  const media = await signMedia(data.flatMap((item) => [item.actor?.avatar_url, item.posts?.image_url]))
  return data.map((item) => ({
    ...item,
    actor: signProfile(item.actor, media),
    posts: item.posts ? { ...item.posts, image_url: media.get(item.posts.image_url) || item.posts.image_url } : item.posts,
  }))
}

export async function markNotificationsRead(userId) {
  const { error } = await requireClient().from('notifications').update({ is_read: true })
    .eq('recipient_id', userId).eq('is_read', false)
  if (error) throw error
}

export async function respondToFollowRequest(requesterId, accept) {
  const { error } = await requireClient().rpc('respond_to_follow_request', {
    requester_id: requesterId,
    accept_request: accept,
  })
  if (error) throw error
}

export async function startConversation(otherUserId) {
  const { data, error } = await requireClient().rpc('create_direct_conversation', { other_user_id: otherUserId })
  if (error) throw error
  return data
}

export async function sendMessage(conversationId, senderId, content) {
  const { error } = await requireClient().from('messages').insert({
    conversation_id: conversationId, sender_id: senderId, content: content.trim(),
  })
  if (error) throw error
}

export async function markConversationRead(conversationId, userId) {
  const { error } = await requireClient().from('messages').update({ read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId).neq('sender_id', userId).is('read_at', null)
  if (error) throw error
}

export async function updateProfile(userId, changes) {
  const { data, error } = await requireClient().from('profiles').update(changes).eq('id', userId).select().single()
  if (error) throw error
  const media = await signMedia([data.avatar_url])
  return signProfile(data, media)
}

export async function signConversationProfiles(conversations) {
  const media = await signMedia(conversations.flatMap((conversation) =>
    (conversation.participants || []).map((participant) => participant.profiles?.avatar_url)))
  return conversations.map((conversation) => ({
    ...conversation,
    participants: (conversation.participants || []).map((participant) => ({
      ...participant,
      profiles: signProfile(participant.profiles, media),
    })),
  }))
}
