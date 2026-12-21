import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell, Bookmark, ChevronRight, Clapperboard, Compass, Heart, Home, ImagePlus,
  MessageCircle, Moon, PlusSquare, Search, Send, Settings, Sparkles,
  Sun, UserRound, X,
} from 'lucide-react'
import { useTheme } from '../context/useTheme'
import { actorDemoPosts, actorDemoProfiles, demoReels, extraDemoPosts } from '../data/demoContent'
import { getAssistantReply } from '../utils/assistantReply'

const starterPosts = [
  {
    id: 'demo-post-1',
    username: 'inbaraj',
    name: 'Inbaraj',
    avatar: '/demo/inbaraj.webp',
    image: '/demo/inbaraj.webp',
    location: 'Downtown',
    caption: 'A frame worth keeping. #goodmoments',
    likes: 218,
    time: '2 hours ago',
    comments: [{ username: 'jd', text: 'Such a great shot.' }],
  },
  {
    id: 'demo-post-2',
    username: 'jd',
    name: 'JD',
    avatar: '/demo/jd.jpg',
    image: '/demo/jd.jpg',
    location: 'Out and about',
    caption: 'A little perspective for today. #weekend',
    likes: 94,
    time: '4 hours ago',
    comments: [{ username: 'inbaraj', text: 'Love this one.' }],
  },
  {
    id: 'demo-post-3',
    username: 'dune',
    name: 'Dune',
    avatar: '/demo/dune.avif',
    image: '/demo/dune.avif',
    location: 'A quiet moment',
    caption: 'Somewhere between the rush and the calm. #moments',
    likes: 163,
    time: 'Yesterday',
    comments: [],
  },
  {
    id: 'demo-post-4',
    username: 'avengers',
    name: 'Avengers',
    avatar: '/demo/avengers.jpg',
    image: '/demo/avengers.jpg',
    location: 'On the way',
    caption: 'Good people, good memories. #together',
    likes: 305,
    time: 'Yesterday',
    comments: [{ username: 'timothee', text: 'This is a good one.' }],
  },
  {
    id: 'demo-post-5',
    username: 'timothee',
    name: 'Timothee',
    avatar: '/demo/timothee.jpeg',
    image: '/demo/timothee.jpeg',
    location: 'Golden hour',
    caption: 'Taking a moment to slow down. #goldenhour',
    likes: 127,
    time: '2 days ago',
    comments: [],
  },
  {
    id: 'demo-post-6',
    username: 'dune',
    name: 'Dune',
    avatar: '/demo/dune-2.jpeg',
    image: '/demo/dune-2.jpeg',
    location: 'A little further out',
    caption: 'New places, familiar feeling. #explore',
    likes: 42,
    time: '3 days ago',
    comments: [],
  },
]

const initialPosts = [...starterPosts, ...extraDemoPosts, ...actorDemoPosts]

const stories = [
  { username: 'inbaraj', image: '/demo/inbaraj.webp' },
  { username: 'jd', image: '/demo/jd.jpg' },
  { username: 'dune', image: '/demo/dune.avif' },
  { username: 'avengers', image: '/demo/avengers.jpg' },
  { username: 'timothee', image: '/demo/timothee.jpeg' },
  ...actorDemoProfiles.map((profile) => ({ username: profile.username, image: profile.avatar })),
]

const navItems = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'explore', label: 'Explore', icon: Compass },
  { id: 'reels', label: 'Reels', icon: Clapperboard },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'create', label: 'Create', icon: PlusSquare },
]

export default function DemoPage() {
  const { theme, toggleTheme } = useTheme()
  const [activeScreen, setActiveScreen] = useState('home')
  const [profileUsername, setProfileUsername] = useState('inbaraj')
  const [posts, setPosts] = useState(initialPosts)
  const [liked, setLiked] = useState({})
  const [saved, setSaved] = useState({})
  const [commentDrafts, setCommentDrafts] = useState({})
  const [searchTerm, setSearchTerm] = useState('')
  const [newCaption, setNewCaption] = useState('')
  const [newPhoto, setNewPhoto] = useState('/demo/inbaraj.webp')
  const [selectedPost, setSelectedPost] = useState(null)
  const [storyIndex, setStoryIndex] = useState(null)
  const [messageDraft, setMessageDraft] = useState('')
  const [activeDemoChat, setActiveDemoChat] = useState('jd')
  const reelsFeedRef = useRef(null)
  const activeReelVideoRef = useRef(null)
  const [messages, setMessages] = useState([
    { sender: 'jd', text: 'That photo looks great!' },
    { sender: 'you', text: 'Thanks! Glad you like it.' },
  ])
  const [assistantMessages, setAssistantMessages] = useState([
    { sender: 'assistant', text: 'Hi! I’m the Nowfalgram Helper. Ask me about posts, stories, Reels, profiles, or settings.' },
  ])
  const [notificationsRead, setNotificationsRead] = useState(false)

  const syncReelPlayback = (feed) => {
    const feedRect = feed.getBoundingClientRect()
    const cards = [...feed.querySelectorAll('.demo-reel-card')]
    let activeVideo = null
    let maxVisibleRatio = 0

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect()
      const visibleHeight = Math.max(0, Math.min(rect.bottom, feedRect.bottom) - Math.max(rect.top, feedRect.top))
      const visibleRatio = visibleHeight / rect.height
      if (visibleRatio > maxVisibleRatio) {
        maxVisibleRatio = visibleRatio
        activeVideo = card.querySelector('video')
      }
    })

    if (activeReelVideoRef.current === activeVideo && activeVideo && !activeVideo.paused) return
    activeReelVideoRef.current = activeVideo
    cards.forEach((card) => {
      const video = card.querySelector('video')
      if (video === activeVideo && video.paused) {
        video.play().catch((error) => {
          if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
            console.error(`Unable to play demo Reel: ${video.currentSrc}`, error)
          }
        })
      } else if (video !== activeVideo && !video.paused) {
        video.pause()
      }
    })
  }

  useEffect(() => {
    const feed = reelsFeedRef.current
    if (activeScreen !== 'reels' || !feed) return undefined

    syncReelPlayback(feed)

    return () => {
      feed.querySelectorAll('video').forEach((video) => video.pause())
      activeReelVideoRef.current = null
    }
  }, [activeScreen])

  const handleReelScroll = (event) => syncReelPlayback(event.currentTarget)

  const filteredPosts = useMemo(() => {
    const term = searchTerm.trim().toLowerCase()
    if (!term) return posts
    return posts.filter((post) => `${post.username} ${post.name} ${post.caption} ${post.location}`.toLowerCase().includes(term))
  }, [posts, searchTerm])

  const profile = actorDemoProfiles.find((account) => account.username === profileUsername) || {
    username: profileUsername,
    name: posts.find((post) => post.username === profileUsername)?.name || profileUsername,
    avatar: posts.find((post) => post.username === profileUsername)?.avatar || '/demo/inbaraj.webp',
    bio: profileUsername === 'inbaraj' ? 'Collecting little moments and sharing them here ✨' : 'A sample community profile in the local demo.',
    isActorDemo: false,
  }
  const profilePosts = posts.filter((post) => post.username === profileUsername)

  const changeScreen = (screen, username) => {
    setActiveScreen(screen)
    setSelectedPost(null)
    if (screen === 'profile') setProfileUsername(username || 'inbaraj')
  }

  const toggleLike = (postId) => {
    setLiked((current) => ({ ...current, [postId]: !current[postId] }))
  }

  const addComment = (event, postId) => {
    event.preventDefault()
    const text = commentDrafts[postId]?.trim()
    if (!text) return
    setPosts((current) => current.map((post) => post.id === postId
      ? { ...post, comments: [...post.comments, { username: 'you', text }] }
      : post))
    setCommentDrafts((current) => ({ ...current, [postId]: '' }))
  }

  const createPost = (event) => {
    event.preventDefault()
    const caption = newCaption.trim()
    if (!caption) return
    setPosts((current) => [{
      id: `demo-post-${Date.now()}`,
      username: 'inbaraj',
      name: 'Inbaraj',
      avatar: '/demo/inbaraj.webp',
      image: newPhoto,
      location: 'Local demo',
      caption,
      likes: 0,
      time: 'Just now',
      comments: [],
    }, ...current])
    setNewCaption('')
    setActiveScreen('home')
  }

  const sendMessage = (event) => {
    event.preventDefault()
    const text = messageDraft.trim()
    if (!text) return
    if (activeDemoChat === 'assistant') {
      setAssistantMessages((current) => [
        ...current,
        { sender: 'you', text },
        { sender: 'assistant', text: getAssistantReply(text) },
      ])
    } else {
      setMessages((current) => [...current, { sender: 'you', text }])
    }
    setMessageDraft('')
  }

  const askAssistant = (text) => {
    setAssistantMessages((current) => [
      ...current,
      { sender: 'you', text },
      { sender: 'assistant', text: getAssistantReply(text) },
    ])
  }

  const resetDemo = () => {
    setPosts(initialPosts)
    setLiked({})
    setSaved({})
    setCommentDrafts({})
    setActiveDemoChat('jd')
    setMessages([
      { sender: 'jd', text: 'That photo looks great!' },
      { sender: 'you', text: 'Thanks! Glad you like it.' },
    ])
    setAssistantMessages([
      { sender: 'assistant', text: 'Hi! I’m the Nowfalgram Helper. Ask me about posts, stories, Reels, profiles, or settings.' },
    ])
    setNotificationsRead(false)
    setActiveScreen('home')
  }

  const renderPost = (post) => (
    <article className="post-card demo-post" key={post.id}>
      <header className="post-header">
        <button className="post-owner demo-post-owner" onClick={() => changeScreen('profile', post.username)}>
          <img className="demo-avatar" src={post.avatar} alt="" />
          <span>
            <strong>{post.username}</strong>
            <small>
              {post.location}
              {post.photoCredit && (
                <>
                  {' · '}
                  {post.photoCredit.artist ? (
                    <>
                      <a href={post.photoCredit.sourceUrl} target="_blank" rel="noreferrer">Photo: {post.photoCredit.artist}</a>
                      {' · '}
                      <a href={post.photoCredit.licenseUrl} target="_blank" rel="noreferrer">{post.photoCredit.license}</a>
                    </>
                  ) : post.photoCredit.href ? (
                    <a href={post.photoCredit.href} target="_blank" rel="noreferrer">{post.photoCredit.label}</a>
                  ) : (
                    <span>{post.photoCredit.label}</span>
                  )}
                </>
              )}
            </small>
          </span>
        </button>
        <span className="demo-post-time">{post.time}</span>
      </header>
      <div className="post-image-wrap"><img className="post-image" src={post.image} alt={post.imageAlt || `Photo posted by ${post.username}`} /></div>
      <div className="post-actions">
        <div className="post-action-left">
          <button className={`icon-button like-button${liked[post.id] ? ' is-liked' : ''}`} onClick={() => toggleLike(post.id)} aria-label={liked[post.id] ? 'Unlike post' : 'Like post'} aria-pressed={Boolean(liked[post.id])}>
            <Heart size={22} fill={liked[post.id] ? 'currentColor' : 'none'} />
          </button>
          <a className="icon-button" href={`#demo-comment-${post.id}`} aria-label="Write a comment"><MessageCircle size={21} /></a>
        </div>
        <button className="icon-button" onClick={() => setSaved((current) => ({ ...current, [post.id]: !current[post.id] }))} aria-label={saved[post.id] ? 'Remove saved post' : 'Save post'} aria-pressed={Boolean(saved[post.id])}>
          <Bookmark size={21} fill={saved[post.id] ? 'currentColor' : 'none'} />
        </button>
      </div>
      <div className="post-caption demo-post-caption">
        <strong>{post.likes + Number(Boolean(liked[post.id]))} likes</strong>
        <p><strong>{post.username}</strong> {post.caption}</p>
        <div className="comments-list">
          {post.comments.map((comment, index) => (
            <p key={`${post.id}-${index}`}><span><strong>{comment.username}</strong>{comment.text}</span></p>
          ))}
        </div>
        <time>{post.time}</time>
      </div>
      <form className="comment-form" onSubmit={(event) => addComment(event, post.id)}>
        <input
          id={`demo-comment-${post.id}`}
          value={commentDrafts[post.id] || ''}
          onChange={(event) => setCommentDrafts((current) => ({ ...current, [post.id]: event.target.value }))}
          placeholder="Add a comment…"
          aria-label={`Add a comment to ${post.username}'s post`}
        />
        <button type="submit" disabled={!commentDrafts[post.id]?.trim()}>Post</button>
      </form>
    </article>
  )

  return (
    <div className="layout demo-layout">
      <aside className="sidebar demo-sidebar">
        <Link to="/" className="brand" aria-label="Back to setup">
          <span className="brand-mark">n</span><span className="brand-word">Nowfalgram</span>
        </Link>
        <span className="demo-sidebar-label">LOCAL DEMO</span>
        <nav className="primary-nav" aria-label="Demo navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-link${activeScreen === id ? ' active' : ''}`} onClick={() => changeScreen(id)} aria-current={activeScreen === id ? 'page' : undefined}>
              <Icon size={21} strokeWidth={1.8} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="nav-link" onClick={toggleTheme}>{theme === 'light' ? <Moon size={21} /> : <Sun size={21} />}<span>{theme === 'light' ? 'Switch to dark' : 'Switch to light'}</span></button>
          <Link to="/" className="nav-link"><Settings size={21} /><span>Connect Supabase</span></Link>
        </div>
      </aside>

      <header className="mobile-header demo-mobile-header">
        <Link to="/" className="brand" aria-label="Back to setup"><span className="brand-mark">n</span><span className="brand-word">Nowfalgram</span></Link>
        <span>Demo preview</span>
      </header>

      <main className="main-content demo-main-content">
        <div className="demo-notice">
          <span><Sparkles size={16} /><strong>Local preview</strong><span>Demo interactions stay in this page; nothing is sent to Supabase.</span></span>
          <Link to="/">Setup <ChevronRight size={14} /></Link>
        </div>

        {activeScreen === 'home' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">YOUR DAILY DOSE OF GOOD</span><h1>Home</h1><p>Catch up on moments from your people.</p></div>
            <div className="demo-home-grid">
              <section className="demo-feed-column">
                <div className="stories-row demo-stories" aria-label="Stories">
                  {stories.map((story, index) => (
                    <button className="story-item" key={story.username} onClick={() => setStoryIndex(index)}>
                      <span className="avatar avatar-story avatar-ring"><img src={story.image} alt="" /></span>
                      <span>{story.username}</span>
                    </button>
                  ))}
                </div>
                <div className="feed-posts">{posts.map(renderPost)}</div>
              </section>
              <aside className="demo-aside">
                <div className="demo-side-card demo-current-user">
                  <img className="demo-avatar demo-avatar-lg" src="/demo/inbaraj.webp" alt="" />
                  <span><strong>inbaraj</strong><small>Your profile</small></span>
                  <button className="text-button" onClick={() => changeScreen('profile')}>View</button>
                </div>
                <div className="demo-side-card">
                  <div className="demo-side-heading"><strong>Suggested for you</strong><button className="text-button" onClick={() => changeScreen('explore')}>See all</button></div>
                  {stories.slice(1).map((story) => (
                    <div className="demo-suggestion" key={story.username}>
                      <img className="demo-avatar" src={story.image} alt="" />
                      <span><strong>{story.username}</strong><small>Suggested for you</small></span>
                      <button className="text-button" onClick={() => changeScreen('profile', story.username)}>View</button>
                    </div>
                  ))}
                </div>
                <div className="demo-side-card">
                  <div className="demo-side-heading"><strong>Actors · demo profiles</strong></div>
                  {actorDemoProfiles.map((actor) => (
                    <div className="demo-suggestion" key={actor.username}>
                      <img className="demo-avatar" src={actor.avatar} alt="" />
                      <span><strong>{actor.name}</strong><small>Unofficial demo</small></span>
                      <button className="text-button" onClick={() => changeScreen('profile', actor.username)}>View</button>
                    </div>
                  ))}
                  <p className="demo-actor-disclaimer">Unofficial mock profiles; not affiliated with or endorsed by the people shown.</p>
                </div>
                <p className="demo-aside-note">Sample content · Local demo photos</p>
              </aside>
            </div>
          </div>
        )}

        {activeScreen === 'explore' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">FIND YOUR NEXT FAVORITE</span><h1>Explore</h1><p>Search sample posts by username, caption, or place.</p></div>
            <label className="search-bar demo-search"><Search size={19} /><input placeholder="Search demo posts" aria-label="Search demo posts" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} /></label>
            <div className="demo-explore-grid">
              {filteredPosts.map((post) => (
                <button className="explore-tile" key={post.id} onClick={() => setSelectedPost(post)} aria-label={`Open post by ${post.username}`}>
                  <img src={post.image} alt="" /><span className="tile-overlay">{post.username} · {post.likes} likes</span>
                </button>
              ))}
              {!filteredPosts.length && <p className="muted-text">No demo posts match that search.</p>}
            </div>
          </div>
        )}

        {activeScreen === 'reels' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">SHORT VIDEO MOMENTS</span><h1>Reels</h1><p>Watch, like, and save short clips from the local demo.</p></div>
            <p className="demo-reel-notice">Demo clips from <a href="https://mixkit.co/free-stock-video/" target="_blank" rel="noreferrer">Mixkit</a> under its <a href="https://mixkit.co/license/#videoFree" target="_blank" rel="noreferrer">free stock video license</a>. Scroll or swipe for the next Reel.</p>
            <div className="demo-reels-feed" ref={reelsFeedRef} onScroll={handleReelScroll} aria-label="Reels feed" tabIndex={0}>
              {demoReels.map((reel) => (
                <article className="demo-reel-card" key={reel.id}>
                  <video className="demo-reel-video" controls muted loop playsInline preload="metadata" poster={reel.poster} aria-label={`Demo Reel by ${reel.username}`}>
                    <source src={reel.video} type="video/mp4" />
                    Your browser does not support video playback.
                  </video>
                  <div className="demo-reel-actions">
                    <button className={`demo-reel-action${liked[reel.id] ? ' is-liked' : ''}`} onClick={() => toggleLike(reel.id)} aria-label={liked[reel.id] ? 'Unlike Reel' : 'Like Reel'} aria-pressed={Boolean(liked[reel.id])}>
                      <Heart size={21} fill={liked[reel.id] ? 'currentColor' : 'none'} /><span>{reel.likes + Number(Boolean(liked[reel.id]))}</span>
                    </button>
                    <button className="demo-reel-action" onClick={() => setSaved((current) => ({ ...current, [reel.id]: !current[reel.id] }))} aria-label={saved[reel.id] ? 'Remove saved Reel' : 'Save Reel'} aria-pressed={Boolean(saved[reel.id])}>
                      <Bookmark size={20} fill={saved[reel.id] ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <div className="demo-reel-caption">
                    <span className="demo-reel-owner"><img className="demo-avatar" src={reel.avatar} alt="" /><strong>{reel.username}</strong></span>
                    <p>{reel.caption}</p>
                    <small><a href={reel.sourceUrl} target="_blank" rel="noreferrer">Mixkit clip source</a> · <a href={reel.licenseUrl} target="_blank" rel="noreferrer">License</a></small>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {activeScreen === 'profile' && (
          <div className="demo-content demo-profile-page">
            <header className="profile-header">
              <img className="demo-avatar demo-profile-avatar" src={profile.avatar} alt={`${profile.name} demo profile`} />
              <div className="profile-info">
                <div className="profile-title"><h1>{profile.username}</h1>{!profile.isActorDemo && <button className="secondary-button" onClick={() => changeScreen('settings')}>Edit profile</button>}</div>
                <div className="profile-stats"><span><strong>{profilePosts.length}</strong> posts</span><span><strong>{profile.isActorDemo ? 'Demo' : '248'}</strong> followers</span><span><strong>{profile.isActorDemo ? 'Demo' : '312'}</strong> following</span></div>
                <div className="profile-bio"><strong>{profile.name}</strong><p>{profile.bio}</p></div>
                {profile.isActorDemo && <p className="demo-actor-disclaimer">Unofficial sample profile · not affiliated with or endorsed by the person shown.</p>}
              </div>
            </header>
            <div className="profile-tabs"><span className="selected">POSTS</span><span>SAVED</span></div>
            <div className="profile-grid">
              {profilePosts.map((post) => (
                <button className="profile-tile" key={post.id} onClick={() => setSelectedPost(post)} aria-label={`Open post: ${post.caption}`}>
                  <img src={post.image} alt="" />
                </button>
              ))}
            </div>
          </div>
        )}

        {activeScreen === 'messages' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">A LITTLE MORE PERSONAL</span><h1>Messages</h1><p>Chat with the demo community or ask the Nowfalgram Helper.</p></div>
            <div className="demo-messaging-panel">
              <aside className="demo-chat-list" aria-label="Demo conversations">
                <button className={`demo-chat-contact${activeDemoChat === 'jd' ? ' selected' : ''}`} onClick={() => setActiveDemoChat('jd')}>
                  <img className="demo-avatar" src="/demo/jd.jpg" alt="" />
                  <span><strong>jd</strong><small>Demo conversation</small></span>
                </button>
                <button className={`demo-chat-contact${activeDemoChat === 'assistant' ? ' selected' : ''}`} onClick={() => setActiveDemoChat('assistant')}>
                  <span className="demo-assistant-avatar"><Sparkles size={17} /></span>
                  <span><strong>Nowfalgram Helper</strong><small>Local FAQ chatbot</small></span>
                </button>
              </aside>
              <section className="demo-chat">
                <header className="demo-chat-header">
                  {activeDemoChat === 'assistant'
                    ? <span className="demo-assistant-avatar"><Sparkles size={17} /></span>
                    : <img className="demo-avatar" src="/demo/jd.jpg" alt="" />}
                  <span><strong>{activeDemoChat === 'assistant' ? 'Nowfalgram Helper' : 'jd'}</strong><small>{activeDemoChat === 'assistant' ? 'Local FAQ bot · replies stay on this device' : 'Demo conversation'}</small></span>
                </header>
                <div className="demo-chat-messages" aria-live="polite">
                  {(activeDemoChat === 'assistant' ? assistantMessages : messages).map((message, index) => <p key={`${message.sender}-${index}`} className={`demo-message${message.sender === 'you' ? ' own' : ''}`}>{message.text}</p>)}
                </div>
                {activeDemoChat === 'assistant' && (
                  <div className="demo-assistant-prompts" aria-label="Suggested questions">
                    <button type="button" onClick={() => askAssistant('How do I create a post?')}>How do I post?</button>
                    <button type="button" onClick={() => askAssistant('How do Reels work?')}>How do Reels work?</button>
                    <button type="button" onClick={() => askAssistant('How do I change the theme?')}>Change the theme</button>
                  </div>
                )}
                <form className="demo-chat-form" onSubmit={sendMessage}>
                  <input value={messageDraft} onChange={(event) => setMessageDraft(event.target.value)} placeholder={activeDemoChat === 'assistant' ? 'Ask about Nowfalgram…' : 'Write a message…'} aria-label={activeDemoChat === 'assistant' ? 'Ask the Nowfalgram Helper' : 'Write a demo message'} />
                  <button className="primary-button" type="submit" disabled={!messageDraft.trim()}><Send size={16} /> Send</button>
                </form>
              </section>
            </div>
          </div>
        )}

        {activeScreen === 'notifications' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">THE GOOD STUFF</span><h1>Notifications</h1><p>Recent activity from your demo community.</p></div>
            <section className="demo-notification-list">
              <div className={`notification-item${notificationsRead ? '' : ' unread'}`}><img className="demo-avatar" src="/demo/dune.avif" alt="" /><span><strong>dune</strong> liked your photo <small> · 12 min</small></span><img className="demo-notification-thumb" src="/demo/inbaraj.webp" alt="" /></div>
              <div className={`notification-item${notificationsRead ? '' : ' unread'}`}><img className="demo-avatar" src="/demo/avengers.jpg" alt="" /><span><strong>avengers</strong> started following you <small> · 1 hr</small></span></div>
              <button className="secondary-button demo-read-button" onClick={() => setNotificationsRead(true)} disabled={notificationsRead}>{notificationsRead ? 'All caught up' : 'Mark all as read'}</button>
            </section>
          </div>
        )}

        {activeScreen === 'create' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">SHARE A MOMENT</span><h1>Create a post</h1><p>This sample post will appear in the local demo feed only.</p></div>
            <form className="demo-create-form" onSubmit={createPost}>
              <label>Choose a demo photo
                <select value={newPhoto} onChange={(event) => setNewPhoto(event.target.value)}>
                  <optgroup label="Sample accounts">
                    <option value="/demo/inbaraj.webp">inbaraj</option>
                    <option value="/demo/jd.jpg">jd</option>
                    <option value="/demo/dune.avif">dune</option>
                    <option value="/demo/dune-2.jpeg">dune (second photo)</option>
                    <option value="/demo/avengers.jpg">avengers</option>
                    <option value="/demo/timothee.jpeg">timothee</option>
                  </optgroup>
                  <optgroup label="Unsplash demo photos">
                    {extraDemoPosts.map((post, index) => <option key={post.id} value={post.image}>Demo photo {index + 1}</option>)}
                  </optgroup>
                  <optgroup label="Actor demo profiles">
                    {actorDemoProfiles.map((actor) => <option key={actor.username} value={actor.avatar}>{actor.name}</option>)}
                  </optgroup>
                </select>
              </label>
              <img className="demo-create-preview" src={newPhoto} alt="Selected demo post preview" />
              <label>Write a caption<textarea value={newCaption} onChange={(event) => setNewCaption(event.target.value)} placeholder="What would you like to share?" rows={3} /></label>
              <button className="primary-button" type="submit" disabled={!newCaption.trim()}><ImagePlus size={16} /> Share to demo feed</button>
            </form>
          </div>
        )}

        {activeScreen === 'settings' && (
          <div className="demo-content">
            <div className="page-heading demo-page-heading"><span className="eyebrow">MAKE IT YOURS</span><h1>Settings</h1><p>Preview appearance and reset this local demo.</p></div>
            <section className="demo-settings-card">
              <div><strong>Appearance</strong><p>Switch between the light and dark themes.</p></div>
              <button className="secondary-button" onClick={toggleTheme}>{theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}{theme === 'light' ? 'Use dark mode' : 'Use light mode'}</button>
            </section>
            <section className="demo-settings-card">
              <div><strong>Demo data</strong><p>Likes, comments, posts, and messages are temporary.</p></div>
              <button className="secondary-button" onClick={resetDemo}>Reset demo</button>
            </section>
            <Link to="/" className="text-button demo-connect-link">Connect Supabase for real accounts and data <ChevronRight size={15} /></Link>
          </div>
        )}
      </main>

      <nav className="mobile-bottom-nav demo-mobile-bottom-nav" aria-label="Demo mobile navigation">
        {[
          { id: 'home', icon: Home, label: 'Home' },
          { id: 'explore', icon: Compass, label: 'Explore' },
          { id: 'reels', icon: Clapperboard, label: 'Reels' },
          { id: 'create', icon: PlusSquare, label: 'Create' },
          { id: 'messages', icon: MessageCircle, label: 'Messages' },
          { id: 'profile', icon: UserRound, label: 'Profile' },
        ].map(({ id, icon: Icon, label }) => (
          <button key={id} className={activeScreen === id ? 'active' : ''} onClick={() => changeScreen(id)} aria-label={label} aria-current={activeScreen === id ? 'page' : undefined}><Icon /></button>
        ))}
      </nav>

      {selectedPost && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPost(null) }}>
          <div className="post-detail-modal demo-post-modal">
            <button className="modal-x" onClick={() => setSelectedPost(null)} aria-label="Close post details"><X size={20} /></button>
            {renderPost(selectedPost)}
          </div>
        </div>
      )}

      {storyIndex !== null && (
        <div className="demo-story-viewer" role="dialog" aria-modal="true" aria-label={`${stories[storyIndex].username}'s demo story`}>
          <button className="demo-story-close" onClick={() => setStoryIndex(null)} aria-label="Close story"><X /></button>
          <div className="demo-story-progress"><span /></div>
          <img src={stories[storyIndex].image} alt={`Demo story from ${stories[storyIndex].username}`} />
          <strong>{stories[storyIndex].username}</strong>
          <button className="demo-story-next" onClick={() => setStoryIndex((current) => current === stories.length - 1 ? null : current + 1)} aria-label="Next story"><ChevronRight /></button>
        </div>
      )}
    </div>
  )
}
