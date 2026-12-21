import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Grid3X3, Bookmark, MessageCircle, Settings, UserRoundPlus, UserRoundCheck } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import PostCard from '../components/PostCard'
import { useAuth } from '../context/useAuth'
import { getProfile, startConversation, toggleFollow } from '../services/data'

export default function ProfilePage() {
  const { username: routeUsername } = useParams()
  const { user, profile } = useAuth()
  const username = routeUsername || profile?.username || user.user_metadata?.username
  const isOwn = profile?.username === username
  const [details, setDetails] = useState(null)
  const [tab, setTab] = useState('posts')
  const [selected, setSelected] = useState(null)
  const [followBusy, setFollowBusy] = useState(false)
  const [loadedUsername, setLoadedUsername] = useState(null)
  const loading = !username || loadedUsername !== username
  const navigate = useNavigate()

  useEffect(() => {
    if (!username) return undefined
    let active = true
    getProfile(username, user.id).then((result) => { if (active) setDetails(result) })
      .catch((error) => { if (active) { setDetails(null); toast.error(error.message || 'Could not load this profile.') } })
      .finally(() => { if (active) setLoadedUsername(username) })
    return () => { active = false }
  }, [username, user.id])

  const follow = async () => {
    setFollowBusy(true)
    try {
      const state = await toggleFollow(details.profile.id)
      setDetails((current) => ({
        ...current,
        isFollowing: state === 'following',
        followRequested: state === 'requested',
        followers: current.followers + (state === 'following' && !current.isFollowing ? 1 : state !== 'following' && current.isFollowing ? -1 : 0),
      }))
    } catch (error) { toast.error(error.message) }
    finally { setFollowBusy(false) }
  }

  const message = async () => {
    try { const id = await startConversation(details.profile.id); navigate(`/messages?conversation=${id}`) }
    catch (error) { toast.error(error.message || 'Could not start a conversation.') }
  }

  if (loading) return <div className="page-container"><div className="profile-skeleton skeleton" /><div className="explore-grid">{Array.from({ length: 6 }, (_, index) => <div key={index} className="grid-skeleton skeleton" />)}</div></div>
  if (!details) return <div className="page-container"><EmptyState icon={Grid3X3} title="This profile isn't available" description="The account may have moved or doesn't exist." action={<Link className="text-button" to="/explore">Explore people</Link>} /></div>

  const visiblePosts = tab === 'saved' ? details.saved : details.posts
  return (
    <div className="page-container profile-page">
      <header className="profile-header">
        <Avatar src={details.profile.avatar_url} name={details.profile.username} size="profile" />
        <div className="profile-info">
          <div className="profile-title"><h1>{details.profile.username}</h1>{isOwn ? <Link className="secondary-button" to="/settings"><Settings size={15} /> Edit profile</Link> : <><button className={details.isFollowing || details.followRequested ? 'secondary-button' : 'primary-button'} onClick={follow} disabled={followBusy}>{followBusy ? 'Updating…' : details.followRequested ? 'Requested' : details.isFollowing ? <><UserRoundCheck size={16} /> Following</> : <><UserRoundPlus size={16} /> Follow</>}</button>{!details.profile.is_private || details.isFollowing ? <button className="secondary-button" onClick={message}><MessageCircle size={16} /> Message</button> : null}</>}</div>
          <div className="profile-stats"><span><strong>{details.posts.length}</strong> posts</span><span><strong>{details.followers}</strong> followers</span><span><strong>{details.following}</strong> following</span></div>
          <div className="profile-bio"><strong>{details.profile.full_name}</strong>{details.profile.bio && <p>{details.profile.bio}</p>}{details.profile.website && <a href={details.profile.website.startsWith('http') ? details.profile.website : `https://${details.profile.website}`} target="_blank" rel="noreferrer">{details.profile.website}</a>}</div>
        </div>
      </header>
      <div className="profile-tabs"><button className={tab === 'posts' ? 'selected' : ''} onClick={() => setTab('posts')}><Grid3X3 size={15} /> POSTS</button>{isOwn && <button className={tab === 'saved' ? 'selected' : ''} onClick={() => setTab('saved')}><Bookmark size={15} /> SAVED</button>}</div>
      {details.profile.is_private && !details.isFollowing && !isOwn ? <EmptyState icon={Grid3X3} title="This account is private" description={details.followRequested ? 'Your follow request is waiting for approval.' : 'Follow to see their photos and stories once approved.'} /> : visiblePosts.length ? <div className="profile-grid">{visiblePosts.map((post) => <button className="profile-tile" key={post.id} onClick={() => setSelected(post)}><img src={post.image_url} alt={post.caption || 'Post'} loading="lazy" /></button>)}</div> : <EmptyState icon={Grid3X3} title={tab === 'saved' ? 'No saved posts yet' : 'No posts yet'} description={tab === 'saved' ? 'Posts you bookmark will be waiting here.' : isOwn ? 'Share a photo and let your friends in on the moment.' : 'When they share a photo, it will show up here.'} />}
      {selected && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null) }}><div className="post-detail-modal"><button className="modal-x" onClick={() => setSelected(null)}>×</button><PostCard post={selected} onRefresh={() => { setSelected(null); getProfile(username, user.id).then(setDetails) }} /></div></div>}
    </div>
  )
}
