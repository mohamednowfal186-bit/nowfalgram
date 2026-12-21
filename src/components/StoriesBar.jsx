import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { createStory, uploadImage } from '../services/data'
import Avatar from './Avatar'

export default function StoriesBar({ stories = [], onRefresh }) {
  const { user, profile } = useAuth()
  const inputRef = useRef(null)
  const [selected, setSelected] = useState(null)
  const [posting, setPosting] = useState(false)
  const grouped = stories.reduce((accumulator, story) => {
    const key = story.user_id
    const group = accumulator.find((item) => item.user_id === key)
    if (group) group.items.push(story)
    else accumulator.push({ ...story, items: [story] })
    return accumulator
  }, [])
  const mine = grouped.find((story) => story.user_id === user.id)

  const addStory = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPosting(true)
    try {
      await createStory(user.id, await uploadImage(file, `${user.id}/stories`))
      toast.success('Story added for the next 24 hours.')
      window.dispatchEvent(new Event('nowfalgram:refresh'))
      onRefresh()
    } catch (error) { toast.error(error.message || 'Could not create story.') }
    finally { setPosting(false); event.target.value = '' }
  }

  return (
    <>
      <div className="stories-row">
        <div className="story-item">
          <button className="story-avatar-button" onClick={() => mine ? setSelected(mine) : inputRef.current?.click()} aria-label={mine ? 'View your story' : 'Add a story'}>
            <Avatar src={profile?.avatar_url} name="Your story" size="story" ring={Boolean(mine)} />
            {!mine && <span className="story-add"><Plus size={13} /></span>}
          </button>
          <span>{posting ? 'Uploading…' : 'Your story'}</span>
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={addStory} />
        </div>
        {grouped.filter((story) => story.user_id !== user.id).map((story) => (
          <button className="story-item" key={story.user_id} onClick={() => setSelected(story)}>
            <Avatar src={story.profiles?.avatar_url} name={story.profiles?.username} size="story" ring />
            <span>{story.profiles?.username || 'someone'}</span>
          </button>
        ))}
        <button className="stories-next" onClick={(event) => event.currentTarget.previousElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'end' })} aria-label="More stories"><ChevronRight size={17} /></button>
      </div>
      {selected && <StoryViewer story={selected} onClose={() => setSelected(null)} onNext={(current) => { const index = grouped.findIndex((story) => story.user_id === current.user_id); setSelected(grouped[index + 1] || null) }} />}
    </>
  )
}

function StoryViewer({ story, onClose, onNext }) {
  const [index, setIndex] = useState(0)
  const current = story.items[index]
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (index + 1 < story.items.length) setIndex(index + 1)
      else onNext(story)
    }, 5000)
    return () => window.clearTimeout(timer)
  }, [index, onNext, story])
  return (
    <div className="story-viewer" onClick={onClose}>
      <div className="story-progress"><span key={current.id} /></div>
      <button className="story-close icon-button" onClick={onClose}>×</button>
      <button className="story-prev" aria-label="Previous story" onClick={(event) => { event.stopPropagation(); if (index > 0) setIndex(index - 1) }}>‹</button>
      <img src={current.image_url} alt="Story" onClick={(event) => { event.stopPropagation(); if (index + 1 < story.items.length) setIndex(index + 1); else onNext(story) }} />
      <button className="story-next" aria-label="Next story" onClick={(event) => { event.stopPropagation(); if (index + 1 < story.items.length) setIndex(index + 1); else onNext(story) }}>›</button>
      <span className="story-owner">@{story.profiles?.username || 'you'}</span>
    </div>
  )
}
