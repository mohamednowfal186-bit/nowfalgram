import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Bell, Compass, Home, LogOut, Mail, Menu, Moon, PlusSquare, Search, Settings, Sun, UserRound, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { useTheme } from '../context/useTheme'
import Avatar from './Avatar'
import CreatePostModal from './CreatePostModal'
import { supabase } from '../lib/supabase'

const links = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/messages', label: 'Messages', icon: Mail },
]

export default function AppShell() {
  const { user, profile } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const [creating, setCreating] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [unread, setUnread] = useState({ messages: 0, notifications: 0 })
  const navigate = useNavigate()
  const username = profile?.username || user?.user_metadata?.username || 'your-profile'

  useEffect(() => {
    const updateCounts = async () => {
      const [notificationResult, participantResult] = await Promise.all([
        supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('recipient_id', user.id).eq('is_read', false),
        supabase.from('conversation_participants').select('conversation_id').eq('user_id', user.id),
      ])
      if (notificationResult.error) console.error('Unable to count notifications:', notificationResult.error.message)
      if (participantResult.error) console.error('Unable to load message counts:', participantResult.error.message)
      let messages = 0
      if (!participantResult.error && participantResult.data.length) {
        const { count, error } = await supabase.from('messages').select('id', { count: 'exact', head: true })
          .in('conversation_id', participantResult.data.map((item) => item.conversation_id))
          .neq('sender_id', user.id).is('read_at', null)
        if (error) console.error('Unable to count unread messages:', error.message)
        messages = count || 0
      }
      setUnread({ messages, notifications: notificationResult.count || 0 })
    }
    updateCounts()
    const channel = supabase.channel('navigation-badges')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` }, updateCounts)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, updateCounts)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user.id])

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) toast.error(error.message)
    else navigate('/login')
  }

  const nav = (
    <>
      <NavLink to="/" className="brand" aria-label="Nowfalgram home"><img className="brand-mark" src="/insta%20fevicon.png" alt="" /><span className="brand-word">Nowfalgram</span></NavLink>
      <nav className="primary-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
            <Icon size={21} strokeWidth={1.8} /><span>{label}</span>{label === 'Messages' && unread.messages > 0 && <span className="nav-badge">{unread.messages > 99 ? '99+' : unread.messages}</span>}
          </NavLink>
        ))}
        <button className="nav-link" onClick={() => { setCreating(true); setMenuOpen(false) }}><PlusSquare size={21} strokeWidth={1.8} /><span>Create</span></button>
        <NavLink to="/notifications" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}><Bell size={21} strokeWidth={1.8} /><span>Notifications</span>{unread.notifications > 0 && <span className="nav-badge">{unread.notifications > 99 ? '99+' : unread.notifications}</span>}</NavLink>
        <NavLink to={`/profile/${username}`} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`} onClick={() => setMenuOpen(false)}>
          <Avatar src={profile?.avatar_url} name={username} size="nav" /><span>Profile</span>
        </NavLink>
      </nav>
      <div className="sidebar-bottom">
        <button className="nav-link" onClick={toggleTheme}>{theme === 'light' ? <Moon size={21} /> : <Sun size={21} />}<span>{theme === 'light' ? 'Switch to dark' : 'Switch to light'}</span></button>
        <NavLink to="/settings" className="nav-link"><Settings size={21} /><span>Settings</span></NavLink>
        <button className="nav-link" onClick={signOut}><LogOut size={21} /><span>Log out</span></button>
      </div>
    </>
  )

  return (
    <div className="layout">
      <aside className="sidebar">{nav}</aside>
      {menuOpen && <div className="mobile-menu-overlay" onClick={() => setMenuOpen(false)}><aside className="sidebar mobile-sidebar" onClick={(event) => event.stopPropagation()}><button className="menu-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X /></button>{nav}</aside></div>}
      <header className="mobile-header">
        <button className="icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={23} /></button>
        <NavLink to="/" className="brand"><img className="brand-mark" src="/insta%20fevicon.png" alt="" /><span className="brand-word">Nowfalgram</span></NavLink>
        <NavLink to="/explore" className="icon-button" aria-label="Search"><Search size={22} /></NavLink>
      </header>
      <main className="main-content"><Outlet /></main>
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <NavLink to="/" end aria-label="Home"><Home /></NavLink>
        <NavLink to="/explore" aria-label="Explore"><Compass /></NavLink>
        <button onClick={() => setCreating(true)} aria-label="Create post"><PlusSquare /></button>
        <NavLink to="/messages" aria-label="Messages"><Mail />{unread.messages > 0 && <span className="mobile-nav-dot" />}</NavLink>
        <NavLink to={`/profile/${username}`} aria-label="Profile"><UserRound /></NavLink>
      </nav>
      {creating && <CreatePostModal onClose={() => setCreating(false)} />}
    </div>
  )
}
