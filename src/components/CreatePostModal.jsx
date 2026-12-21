import { useEffect, useRef, useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/useAuth'
import { createPost, uploadImage } from '../services/data'
import Avatar from './Avatar'

export default function CreatePostModal({ onClose }) {
  const { user, profile } = useAuth()
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [caption, setCaption] = useState('')
  const [location, setLocation] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const chooseImage = (event) => {
    const selected = event.target.files?.[0] || null
    setFile(selected)
    setPreview(selected ? URL.createObjectURL(selected) : '')
    event.target.value = ''
  }

  const publish = async (event) => {
    event.preventDefault()
    if (!file) return toast.error('Choose an image before sharing.')
    setBusy(true)
    try {
      const image = await uploadImage(file, user.id)
      await createPost({ userId: user.id, image, caption, location })
      window.dispatchEvent(new Event('nowfalgram:refresh'))
      toast.success('Your post has been shared!')
      onClose()
    } catch (error) {
      toast.error(error.message || 'Could not publish your post.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
      <section className="create-modal modal-card" aria-labelledby="create-title">
        <header className="modal-header"><button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X /></button><h2 id="create-title">Create a new post</h2><button type="button" className="text-button" disabled={!file || busy} onClick={publish}>{busy ? 'Sharing…' : 'Share'}</button></header>
        <form onSubmit={publish}>
          <input ref={inputRef} type="file" accept="image/*" hidden onChange={chooseImage} />
          {file ? <div className="upload-preview"><img src={preview} alt="Your post preview" /><button type="button" className="change-image" onClick={() => inputRef.current?.click()}>Change photo</button></div> : <button type="button" className="upload-dropzone" onClick={() => inputRef.current?.click()}><ImagePlus size={52} strokeWidth={1.3} /><span>Drag photos here</span><span className="muted-text">Choose from your device</span></button>}
          <div className="composer-fields"><div className="composer-user"><Avatar src={profile?.avatar_url} name={profile?.username} /><strong>{profile?.username}</strong></div><textarea maxLength={2200} placeholder="Write a caption..." value={caption} onChange={(event) => setCaption(event.target.value)} /><input placeholder="Add location" value={location} onChange={(event) => setLocation(event.target.value)} /><span className="character-count">{caption.length}/2,200</span></div>
          <button type="submit" className="primary-button modal-submit" disabled={!file || busy}>{busy ? 'Sharing…' : 'Share post'}</button>
        </form>
      </section>
    </div>
  )
}
