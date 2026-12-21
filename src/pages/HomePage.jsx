import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, RefreshCw, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import PostCard from '../components/PostCard'
import StoriesBar from '../components/StoriesBar'
import { useAuth } from '../context/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import { getActiveStories, getFeed, getSuggestedProfiles } from '../services/data'
import { supabase } from '../lib/supabase'

export default function HomePage() {
  const { user, profile } = useAuth()
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [appended, setAppended] = useState([])
  const { data, loading, error, reload } = useAsyncData(async () => {
    const [posts, stories, suggestions] = await Promise.all([getFeed(user.id), getActiveStories(), getSuggestedProfiles(user.id)])
    return { posts, stories, suggestions }
  }, [user.id])
  const refresh = useCallback(() => { setPage(1); setHasMore(true); setAppended([]); reload() }, [reload])

  useEffect(() => {
    window.addEventListener('nowfalgram:refresh', refresh)
    const channel = supabase?.channel('home-feed')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'posts' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'likes' }, refresh)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments' }, refresh)
      .subscribe()
    return () => {
      window.removeEventListener('nowfalgram:refresh', refresh)
      if (channel) supabase.removeChannel(channel)
    }
  }, [refresh])

  const loadMore = async () => {
    setLoadingMore(true)
    try {
      const next = await getFeed(user.id, page * 30)
      setPage((value) => value + 1)
      setHasMore(next.length === 30)
      setAppended((items) => [...items, ...next])
    } catch (requestError) { toast.error(requestError.message || 'Could not load more posts.') }
    finally { setLoadingMore(false) }
  }

  if (loading) return <div className="feed-layout"><div className="feed-column"><div className="stories-skeleton skeleton" /><div className="post-skeleton skeleton" /><div className="post-skeleton skeleton" /></div></div>
  if (error) return <div className="page-container"><EmptyState icon={RefreshCw} title="We couldn't load your feed" description={error.message}><button className="primary-button" onClick={reload}>Try again</button></EmptyState></div>
  const { posts, stories, suggestions } = data
  const sharedPostId = params.get('post')
  const selectedPost = [...posts, ...appended].find((post) => post.id === sharedPostId)
  return (
    <div className="feed-layout">
      <section className="feed-column">
        <div className="welcome-strip"><span><Sparkles size={16} /> Made for the moments that matter</span>        <button className="icon-button" onClick={refresh} aria-label="Refresh feed"><RefreshCw size={17} /></button></div>
        <StoriesBar stories={stories} onRefresh={reload} />
        <div className="feed-posts">
          {posts.length ? [...posts, ...appended].map((post) => <PostCard key={post.id} post={post} onRefresh={refresh} />) : (
            <EmptyState icon={Sparkles} title="Your feed is a blank canvas" description="Follow a few people or share a moment of your own to get things started." action={<Link to="/explore" className="text-button">Explore people <ArrowRight size={15} /></Link>} />
          )}
          {posts.length > 0 && hasMore && <button className="load-more-button" onClick={loadMore} disabled={loadingMore}>{loadingMore ? 'Loading…' : 'Load more posts'}</button>}
        </div>
      </section>
      <aside className="feed-aside">
        <Link to={`/profile/${profile?.username}`} className="suggestion-row current-user"><Avatar src={profile?.avatar_url} name={profile?.username} /><span><strong>{profile?.username}</strong><small>{profile?.full_name || 'Welcome to Nowfalgram'}</small></span><span className="switch-text">You</span></Link>
        <div className="suggestions-heading"><strong>Suggested for you</strong><Link to="/explore">See all</Link></div>
        {suggestions.map((person) => <SuggestedPerson person={person} key={person.id} />)}
        {!suggestions.length && <p className="muted-text">You're all caught up with everyone here.</p>}
        <div className="feed-about">About · Help · Privacy · Terms<br /><span>© 2026 NOWFALGRAM</span></div>
      </aside>
      {selectedPost && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setParams({}) }}><div className="post-detail-modal"><button className="modal-x" onClick={() => setParams({})}>×</button><PostCard post={selectedPost} onRefresh={refresh} /></div></div>}
    </div>
  )
}

function SuggestedPerson({ person }) {
  return <Link to={`/profile/${person.username}`} className="suggestion-row"><Avatar src={person.avatar_url} name={person.username} size="sm" /><span><strong>{person.username}</strong><small>Suggested for you</small></span><span className="switch-text">View</span></Link>
}

