import { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { Search, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import PostCard from '../components/PostCard'
import { searchPosts, searchProfiles } from '../services/data'

export default function ExplorePage() {
  const [params, setParams] = useSearchParams()
  const [term, setTerm] = useState(params.get('tag') ? `#${params.get('tag')}` : '')
  const [profiles, setProfiles] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadedTerm, setLoadedTerm] = useState(null)
  const [selectedPost, setSelectedPost] = useState(null)
  const [searched, setSearched] = useState(false)
  useEffect(() => {
    let active = true
    Promise.all([searchPosts(term), searchProfiles(term.replace(/^#/, ''))])
      .then(([postData, people]) => { if (active) { setPosts(postData); setProfiles(term.startsWith('#') ? [] : people); setSearched(Boolean(term.trim())); setLoadedTerm(term) } })
      .catch((error) => { if (active) toast.error(error.message || 'Search failed.') })
      .finally(() => { if (active) { setLoadedTerm(term); setLoading(false) } })
    return () => { active = false }
  }, [term])

  const submit = (event) => {
    event.preventDefault()
    setParams(term.startsWith('#') ? { tag: term.slice(1) } : {})
    setTerm((value) => value.trim())
  }

  const isSearching = loading || loadedTerm !== term

  return (
    <div className="page-container explore-page">
      <header className="page-heading explore-heading"><div><span className="eyebrow">YOUR NEXT FAVORITE THING</span><h1>Explore</h1><p>A little inspiration goes a long way.</p></div></header>
      <form className="search-bar search-page-bar" onSubmit={submit}><Search size={19} /><input placeholder="Search people or #hashtags" aria-label="Search people or hashtags" value={term} onChange={(event) => { setTerm(event.target.value); setParams({}) }} /><button type="submit">Search</button></form>
      {profiles.length > 0 && <section className="search-people"><h2>People</h2><div className="search-people-list">{profiles.map((person) => <Link to={`/profile/${person.username}`} className="search-person" key={person.id}><Avatar src={person.avatar_url} name={person.username} /><span><strong>{person.username}</strong><small>{person.full_name}</small></span></Link>)}</div></section>}
      {isSearching ? <div className="explore-grid">{Array.from({ length: 9 }, (_, i) => <div className="grid-skeleton skeleton" key={i} />)}</div> : posts.length ? <section className="explore-grid" aria-label="Explore posts">{posts.map((post, index) => <button key={post.id} className={`explore-tile${index % 7 === 0 ? ' explore-tile-tall' : ''}`} onClick={() => setSelectedPost(post)}><img src={post.image_url} alt={post.caption || 'Shared photo'} loading="lazy" /><span className="tile-overlay"><strong>@{post.profiles?.username}</strong><span>♡ {post.likes?.length || 0}</span></span></button>)}</section> : <EmptyState icon={searched ? Search : Sparkles} title={searched ? 'No matching posts yet' : 'Nothing to explore just yet'} description={searched ? 'Try another username or hashtag.' : 'Share your first photo to start filling the grid.'} />}
      {selectedPost && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPost(null) }}><div className="post-detail-modal"><button className="modal-x" onClick={() => setSelectedPost(null)}>×</button><PostCard post={selectedPost} onRefresh={() => setSelectedPost(null)} /></div></div>}
    </div>
  )
}
