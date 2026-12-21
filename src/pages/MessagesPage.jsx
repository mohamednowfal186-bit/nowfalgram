import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, MessageCircle, Search, Send, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import { markConversationRead, searchProfiles, sendMessage, signConversationProfiles, startConversation } from '../services/data'
import { supabase } from '../lib/supabase'
import { timeAgo } from '../utils/formatDate'
import { getAssistantReply } from '../utils/assistantReply'

export default function MessagesPage() {
  const { user, profile } = useAuth()
  const [params, setParams] = useSearchParams()
  const { data: conversations, loading, error, reload } = useAsyncData(async () => {
    const { data, error: queryError } = await supabase.from('conversation_participants').select('conversation_id').eq('user_id', user.id)
    if (queryError) throw queryError
    const ids = [...new Set((data || []).map((item) => item.conversation_id))]
    if (!ids.length) return []
    const { data: rows, error: conversationsError } = await supabase.from('conversations')
      .select('*, participants:conversation_participants(user_id, profiles(id, username, full_name, avatar_url)), messages(id, content, created_at, sender_id, read_at)')
      .in('id', ids).order('updated_at', { ascending: false })
    if (conversationsError) throw conversationsError
    const withMessages = (rows || []).map((conversation) => ({ ...conversation, messages: [...(conversation.messages || [])].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)) }))
    return signConversationProfiles(withMessages)
  }, [user.id])
  const selectedId = params.get('conversation')
  const assistantSelected = params.get('assistant') === 'nowfalgram'
  const selected = useMemo(() => conversations?.find((item) => item.id === selectedId), [conversations, selectedId])
  const other = selected?.participants?.find((item) => item.user_id !== user.id)?.profiles
  const [message, setMessage] = useState('')
  const [assistantMessages, setAssistantMessages] = useState(() => [
    { id: 'assistant-welcome', content: 'Hi! I’m the Nowfalgram Helper. Ask me about posts, stories, Reels, profiles, or settings.', sender_id: 'assistant', created_at: new Date().toISOString() },
  ])
  const [term, setTerm] = useState('')
  const [matches, setMatches] = useState([])
  const [sending, setSending] = useState(false)

  useEffect(() => {
    const channel = supabase.channel('messages-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, () => reload())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [reload])

  useEffect(() => {
    if (!term.trim()) return undefined
    let active = true
    searchProfiles(term).then((people) => { if (active) setMatches(people.filter((item) => item.id !== user.id)) })
      .catch((requestError) => toast.error(requestError.message))
    return () => { active = false }
  }, [term, user.id])

  useEffect(() => {
    const thread = document.querySelector('.messages-thread')
    if (thread) thread.scrollTop = thread.scrollHeight
  }, [selected?.messages?.length, assistantMessages.length, assistantSelected])

  useEffect(() => {
    if (!selectedId) return
    markConversationRead(selectedId, user.id).then(reload)
      .catch((requestError) => toast.error(`Could not mark messages as read: ${requestError.message}`))
  }, [selectedId, user.id, reload])

  const openConversation = async (person) => {
    try {
      const id = await startConversation(person.id)
      setTerm('')
      setParams({ conversation: id })
      reload()
    } catch (requestError) { toast.error(requestError.message || 'Could not open this conversation.') }
  }

  const submit = async (event) => {
    event.preventDefault()
    const content = message.trim()
    if (!content || (!selectedId && !assistantSelected)) return
    if (assistantSelected) {
      const timestamp = new Date().toISOString()
      setAssistantMessages((current) => [
        ...current,
        { id: `user-${Date.now()}`, content, sender_id: user.id, created_at: timestamp },
        { id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2)}`, content: getAssistantReply(content), sender_id: 'assistant', created_at: new Date().toISOString() },
      ])
      setMessage('')
      return
    }
    setSending(true)
    try { await sendMessage(selectedId, user.id, content); setMessage(''); await reload() }
    catch (requestError) { toast.error(requestError.message || 'Could not send your message.') }
    finally { setSending(false) }
  }

  const threadOpen = Boolean(selected || assistantSelected)

  return (
    <div className="page-container messages-page">
      <header className="page-heading messages-heading"><div><span className="eyebrow">JUST BETWEEN US</span><h1>Messages</h1></div></header>
      <div className="messaging-panel">
        <aside className={`conversation-sidebar${threadOpen ? ' mobile-hidden' : ''}`}>
          <div className="conversation-user"><Avatar src={profile?.avatar_url} name={profile?.username} /><strong>{profile?.username}</strong><span className="muted-text">Messages</span></div>
          <label className="conversation-search"><Search size={16} /><input placeholder="Find someone" value={term} onChange={(event) => setTerm(event.target.value)} aria-label="Find someone to message" /></label>
          {term.trim() && matches.length > 0 && <div className="people-results">{matches.map((person) => <button className="conversation-item" onClick={() => openConversation(person)} key={person.id}><Avatar src={person.avatar_url} name={person.username} size="sm" /><span><strong>{person.username}</strong><small>Start a conversation <ArrowUpRight size={12} /></small></span></button>)}</div>}
          <div className="conversation-list">
            <button className={`conversation-item${assistantSelected ? ' selected' : ''}`} onClick={() => setParams({ assistant: 'nowfalgram' })}>
              <span className="assistant-avatar"><Sparkles size={16} /></span>
              <span><strong>Nowfalgram Helper</strong><small>{assistantMessages.at(-1)?.content || 'Ask about the app'}</small></span>
            </button>
            {loading ? <div className="conversation-placeholder">Loading conversations…</div> : error ? <button className="muted-action" onClick={reload}>Could not load messages. Try again</button> : conversations?.map((conversation) => {
            const person = conversation.participants?.find((item) => item.user_id !== user.id)?.profiles
            const lastMessage = conversation.messages?.at(-1)
            const hasUnread = conversation.messages?.some((item) => item.sender_id !== user.id && !item.read_at)
            return <button key={conversation.id} className={`conversation-item${selectedId === conversation.id ? ' selected' : ''}`} onClick={() => setParams({ conversation: conversation.id })}><Avatar src={person?.avatar_url} name={person?.username} size="md" /><span><strong>{person?.username || 'New conversation'}</strong><small>{lastMessage?.content || 'Start a conversation'}</small></span>{lastMessage && <time>{timeAgo(lastMessage.created_at)}</time>}{hasUnread && <span className="conversation-unread-dot" />}</button>
          })}
          </div>
        </aside>
        <section className={`message-pane${threadOpen ? ' mobile-visible' : ''}`}>
          {assistantSelected ? <>
            <header className="thread-header">
              <button className="icon-button mobile-back" onClick={() => setParams({})} aria-label="Back to conversations"><ArrowLeft /></button>
              <span className="assistant-avatar"><Sparkles size={17} /></span>
              <div><strong>Nowfalgram Helper</strong><small>Local FAQ bot · replies stay on this device</small></div>
            </header>
            <div className="messages-thread" aria-live="polite">{assistantMessages.map((item) => <div key={item.id} className={`message-bubble${item.sender_id === user.id ? ' own-message' : ''}`}><p>{item.content}</p><time>{timeAgo(item.created_at)}</time></div>)}</div>
            <form className="message-compose" onSubmit={submit}><input placeholder="Ask about Nowfalgram..." value={message} onChange={(event) => setMessage(event.target.value)} maxLength={4000} aria-label="Ask the Nowfalgram Helper" /><button className="primary-button" type="submit" disabled={!message.trim()} aria-label="Send message"><Send size={18} /></button></form>
          </> : selected && other ? <><header className="thread-header"><button className="icon-button mobile-back" onClick={() => setParams({})} aria-label="Back to conversations"><ArrowLeft /></button><Link to={`/profile/${other.username}`}><Avatar src={other.avatar_url} name={other.username} size="sm" /></Link><Link to={`/profile/${other.username}`}><strong>{other.username}</strong><small>{other.full_name}</small></Link></header><div className="messages-thread">{selected.messages?.map((item) => <div key={item.id} className={`message-bubble${item.sender_id === user.id ? ' own-message' : ''}`}><p>{item.content}</p><time>{timeAgo(item.created_at)}</time></div>)}</div><form className="message-compose" onSubmit={submit}><input placeholder="Write a message..." value={message} onChange={(event) => setMessage(event.target.value)} maxLength={4000} aria-label="Write a message" /><button className="primary-button" type="submit" disabled={!message.trim() || sending} aria-label="Send message">{sending ? 'Sending…' : <Send size={18} />}</button></form></> : <EmptyState icon={MessageCircle} title="Your inbox, your people" description="Choose a conversation or find someone to say hi to." />}
        </section>
      </div>
    </div>
  )
}
