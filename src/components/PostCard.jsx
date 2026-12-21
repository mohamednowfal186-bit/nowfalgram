import { useEffect, useState } from 'react'
import { Bookmark, Heart, MapPin, MessageCircle, MoreHorizontal, Send, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { supabase } from '../lib/supabase'
import { addComment, deleteComment, deletePost, toggleCommentLike, toggleLike, toggleSaved, updatePostCaption } from '../services/data'
import { timeAgo } from '../utils/formatDate'
import Avatar from './Avatar'

const EMPTY_LIKES = Object.freeze([])

export default function PostCard({ post, onRefresh }) {
  const { user, profile } = useAuth()
  const likes = post.likes || EMPTY_LIKES
  const liked = likes.some((like) => like.user_id === user.id)
  const [isLiked, setIsLiked] = useState(liked)
  const [likeCount, setLikeCount] = useState(likes.length)
  const [saved, setSaved] = useState(Boolean(post.is_saved))
  const [comments, setComments] = useState([])
  const [showComments, setShowComments] = useState(false)
  const [editing, setEditing] = useState(false)
  const [captionDraft, setCaptionDraft] = useState(post.caption || '')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    setIsLiked(likes.some((likeItem) => likeItem.user_id === user.id))
    // oxlint-disable-next-line react/set-state-in-effect
    setLikeCount(likes.length)
    // oxlint-disable-next-line react/set-state-in-effect
    setSaved(Boolean(post.is_saved))
  }, [likes, likes.length, post.is_saved, user.id])

  const like = async () => {
    const next = !isLiked
    setIsLiked(next)
    setLikeCount((count) => count + (next ? 1 : -1))
    try { await toggleLike(post.id, user.id, isLiked) }
    catch (error) { setIsLiked(!next); setLikeCount((count) => count + (next ? -1 : 1)); toast.error(error.message) }
  }

  const toggleComments = async () => {
    if (!showComments && !comments.length) {
      try {
        const { data, error } = await supabase.from('comments')
          .select('*, profiles(username, avatar_url), comment_likes(user_id)').eq('post_id', post.id).order('created_at')
        if (error) throw error
        setComments(data)
      } catch (error) { toast.error(error.message); return }
    }
    setShowComments((value) => !value)
  }

  const removeComment = async (item) => {
    try {
      await deleteComment(item.id, user.id)
      setComments((current) => current.filter((commentItem) => commentItem.id !== item.id))
    } catch (error) { toast.error(error.message || 'Could not delete the comment.') }
  }

  const likeComment = async (item) => {
    const liked = item.comment_likes?.some((entry) => entry.user_id === user.id) || false
    setComments((current) => current.map((commentItem) => commentItem.id === item.id
      ? { ...commentItem, comment_likes: liked ? commentItem.comment_likes.filter((entry) => entry.user_id !== user.id) : [...(commentItem.comment_likes || []), { user_id: user.id }] }
      : commentItem))
    try { await toggleCommentLike(item.id, user.id, liked) }
    catch (error) {
      toast.error(error.message || 'Could not update comment reaction.')
      setComments((current) => current.map((commentItem) => commentItem.id === item.id ? { ...commentItem, comment_likes: item.comment_likes || [] } : commentItem))
    }
  }

  const submitComment = async (event) => {
    event.preventDefault()
    if (!comment.trim()) return
    setBusy(true)
    try {
      await addComment(post.id, user.id, comment)
      setComment('')
      setComments((items) => [...items, { id: crypto.randomUUID(), user_id: user.id, content: comment.trim(), created_at: new Date().toISOString(), profiles: { username: profile?.username, avatar_url: profile?.avatar_url }, comment_likes: [] }])
      setShowComments(true)
    } catch (error) { toast.error(error.message || 'Could not add comment.') }
    finally { setBusy(false) }
  }

  const save = async () => {
    setSaved(!saved)
    try { await toggleSaved(post.id, user.id, saved); toast.success(saved ? 'Removed from saved posts' : 'Saved for later') }
    catch (error) { setSaved(saved); toast.error(error.message) }
  }

  const share = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/?post=${post.id}`)
      toast.success('Link copied to clipboard')
    } catch { toast.error('Clipboard access is unavailable in this browser.') }
  }

  const remove = async () => {
    if (!window.confirm('Delete this post? This cannot be undone.')) return
    try {
      const { cleanupError } = await deletePost(post.id, user.id)
      toast.success('Post deleted')
      if (cleanupError) toast.error(`Post deleted, but its image could not be removed: ${cleanupError.message}`)
      onRefresh?.()
    }
    catch (error) { toast.error(error.message) }
  }

  const saveCaption = async (event) => {
    event.preventDefault()
    try { await updatePostCaption(post.id, user.id, captionDraft); setEditing(false); toast.success('Caption updated.'); onRefresh?.() }
    catch (error) { toast.error(error.message || 'Could not update the caption.') }
  }

  const isOwner = post.user_id === user.id

  return (
    <article className="post-card">
      <header className="post-header">
        <Link to={`/profile/${post.profiles?.username}`} className="post-owner"><Avatar src={post.profiles?.avatar_url} name={post.profiles?.username} size="sm" /><span><strong>{post.profiles?.username || 'instagrammer'}</strong>{post.location && <small><MapPin size={11} /> {post.location}</small>}</span></Link>
        <div className="post-menu-wrap"><button className="icon-button post-menu" aria-label="Post options" onClick={(event) => { const menu = event.currentTarget.nextSibling; menu.hidden = !menu.hidden }}><MoreHorizontal size={22} /></button><div className="post-dropdown" hidden>{isOwner && <><button onClick={() => { setEditing(true); document.querySelectorAll('.post-dropdown').forEach((item) => { item.hidden = true }) }}>Edit caption</button><button onClick={remove}>Delete post</button></>}<button onClick={share}>Copy link</button></div></div>
      </header>
      <div className="post-image-wrap" onDoubleClick={() => !isLiked && like()}><img className="post-image" src={post.image_url} alt={post.caption || 'Shared photo'} loading="lazy" /></div>
      <div className="post-actions">
        <div className="post-action-left">
          <button aria-label={isLiked ? 'Unlike post' : 'Like post'} className={`icon-button like-button${isLiked ? ' is-liked' : ''}`} onClick={like}><Heart size={25} fill={isLiked ? 'currentColor' : 'none'} /></button>
          <button className="icon-button" aria-label="View comments" onClick={toggleComments}><MessageCircle size={24} /></button>
          <button className="icon-button" aria-label="Share post" onClick={share}><Send size={23} /></button>
        </div>
        <button className={`icon-button save-button${saved ? ' is-saved' : ''}`} aria-label={saved ? 'Unsave post' : 'Save post'} onClick={save}><Bookmark size={23} fill={saved ? 'currentColor' : 'none'} /></button>
      </div>
      <div className="post-caption">
        <strong>{likeCount.toLocaleString()} {likeCount === 1 ? 'like' : 'likes'}</strong>
        {editing && <form className="caption-edit-form" onSubmit={saveCaption}><textarea aria-label="Edit caption" value={captionDraft} onChange={(event) => setCaptionDraft(event.target.value)} maxLength={2200} /><div><button className="muted-action" type="button" onClick={() => { setEditing(false); setCaptionDraft(post.caption || '') }}>Cancel</button><button className="text-button" type="submit">Save</button></div></form>}
        {post.caption && <p><Link to={`/profile/${post.profiles?.username}`}><strong>{post.profiles?.username}</strong></Link> {post.caption.split(/(#[\p{L}\d_]+)/gu).map((part, index) => part.startsWith('#') ? <Link to={`/explore?tag=${encodeURIComponent(part.slice(1))}`} className="hashtag" key={index}>{part}</Link> : part)}</p>}
        {Number(post.comments?.length ?? post.comment_count ?? 0) > 0 && !showComments && <button className="muted-action" onClick={toggleComments}>View all {post.comments?.length ?? post.comment_count} comments</button>}
        <time>{timeAgo(post.created_at)}</time>
      </div>
      {showComments && <div className="comments-list">{comments.map((item) => <p key={item.id}><span><strong>{item.profiles?.username}</strong> {item.content}<time>{timeAgo(item.created_at)}</time></span><span className="comment-actions"><button className={`comment-like${item.comment_likes?.some((entry) => entry.user_id === user.id) ? ' is-liked' : ''}`} onClick={() => likeComment(item)} aria-label="Like comment"><Heart size={13} /></button>{(item.comment_likes?.length || 0) > 0 && <small>{item.comment_likes.length}</small>}{item.user_id === user.id && <button className="comment-delete" onClick={() => removeComment(item)} aria-label="Delete comment"><Trash2 size={12} /></button>}</span></p>)}{!comments.length && <span className="muted-text">Be the first to comment.</span>}</div>}
      <form className="comment-form" onSubmit={submitComment}><input aria-label="Add a comment" placeholder="Add a comment..." value={comment} onChange={(event) => setComment(event.target.value)} maxLength={1000} /><button type="submit" disabled={!comment.trim() || busy}>{busy ? 'Posting…' : 'Post'}</button></form>
    </article>
  )
}
