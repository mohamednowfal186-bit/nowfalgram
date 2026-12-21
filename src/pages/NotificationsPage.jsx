import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Check, Heart, MessageCircle, UserRoundPlus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import { useAuth } from '../context/useAuth'
import { useAsyncData } from '../hooks/useAsyncData'
import { getNotifications, markNotificationsRead, respondToFollowRequest } from '../services/data'
import { supabase } from '../lib/supabase'
import { timeAgo } from '../utils/formatDate'

const icons = { like: Heart, comment: MessageCircle, follow: UserRoundPlus, follow_request: UserRoundPlus, follow_accept: UserRoundPlus }
const actionText = {
  like: 'liked your post.',
  comment: 'commented on your post.',
  follow: 'started following you.',
  follow_request: 'requested to follow you.',
  follow_accept: 'accepted your follow request.',
  message: 'sent you a message.',
}

export default function NotificationsPage() {
  const { user } = useAuth()
  const [handledRequests, setHandledRequests] = useState(() => new Set())
  const { data: notifications, loading, error, reload } = useAsyncData(() => getNotifications(user.id), [user.id])
  useEffect(() => {
    if (!notifications?.length) return
    markNotificationsRead(user.id).catch((requestError) => toast.error(`Could not mark notifications as read: ${requestError.message}`))
  }, [notifications, user.id])
  useEffect(() => {
    const channel = supabase.channel('notifications-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `recipient_id=eq.${user.id}` }, reload)
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user.id, reload])

  const respond = async (item, accept) => {
    try {
      await respondToFollowRequest(item.actor_id, accept)
      setHandledRequests((current) => new Set([...current, item.id]))
      toast.success(accept ? 'Follow request accepted.' : 'Follow request declined.')
      await reload()
    } catch (requestError) { toast.error(requestError.message || 'Could not update this follow request.') }
  }

  return (
    <div className="page-container notifications-page">
      <header className="page-heading"><span className="eyebrow">THE GOOD STUFF</span><h1>Notifications</h1><p>Little signs you're on someone's mind.</p></header>
      {loading ? <div className="notification-list">{Array.from({ length: 5 }, (_, index) => <div className="notification-skeleton skeleton" key={index} />)}</div>
        : error ? <EmptyState icon={Bell} title="Notifications are unavailable" description={error.message}><button className="primary-button" onClick={reload}>Try again</button></EmptyState>
          : notifications?.length ? <div className="notification-list">{notifications.map((item) => {
            const Icon = icons[item.type] || Bell
            const href = item.type === 'message' ? '/messages' : `/profile/${item.actor?.username}`
            return (
              <div className={`notification-item${item.is_read ? '' : ' unread'}`} key={item.id}>
                <Link to={href} className="notification-main">
                  <Avatar src={item.actor?.avatar_url} name={item.actor?.username} />
                  <span className={`notification-type-icon notification-${item.type}`}><Icon size={15} fill={item.type === 'like' ? 'currentColor' : 'none'} /></span>
                  <span className="notification-copy"><strong>{item.actor?.username || 'Someone'}</strong> {actionText[item.type] || 'interacted with you.'}<time>{timeAgo(item.created_at)}</time></span>
                  {item.post_id && item.posts?.image_url && <img className="notification-thumb" src={item.posts.image_url} alt="" />}
                  {!item.is_read && <span className="unread-dot" />}
                </Link>
                {item.type === 'follow_request' && !handledRequests.has(item.id) && <div className="follow-request-actions"><button className="primary-button" onClick={() => respond(item, true)}><Check size={14} /> Accept</button><button className="secondary-button" onClick={() => respond(item, false)}><X size={14} /> Decline</button></div>}
              </div>
            )
          })}</div>
            : <EmptyState icon={Bell} title="A little quiet here" description="When people like, comment, follow, or message, you'll see it here." />}
    </div>
  )
}
